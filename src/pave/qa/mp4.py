"""Da MP4 frammentato a MP4 normale, senza ffmpeg.

MediaRecorder di Chromium scrive un MP4 frammentato (moov vuoto, poi coppie moof + mdat) senza la durata: Chrome
ne mostra solo il primo frammento, e QuickTime, iPhone e WhatsApp lo leggono male. `defragment` raccoglie i
campioni dei frammenti e scrive un MP4 con le tabelle dei campioni (stts, stsz, stsc, stco, stss, ctts) e le
durate, con il moov in testa (si avvia prima di essere scaricato tutto). Una sola traccia, quella del video.
"""

from __future__ import annotations

import struct
from dataclasses import dataclass, field

CONTAINERS = {b"moov", b"trak", b"mdia", b"minf", b"stbl", b"moof", b"traf", b"mvex", b"dinf", b"edts"}
SAMPLE_TABLES = {b"stts", b"stsc", b"stsz", b"stz2", b"stco", b"co64", b"stss", b"ctts", b"sgpd", b"sbgp"}
NON_SYNC = 0x10000  # sample_is_non_sync_sample nei flag dei campioni


@dataclass
class Box:
    typ: bytes
    start: int
    hdr: int
    end: int
    kids: list[Box] = field(default_factory=list)

    def body(self, data: bytes) -> bytes:
        return data[self.start + self.hdr : self.end]

    def kid(self, typ: bytes) -> Box:
        for k in self.kids:
            if k.typ == typ:
                return k
        raise ValueError(f"manca {typ.decode()} in {self.typ.decode()}")


def parse(data: bytes, off: int = 0, end: int | None = None) -> list[Box]:
    """Le scatole tra off ed end, con i figli dei contenitori."""
    end = len(data) if end is None else end
    out: list[Box] = []
    while off + 8 <= end:
        size, typ = struct.unpack(">I4s", data[off : off + 8])
        hdr = 8
        if size == 1:
            size = struct.unpack(">Q", data[off + 8 : off + 16])[0]
            hdr = 16
        elif size == 0:
            size = end - off
        if size < hdr or off + size > end:
            raise ValueError(f"scatola {typ!r} troncata a {off}")
        b = Box(typ, off, hdr, off + size)
        if typ in CONTAINERS:
            b.kids = parse(data, off + hdr, off + size)
        out.append(b)
        off += size
    return out


def box(typ: bytes, payload: bytes) -> bytes:
    return struct.pack(">I", 8 + len(payload)) + typ + payload


def full(typ: bytes, version: int, flags: int, payload: bytes) -> bytes:
    return box(typ, struct.pack(">I", (version << 24) | flags) + payload)


def runs(values: list[int]) -> list[tuple[int, int]]:
    """Codifica a corse: [(quante, valore)]."""
    out: list[tuple[int, int]] = []
    for v in values:
        if out and out[-1][1] == v:
            out[-1] = (out[-1][0] + 1, v)
        else:
            out.append((1, v))
    return out


@dataclass
class Samples:
    sizes: list[int] = field(default_factory=list)
    durs: list[int] = field(default_factory=list)
    cts: list[int] = field(default_factory=list)
    sync: list[int] = field(default_factory=list)  # numeri da 1
    chunks: list[tuple[int, bytes]] = field(default_factory=list)  # (campioni, dati)


def samples(data: bytes, top: list[Box], trex_flags: int, trex_dur: int, trex_size: int) -> Samples:
    smp = Samples()
    for moof in (b for b in top if b.typ == b"moof"):
        traf = moof.kid(b"traf")
        tf = traf.kid(b"tfhd").body(data)
        flags = int.from_bytes(tf[1:4], "big")
        pos = 8  # versione e flag, track_ID
        base = moof.start
        if flags & 0x1:
            base = struct.unpack(">Q", tf[pos : pos + 8])[0]
            pos += 8
        if flags & 0x2:
            pos += 4
        d_dur, d_size, d_flags = trex_dur, trex_size, trex_flags
        if flags & 0x8:
            d_dur = struct.unpack(">I", tf[pos : pos + 4])[0]
            pos += 4
        if flags & 0x10:
            d_size = struct.unpack(">I", tf[pos : pos + 4])[0]
            pos += 4
        if flags & 0x20:
            d_flags = struct.unpack(">I", tf[pos : pos + 4])[0]
        for trun in (k for k in traf.kids if k.typ == b"trun"):
            tr = trun.body(data)
            version, tflags = tr[0], int.from_bytes(tr[1:4], "big")
            count = struct.unpack(">I", tr[4:8])[0]
            p = 8
            at = base
            if tflags & 0x1:
                at = base + struct.unpack(">i", tr[p : p + 4])[0]
                p += 4
            first = None
            if tflags & 0x4:
                first = struct.unpack(">I", tr[p : p + 4])[0]
                p += 4
            start = at
            for i in range(count):
                dur, size, fl, off = d_dur, d_size, d_flags, 0
                if tflags & 0x100:
                    dur = struct.unpack(">I", tr[p : p + 4])[0]
                    p += 4
                if tflags & 0x200:
                    size = struct.unpack(">I", tr[p : p + 4])[0]
                    p += 4
                if tflags & 0x400:
                    fl = struct.unpack(">I", tr[p : p + 4])[0]
                    p += 4
                elif i == 0 and first is not None:
                    fl = first
                if tflags & 0x800:
                    off = struct.unpack(">i" if version else ">I", tr[p : p + 4])[0]
                    p += 4
                smp.sizes.append(size)
                smp.durs.append(dur)
                smp.cts.append(off)
                if not fl & NON_SYNC:
                    smp.sync.append(len(smp.sizes))
                at += size
            smp.chunks.append((count, data[start:at]))
    return smp


def set_duration(b: Box, data: bytes, offsets: tuple[int, int], value: int) -> bytes:
    """La scatola con la durata cambiata; offsets: posizione nel corpo per la versione 0 e per la 1."""
    body = bytearray(b.body(data))
    if body[0] == 1:
        struct.pack_into(">Q", body, offsets[1], value)
    else:
        struct.pack_into(">I", body, offsets[0], value)
    return box(b.typ, bytes(body))


def defragment(data: bytes) -> bytes:
    """L'MP4 frammentato di MediaRecorder come MP4 normale, con il moov in testa."""
    top = parse(data)
    moov = next(b for b in top if b.typ == b"moov")
    traks = [k for k in moov.kids if k.typ == b"trak"]
    if len(traks) != 1:
        raise ValueError("serve un MP4 con una sola traccia")
    trak = traks[0]
    mdia = trak.kid(b"mdia")
    mdia.kid(b"minf").kid(b"stbl")  # c'è, o errore
    trex_flags = trex_dur = trex_size = 0
    mvex = next((k for k in moov.kids if k.typ == b"mvex"), None)
    if mvex:
        tx = mvex.kid(b"trex").body(data)
        trex_dur, trex_size, trex_flags = struct.unpack(">III", tx[12:24])
    smp = samples(data, top, trex_flags, trex_dur, trex_size)
    if not smp.sizes:
        raise ValueError("nessun campione nei frammenti")
    mvhd = moov.kid(b"mvhd").body(data)
    mdhd = mdia.kid(b"mdhd").body(data)
    movie_ts = struct.unpack(">I", mvhd[20:24] if mvhd[0] == 1 else mvhd[12:16])[0]
    media_ts = struct.unpack(">I", mdhd[20:24] if mdhd[0] == 1 else mdhd[12:16])[0]
    media_dur = sum(smp.durs)
    movie_dur = round(media_dur * movie_ts / media_ts)

    payload = b"".join(c for _, c in smp.chunks)
    big = len(payload) + 16 >= 1 << 32

    def tables(chunk_offsets: list[int]) -> bytes:
        stts = full(
            b"stts", 0, 0, struct.pack(">I", len(r := runs(smp.durs))) + b"".join(struct.pack(">II", *x) for x in r)
        )
        per = runs([n for n, _ in smp.chunks])
        stsc_rows, first = [], 1
        for n, v in per:
            stsc_rows.append(struct.pack(">III", first, v, 1))
            first += n
        stsc = full(b"stsc", 0, 0, struct.pack(">I", len(stsc_rows)) + b"".join(stsc_rows))
        stsz = full(
            b"stsz", 0, 0, struct.pack(">II", 0, len(smp.sizes)) + b"".join(struct.pack(">I", s) for s in smp.sizes)
        )
        if big:
            stco = full(
                b"co64",
                0,
                0,
                struct.pack(">I", len(chunk_offsets)) + b"".join(struct.pack(">Q", o) for o in chunk_offsets),
            )
        else:
            stco = full(
                b"stco",
                0,
                0,
                struct.pack(">I", len(chunk_offsets)) + b"".join(struct.pack(">I", o) for o in chunk_offsets),
            )
        out = stts + stsc + stsz + stco
        if len(smp.sync) < len(smp.sizes):
            out += full(
                b"stss", 0, 0, struct.pack(">I", len(smp.sync)) + b"".join(struct.pack(">I", s) for s in smp.sync)
            )
        if any(smp.cts):
            neg = any(c < 0 for c in smp.cts)
            r = runs(smp.cts)
            out += full(
                b"ctts",
                1 if neg else 0,
                0,
                struct.pack(">I", len(r)) + b"".join(struct.pack(">Ii" if neg else ">II", *x) for x in r),
            )
        return out

    def write(b: Box, chunk_offsets: list[int]) -> bytes:
        if b.typ == b"mvex":
            return b""
        if b.typ == b"mvhd":
            return set_duration(b, data, (16, 24), movie_dur)
        if b.typ == b"tkhd":
            return set_duration(b, data, (20, 28), movie_dur)
        if b.typ == b"mdhd":
            return set_duration(b, data, (16, 24), media_dur)
        if b.typ == b"stbl":
            keep = b"".join(write(k, chunk_offsets) for k in b.kids if k.typ not in SAMPLE_TABLES)
            return box(b.typ, keep + tables(chunk_offsets))
        if b.kids:
            return box(b.typ, b"".join(write(k, chunk_offsets) for k in b.kids))
        return data[b.start : b.end]

    ftyp = box(b"ftyp", b"isom" + struct.pack(">I", 0x200) + b"isomiso2avc1mp41")
    if big:
        mdat_hdr = struct.pack(">I4sQ", 1, b"mdat", 16 + len(payload))
    else:
        mdat_hdr = struct.pack(">I4s", 8 + len(payload), b"mdat")
    # il moov ha la stessa lunghezza con qualunque offset: prima si misura, poi si scrive con quelli veri
    probe = len(write(moov, [0] * len(smp.chunks)))
    at = len(ftyp) + probe + len(mdat_hdr)
    offsets = []
    for _, c in smp.chunks:
        offsets.append(at)
        at += len(c)
    new_moov = write(moov, offsets)
    if len(new_moov) != probe:
        raise ValueError("moov di lunghezza diversa")
    return ftyp + new_moov + mdat_hdr + payload
