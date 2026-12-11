/* Atlante: disegna le tavole <svg class="map" data-map="ID"> a partire da
   - MAPS[ID]          (js/maps.js): elementi in coordinate geografiche [lon, lat]
   - PLACES            (js/places.js): luoghi con nome, [lon, lat, etichetta, ancora]
   - data/base/ID.json (tools/build_geo.py): fondo proiettato in metri (acque, isolati, mura, vie)
   Proiezione: equirettangolare locale in metri, la stessa di tools/geo_common.py.
   Ogni elemento è un nodo con data-n e data-ph: è la base per animare le fasi (wave 2). */
{
const COL={ins:'var(--ins)',gov:'var(--gov)',def:'var(--def)',right:'var(--rgt)',ger:'var(--ger)',all:'var(--all)',neu:'var(--ink)'};
const NAME={ins:'Insorti, sezioni, sinistra di piazza',gov:'Governo, esercito, polizia',def:'Truppe o milizie che passano con la folla',right:'Leghe di destra, sezioni realiste',ger:'Presidi tedeschi',all:'2ª divisione corazzata e Alleati',neu:'Elementi del terreno'};
const R=6378137,DEG=Math.PI/180;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f1=v=>Math.round(v*10)/10;
const FONT="'IBM Plex Sans Condensed',sans-serif";
let ctx=null;
function textW(t,px,wt){ctx=ctx||document.createElement('canvas').getContext('2d');ctx.font=`${wt||400} ${px}px "IBM Plex Sans Condensed", sans-serif`;return ctx.measureText(t).width}

function projector(c){const kx=R*DEG*Math.cos(c[1]*DEG),ky=R*DEG;return q=>[(q[0]-c[0])*kx,-(q[1]-c[1])*ky]}

/* curva morbida per frecce: quadratiche sui punti medi */
function sm(p){let d=`M${f1(p[0][0])},${f1(p[0][1])}`;if(p.length===2)return d+` L${f1(p[1][0])},${f1(p[1][1])}`;for(let i=1;i<p.length-1;i++){const m=[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];d+=` Q${f1(p[i][0])},${f1(p[i][1])} ${f1(m[0])},${f1(m[1])}`}const l=p[p.length-1];return d+` L${f1(l[0])},${f1(l[1])}`}
/* poligono chiuso morbido (Catmull-Rom -> Bézier) */
function blob(p){const n=p.length;let d=`M${f1(p[0][0])},${f1(p[0][1])}`;for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],e=p[(i+2)%n];d+=` C${f1(b[0]+(c[0]-a[0])/6)},${f1(b[1]+(c[1]-a[1])/6)} ${f1(c[0]-(e[0]-b[0])/6)},${f1(c[1]-(e[1]-b[1])/6)} ${f1(c[0])},${f1(c[1])}`}return d+'Z'}
/* punto a frazione t lungo una polilinea */
function along(p,t){let L=0;const seg=[];for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);seg.push(l);L+=l}let r=t*L;for(let i=0;i<seg.length;i++){if(r<=seg[i]){const u=seg[i]?r/seg[i]:0;return[p[i][0]+(p[i+1][0]-p[i][0])*u,p[i][1]+(p[i+1][1]-p[i][1])*u]}r-=seg[i]}return p[p.length-1]}
const hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];

function render(svg,m,B){
 const id=svg.dataset.map,style=svg.dataset.style||m.style||'a',uid=id+'-'+style+'-'+(svg.dataset.uid||(svg.dataset.uid=Math.random().toString(36).slice(2,7)));
 const P=projector(B.c),v=B.v,k=v[2]/1000,fs=(m.fs||20)*k;
 const pt=q=>typeof q==='string'?P(PLACES[q]):P(q);
 svg.setAttribute('viewBox',v.join(' '));
 const box=[v[0],v[1],v[0]+v[2],v[1]+v[3]];
 const used=new Set(m.it.map(i=>i.s||'gov'));
 let s='<defs>'+[...used].map(sd=>`<marker id="ah-${uid}-${sd}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:${COL[sd]}"/></marker>`).join('')+`<clipPath id="cp-${uid}"><rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}"/></clipPath></defs>`;
 /* fondo */
 const L=B.L;let g=`<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" class="b-land"/>`;
 if(style==='b'&&B.R){g+=`<image href="${esc(B.R.src)}" x="${B.R.x}" y="${B.R.y}" width="${B.R.w}" height="${B.R.h}" preserveAspectRatio="none" class="b-raster"/>`}
 else{
  if(L.roads)g+=`<path d="${L.roads}" class="b-road" style="stroke-width:${1.6*k}"/>`;
  if(L.water)g+=`<path d="${L.water}" class="b-water"/>`;
  if(style==='a'&&L.blocks)g+=`<path d="${L.blocks}" class="b-block"/>`;
  if(style==='c')for(const st of B.S||[])g+=`<path d="${st.d}" class="b-axis" style="stroke-width:${7*k}"/>`;
  if(L.wallf)g+=`<path d="${L.wallf}" class="b-wall" style="stroke-width:${3.6*k}"/>`;
  if(L.bastille)g+=`<path d="${L.bastille}" class="b-fort"/>`;
 }
 /* nomi delle vie lungo il loro tracciato */
 let sl='';(B.S||[]).forEach((st,j)=>{sl+=`<path id="sp-${uid}-${j}" d="${st.d}" style="fill:none;stroke:none"/><text class="b-sname h" style="font:italic ${13*k}px Spectral,serif;stroke-width:${3*k}px"><textPath href="#sp-${uid}-${j}" startOffset="50%" text-anchor="middle">${esc(st.n)}</textPath></text>`});
 s+=`<g clip-path="url(#cp-${uid})">${g}${style==='b'?'':sl}</g>`;
 /* elementi */
 const z=[],ln=[],ar=[],mk=[],pts=[];const occ=[];const badges=[];
 const ph=i=>i.ph!=null?` data-ph="${esc(i.ph)}"`:'';
 for(const i of m.it){
  const sd=i.s||'gov',c=COL[sd],dn=i.n?` data-n="${i.n}"`:'';
  const at=i.at?pt(i.at):(i.p&&!Array.isArray(i.p[0])?pt(i.p):null);
  let anchor=null,cands=null;
  if(i.t==='z'){const st=`fill:${c};fill-opacity:.14;stroke:${c};stroke-width:${2*k}${i.dash?`;stroke-dasharray:${7*k} ${5*k}`:''}`;
   if(i.e){const q=pt(i.e.slice(0,2));z.push(`<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${i.e[2]}" ry="${i.e[3]}"${i.e[4]?` transform="rotate(${i.e[4]} ${f1(q[0])} ${f1(q[1])})"`:''} style="${st}"${dn}${ph(i)}/>`);anchor=q;cands=[q,[q[0],q[1]-i.e[3]],[q[0]+i.e[2],q[1]],[q[0]-i.e[2],q[1]],[q[0],q[1]+i.e[3]]]}
   else{const pp=i.pg.map(pt);z.push(`<path d="${blob(pp)}" style="${st}"${dn}${ph(i)}/>`);const cx=pp.reduce((a,q)=>a+q[0],0)/pp.length,cy=pp.reduce((a,q)=>a+q[1],0)/pp.length;anchor=[cx,cy];cands=[anchor,...pp]}}
  else if(i.t==='l'){const pp=i.pg.map(pt);ln.push(`<path d="${sm(pp)}" style="fill:none;stroke:${c};stroke-width:${2.6*k};stroke-dasharray:${9*k} ${6*k}"${dn}${ph(i)}/>`);if(i.lab){const q=pt(i.lp);ln.push(`<text x="${f1(q[0])}" y="${f1(q[1])}" text-anchor="middle" class="h" style="font:600 ${fs}px ${FONT};fill:${c};stroke-width:${4*k}px">${esc(i.lab)}</text>`)}anchor=pp[0];cands=[0.1,0.3,0.5,0.7,0.9].map(t=>along(pp,t))}
  else if(i.t==='r'){const pp=i.pg.map(pt);ln.push(`<path d="${sm(pp)}" style="fill:none;stroke:var(--gov);stroke-opacity:.45;stroke-width:${10*k};stroke-linecap:round;stroke-linejoin:round"${dn}${ph(i)}/>`);anchor=pp[0];cands=[0.5,0.3,0.7,0.15,0.85].map(t=>along(pp,t))}
  else if(i.t==='q'){anchor=i.np?pt(i.np):null}
  else if(i.t==='a'){const pp=i.p.map(pt);ar.push(`<path d="${sm(pp)}" marker-end="url(#ah-${uid}-${sd})" style="fill:none;stroke:${c};stroke-width:${5.5*k};stroke-linecap:round;stroke-linejoin:round${i.dash?`;stroke-dasharray:${10*k} ${7*k}`:''}"${dn}${ph(i)}/>`);anchor=along(pp,.5);cands=[.5,.4,.6,.3,.7,.2,.8,.12].map(t=>along(pp,t))}
  else if(i.t==='b'){const pp=i.p.map(q=>[pt(q),q[2]]);mk.push(`<g${dn}${ph(i)}>`+pp.map(([q,a],j)=>`<rect x="${f1(q[0]-8*k)}" y="${f1(q[1]-2.6*k)}" width="${f1(16*k)}" height="${f1(5.2*k)}" transform="rotate(${a!=null?a:(j%2?32:-28)} ${f1(q[0])} ${f1(q[1])})" style="fill:${c};stroke:var(--land);stroke-width:${k}"/>`).join('')+'</g>');pp.forEach(([q])=>occ.push([q[0]-8*k,q[1]-8*k,q[0]+8*k,q[1]+8*k]));anchor=pp[0][0];cands=pp.map(x=>x[0])}
  else if(i.t==='k'){const pp=i.p.map(pt);mk.push(`<g${dn}${ph(i)} style="fill:${c};stroke:var(--land);stroke-width:${k}">`+pp.map(q=>`<rect x="${f1(q[0]-k)}" y="${f1(q[1]-3*k)}" width="${f1(13*k)}" height="${f1(5*k)}" rx="${f1(1.5*k)}"/><circle cx="${f1(q[0])}" cy="${f1(q[1]+k)}" r="${f1(5*k)}"/>`).join('')+'</g>');pp.forEach(q=>occ.push([q[0]-6*k,q[1]-6*k,q[0]+13*k,q[1]+6*k]));anchor=pp[0];cands=pp}
  else if(i.t==='f'){const pp=i.p.map(pt);mk.push(`<g${dn}${ph(i)}>`+pp.map(q=>`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(8*k)}" style="fill:var(--fire);fill-opacity:.85"/><circle cx="${f1(q[0])}" cy="${f1(q[1]+1.5*k)}" r="${f1(3.6*k)}" style="fill:#ffd43b"/>`).join('')+'</g>');pp.forEach(q=>occ.push([q[0]-8*k,q[1]-8*k,q[0]+8*k,q[1]+8*k]));anchor=pp[0];cands=pp}
  else if(i.t==='x'){const q=at;let d='';for(let j=0;j<16;j++){const r=j%2?5*k:12*k,a=j*Math.PI/8;d+=(j?'L':'M')+f1(q[0]+r*Math.cos(a))+','+f1(q[1]+r*Math.sin(a))}mk.push(`<path d="${d}Z" style="fill:${c};stroke:var(--land);stroke-width:${1.5*k}"${dn}${ph(i)}/>`);occ.push([q[0]-12*k,q[1]-12*k,q[0]+12*k,q[1]+12*k]);anchor=q;cands=[q]}
  else if(i.t==='p'){const q=at;pts.push(`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(6.5*k)}" style="fill:${c};stroke:var(--land);stroke-width:${2*k}"${dn}${ph(i)}/>`);occ.push([q[0]-7*k,q[1]-7*k,q[0]+7*k,q[1]+7*k]);anchor=q;cands=[q]}
  if(i.n)badges.push({i,sd:i.t==='r'?'gov':i.t==='f'?'ins':sd,np:i.np?pt(i.np):null,anchor,cands:cands||[anchor],onLine:i.t==='a'||i.t==='r'||i.t==='l'});
 }
 /* etichette dei luoghi: candidati intorno al punto, scelta senza collisioni */
 const r0=14*k,pad=3*k,inside=b=>b[0]>=box[0]+2*k&&b[2]<=box[2]-2*k&&b[1]>=box[1]+2*k&&b[3]<=box[3]-2*k;
 const free=b=>inside(b)&&!occ.some(o=>hit(o,b));
 const ov=(o,b)=>Math.max(0,Math.min(o[2],b[2])-Math.max(o[0],b[0]))*Math.max(0,Math.min(o[3],b[3])-Math.max(o[1],b[1]));
 const score=b=>(inside(b)?0:1e12)+occ.reduce((a,o)=>a+ov(o,b),0);
 const best=(list,toBox)=>{let bq=null,bs=Infinity;for(const q of list){const sc=score(toBox(q));if(sc===0)return q;if(sc<bs){bs=sc;bq=q}}return bq};
 /* numeri: prima quelli fissati a mano, poi gli altri */
 const bd=[];
 const putBadge=(b,q)=>{occ.push([q[0]-r0-pad,q[1]-r0-pad,q[0]+r0+pad,q[1]+r0+pad]);bd.push(`<g class="bdg" data-n="${b.i.n}"><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r0)}" style="fill:${COL[b.sd]};stroke:var(--land);stroke-width:${2.5*k}"/><text x="${f1(q[0])}" y="${f1(q[1]+5.6*k)}" text-anchor="middle" style="font:600 ${16*k}px ${FONT};fill:var(--land)">${b.i.n}</text></g>`)};
 badges.filter(b=>b.np).forEach(b=>putBadge(b,b.np));
 for(const b of badges.filter(b=>!b.np)){
  const ring=[];const o=26*k;
  for(const c of b.cands){if(!c)continue;if(b.onLine)ring.push(c);for(const [dx,dy] of [[1,-1],[1,1],[-1,-1],[-1,1],[0,-1.3],[1.3,0],[0,1.3],[-1.3,0]])ring.push([c[0]+dx*o,c[1]+dy*o])}
  if(!b.onLine&&b.i.t==='z')ring.unshift(...b.cands);
  const q=best(ring,q=>[q[0]-r0-pad,q[1]-r0-pad,q[0]+r0+pad,q[1]+r0+pad])||[v[0]+30*k,v[1]+30*k];
  putBadge(b,q);
 }
 let lb='';
 for(const key of m.lm||[]){
  const pl=PLACES[key];if(!pl){console.warn('luogo mancante',key);continue}
  const q=P(pl),t=(m.lab&&m.lab[key])||pl[2],a0=(m.anc&&m.anc[key])||pl[3]||'e',w=textW(t,fs),h=fs;
  const opts={e:[q[0]+9*k,q[1]+0.35*h,'start'],w:[q[0]-9*k,q[1]+0.35*h,'end'],n:[q[0],q[1]-9*k,'middle'],s:[q[0],q[1]+9*k+0.8*h,'middle'],ne:[q[0]+6*k,q[1]-7*k,'start'],nw:[q[0]-6*k,q[1]-7*k,'end'],se:[q[0]+6*k,q[1]+6*k+0.8*h,'start'],sw:[q[0]-6*k,q[1]+6*k+0.8*h,'end']};
  const order=[a0,...['e','w','n','s','ne','se','nw','sw'].filter(x=>x!==a0)];
  const bb=([x,y,an])=>{const x0=an==='start'?x:an==='end'?x-w:x-w/2;return[x0-2*k,y-0.8*h,x0+w+2*k,y+0.25*h]};
  let ch=(m.anc&&m.anc[key])?opts[a0]:null;
  if(!ch)ch=opts[best(order,o=>bb(opts[o]))];
  occ.push(bb(ch));occ.push([q[0]-4*k,q[1]-4*k,q[0]+4*k,q[1]+4*k]);
  lb+=`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(3.6*k)}" style="fill:var(--ink)"/><text x="${f1(ch[0])}" y="${f1(ch[1])}" text-anchor="${ch[2]}" class="h" style="font:400 ${fs}px ${FONT};fill:var(--ink);stroke-width:${4*k}px">${esc(t)}</text>`;
 }
 /* scala grafica e nord */
 const nice=[50,100,200,250,500,1000,2000,5000],len=nice.find(x=>x>=v[2]*0.12)||5000;
 const sx=v[0]+24*k,sy=v[1]+v[3]-24*k;
 const sb=`<g class="scale"><rect x="${f1(sx-6*k)}" y="${f1(sy-26*k)}" width="${f1(len+12*k+textW(len>=1000?len/1000+' km':len+' m',14*k)+10*k)}" height="${f1(36*k)}" rx="${f1(3*k)}" style="fill:var(--land);fill-opacity:.82"/><path d="M${f1(sx)},${f1(sy-6*k)} V${f1(sy)} H${f1(sx+len)} V${f1(sy-6*k)} M${f1(sx+len/2)},${f1(sy-3.5*k)} V${f1(sy)}" style="fill:none;stroke:var(--ink);stroke-width:${1.6*k}"/><text x="${f1(sx+len+6*k)}" y="${f1(sy)}" style="font:400 ${14*k}px ${FONT};fill:var(--ink)">${len>=1000?len/1000+' km':len+' m'}</text><path d="M${f1(sx+6*k)},${f1(sy-22*k)} l${f1(4*k)},${f1(10*k)} l${f1(-4*k)},${f1(-3*k)} l${f1(-4*k)},${f1(3*k)}z" style="fill:var(--ink)"/><text x="${f1(sx+16*k)}" y="${f1(sy-12*k)}" style="font:600 ${12*k}px ${FONT};fill:var(--ink)">N</text></g>`;
 svg.innerHTML=s+`<g clip-path="url(#cp-${uid})">`+z.join('')+ln.join('')+ar.join('')+mk.join('')+pts.join('')+'</g>'+lb+bd.join('')+sb;
 /* legenda, chiave numerata, fonti */
 const fig=svg.closest('.fig');
 const lg=fig&&fig.querySelector('[data-legend]');
 if(lg){const names={...NAME,...(m.names||{})};const sides=[...new Set(m.it.filter(i=>i.t!=='q'&&i.t!=='f').map(i=>i.t==='r'?'gov':(i.s||'gov')))];lg.innerHTML=sides.map(sd=>`<span style="--c:${COL[sd]}">${esc(names[sd])}</span>`).join('')+(m.it.some(i=>i.t==='b')?`<span style="--c:var(--ink)">Trattini obliqui: barricate</span>`:'')}
 const ky=fig&&fig.querySelector('[data-key]');
 if(ky)ky.innerHTML=m.it.filter(i=>i.n&&i.x).sort((a,b)=>a.n-b.n).map(i=>{const sd=i.t==='r'?'gov':i.t==='f'?'ins':(i.s||'gov');return `<li data-n="${i.n}"><span class="nb" style="background:${COL[sd]}">${i.n}</span><span>${esc(i.x)}</span></li>`}).join('');
 const box2=svg.closest('.mapbox');
 if(box2){let src=box2.parentElement.querySelector('.mapsrc');if(!src){src=document.createElement('p');src.className='mapsrc';box2.after(src)}src.textContent='Fondo: '+(style==='b'&&B.R?B.R.attr:B.src)+'. Geografia reale, proiezione locale; ricostruzione degli eventi: vedi testo e fonti.'}
}

const cache={};
function load(id){return cache[id]||(cache[id]=fetch(`data/base/${id}.json`).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}))}
async function draw(svg){
 const id=svg.dataset.map,m=MAPS[id];if(!m){console.warn('tavola mancante',id);return}
 try{const B=await load(m.base||id);await document.fonts.ready;render(svg,m,B);svg.classList.add('ready')}
 catch(e){console.error(id,e);svg.innerHTML=`<text x="20" y="40">Tavola non disponibile</text>`}
}
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);draw(e.target)}}),{rootMargin:'600px'}):null;
document.querySelectorAll('svg[data-map]').forEach(s=>io?io.observe(s):draw(s));
self.ATLAS={draw,render,projector,drawAll:()=>Promise.all([...document.querySelectorAll('svg[data-map]')].map(s=>{io&&io.unobserve(s);return s.classList.contains('ready')?0:draw(s)}))};
}
