/* Atlante: disegna le tavole <svg class="map" data-map="ID"> a partire da
   - MAPS[ID]          (js/maps.js): elementi in coordinate geografiche [lon, lat]
   - PLACES            (js/places.js): luoghi con nome, [lon, lat, etichetta, ancora]
   - data/base/ID.json (tools/build_geo.py): fondo proiettato in metri (acque, isolati, mura, vie)
   Proiezione: equirettangolare locale in metri, la stessa di tools/geo_common.py.

   Due strati: il fondo (disegnato una volta, si ingrandisce con la viewBox) e i simboli
   (ridisegnati a ogni livello di zoom, così testi e numeri restano della stessa misura sullo schermo).
   Zoom: pulsanti, Ctrl/⌘ + rotella o pizzico sul trackpad, due dita, doppio clic, tastiera (+ − 0 frecce).
   Un clic su una voce della chiave porta la mappa su quell'elemento.
   Ogni elemento è un nodo con data-n e data-ph: è la base per animare le fasi (wave 2). */
{
const COL={ins:'var(--ins)',gov:'var(--gov)',def:'var(--def)',right:'var(--rgt)',ger:'var(--ger)',all:'var(--all)',neu:'var(--ink)'};
const NAME={ins:'Insorti, sezioni, sinistra di piazza',gov:'Governo, esercito, polizia',def:'Truppe o milizie che passano con la folla',right:'Leghe di destra, sezioni realiste',ger:'Presidi tedeschi',all:'2ª divisione corazzata e Alleati',neu:'Elementi del terreno'};
const R=6378137,DEG=Math.PI/180;
const MAXZ=8;        // ingrandimento massimo rispetto alla vista intera
const PXK=0.72;      // 1 unità di disegno = 0,72 px sullo schermo (testo delle etichette: 20 unità = 14,4 px)
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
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
/* Douglas–Peucker: toglie i vertici che si scostano meno di eps dalla corda */
function dp(p,eps){if(p.length<3)return p;const keep=new Uint8Array(p.length);keep[0]=keep[p.length-1]=1;const st=[[0,p.length-1]];while(st.length){const[a,b]=st.pop();const[ax,ay]=p[a],dx=p[b][0]-ax,dy=p[b][1]-ay,L=Math.hypot(dx,dy)||1;let md=0,mi=-1;for(let i=a+1;i<b;i++){const d=Math.abs((p[i][0]-ax)*dy-(p[i][1]-ay)*dx)/L;if(d>md){md=d;mi=i}}if(md>eps){keep[mi]=1;st.push([a,mi],[mi,b])}}return p.filter((_,i)=>keep[i])}
/* linea spostata di lato di d (positivo = a destra nel verso di marcia); prima la semplifica, così i tratti più corti dello spostamento non fanno riccioli */
function offset(p,d){p=dp(p,Math.abs(d)*1.5);return p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)];let nx=a[1]-b[1],ny=b[0]-a[0];const l=Math.hypot(nx,ny)||1;return[q[0]+nx/l*d,q[1]+ny/l*d]})}
const hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const side=i=>i.t==='r'?'gov':i.t==='f'?'ins':(i.s||(i.t==='g'||i.t==='w'?'neu':'gov'));

/* ------------------------------------------------------------ preparazione */
function prepare(svg,m,B){
 const id=svg.dataset.map,uid=id+'-'+(svg.dataset.uid||(svg.dataset.uid=Math.random().toString(36).slice(2,7)));
 const P=projector(B.c),pt=q=>P(typeof q==='string'?PLACES[q]:q);
 const items=m.it.map(i=>{
  const g={i,sd:side(i)};
  if(i.t==='z'){if(i.e){g.c=pt(i.e.slice(0,2));g.rx=i.e[2];g.ry=i.e[3];g.rot=i.e[4]||0}else g.pp=i.pg.map(pt)}
  else if(i.t==='l'||i.t==='r'){g.pp=(i.r?(self.ROUTES||{})[i.r]||[]:i.pg).map(pt);g.lp=i.lp?pt(i.lp):null}
  else if(i.t==='a'){const src=i.r?(self.ROUTES||{})[i.r]:i.p;if(!src){console.warn('percorso mancante',i.r);g.pp=[[0,0],[0,0]]}else g.pp=src.map(pt);if(i.cut)g.pp=g.pp.slice(i.cut[0]||0,i.cut[1]||undefined)}
  else if(i.t==='k'||i.t==='f')g.pp=i.p.map(pt);
  else if(i.t==='g'||i.t==='w')g.pp=i.pg.map(pt);
  else if(i.t==='b')g.bb=i.p.map(q=>[pt(q),q[2]]);
  else if(i.t==='x'||i.t==='p')g.c=pt(i.at||i.p);
  g.np=i.np?pt(i.np):null;
  const ps=[...(g.c?[g.c]:[]),...(g.pp||[]),...(g.bb||[]).map(x=>x[0]),...(g.np?[g.np]:[])];
  if(g.rx){const r=Math.max(g.rx,g.ry);g.box=[g.c[0]-r,g.c[1]-r,g.c[0]+r,g.c[1]+r]}
  else if(ps.length)g.box=[Math.min(...ps.map(p=>p[0])),Math.min(...ps.map(p=>p[1])),Math.max(...ps.map(p=>p[0])),Math.max(...ps.map(p=>p[1]))];
  return g});
 const labels=(m.lm||[]).map(key=>{const pl=PLACES[key];if(!pl){console.warn('luogo mancante',key);return null}
  return{q:P(pl),t:(m.lab&&m.lab[key])||pl[2],a:(m.anc&&m.anc[key])||pl[3]||'e',fixed:!!(m.anc&&m.anc[key])}}).filter(Boolean);
 /* fasi (per la wave 2): m.phases se c'è, altrimenti i valori di ph nell'ordine in cui compaiono */
 const phases=m.phases||[...new Set(m.it.map(i=>i.ph).filter(x=>x!=null))];
 return{id,m,B,P,uid,items,labels,phases,full:B.v.slice(),v:B.v.slice(),hl:null};
}

/* ------------------------------------------------------------ fondo (una volta) */
function drawBase(svg,A){
 const{B,uid,full:v}=A,L=B.L;
 const defs=Object.keys(COL).map(sd=>`<marker id="ah-${uid}-${sd}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:${COL[sd]}"/></marker>`).join('')
  +`<clipPath id="cp-${uid}"><rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}"/></clipPath>`
  +(B.S||[]).map((st,j)=>`<path id="sp-${uid}-${j}" d="${st.d}"/>`).join('');
 let g=`<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" class="b-land"/>`;
 for(const[key,cls]of[['roads','b-road'],['water','b-water'],['bridges','b-bridges'],['blocks','b-block'],['green','b-green'],['rail','b-rail'],['wallt','b-wallt'],['wallf','b-wall'],['bastille','b-fort']])
  if(L[key])g+=`<path d="${L[key]}" class="${cls}"/>`;
 svg.innerHTML=`<defs>${defs}</defs><g class="base" clip-path="url(#cp-${uid})">${g}</g><g class="ov"></g>`;
 svg.setAttribute('viewBox',v.join(' '));
}

/* ------------------------------------------------------------ simboli (a ogni zoom) */
function overlay(svg,A){
 const v=A.v,r=svg.getBoundingClientRect();
 const s=r.width&&r.height?Math.min(r.width/v[2],r.height/v[3]):720/v[2];   // px per metro
 const k=PXK/s,fs=(A.m.fs||20)*k,uid=A.uid,F=A.full;
 const box=[v[0],v[1],v[0]+v[2],v[1]+v[3]];
 /* nomi delle vie: al centro del tratto visibile */
 let sl='';
 (A.B.S||[]).forEach((st,j)=>{
  const p=svg.querySelector(`#sp-${CSS.escape(uid)}-${j}`);if(!p)return;
  const L=p.getTotalLength(),N=48,inV=[];
  for(let u=0;u<=N;u++){const q=p.getPointAtLength(L*u/N);inV.push(q.x>box[0]+20*k&&q.x<box[2]-20*k&&q.y>box[1]+20*k&&q.y<box[3]-20*k)}
  let best=null,run=null;for(let u=0;u<=N;u++){if(inV[u]){run=run||[u,u];run[1]=u;if(!best||run[1]-run[0]>best[1]-best[0])best=run.slice()}else run=null}
  if(!best)return;const len=(best[1]-best[0])/N*L,tw=textW(st.n,13*k);if(len<tw*1.15)return;
  const mid=(best[0]+best[1])/2/N*100;
  sl+=`<text class="b-sname h" style="font:italic ${f1(13*k)}px Spectral,serif;stroke-width:${f1(3*k)}px"><textPath href="#sp-${uid}-${j}" startOffset="${f1(mid)}%" text-anchor="middle">${esc(st.n)}</textPath></text>`});
 /* elementi */
 const z=[],ln=[],ar=[],mk=[],pts=[];const badges=[];
 /* scala grafica (in basso a sinistra) e pulsanti dello zoom (in alto a destra): zone da lasciare libere */
 const nice=[20,50,100,200,250,500,1000,2000,5000],len=nice.find(x=>x>=v[2]*0.12)||5000,lt=len>=1000?len/1000+' km':len+' m';
 const sx=v[0]+24*k,sy=v[1]+v[3]-24*k,sw=len+12*k+textW(lt,14*k)+10*k;
 const occ=[[sx-6*k,sy-26*k,sx-6*k+sw,sy+12*k],[box[2]-62*k,box[1],box[2],box[1]+212*k]];
 const ph=i=>i.ph!=null?` data-ph="${esc(i.ph)}" data-pi="${A.phases.indexOf(i.ph)}"`:'';
 for(const g of A.items){
  const i=g.i,sd=g.sd,c=COL[sd],dn=i.n?` data-n="${i.n}"`:'';
  let cands=null;
  if(i.t==='z'){const st=`fill:${c};fill-opacity:.14;stroke:${c};stroke-width:${f1(2*k)}${i.dash?`;stroke-dasharray:${f1(7*k)} ${f1(5*k)}`:''}`;
   if(g.rx){const q=g.c;z.push(`<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${g.rx}" ry="${g.ry}"${g.rot?` transform="rotate(${g.rot} ${f1(q[0])} ${f1(q[1])})"`:''} style="${st}"${dn}${ph(i)}/>`);cands=[q,[q[0],q[1]-g.ry],[q[0]+g.rx,q[1]],[q[0]-g.rx,q[1]],[q[0],q[1]+g.ry]]}
   else{const pp=g.pp;z.push(`<path d="${blob(pp)}" style="${st}"${dn}${ph(i)}/>`);cands=[[pp.reduce((a,q)=>a+q[0],0)/pp.length,pp.reduce((a,q)=>a+q[1],0)/pp.length],...pp]}}
  else if(i.t==='g'){const pp=g.pp,neu=sd==='neu';z.push(`<path d="M${pp.map(q=>f1(q[0])+','+f1(q[1])).join('L')}Z" style="fill:${neu?'var(--wall)':c};fill-opacity:${neu?.75:.45};stroke:${neu?'var(--wall)':c};stroke-width:${f1(1.2*k)}"${dn}${ph(i)}/>`);cands=[[pp.reduce((a,q)=>a+q[0],0)/pp.length,pp.reduce((a,q)=>a+q[1],0)/pp.length],...pp]}
  else if(i.t==='w'){const pp=g.pp;ln.push(`<path d="M${pp.map(q=>f1(q[0])+','+f1(q[1])).join('L')}" style="fill:none;stroke:${sd==='neu'?'var(--wall)':c};stroke-width:${f1(2.4*k)};stroke-linejoin:round${i.dash?`;stroke-dasharray:${f1(5*k)} ${f1(4*k)}`:''}"${dn}${ph(i)}/>`);cands=[0.5,0.25,0.75].map(t=>along(pp,t))}
  else if(i.t==='l'){const pp=g.pp;ln.push(`<path d="${sm(pp)}" style="fill:none;stroke:${c};stroke-width:${f1(2.6*k)};stroke-dasharray:${f1(9*k)} ${f1(6*k)}"${dn}${ph(i)}/>`);
   if(i.lab&&g.lp){const q=g.lp;ln.push(`<text x="${f1(q[0])}" y="${f1(q[1])}" text-anchor="middle" class="h"${dn}${ph(i)} style="font:600 ${f1(fs)}px ${FONT};fill:${c};stroke-width:${f1(4*k)}px">${esc(i.lab)}</text>`);occ.push([q[0]-12*k,q[1]-fs,q[0]+12*k,q[1]+4*k])}
   cands=[0.1,0.3,0.5,0.7,0.9].map(t=>along(pp,t))}
  else if(i.t==='r'){const pp=g.pp;ln.push(`<path d="${sm(pp)}" style="fill:none;stroke:var(--gov);stroke-opacity:.45;stroke-width:${f1(10*k)};stroke-linecap:round;stroke-linejoin:round"${dn}${ph(i)}/>`);cands=[0.5,0.3,0.7,0.15,0.85].map(t=>along(pp,t))}
  else if(i.t==='a'){const pp=i.o?offset(g.pp,i.o*k):g.pp;ar.push(`<path d="${sm(pp)}" marker-end="url(#ah-${uid}-${sd})" style="fill:none;stroke:${c};stroke-width:${f1(5.5*k)};stroke-linecap:round;stroke-linejoin:round${i.dash?`;stroke-dasharray:${f1(10*k)} ${f1(7*k)}`:''}"${dn}${ph(i)}/>`);cands=[.5,.4,.6,.3,.7,.2,.8,.12].map(t=>along(pp,t))}
  else if(i.t==='b'){mk.push(`<g${dn}${ph(i)}>`+g.bb.map(([q,a],j)=>`<rect x="${f1(q[0]-8*k)}" y="${f1(q[1]-2.6*k)}" width="${f1(16*k)}" height="${f1(5.2*k)}" transform="rotate(${a!=null?a:(j%2?32:-28)} ${f1(q[0])} ${f1(q[1])})" style="fill:${c};stroke:var(--land);stroke-width:${f1(k)}"/>`).join('')+'</g>');g.bb.forEach(([q])=>occ.push([q[0]-8*k,q[1]-8*k,q[0]+8*k,q[1]+8*k]));cands=g.bb.map(x=>x[0])}
  else if(i.t==='k'){mk.push(`<g${dn}${ph(i)} style="fill:${c};stroke:var(--land);stroke-width:${f1(k)}">`+g.pp.map(q=>`<rect x="${f1(q[0]-k)}" y="${f1(q[1]-3*k)}" width="${f1(13*k)}" height="${f1(5*k)}" rx="${f1(1.5*k)}"/><circle cx="${f1(q[0])}" cy="${f1(q[1]+k)}" r="${f1(5*k)}"/>`).join('')+'</g>');g.pp.forEach(q=>occ.push([q[0]-6*k,q[1]-6*k,q[0]+13*k,q[1]+6*k]));cands=g.pp}
  else if(i.t==='f'){mk.push(`<g${dn}${ph(i)}>`+g.pp.map(q=>`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(8*k)}" style="fill:var(--fire);fill-opacity:.85"/><circle cx="${f1(q[0])}" cy="${f1(q[1]+1.5*k)}" r="${f1(3.6*k)}" style="fill:#ffd43b"/>`).join('')+'</g>');g.pp.forEach(q=>occ.push([q[0]-8*k,q[1]-8*k,q[0]+8*k,q[1]+8*k]));cands=g.pp}
  else if(i.t==='x'){const q=g.c;let d='';for(let j=0;j<16;j++){const rr=j%2?5*k:12*k,a=j*Math.PI/8;d+=(j?'L':'M')+f1(q[0]+rr*Math.cos(a))+','+f1(q[1]+rr*Math.sin(a))}mk.push(`<path d="${d}Z" style="fill:${c};stroke:var(--land);stroke-width:${f1(1.5*k)}"${dn}${ph(i)}/>`);occ.push([q[0]-12*k,q[1]-12*k,q[0]+12*k,q[1]+12*k]);cands=[q]}
  else if(i.t==='p'){const q=g.c;pts.push(`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(6.5*k)}" style="fill:${c};stroke:var(--land);stroke-width:${f1(2*k)}"${dn}${ph(i)}/>`);occ.push([q[0]-7*k,q[1]-7*k,q[0]+7*k,q[1]+7*k]);cands=[q]}
  if(i.n)badges.push({g,i,sd:side(i),np:g.np,cands:cands||[],onLine:i.t==='a'||i.t==='r'||i.t==='l'});
 }
 /* collisioni */
 const r0=14*k,pad=3*k,inside=b=>b[0]>=box[0]+2*k&&b[2]<=box[2]-2*k&&b[1]>=box[1]+2*k&&b[3]<=box[3]-2*k;
 const ov=(o,b)=>Math.max(0,Math.min(o[2],b[2])-Math.max(o[0],b[0]))*Math.max(0,Math.min(o[3],b[3])-Math.max(o[1],b[1]));
 const score=b=>(inside(b)?0:1e12)+occ.reduce((a,o)=>a+ov(o,b),0);
 const best=(list,toBox)=>{let bq=null,bs=Infinity;for(const q of list){const sc=score(toBox(q));if(sc===0)return q;if(sc<bs){bs=sc;bq=q}}return bq};
 /* numeri: prima quelli fissati a mano, poi gli altri */
 const bd=[];
 const putBadge=(b,q)=>{occ.push([q[0]-r0-pad,q[1]-r0-pad,q[0]+r0+pad,q[1]+r0+pad]);bd.push(`<g class="bdg" data-n="${b.i.n}"${ph(b.i)} tabindex="-1"><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r0)}" style="fill:${COL[b.sd]};stroke:var(--land);stroke-width:${f1(2.5*k)}"/><text x="${f1(q[0])}" y="${f1(q[1]+5.6*k)}" text-anchor="middle" style="font:600 ${f1(16*k)}px ${FONT};fill:var(--land)">${b.i.n}</text></g>`)};
 badges.filter(b=>b.np).forEach(b=>putBadge(b,b.np));
 /* etichette dei luoghi: otto posizioni intorno al punto, la prima libera (anc è solo la preferita) */
 let lb='';
 for(const L of A.labels){
  const q=L.q;if(q[0]<box[0]||q[0]>box[2]||q[1]<box[1]||q[1]>box[3])continue;
  const w=textW(L.t,fs),h=fs;
  const opts={e:[q[0]+9*k,q[1]+0.35*h,'start'],w:[q[0]-9*k,q[1]+0.35*h,'end'],n:[q[0],q[1]-9*k,'middle'],s:[q[0],q[1]+9*k+0.8*h,'middle'],ne:[q[0]+6*k,q[1]-7*k,'start'],nw:[q[0]-6*k,q[1]-7*k,'end'],se:[q[0]+6*k,q[1]+6*k+0.8*h,'start'],sw:[q[0]-6*k,q[1]+6*k+0.8*h,'end']};
  const order=[L.a,...['e','w','n','s','ne','se','nw','sw'].filter(x=>x!==L.a)];
  const bb=([x,y,an])=>{const x0=an==='start'?x:an==='end'?x-w:x-w/2;return[x0-2*k,y-0.9*h,x0+w+2*k,y+0.32*h]};
  const ch=opts[best(order,o=>bb(opts[o]))];
  occ.push(bb(ch));occ.push([q[0]-4*k,q[1]-4*k,q[0]+4*k,q[1]+4*k]);
  lb+=`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(3.6*k)}" style="fill:var(--ink)"/><text x="${f1(ch[0])}" y="${f1(ch[1])}" text-anchor="${ch[2]}" class="h" style="font:400 ${f1(fs)}px ${FONT};fill:var(--ink);stroke-width:${f1(4*k)}px">${esc(L.t)}</text>`;
 }
 for(const b of badges.filter(b=>!b.np)){
  const ring=[];const o=26*k;
  for(const c of b.cands){if(!c)continue;if(b.onLine)ring.push(c);for(const[dx,dy]of[[1,-1],[1,1],[-1,-1],[-1,1],[0,-1.3],[1.3,0],[0,1.3],[-1.3,0]])ring.push([c[0]+dx*o,c[1]+dy*o])}
  if(!b.onLine&&b.i.t==='z')ring.unshift(...b.cands);
  if(!ring.length)continue;
  putBadge(b,best(ring,q=>[q[0]-r0-pad,q[1]-r0-pad,q[0]+r0+pad,q[1]+r0+pad]));
 }
 /* scala grafica e nord, nell'angolo della vista corrente */
 const sb=`<g class="scale"><rect x="${f1(sx-6*k)}" y="${f1(sy-26*k)}" width="${f1(sw)}" height="${f1(36*k)}" rx="${f1(3*k)}" style="fill:var(--land);fill-opacity:.82"/><path d="M${f1(sx)},${f1(sy-6*k)} V${f1(sy)} H${f1(sx+len)} V${f1(sy-6*k)} M${f1(sx+len/2)},${f1(sy-3.5*k)} V${f1(sy)}" style="fill:none;stroke:var(--ink);stroke-width:${f1(1.6*k)}"/><text x="${f1(sx+len+6*k)}" y="${f1(sy)}" style="font:400 ${f1(14*k)}px ${FONT};fill:var(--ink)">${lt}</text><path d="M${f1(sx+6*k)},${f1(sy-22*k)} l${f1(4*k)},${f1(10*k)} l${f1(-4*k)},${f1(-3*k)} l${f1(-4*k)},${f1(3*k)}z" style="fill:var(--ink)"/><text x="${f1(sx+16*k)}" y="${f1(sy-12*k)}" style="font:600 ${f1(12*k)}px ${FONT};fill:var(--ink)">N</text></g>`;
 svg.querySelector('g.ov').innerHTML=`<g clip-path="url(#cp-${uid})">${sl}${z.join('')}${ln.join('')}${ar.join('')}${mk.join('')}${pts.join('')}</g>${lb}${bd.join('')}${sb}`;
 if(A.hl&&performance.now()<A.hl.t)svg.querySelectorAll(`g.ov [data-n="${A.hl.n}"]`).forEach(e=>e.classList.add('hl'));
}

/* ------------------------------------------------------------ legenda, chiave, fonti */
function furniture(svg,A){
 const m=A.m,fig=svg.closest('.fig');
 const lg=fig&&fig.querySelector('[data-legend]');
 if(lg){const names={...NAME,...(m.names||{})};const sides=[...new Set(m.it.filter(i=>i.t!=='q'&&i.t!=='f').map(side))];lg.innerHTML=sides.map(sd=>`<span style="--c:${COL[sd]}">${esc(names[sd])}</span>`).join('')+(m.it.some(i=>i.t==='b')?`<span style="--c:var(--ink)">Trattini obliqui: barricate</span>`:'')}
 const ky=fig&&fig.querySelector('[data-key]');
 if(ky){
  ky.innerHTML=m.it.filter(i=>i.n&&i.x).sort((a,b)=>a.n-b.n).map(i=>`<li data-n="${i.n}"${i.ph!=null?` data-ph="${esc(i.ph)}" data-pi="${A.phases.indexOf(i.ph)}"`:''} tabindex="0" title="Mostra sulla mappa"><span class="nb" style="background:${COL[side(i)]}">${i.n}</span><span>${esc(i.x)}</span></li>`).join('');
  const go=e=>{const li=e.target.closest('li[data-n]');if(!li)return;if(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' ')return;e.preventDefault();focusItem(svg,A,+li.dataset.n)};
  ky.addEventListener('click',go);ky.addEventListener('keydown',go);
 }
 const wrap=svg.closest('.mapwrap')||svg.closest('.mapbox');
 if(wrap){let src=wrap.parentElement.querySelector('.mapsrc');if(!src){src=document.createElement('p');src.className='mapsrc';wrap.after(src)}src.textContent='Fondo: '+A.B.src+'. Geografia reale, proiezione locale; ricostruzione degli eventi: vedi testo e fonti.'}
}

/* ------------------------------------------------------------ zoom e spostamento */
const ICON={in:'<path d="M8 3v10M3 8h10"/>',out:'<path d="M3 8h10"/>',home:'<path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/>',big:'<path d="M6 2H2v4M10 2h4v4M14 10v4h-4M6 14H2v-4M2 2l4 4M14 2l-4 4M14 14l-4-4M2 14l4-4"/>',small:'<path d="M2 6h4V2M14 6h-4V2M10 14v-4h4M2 10h4v4"/>'};
const ico=n=>`<svg viewBox="0 0 16 16" aria-hidden="true">${ICON[n]}</svg>`;
function clampV(A,v){const F=A.full;let w=Math.min(F[2],Math.max(F[2]/MAXZ,v[2]));const h=w*F[3]/F[2];const cx=v[0]+v[2]/2,cy=v[1]+v[3]/2;let x=cx-w/2,y=cy-h/2;x=Math.min(F[0]+F[2]-w,Math.max(F[0],x));y=Math.min(F[1]+F[3]-h,Math.max(F[1],y));return[x,y,w,h]}
function zoomAt(A,p,f){const v=A.v;return[p[0]-(p[0]-v[0])/f,p[1]-(p[1]-v[1])/f,v[2]/f,v[3]/f]}
function toMap(svg,cx,cy){const m=svg.getScreenCTM();if(!m)return null;const p=new DOMPoint(cx,cy).matrixTransform(m.inverse());return[p.x,p.y]}
function pxPerM(svg,A){const r=svg.getBoundingClientRect();return r.width?Math.min(r.width/A.v[2],r.height/A.v[3]):1}
function apply(svg,A,v){
 A.v=clampV(A,v);svg.setAttribute('viewBox',A.v.map(f1).join(' '));
 const zoomed=A.v[2]<A.full[2]*0.999;svg.classList.toggle('zoomed',zoomed);
 if(A.ui){A.ui.out.disabled=!zoomed;A.ui.home.disabled=!zoomed;A.ui.in.disabled=A.v[2]<=A.full[2]/MAXZ*1.001}
 overlay(svg,A);
}
function tween(svg,A,to,ms=480){
 cancelAnimationFrame(A.raf);to=clampV(A,to);
 if(reduce.matches){apply(svg,A,to);return}
 const fr=A.v.slice(),t0=performance.now(),c0=[fr[0]+fr[2]/2,fr[1]+fr[3]/2],c1=[to[0]+to[2]/2,to[1]+to[3]/2];
 const step=t=>{let u=Math.min(1,(t-t0)/ms);u=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
  const w=Math.exp(Math.log(fr[2])+(Math.log(to[2])-Math.log(fr[2]))*u),h=w*fr[3]/fr[2];
  const cx=c0[0]+(c1[0]-c0[0])*u,cy=c0[1]+(c1[1]-c0[1])*u;apply(svg,A,[cx-w/2,cy-h/2,w,h]);
  if(u<1)A.raf=requestAnimationFrame(step)};
 A.raf=requestAnimationFrame(step);
}
function center(A){return[A.v[0]+A.v[2]/2,A.v[1]+A.v[3]/2]}
function focusItem(svg,A,n){
 const gs=A.items.filter(g=>g.i.n===n&&g.box);if(!gs.length)return;
 const b=[Math.min(...gs.map(g=>g.box[0])),Math.min(...gs.map(g=>g.box[1])),Math.max(...gs.map(g=>g.box[2])),Math.max(...gs.map(g=>g.box[3]))];
 const F=A.full,ar=F[3]/F[2];let w=Math.max((b[2]-b[0])*1.5,F[2]/MAXZ*1.6),h=w*ar;
 if((b[3]-b[1])*1.5>h){h=(b[3]-b[1])*1.5;w=h/ar}
 const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;
 A.hl={n,t:performance.now()+2800};
 const r=svg.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)svg.scrollIntoView({behavior:reduce.matches?'auto':'smooth',block:'center'});
 tween(svg,A,[cx-w/2,cy-h/2,w,h]);
}
function interact(svg,A){
 const box=svg.closest('.mapbox');if(!box||box.parentElement.classList.contains('mapwrap'))return;
 const wrap=document.createElement('div');wrap.className='mapwrap';box.before(wrap);wrap.append(box);
 const ctl=document.createElement('div');ctl.className='zctl';
 ctl.innerHTML=`<button type="button" data-z="in" title="Ingrandisci (+)" aria-label="Ingrandisci">${ico('in')}</button><button type="button" data-z="out" title="Riduci (−)" aria-label="Riduci" disabled>${ico('out')}</button><button type="button" data-z="home" title="Vista intera (0)" aria-label="Vista intera" disabled>${ico('home')}</button><button type="button" data-z="big" title="Schermo intero" aria-label="Schermo intero">${ico('big')}</button>`;
 const hint=document.createElement('div');hint.className='zhint';hint.textContent=/Mac|iP/.test(navigator.platform)?'⌘ + rotella o pizzico per ingrandire':'Ctrl + rotella per ingrandire';
 wrap.append(ctl,hint);
 A.ui={in:ctl.children[0],out:ctl.children[1],home:ctl.children[2],big:ctl.children[3]};
 svg.setAttribute('tabindex','0');
 if(!svg.getAttribute('aria-label'))svg.setAttribute('aria-label','Mappa. Tasti + e − per lo zoom, frecce per spostarsi, 0 per la vista intera.');
 const big=on=>{wrap.classList.toggle('big',on);document.documentElement.classList.toggle('mapbig',on);A.ui.big.innerHTML=ico(on?'small':'big');A.ui.big.title=on?'Chiudi schermo intero (Esc)':'Schermo intero';requestAnimationFrame(()=>apply(svg,A,A.v));if(on)svg.focus({preventScroll:true})};
 ctl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const z=b.dataset.z;
  if(z==='in')tween(svg,A,zoomAt(A,center(A),1.8));else if(z==='out')tween(svg,A,zoomAt(A,center(A),1/1.8));else if(z==='home')tween(svg,A,A.full);else big(!wrap.classList.contains('big'))});
 let ht=0;const showHint=()=>{hint.classList.add('on');clearTimeout(ht);ht=setTimeout(()=>hint.classList.remove('on'),1400)};
 svg.addEventListener('wheel',e=>{
  if(!(e.ctrlKey||e.metaKey||wrap.classList.contains('big'))){showHint();return}
  e.preventDefault();cancelAnimationFrame(A.raf);
  const d=Math.max(-120,Math.min(120,e.deltaMode===1?e.deltaY*33:e.deltaY));
  const p=toMap(svg,e.clientX,e.clientY);if(p)apply(svg,A,zoomAt(A,p,Math.exp(-d*0.004)))},{passive:false});
 /* Safari: pizzico sul trackpad */
 let gs=null;
 svg.addEventListener('gesturestart',e=>{e.preventDefault();gs=1});
 svg.addEventListener('gesturechange',e=>{e.preventDefault();if(!gs)return;const p=toMap(svg,e.clientX,e.clientY);if(p)apply(svg,A,zoomAt(A,p,e.scale/gs));gs=e.scale});
 svg.addEventListener('gestureend',()=>{gs=null});
 /* trascinamento e pizzico (puntatori) */
 const P=new Map();let last=null,moved=0;
 svg.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&(e.button!==0||!svg.classList.contains('zoomed')))return;
  P.set(e.pointerId,[e.clientX,e.clientY]);last=null;moved=0;
  if(P.size===2||svg.classList.contains('zoomed')){try{svg.setPointerCapture(e.pointerId)}catch(_){}}
 });
 svg.addEventListener('pointermove',e=>{
  if(!P.has(e.pointerId))return;P.set(e.pointerId,[e.clientX,e.clientY]);const a=[...P.values()];
  if(a.length===1){if(!svg.classList.contains('zoomed'))return;const c=a[0];
   if(last){const s=pxPerM(svg,A),dx=c[0]-last.c[0],dy=c[1]-last.c[1];moved+=Math.abs(dx)+Math.abs(dy);svg.classList.add('drag');cancelAnimationFrame(A.raf);apply(svg,A,[A.v[0]-dx/s,A.v[1]-dy/s,A.v[2],A.v[3]])}
   last={c,d:0}}
  else{const c=[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);
   if(last&&last.d){const f=d/last.d,s=pxPerM(svg,A),p=toMap(svg,c[0],c[1]);let nv=zoomAt(A,p,f);nv[0]-=(c[0]-last.c[0])/s/f;nv[1]-=(c[1]-last.c[1])/s/f;moved+=10;cancelAnimationFrame(A.raf);apply(svg,A,nv)}
   last={c,d}}
  e.preventDefault()});
 const up=e=>{P.delete(e.pointerId);last=null;svg.classList.remove('drag')};
 svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
 svg.addEventListener('dblclick',e=>{e.preventDefault();const p=toMap(svg,e.clientX,e.clientY);if(p)tween(svg,A,zoomAt(A,p,e.shiftKey?1/2:2),320)});
 /* clic su un numero: evidenzia la voce nella chiave */
 svg.addEventListener('click',e=>{if(moved>4)return;const b=e.target.closest('.bdg');if(!b)return;
  const li=svg.closest('.fig')?.querySelector(`[data-key] li[data-n="${b.dataset.n}"]`);if(!li)return;
  li.classList.remove('hl');void li.offsetWidth;li.classList.add('hl');setTimeout(()=>li.classList.remove('hl'),2400)});
 svg.addEventListener('keydown',e=>{
  const s=A.v[2]*0.15,k=e.key;let nv=null;
  if(k==='+'||k==='=')nv=zoomAt(A,center(A),1.5);else if(k==='-'||k==='_')nv=zoomAt(A,center(A),1/1.5);else if(k==='0')nv=A.full;
  else if(k==='ArrowLeft')nv=[A.v[0]-s,A.v[1],A.v[2],A.v[3]];else if(k==='ArrowRight')nv=[A.v[0]+s,A.v[1],A.v[2],A.v[3]];
  else if(k==='ArrowUp')nv=[A.v[0],A.v[1]-s,A.v[2],A.v[3]];else if(k==='ArrowDown')nv=[A.v[0],A.v[1]+s,A.v[2],A.v[3]];
  else if(k==='Escape'&&wrap.classList.contains('big')){big(false);return}
  if(!nv)return;if(k.startsWith('Arrow')&&!svg.classList.contains('zoomed'))return;e.preventDefault();tween(svg,A,nv,240)});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&wrap.classList.contains('big'))big(false)});
}

/* ------------------------------------------------------------ caricamento */
const cache={};
function load(id){return cache[id]||(cache[id]=fetch(`data/base/${id}.json`).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}))}
const ro='ResizeObserver' in window?new ResizeObserver(es=>es.forEach(e=>{const A=e.target._A;if(A)overlay(e.target,A)})):null;
function render(svg,m,B){
 const A=prepare(svg,m,B);svg._A=A;
 interact(svg,A);drawBase(svg,A);furniture(svg,A);apply(svg,A,A.full);
 /* su schermo stretto la tavola scorre di lato: si parte dal centro (o da m.sx, frazione 0–1) */
 const bx=svg.closest('.mapbox');if(bx&&bx.scrollWidth>bx.clientWidth+4)bx.scrollLeft=(bx.scrollWidth-bx.clientWidth)*(m.sx!=null?m.sx:.5);
 ro&&ro.observe(svg);return A;
}
async function draw(svg){
 const id=svg.dataset.map,m=MAPS[id];if(!m){console.warn('tavola mancante',id);return}
 try{const B=await load(m.base||id);await document.fonts.ready;render(svg,m,B);svg.classList.add('ready')}
 catch(e){console.error(id,e);svg.innerHTML=`<text x="20" y="40">Tavola non disponibile</text>`}
}
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);draw(e.target)}}),{rootMargin:'600px'}):null;
document.querySelectorAll('svg[data-map]').forEach(s=>io?io.observe(s):draw(s));
self.ATLAS={draw,render,projector,focusItem:(svg,n)=>svg._A&&focusItem(svg,svg._A,n),
 zoom:(svg,v)=>svg._A&&apply(svg,svg._A,v),
 phases:svg=>svg._A?svg._A.phases.slice():[],
 drawAll:()=>Promise.all([...document.querySelectorAll('svg[data-map]')].map(s=>{io&&io.unobserve(s);if(s._A){overlay(s,s._A);return 0}return draw(s)}))};
}
