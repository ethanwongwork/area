"""Outline viewer for the review page: every glyph's points and handles, drawn from the UFO masters' real point data.

    typefaces/area-serif/.venv/bin/python docs/research/serif-typeface-2026-11-10/tools/p093_outlines.py \\
        SNAPDIR OUT.html [--base BASEDIR] [--points POINTS.json] [--embed]

SNAPDIR holds AreaSerif-Light.ufo, AreaSerif-Regular.ufo and AreaSerif-Bold.ufo. --base is an earlier snap with the
same file names, drawn as a ghost under the outline ("Earlier build under"). --points is the measurement file written
by points.py (per glyph counts and findings); by default SNAPDIR/../../O1/points.json when it exists, otherwise the
side panel shows counts only. Writes one self-contained <section id="outlines"> with its own scoped style and script,
no external requests. With --embed the section alone is written (to paste into another page); without it the section
is wrapped as a full standalone page. Read-only on the font.
"""
import argparse
import json
import os

import ufoLib2

MASTERS = ["Light", "Regular", "Bold"]
FIRST = "a e g n o s y f r t H O R S a.ss03 at section two five question".split()


def num(v):
    r = round(float(v), 1)
    return int(r) if r == int(r) else r


def read_master(path):
    """{name: [width, contours, components]}: contour = flat [x, y, code, ...] with code 0 off-curve, 1 line,
    2 curve, 3 qcurve, 5 move, +8 smooth; component = [base, dx, dy] or [base, a, b, c, d, dx, dy]."""
    f = ufoLib2.Font.open(path)
    codes = {None: 0, "line": 1, "curve": 2, "qcurve": 3, "move": 5}
    out = {}
    for g in f:
        cs = []
        for c in g:
            flat = []
            for p in c:
                flat += [num(p.x), num(p.y), codes.get(p.type, 1) + (8 if p.smooth else 0)]
            cs.append(flat)
        comps = []
        for c in g.components:
            a, b, cc, d, e, ff = c.transformation
            if (a, b, cc, d) == (1, 0, 0, 1):
                comps.append([c.baseGlyph, num(e), num(ff)])
            else:
                comps.append([c.baseGlyph, num(a), num(b), num(cc), num(d), num(e), num(ff)])
        out[g.name] = [num(g.width), cs, comps]
    order = list(f.lib.get("public.glyphOrder", []))
    order = [n for n in order if n in out] + [n for n in f.keys() if n not in set(order)]
    skip = set(f.lib.get("public.skipExportGlyphs", []))
    order = [n for n in order if n not in skip]
    uni = {g.name: g.unicodes[0] for g in f if g.unicodes}
    info = dict(upm=f.info.unitsPerEm, xHeight=f.info.xHeight, capHeight=f.info.capHeight,
                ascender=f.info.ascender, descender=f.info.descender)
    return out, order, uni, info


def slim_points(path):
    """Keep what the side panel shows: counts and findings, per glyph."""
    if not path or not os.path.exists(path):
        return None
    d = json.load(open(path))
    out = {}
    for name, g in d.get("glyphs", {}).items():
        fs = [[f["m"][0], f["k"], f["x"], f["y"], f["msg"]] for f in g.get("f", [])]
        rm = [[r["saved"], r["dev"], r["xy"]] for r in g.get("r", [])]
        out[name] = dict(m={m: [v.get("contours", 0), v.get("on", 0), v.get("off", 0), v.get("curve", 0), v.get("line", 0),
                                v.get("components", 0)] for m, v in g.get("m", {}).items()}, f=fs, r=rm, cp=g.get("cp", True))
    return out


CSS = r"""
#outlines{--bg:#fff;--fg:#1a1a1a;--mut:#6b6b6b;--line:#e4e4e4;--panel:#f6f6f6;--ink:#1a1a1a;--fill:rgba(26,26,26,.12);
 --on:#1663d6;--hd:#c2410c;--ext:#0f9d58;--met:#b9b9b9;--ghost:rgba(214,40,120,.45);--find:#d97706;
 --l:#2f7de1;--r:#1a1a1a;--b:#c43c3c;--lab:#2a2a2a;--halo:#fff;
 font:13px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;color:var(--fg);background:var(--bg);
 padding:24px 0;box-sizing:border-box}
@media (prefers-color-scheme:dark){#outlines{--bg:#0b0b0b;--fg:#ececec;--mut:#9a9a9a;--line:#262626;--panel:#141414;
 --ink:#ececec;--fill:rgba(236,236,236,.12);--on:#5aa2ff;--hd:#ff8a4c;--ext:#3ddc84;--met:#4a4a4a;--ghost:rgba(255,100,170,.5);
 --find:#fbbf24;--l:#6aa8ff;--r:#ececec;--b:#ff7a7a;--lab:#dedede;--halo:#0b0b0b}}
#outlines *{box-sizing:border-box}
#outlines h2{font-size:20px;font-weight:600;margin:0 0 4px}
#outlines .ol-sub{color:var(--mut);margin:0 0 16px;max-width:760px}
#outlines .ol-wrap{display:grid;grid-template-columns:220px minmax(0,1fr) 280px;gap:16px;align-items:start}
#outlines .ol-pick{border:1px solid var(--line);border-radius:10px;background:var(--panel);display:flex;flex-direction:column;height:720px}
#outlines .ol-pick input{margin:8px;padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--fg);font:inherit}
#outlines .ol-grid{overflow:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:0 8px 8px}
#outlines .ol-cell{border:1px solid transparent;border-radius:6px;background:var(--bg);padding:2px 2px 3px;cursor:pointer;
 display:flex;flex-direction:column;align-items:center;color:var(--fg);font:inherit;min-width:0}
#outlines .ol-cell svg{width:100%;height:44px;display:block}
#outlines .ol-cell svg path{fill:var(--ink)}
#outlines .ol-cell span{font-size:10px;color:var(--mut);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#outlines .ol-cell[aria-current=true]{border-color:var(--on)}
#outlines .ol-sep{grid-column:1/-1;height:1px;background:var(--line);margin:4px 0}
#outlines .ol-main{min-width:0}
#outlines .ol-bar{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin-bottom:8px}
#outlines .ol-bar label{display:inline-flex;gap:5px;align-items:center;cursor:pointer;white-space:nowrap}
#outlines .ol-bar select,#outlines .ol-bar button{font:inherit;color:var(--fg);background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:3px 8px}
#outlines .ol-stage{position:relative;border:1px solid var(--line);border-radius:10px;height:640px;overflow:hidden;cursor:grab;background:var(--bg);touch-action:none}
#outlines .ol-stage.drag{cursor:grabbing}
#outlines .ol-stage svg{width:100%;height:100%;display:block}
#outlines .ol-title{display:flex;gap:10px;align-items:baseline;margin:0 0 8px}
#outlines .ol-title b{font-size:16px;font-weight:600}
#outlines .ol-title span{color:var(--mut)}
#outlines .ol-side{border:1px solid var(--line);border-radius:10px;background:var(--panel);padding:12px;height:720px;overflow:auto}
#outlines .ol-side h3{font-size:12px;font-weight:600;margin:12px 0 6px;color:var(--mut)}
#outlines .ol-side h3:first-child{margin-top:0}
#outlines .ol-side table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}
#outlines .ol-side td{padding:2px 0;border-bottom:1px solid var(--line)}
#outlines .ol-side td+td{text-align:right}
#outlines .ol-side ul{margin:0;padding:0;list-style:none}
#outlines .ol-side li{padding:4px 0;border-bottom:1px solid var(--line);font-size:12px}
#outlines .ol-side li b{font-weight:600}
#outlines .ol-side li i{font-style:normal;color:var(--mut)}
#outlines .ol-legend{display:flex;flex-wrap:wrap;gap:4px 14px;color:var(--mut);font-size:12px;margin-top:8px}
#outlines .ol-legend span::before{content:"";display:inline-block;width:8px;height:8px;margin-right:5px;vertical-align:0;background:var(--c);border-radius:var(--rad,0)}
#outlines .ol-zoom{display:inline-flex;gap:6px;align-items:center}
#outlines .ol-zoom input{width:110px}
#outlines svg .ol-lab{font:10px/1 ui-monospace,SFMono-Regular,Menlo,monospace;fill:var(--lab);paint-order:stroke;stroke:var(--halo);stroke-width:3px;stroke-linejoin:round}
#outlines svg .ol-lab.h{fill:var(--hd)}
#outlines svg .ol-mlab{font:10px/1 -apple-system,system-ui,sans-serif;fill:var(--mut)}
@media (max-width:1100px){#outlines .ol-wrap{grid-template-columns:1fr}#outlines .ol-pick,#outlines .ol-side{height:auto;max-height:360px}}
"""

HTML = r"""
<section id="outlines">
<style>__CSS__</style>
<h2>Points and handles</h2>
<p class="ol-sub">Every glyph drawn from the masters' own point data: on-curve points, handles and their coordinates.
Arrow keys step through the glyphs; scroll or use the slider to zoom, drag to pan. The side panel lists the measured
counts and findings for the chosen master.</p>
<div class="ol-wrap">
 <div class="ol-pick"><input type="search" placeholder="Search name or character" aria-label="Search glyphs"><div class="ol-grid" role="listbox" aria-label="Glyphs"></div></div>
 <div class="ol-main">
  <div class="ol-title"><b></b><span></span></div>
  <div class="ol-bar">
   <label><input type="checkbox" data-t="fill" checked> Fill</label>
   <label><input type="checkbox" data-t="on" checked> On-curve points</label>
   <label><input type="checkbox" data-t="handles" checked> Handles</label>
   <label><input type="checkbox" data-t="coords"> Coordinates</label>
   <label><input type="checkbox" data-t="metrics" checked> Metrics</label>
   <label><input type="checkbox" data-t="extremes"> Extremes</label>
   <label><input type="checkbox" data-t="findings"> Findings</label>
   <label class="ol-ghostlab"><input type="checkbox" data-t="ghost"> Earlier build under</label>
   <label>Master <select data-t="master"><option>Light</option><option selected>Regular</option><option>Bold</option><option value="all">All three overlaid</option></select></label>
   <span class="ol-zoom">Zoom <input type="range" min="0" max="100" value="0" aria-label="Zoom"><button type="button" data-fit>Fit</button></span>
  </div>
  <div class="ol-stage" tabindex="0" aria-label="Glyph outline"><svg></svg></div>
  <div class="ol-legend"></div>
 </div>
 <aside class="ol-side"></aside>
</div>
<script type="application/json" class="ol-data">__DATA__</script>
<script>__JS__</script>
</section>
"""

JS = r"""
(function(){
const root=document.getElementById('outlines');
const D=JSON.parse(root.querySelector('.ol-data').textContent);
const M=['Light','Regular','Bold'];
const grid=root.querySelector('.ol-grid'),search=root.querySelector('input[type=search]');
const stage=root.querySelector('.ol-stage'),svg=stage.querySelector('svg');
const side=root.querySelector('.ol-side'),title=root.querySelector('.ol-title');
const zoomEl=root.querySelector('.ol-zoom input'),legend=root.querySelector('.ol-legend');
const NS='http://www.w3.org/2000/svg';
const st={g:D.first[0],fill:true,on:true,handles:true,coords:false,metrics:true,extremes:false,findings:false,ghost:false,master:'Regular',zoom:1,px:0,py:0};
if(!D.base){root.querySelector('.ol-ghostlab').style.display='none'}
// ---- geometry
function decompose(src,name,tr,depth){
  const g=src[name]; if(!g) return [];
  const [a,b,c,d,e,f]=tr; const out=[];
  for(const flat of g[1]){const pts=[];for(let i=0;i<flat.length;i+=3){const x=flat[i],y=flat[i+1];
    pts.push({x:a*x+c*y+e,y:b*x+d*y+f,t:flat[i+2]&7,s:!!(flat[i+2]&8),ox:x,oy:y})} out.push({pts,own:depth===0})}
  if(depth<8) for(const cp of g[2]){let t2;if(cp.length===3)t2=[1,0,0,1,cp[1],cp[2]];else t2=cp.slice(1);
    const [a2,b2,c2,d2,e2,f2]=t2;
    const nt=[a*a2+c*b2,b*a2+d*b2,a*c2+c*d2,b*c2+d*d2,a*e2+c*f2+e,b*e2+d*f2+f];
    for(const ct of decompose(src,cp[0],nt,depth+1)){ct.own=false;out.push(ct)}}
  return out;
}
function segs(pts){ // [{a:onIndexStart,b:onIndexEnd,off:[indices]}]
  const n=pts.length,on=[];pts.forEach((p,i)=>{if(p.t)on.push(i)});const out=[];
  on.forEach((i,k)=>{const pr=on[(k-1+on.length)%on.length];const off=[];let j=(pr+1)%n;while(j!==i){off.push(j);j=(j+1)%n}
    out.push({a:pr,b:i,off})});return out;
}
function pathD(cts,X,Y){
  let d='';for(const ct of cts){const p=ct.pts,n=p.length;if(!n)continue;
    const on=p.findIndex(q=>q.t);if(on<0)continue;
    d+='M'+X(p[on].x)+' '+Y(p[on].y);
    let buf=[];for(let k=1;k<=n;k++){const q=p[(on+k)%n];
      if(!q.t){buf.push(q);continue}
      if(buf.length===2)d+='C'+X(buf[0].x)+' '+Y(buf[0].y)+' '+X(buf[1].x)+' '+Y(buf[1].y)+' '+X(q.x)+' '+Y(q.y);
      else if(buf.length===1)d+='Q'+X(buf[0].x)+' '+Y(buf[0].y)+' '+X(q.x)+' '+Y(q.y);
      else d+='L'+X(q.x)+' '+Y(q.y);
      buf=[]}
    d+='Z'}
  return d;
}
function bbox(cts){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const c of cts)for(const p of c.pts){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)}return x0>x1?null:[x0,y0,x1,y1]}
function area(p){let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a.x*b.y-b.x*a.y}return s/2}
// ---- picker
const names=D.order;const firstSet=new Set(D.first);
const cells={};
function thumb(name){const g=decompose(D.m.Regular,name,[1,0,0,1,0,0],0);const w=D.m.Regular[name][0]||600;
  const asc=D.info.ascender,des=D.info.descender,h=asc-des;
  const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',`${-50} 0 ${Math.max(w,200)+100} ${h}`);
  s.setAttribute('preserveAspectRatio','xMidYMid meet');s.setAttribute('aria-hidden','true');
  const p=document.createElementNS(NS,'path');p.setAttribute('d',pathD(g,x=>Math.round(x),y=>Math.round(asc-y)));s.appendChild(p);return s}
function label(name){const u=D.uni[name];return u!==undefined?String.fromCodePoint(u):''}
const listOrder=[...D.first.filter(n=>D.m.Regular[n]),...names.filter(n=>!firstSet.has(n))];
function buildGrid(){
  listOrder.forEach((n,i)=>{if(i===D.first.length){const sep=document.createElement('div');sep.className='ol-sep';grid.appendChild(sep)}
    const b=document.createElement('button');b.type='button';b.className='ol-cell';b.dataset.n=n;b.setAttribute('role','option');
    b.title=n+(label(n)?' '+label(n):'');b.appendChild(thumb(n));const sp=document.createElement('span');sp.textContent=n;b.appendChild(sp);
    b.addEventListener('click',()=>choose(n));grid.appendChild(b);cells[n]=b});
}
function visible(){return listOrder.filter(n=>cells[n]&&cells[n].style.display!=='none')}
search.addEventListener('input',()=>{const q=search.value.trim();const ql=q.toLowerCase();
  for(const n of listOrder){const ch=label(n);const show=!q||n.toLowerCase().includes(ql)||ch===q||(D.uni[n]!==undefined&&('u+'+D.uni[n].toString(16).padStart(4,'0'))===ql);
    cells[n].style.display=show?'':'none'}
  grid.querySelectorAll('.ol-sep').forEach(s=>s.style.display=q?'none':'')});
function choose(n){if(!D.m.Regular[n])return;const prev=cells[st.g];if(prev)prev.setAttribute('aria-current','false');
  st.g=n;st.zoom=1;st.px=0;st.py=0;zoomEl.value=0;const c=cells[n];if(c){c.setAttribute('aria-current','true');c.scrollIntoView({block:'nearest'})}render()}
function step(d){const v=visible();let i=v.indexOf(st.g);if(i<0)i=0;else i=(i+d+v.length)%v.length;choose(v[i])}
// ---- toggles
root.querySelectorAll('.ol-bar [data-t]').forEach(el=>{const k=el.dataset.t;
  if(el.type==='checkbox'){el.checked=st[k];el.addEventListener('change',()=>{st[k]=el.checked;render()})}
  else{el.value=st[k];el.addEventListener('change',()=>{st[k]=el.value;render()})}});
zoomEl.addEventListener('input',()=>{st.zoom=Math.pow(2,zoomEl.value/100*4);render()});
root.querySelector('[data-fit]').addEventListener('click',()=>{st.zoom=1;st.px=0;st.py=0;zoomEl.value=0;render()});
stage.addEventListener('wheel',e=>{e.preventDefault();const r=stage.getBoundingClientRect();const mx=e.clientX-r.left,my=e.clientY-r.top;
  const z0=st.zoom,z1=Math.min(16,Math.max(1,z0*Math.exp(-e.deltaY*0.002)));const v=view();
  // keep the font point under the cursor fixed
  const fx=(mx-v.ox)/v.s,fy=(v.oy-my)/v.s;st.zoom=z1;const v2=view();st.px+=mx-(v2.ox+fx*v2.s);st.py+=my-(v2.oy-fy*v2.s);
  zoomEl.value=Math.log2(st.zoom)/4*100;render()},{passive:false});
let drag=null;
stage.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,px:st.px,py:st.py};stage.setPointerCapture(e.pointerId);stage.classList.add('drag')});
stage.addEventListener('pointermove',e=>{if(!drag)return;st.px=drag.px+e.clientX-drag.x;st.py=drag.py+e.clientY-drag.y;render()});
stage.addEventListener('pointerup',()=>{drag=null;stage.classList.remove('drag')});
root.addEventListener('keydown',e=>{if(e.target===search&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))return;
  if(e.target.tagName==='SELECT')return;
  if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();step(1)}
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();step(-1)}});
// ---- view
function view(){const r=stage.getBoundingClientRect();const W=r.width||800,H=r.height||640;
  const w=D.m.Regular[st.g][0]||600;const asc=D.info.ascender+40,des=D.info.descender-40;
  const fw=Math.max(w,300)+160,fh=asc-des;const s0=Math.min(W/fw,H/fh);const s=s0*st.zoom;
  const ox=(W-w*s)/2+st.px,oy=(H+(asc+des)*s)/2+st.py;return {W,H,s,ox,oy}}
function el(tag,attrs,parent){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);(parent||svg).appendChild(e);return e}
function txt(x,y,s,cls,anchor,parent){const t=el('text',{x,y,class:cls,'text-anchor':anchor||'start'},parent);t.textContent=s;return t}
const COL={Light:'var(--l)',Regular:'var(--r)',Bold:'var(--b)'};
function render(){
  svg.innerHTML='';const v=view();svg.setAttribute('viewBox',`0 0 ${v.W} ${v.H}`);
  const X=x=>+(v.ox+x*v.s).toFixed(2),Y=y=>+(v.oy-y*v.s).toFixed(2);
  const ms=st.master==='all'?M:[st.master];const g0=D.m.Regular[st.g];
  title.querySelector('b').textContent=st.g;const ch=label(st.g);
  title.querySelector('span').textContent=(ch?ch+'  ':'')+(D.uni[st.g]!==undefined?'U+'+D.uni[st.g].toString(16).toUpperCase().padStart(4,'0'):'');
  // metrics
  if(st.metrics){const w=(D.m[st.master==='all'?'Regular':ms[0]][st.g]||g0)[0];const lines=[['baseline',0],['x-height',D.info.xHeight],['cap height',D.info.capHeight],['ascender',D.info.ascender],['descender',D.info.descender]];
    for(const [n,y] of lines){el('line',{x1:0,x2:v.W,y1:Y(y),y2:Y(y),stroke:'var(--met)','stroke-width':1});txt(6,Y(y)-4,n+' '+y,'ol-mlab')}
    for(const x of [0,w]){el('line',{x1:X(x),x2:X(x),y1:0,y2:v.H,stroke:'var(--met)','stroke-width':1})}
    txt(X(w)+4,14,'advance '+w,'ol-mlab')}
  // ghost
  if(st.ghost&&D.base){for(const m of (st.master==='all'?['Regular']:ms)){const src=D.base[m];if(!src||!src[st.g])continue;
    el('path',{d:pathD(decompose(src,st.g,[1,0,0,1,0,0],0),X,Y),fill:'none',stroke:'var(--ghost)','stroke-width':1.5,'stroke-dasharray':'4 3'})}}
  const marks=el('g',{});
  for(const m of ms){const src=D.m[m];if(!src[st.g])continue;const cts=decompose(src,st.g,[1,0,0,1,0,0],0);
    const all=st.master==='all';const stroke=all?COL[m]:'var(--ink)';
    el('path',{d:pathD(cts,X,Y),fill:st.fill&&!all?'var(--fill)':'none',stroke,'stroke-width':all?1.25:1,'fill-rule':'nonzero'});
    const labs=(st.coords&&(!all||m==='Regular'));
    for(const ct of cts){const p=ct.pts,n=p.length;const sg=segs(p);
      // handles
      if(st.handles){for(const s of sg){if(!s.off.length)continue;const a=p[s.a],b=p[s.b];
        const h1=p[s.off[0]],h2=p[s.off[s.off.length-1]];
        el('line',{x1:X(a.x),y1:Y(a.y),x2:X(h1.x),y2:Y(h1.y),stroke:'var(--hd)','stroke-width':1},marks);
        el('line',{x1:X(b.x),y1:Y(b.y),x2:X(h2.x),y2:Y(h2.y),stroke:'var(--hd)','stroke-width':1},marks);
        for(const [h,an] of [[h1,a],[h2,b]]){el('circle',{cx:X(h.x),cy:Y(h.y),r:2.6,fill:'var(--bg)',stroke:'var(--hd)','stroke-width':1.2},marks);
          if(labs){const dx=h.x-an.x,dy=h.y-an.y;const L=Math.hypot(dx,dy)||1;const ux=dx/L,uy=dy/L;
            const tx=X(h.x)+ux*8,ty=Y(h.y)-uy*8+3;txt(tx,ty,fmt(dx)+','+fmt(dy),'ol-lab h',ux>0.3?'start':ux<-0.3?'end':'middle',marks)}}}}
      // on-curve points
      if(st.on||labs||st.extremes){const ar=area(p);
        for(let i=0;i<n;i++){const q=p[i];if(!q.t)continue;
          const pv=prevPt(p,i),nx=nextPt(p,i);
          const ext=st.extremes&&isExtreme(p,i,pv,nx);
          if(st.on||ext){const sq=!q.s,sz=sq?6:6.4;const fill=ext?'var(--ext)':'var(--bg)',stc=ext?'var(--ext)':(all?COL[m]:'var(--on)');
            if(sq)el('rect',{x:X(q.x)-sz/2,y:Y(q.y)-sz/2,width:sz,height:sz,fill,stroke:stc,'stroke-width':1.3},marks);
            else el('circle',{cx:X(q.x),cy:Y(q.y),r:sz/2,fill,stroke:stc,'stroke-width':1.3},marks)}
          if(labs){// outward: right of travel (ink is on the left in this orientation)
            const t1=unitv(pv,q),t2=unitv(q,nx);let nxv=t1[1]+t2[1],nyv=-(t1[0]+t2[0]);let L=Math.hypot(nxv,nyv);
            if(L<1e-6){nxv=t1[1];nyv=-t1[0];L=1}nxv/=L;nyv/=L;
            const tx=X(q.x)+nxv*10,ty=Y(q.y)-nyv*10+3;txt(tx,ty,fmt(q.x)+','+fmt(q.y),'ol-lab',nxv>0.3?'start':nxv<-0.3?'end':'middle',marks)}}}
    }}
  if(st.findings&&D.pts&&D.pts[st.g]){const mm=st.master==='all'?'R':st.master[0];
    for(const f of D.pts[st.g].f){if(f[0]!==mm)continue;el('circle',{cx:X(f[2]),cy:Y(f[3]),r:9,fill:'none',stroke:'var(--find)','stroke-width':1.6},marks)}
    for(const r of D.pts[st.g].r){for(const xy of r[2])el('circle',{cx:X(xy[0]),cy:Y(xy[1]),r:12,fill:'none',stroke:'var(--find)','stroke-width':1.6,'stroke-dasharray':'3 2'},marks)}}
  svg.appendChild(marks);
  panel();legendDraw();
}
function fmt(v){return Number.isInteger(v)?String(v):v.toFixed(1)}
function prevPt(p,i){const n=p.length;for(let k=1;k<n;k++){const q=p[(i-k+n)%n];if(q.x!==p[i].x||q.y!==p[i].y)return q}return p[i]}
function nextPt(p,i){const n=p.length;for(let k=1;k<n;k++){const q=p[(i+k)%n];if(q.x!==p[i].x||q.y!==p[i].y)return q}return p[i]}
function unitv(a,b){const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;return [dx/L,dy/L]}
function isExtreme(p,i,pv,nx){// a curve point whose tangent is exactly horizontal or vertical and whose neighbours lie on one side
  const q=p[i];const curveNext=!nx.t,curvePrev=!pv.t;if(!curveNext&&!curvePrev)return false;
  const n=p.length;const on=(dir)=>{for(let k=1;k<n;k++){const r=p[(i+dir*k+n*k)%n];if(r.t)return r}return q};
  const a=on(-1),b=on(1);
  const hz=(pv.y===q.y||!curvePrev)&&(nx.y===q.y||!curveNext)&&((curvePrev&&pv.y===q.y)||(curveNext&&nx.y===q.y));
  const vt=(pv.x===q.x||!curvePrev)&&(nx.x===q.x||!curveNext)&&((curvePrev&&pv.x===q.x)||(curveNext&&nx.x===q.x));
  if(hz&&((a.y<q.y&&b.y<q.y)||(a.y>q.y&&b.y>q.y)))return true;
  if(vt&&((a.x<q.x&&b.x<q.x)||(a.x>q.x&&b.x>q.x)))return true;return false}
function legendDraw(){legend.innerHTML='';const items=[];
  if(st.master==='all')items.push(['Light','var(--l)'],['Regular','var(--r)'],['Bold','var(--b)']);
  if(st.on)items.push(['Smooth point','var(--on)','50%'],['Corner point','var(--on)']);
  if(st.handles)items.push(['Handle','var(--hd)','50%']);
  if(st.extremes)items.push(['Extreme','var(--ext)']);
  if(st.findings)items.push(['Finding (dashed: removable point)','var(--find)','50%']);
  if(st.ghost&&D.base)items.push(['Earlier build','var(--ghost)']);
  for(const [t,c,r] of items){const s=document.createElement('span');s.textContent=t;s.style.setProperty('--c',c);if(r)s.style.setProperty('--rad',r);legend.appendChild(s)}}
function panel(){
  const m=st.master==='all'?'Regular':st.master;const g=D.m[m][st.g];const cts=decompose(D.m[m],st.g,[1,0,0,1,0,0],0);
  let on=0,off=0,lines=0,curves=0;for(const c of cts){for(const q of c.pts){if(q.t)on++;else off++}for(const s of segs(c.pts)){if(s.off.length)curves++;else lines++}}
  const bb=bbox(cts);const lsb=bb?bb[0]:null,rsb=bb?g[0]-bb[2]:null;
  const rows=[['Contours',cts.length],['On-curve points',on],['Off-curve points',off],['Curve segments',curves],['Line segments',lines],
    ['Advance',g[0]],['Left bearing',lsb===null?'none':fmt(+lsb.toFixed(1))],['Right bearing',rsb===null?'none':fmt(+rsb.toFixed(1))]];
  if(g[2].length)rows.push(['Components',g[2].map(c=>c[0]).join(', ')]);
  let h=`<h3>${m}${st.master==='all'?' (counts)':''}</h3><table>`+rows.map(r=>`<tr><td>${r[0]}</td><td>${esc(String(r[1]))}</td></tr>`).join('')+'</table>';
  if(g[2].length&&cts.some(c=>!c.own))h+='<p style="color:var(--mut);font-size:12px;margin:6px 0 0">Counts include the components drawn in. Findings belong to the glyph that draws each contour.</p>';
  const P=D.pts&&D.pts[st.g];
  if(P){const mm=m[0];const fs=P.f.filter(f=>f[0]===mm);
    h+=`<h3>Removable points (all three masters)</h3>`;
    if(P.r.length)h+='<ul>'+P.r.map(r=>`<li><b>${r[2].map(x=>fmt(x[0])+','+fmt(x[1])).join(' · ')}</b> <i>saves ${r[0]} points, worst deviation ${r[1]}</i></li>`).join('')+'</ul>';
    else h+='<p style="color:var(--mut);margin:0">None.</p>';
    if(!P.cp)h+='<p style="color:var(--mut);margin:4px 0 0">The masters do not match point for point here, so no removal was tested.</p>';
    h+=`<h3>Findings in ${m} (${fs.length})</h3>`;
    if(fs.length){const order={'extreme-missing':0,'smooth-not-collinear':1,'extreme-handle-tilt':2,'handle-past-intersection':3,'near-smooth-corner':4};
      fs.sort((a,b)=>(order[a[1]]??9)-(order[b[1]]??9));
      h+='<ul>'+fs.map(f=>`<li><b>${esc(f[1])}</b> at ${fmt(f[2])},${fmt(f[3])}<br><i>${esc(f[4])}</i></li>`).join('')+'</ul>'}
    else h+='<p style="color:var(--mut);margin:0">None.</p>'}
  else h+='<p style="color:var(--mut)">No measurement file was given.</p>';
  side.innerHTML=h}
function esc(s){return s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
// ---- start
buildGrid();
const hs=location.hash.startsWith('#outlines:')?location.hash.slice(10):'';
if(hs){for(const kv of hs.split(';')){const [k,val]=kv.split('=');if(k==='g')st.g=decodeURIComponent(val);
  else if(k==='master')st.master=val;else if(k in st&&typeof st[k]==='boolean')st[k]=val==='1';else if(k==='zoom')st.zoom=+val}
  root.querySelectorAll('.ol-bar [data-t]').forEach(el=>{const k=el.dataset.t;if(el.type==='checkbox')el.checked=st[k];else el.value=st[k]})}
const z=st.zoom;
choose(st.g in D.m.Regular?st.g:listOrder[0]);
if(hs&&z>1){st.zoom=z;zoomEl.value=Math.log2(z)/4*100;render()}
new ResizeObserver(()=>render()).observe(stage);
})();
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("snap")
    ap.add_argument("out")
    ap.add_argument("--base")
    ap.add_argument("--points")
    ap.add_argument("--embed", action="store_true")
    a = ap.parse_args()
    data = dict(m={}, first=[])
    order = uni = info = None
    for m in MASTERS:
        g, o, u, i = read_master(os.path.join(a.snap, f"AreaSerif-{m}.ufo"))
        data["m"][m] = g
        if m == "Regular":
            order, uni, info = o, u, i
    data["order"] = order
    data["uni"] = uni
    data["info"] = info
    data["first"] = [n for n in FIRST if n in data["m"]["Regular"]]
    if a.base:
        data["base"] = {m: read_master(os.path.join(a.base, f"AreaSerif-{m}.ufo"))[0] for m in MASTERS}
    else:
        data["base"] = None
    pts = a.points or os.path.join(os.path.dirname(os.path.abspath(a.snap.rstrip("/"))), "..", "O1", "points.json")
    data["pts"] = slim_points(pts)
    blob = json.dumps(data, separators=(",", ":"), ensure_ascii=False).replace("</", "<\\/")
    sec = HTML.replace("__CSS__", CSS.strip()).replace("__JS__", JS.strip()).replace("__DATA__", blob)
    if not a.embed:
        sec = ("<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
               "<meta name=\"color-scheme\" content=\"light dark\"><title>Points and handles</title>"
               "<style>html,body{margin:0;background:#fff}body{padding:0 24px}@media (prefers-color-scheme:dark){html,body{background:#0b0b0b}}</style></head><body>" + sec + "</body></html>\n")
    with open(a.out, "w", encoding="utf-8") as fh:
        fh.write(sec)
    print(f"wrote {a.out} ({os.path.getsize(a.out) / 1e6:.2f} MB, {len(order)} glyphs, points {'yes' if data['pts'] else 'no'})")


if __name__ == "__main__":
    main()
