/* Parti della pagina che non sono tavole: lo schema tattico del 1830–1871, le gallerie d'epoca e i link a Commons e Wikipedia. */
{
const COL={ins:'var(--ins)',gov:'var(--gov)'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TACT=[
['ins',`1830. Le barricate davanti e dietro chiudono la colonna in una via di 5–8 metri: non può schierarsi né usare la sua potenza di fuoco.`],
['ins',`Dai piani alti piovono fucilate, tegole, mobili. I soldati non possono rispondere verso l'alto con efficacia.`],
['gov',`La colonna, ferma e senza viveri, si sfalda o fraternizza.`],
['gov',`Giugno 1848–1871. Il cannone apre la barricata da 150–200 metri, quasi fuori dal tiro utile dei fucili.`],
['gov',`I genieri avanzano dentro i palazzi aprendo varchi nei muri divisori, al riparo dal fuoco.`],
['gov',`La fanteria sbuca alle spalle o sul fianco della barricata: chi la difende deve ritirarsi o morire.`]];


function tactics(svg){
 const B=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:var(--street);stroke:var(--wall);stroke-width:1.5"/>`;
 const bdg=(n,x,y,c)=>`<circle cx="${x}" cy="${y}" r="13" style="fill:${c};stroke:var(--land);stroke-width:2"/><text x="${x}" y="${y+5}" text-anchor="middle" style="font:600 14px 'IBM Plex Sans Condensed',sans-serif;fill:var(--land)">${n}</text>`;
 let s=`<defs><marker id="tA" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0,0 L10,5 L0,10z" style="fill:var(--ins)"/></marker><marker id="tB" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0,0 L10,5 L0,10z" style="fill:var(--gov)"/></marker></defs><rect width="1000" height="360" style="fill:var(--land)"/>`;
 s+=`<text x="250" y="30" text-anchor="middle" style="font:600 17px 'IBM Plex Sans Condensed',sans-serif;fill:var(--ink)">1830: la colonna nella via stretta</text><text x="750" y="30" text-anchor="middle" style="font:600 17px 'IBM Plex Sans Condensed',sans-serif;fill:var(--ink)">1848–1871: cannone e passaggio nelle case</text><line x1="500" y1="50" x2="500" y2="340" style="stroke:var(--rule);stroke-width:2"/>`;
 for(let j=0;j<5;j++){s+=B(30+j*90,55,90,90)+B(30+j*90,225,90,90)}
 for(let r=0;r<2;r++)for(let j=0;j<7;j++)s+=`<rect x="${130+j*24}" y="${168+r*22}" width="18" height="14" rx="2" style="fill:var(--gov)"/>`;
 s+=`<path d="M138,175 L118,175" style="stroke:var(--gov);stroke-width:3"/>`;
 s+=`<rect x="400" y="148" width="18" height="74" style="fill:var(--ins)"/><rect x="60" y="148" width="14" height="74" style="fill:var(--ins);fill-opacity:.55"/>`;
 [[160,145,160,166],[250,145,240,166],[330,145,320,166],[200,225,205,204],[290,225,280,204]].forEach(a=>s+=`<path d="M${a[0]},${a[1]} L${a[2]},${a[3]}" marker-end="url(#tA)" style="stroke:var(--ins);stroke-width:3.5"/>`);
 s+=`<path d="M398,185 L320,185" marker-end="url(#tA)" style="stroke:var(--ins);stroke-width:3.5;stroke-dasharray:6 5"/>`;
 s+=bdg(1,440,185,'var(--ins)')+bdg(2,250,120,'var(--ins)')+bdg(3,215,250,'var(--gov)');
 for(let j=0;j<5;j++){s+=B(520+j*92,55,92,90)+B(520+j*92,235,92,80)}
 s+=`<rect x="900" y="148" width="18" height="84" style="fill:var(--ins)"/>`;
 s+=`<g style="fill:var(--gov)"><rect x="560" y="182" width="34" height="10" rx="3"/><circle cx="560" cy="194" r="10"/></g><path d="M600,187 L890,187" style="stroke:var(--gov);stroke-width:2.5;stroke-dasharray:4 6"/>`;
 s+=`<path d="M630,100 L700,100 L792,100 L884,100 L940,100 L940,170" marker-end="url(#tB)" style="fill:none;stroke:var(--gov);stroke-width:4;stroke-dasharray:10 6"/>`;
 [612,704,796,888].forEach(x=>s+=`<rect x="${x-4}" y="88" width="8" height="24" style="fill:var(--land)"/>`);
 s+=`<path d="M942,200 L928,200" marker-end="url(#tB)" style="stroke:var(--gov);stroke-width:4"/>`;
 s+=bdg(4,577,160,'var(--gov)')+bdg(5,750,78,'var(--gov)')+bdg(6,965,200,'var(--gov)');
 svg.innerHTML=s;
 const ky=document.querySelector('[data-key="tact"]');ky.innerHTML=TACT.map((t,j)=>`<li><span class="nb" style="background:${COL[t[0]]}">${j+1}</span><span>${esc(t[1])}</span></li>`).join('');
}

try{tactics(document.querySelector('svg[data-diagram]'))}catch(e){console.error(e)}

/* gallerie d'epoca: self.IMAGES (js/images.js) → [data-gal=sezione]; clic → vista grande in un <dialog> */
const IM=self.IMAGES||[];
const up=s=>s.charAt(0).toUpperCase()+s.slice(1);
const credit=i=>`${esc(up([i.by,i.date].filter(Boolean).join(', ')))}${i.by||i.date?'. ':''}<a href="${esc(i.page)}" rel="noopener" target="_blank">${esc(i.lic)}, Wikimedia Commons</a>`;
let lb=null,lbList=[],lbAt=0;
function lbShow(k){lbAt=(k+lbList.length)%lbList.length;const i=lbList[lbAt];
 lb.querySelector('img').src=i.src;lb.querySelector('img').alt=i.cap;lb.querySelector('img').width=i.w;lb.querySelector('img').height=i.h;
 lb.querySelector('.lbcap').innerHTML=`${esc(i.cap)} <span class="cr">${credit(i)}</span>`;
 lb.querySelector('.lbn').textContent=`${lbAt+1} / ${lbList.length}`;lb.querySelectorAll('.lbp,.lbx').forEach(b=>b.hidden=lbList.length<2)}
function lbOpen(list,k){
 if(!lb){lb=document.createElement('dialog');lb.className='lb';lb.setAttribute('aria-label','Immagine ingrandita');
  lb.innerHTML=`<div class="lbin"><img alt=""><p class="lbcap"></p><div class="lbbar"><button type="button" class="lbp" aria-label="Precedente">‹</button><span class="lbn"></span><button type="button" class="lbx" aria-label="Successiva">›</button><button type="button" class="lbc" aria-label="Chiudi">✕</button></div></div>`;
  document.body.append(lb);
  lb.addEventListener('click',e=>{if(e.target===lb||e.target.closest('.lbc'))lb.close();else if(e.target.closest('.lbp'))lbShow(lbAt-1);else if(e.target.closest('.lbx'))lbShow(lbAt+1)});
  lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();lbShow(lbAt-1)}else if(e.key==='ArrowRight'){e.preventDefault();lbShow(lbAt+1)}})}
 lbList=list;lbShow(k);lb.showModal();lb.querySelector('.lbc').focus()}
document.querySelectorAll('[data-gal]').forEach(g=>{
 const list=IM.filter(i=>i.sec===g.dataset.gal);if(!list.length){g.remove();return}
 g.innerHTML=`<div class="gtrack" tabindex="0" aria-label="Immagini d'epoca: frecce per scorrere">${list.map((i,j)=>`<figure style="--r:${(i.tw/i.thh).toFixed(3)}"><button type="button" class="gimg" data-j="${j}" aria-label="Ingrandisci l'immagine"><img src="${esc(i.th)}" width="${i.tw}" height="${i.thh}" loading="lazy" decoding="async" alt="${esc(i.cap)}"></button><figcaption>${esc(i.cap)} <span class="cr">${credit(i)}</span></figcaption></figure>`).join('')}</div>`
  +(list.length>1?`<div class="gnav"><button type="button" data-d="-1" aria-label="Immagini precedenti">‹</button><button type="button" data-d="1" aria-label="Immagini successive">›</button></div>`:'');
 const tr=g.querySelector('.gtrack'),step=d=>tr.scrollBy({left:d*tr.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.d)step(+b.dataset.d);else if(b.dataset.j)lbOpen(list,+b.dataset.j)});
 tr.addEventListener('keydown',e=>{if(e.target!==tr)return;if(e.key==='ArrowRight'){e.preventDefault();step(1)}else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
});
document.querySelectorAll('a[data-c]').forEach(a=>{a.href='https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search='+encodeURIComponent(a.dataset.c);a.rel='noopener'});
document.querySelectorAll('a[data-w]').forEach(a=>{a.href='https://it.wikipedia.org/w/index.php?search='+encodeURIComponent(a.dataset.w);a.rel='noopener'});
}
