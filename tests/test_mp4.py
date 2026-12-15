"""La riscrittura dell'MP4 frammentato di MediaRecorder (pave.qa.mp4), su un file costruito a mano."""

from __future__ import annotations

import struct

from pave.qa.mp4 import Box, box, defragment, full, parse

NON_SYNC = 0x10000


def _fragmented(frags: list[list[bytes]], dur: int) -> bytes:
    """Una traccia video, un frammento per lista di campioni; il primo di ogni frammento è un fotogramma chiave."""
    mvhd = full(b"mvhd", 0, 0, struct.pack(">IIII", 0, 0, 1000, 0) + bytes(80))
    tkhd = full(b"tkhd", 0, 3, struct.pack(">IIIII", 0, 0, 1, 0, 0) + bytes(60))
    mdhd = full(b"mdhd", 0, 0, struct.pack(">IIII", 0, 0, 30000, 0) + bytes(4))
    hdlr = full(b"hdlr", 0, 0, bytes(4) + b"vide" + bytes(12) + b"V\0")
    stbl = box(
        b"stbl",
        full(b"stsd", 0, 0, struct.pack(">I", 0))
        + full(b"stts", 0, 0, bytes(4))
        + full(b"stsc", 0, 0, bytes(4))
        + full(b"stsz", 0, 0, bytes(8))
        + full(b"stco", 0, 0, bytes(4)),
    )
    minf = box(b"minf", full(b"vmhd", 0, 1, bytes(8)) + stbl)
    trak = box(b"trak", tkhd + box(b"mdia", mdhd + hdlr + minf))
    mvex = box(b"mvex", full(b"trex", 0, 0, struct.pack(">IIIII", 1, 1, 0, 0, 0)))
    out = box(b"ftyp", b"isom" + bytes(4) + b"iso6") + box(b"moov", mvhd + trak + mvex)
    t = 0
    for n, samples in enumerate(frags):
        tfhd = full(b"tfhd", 0, 0x20020, struct.pack(">II", 1, NON_SYNC))  # moof come base, flag predefiniti
        tfdt = full(b"tfdt", 1, 0, struct.pack(">Q", t))
        rows = b"".join(struct.pack(">II", dur, len(s)) for s in samples)
        mfhd = full(b"mfhd", 0, 0, struct.pack(">I", n + 1))

        def trun(offset: int, count: int = len(samples), rows: bytes = rows) -> bytes:
            return full(b"trun", 0, 0x305, struct.pack(">IiI", count, offset, 0) + rows)

        # i dati partono dopo il moof e l'intestazione del mdat; l'offset non cambia la lunghezza del moof
        moof_len = 8 + len(mfhd) + 8 + len(tfhd) + len(tfdt) + len(trun(0))
        moof = box(b"moof", mfhd + box(b"traf", tfhd + tfdt + trun(moof_len + 8)))
        out += moof + box(b"mdat", b"".join(samples))
        t += dur * len(samples)
    return out


def _table(data: bytes, typ: bytes) -> bytes:
    def walk(boxes: list[Box]) -> bytes | None:
        for b in boxes:
            if b.typ == typ:
                return data[b.start + b.hdr : b.end]
            found = walk(b.kids)
            if found is not None:
                return found
        return None

    found = walk(parse(data))
    assert found is not None, typ
    return found


def test_defragment_tables_and_data() -> None:
    frags = [[b"A" * 10, b"bb", b"ccc"], [b"D" * 7, b"ee"]]
    src = _fragmented(frags, 1000)
    out = defragment(src)
    assert [b.typ for b in parse(out)] == [b"ftyp", b"moov", b"mdat"]
    assert b"mvex" not in out
    # 5 campioni da 1000/30000 s: una corsa sola in stts; 5000 nella scala della traccia, 167 ms nel filmato
    assert struct.unpack(">III", _table(out, b"stts")[4:16]) == (1, 5, 1000)
    stsz = _table(out, b"stsz")
    assert struct.unpack(">II", stsz[4:12]) == (0, 5)
    assert list(struct.unpack(">5I", stsz[12:32])) == [10, 2, 3, 7, 2]
    assert list(struct.unpack(">2I", _table(out, b"stss")[8:16])) == [1, 4]
    assert struct.unpack(">I", _table(out, b"mdhd")[16:20])[0] == 5000
    assert struct.unpack(">I", _table(out, b"mvhd")[16:20])[0] == 167
    # i dati di ogni pezzo stanno dove dice stco
    stco = _table(out, b"stco")
    offs = struct.unpack(">2I", stco[8:16])
    assert out[offs[0] : offs[0] + 15] == b"A" * 10 + b"bb" + b"ccc"
    assert out[offs[1] : offs[1] + 9] == b"D" * 7 + b"ee"
    assert struct.unpack(">I", _table(out, b"stsc")[4:8])[0] == 2  # 3 campioni nel primo pezzo, 2 nel secondo
