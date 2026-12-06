
(() => {
  'use strict';

  // ---------- Palette ----------
  const COLORS = [
    ["Rojo", "#F44336"], ["Naranja", "#FF9800"], ["Amarillo", "#FFEB3B"], ["Verde", "#4CAF50"],
    ["Azul", "#2196F3"], ["Celeste", "#03A9F4"], ["Morado", "#9C27B0"], ["Rosa", "#E91E63"],
    ["Marr?n", "#795548"], ["Negro", "#000000"], ["Gris", "#9E9E9E"], ["Blanco", "#FFFFFF"],
  ];
  const DEFAULT_COLOR = "#2196F3";
  const TONE_COUNT = 14;

  function hexToRgb(hex) {
    const v = hex.replace('#','');
    return [parseInt(v.slice(0,2),16)/255, parseInt(v.slice(2,4),16)/255, parseInt(v.slice(4,6),16)/255];
  }
  function rgbToHex(r,g,b) {
    const c = (x) => Math.max(0, Math.min(255, Math.round(x*255))).toString(16).padStart(2,'0').toUpperCase();
    return '#' + c(r) + c(g) + c(b);
  }
  function mix(a,b,t){ return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t]; }
  function luminance(hex){ const [r,g,b]=hexToRgb(hex); return r+g+b; }

  function tonesOf(base, count=TONE_COUNT) {
    base = base.toUpperCase();
    const neutrals = {
      "#FFFFFF": [[1,1,1],[0.80,0.80,0.80]],
      "#9E9E9E": [[0.76,0.76,0.76],[0.28,0.28,0.28]],
      "#000000": [[0.24,0.24,0.24],[0,0,0]],
    };
    if (neutrals[base]) {
      const [start,end] = neutrals[base];
      const tones = [];
      for (let i=0;i<count;i++) tones.push(rgbToHex(...mix(start,end,i/(count-1))));
      if (!tones.includes(base)) {
        const target = hexToRgb(base);
        let best=0, bestD=1e9;
        tones.forEach((t,i)=>{ const d=distSq(hexToRgb(t),target); if(d<bestD){bestD=d; best=i;} });
        tones[best]=base;
      }
      return tones;
    }
    const rgb = hexToRgb(base);
    const claros=4, oscuros=count-claros-1;
    const tones=[];
    for(let p=claros;p>=1;p--) tones.push(rgbToHex(...mix(rgb,[1,1,1], p/(claros+1)*0.82)));
    tones.push(rgbToHex(...rgb));
    for(let p=1;p<=oscuros;p++) tones.push(rgbToHex(...mix(rgb,[0,0,0], p/(oscuros+1)*0.78)));
    return tones;
  }
  function distSq(a,b){ return (a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2; }
  function baseColorOf(color){
    color = (color||DEFAULT_COLOR).toUpperCase();
    for (const [,hex] of COLORS) {
      if (tonesOf(hex).map(t=>t.toUpperCase()).includes(color)) return hex;
    }
    let best=COLORS[0][1], bestD=1e9;
    for (const [,hex] of COLORS){ const d=distSq(hexToRgb(hex), hexToRgb(color)); if(d<bestD){bestD=d; best=hex;} }
    return best;
  }

  // ---------- Sizes ----------
  const SIZES = ["g1","g2","g3","g4","g5","g6","g7","g8","g9","g10"];
  const SIZE_WIDTHS = {g1:1.2,g2:2.0,g3:3.0,g4:4.2,g5:5.6,g6:7.2,g7:9.2,g8:11.5,g9:14.0,g10:17.0};
  const DEFAULT_SIZE = "g4";

  // ---------- Brushes ----------
  const BRUSHES = [
    {id:"crayon", label:"Cray?n", alpha:1, factor:1.0, style:"grano"},
    {id:"rotulador", label:"Rotulador", alpha:1, factor:1.6, style:"plano"},
    {id:"acuarela", label:"Acuarela", alpha:0.35, factor:2.0, style:"agua"},
    {id:"lapiz", label:"L?piz", alpha:0.85, factor:0.55, style:"fino"},
    {id:"pincel", label:"Pincel", alpha:0.82, factor:1.8, style:"pincel"},
    {id:"esponja", label:"Esponja", alpha:0.35, factor:2.4, style:"esponja"},
    {id:"purpurina", label:"Purpurina", alpha:0.35, factor:2.0, style:"purpurina"},
    {id:"acrilico", label:"Acr?lico", alpha:1, factor:1.9, style:"acrilico"},
    {id:"oleo", label:"?leo", alpha:0.98, factor:2.3, style:"oleo"},
    {id:"fibron", label:"Fibron", alpha:1, factor:0.8, style:"fibron"},
    {id:"marcador", label:"Marcador", alpha:0.82, factor:1.9, style:"marcador"},
    {id:"tempera", label:"T?mpera", alpha:0.96, factor:2.1, style:"tempera"},
    {id:"gouache", label:"Gouache", alpha:0.98, factor:1.9, style:"gouache"},
    {id:"pastel", label:"Pastel", alpha:0.52, factor:1.6, style:"pastel"},
    {id:"tinta", label:"Tinta", alpha:1, factor:0.65, style:"tinta"},
    {id:"borrador", label:"Borrador", alpha:1, factor:1.0, style:"borrar"},
  ];
  const BRUSH_BY_ID = Object.fromEntries(BRUSHES.map(b=>[b.id,b]));
  const DEFAULT_TOOL = "crayon";

  // ---------- Stamps ----------
  const STAMPS = [
    {id:"sello_circulo", label:"C?rculo", shape:"circulo"},
    {id:"sello_cuadrado", label:"Cuadrado", shape:"cuadrado"},
    {id:"sello_triangulo", label:"Tri?ngulo", shape:"triangulo"},
    {id:"sello_rectangulo", label:"Rect?ngulo", shape:"rectangulo"},
    {id:"sello_rombo", label:"Rombo", shape:"rombo"},
    {id:"sello_estrella", label:"Estrella", shape:"estrella"},
    {id:"sello_corazon", label:"Coraz?n", shape:"corazon"},
    {id:"sello_flor", label:"Flor", shape:"flor"},
    {id:"sello_sol", label:"Sol", shape:"sol"},
    {id:"sello_luna", label:"Luna", shape:"luna"},
    {id:"sello_nube", label:"Nube", shape:"nube"},
    {id:"sello_gota", label:"Gota", shape:"gota"},
    {id:"sello_rayo", label:"Rayo", shape:"rayo"},
    {id:"sello_arbol", label:"?rbol", shape:"arbol"},
    {id:"sello_mariposa", label:"Mariposa", shape:"mariposa"},
    {id:"sello_carita", label:"Carita", shape:"carita"},
  ];
  const STAMP_BY_ID = Object.fromEntries(STAMPS.map(s=>[s.id,s]));
  function isStamp(tool){ return !!STAMP_BY_ID[tool]; }

  // ---------- Stamp geometry ----------
  function rotatePoints(points, cx, cy, deg){
    if(!deg) return points;
    const a = deg * Math.PI/180, c=Math.cos(a), s=Math.sin(a);
    return points.map(([x,y]) => [cx + (x-cx)*c - (y-cy)*s, cy + (x-cx)*s + (y-cy)*c]);
  }
  function circlePoints(cx,cy,r,sides=28){
    const pts=[]; for(let i=0;i<sides;i++){ const t=2*Math.PI*i/sides; pts.push([cx+r*Math.cos(t), cy+r*Math.sin(t)]);} return pts;
  }
  function starPoints(cx,cy,r){
    const pts=[]; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5; const d=(i%2===0)?r:r*0.45; pts.push([cx+d*Math.cos(a), cy+d*Math.sin(a)]);} return pts;
  }
  function heartPoints(cx,cy,r){
    const scale=r/17, pts=[]; for(let i=0;i<30;i++){ const t=2*Math.PI*i/30; const x=16*Math.sin(t)**3; const y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t); pts.push([cx+x*scale, cy+y*scale]); } return pts;
  }
  function flowerPoints(cx,cy,r){
    const pts=[]; for(let i=0;i<40;i++){ const t=2*Math.PI*i/40; const d=r*(0.7+0.3*Math.cos(5*t)); pts.push([cx+d*Math.cos(t), cy+d*Math.sin(t)]);} return pts;
  }
  function squarePoints(cx,cy,r){ const rr=r*0.85; return [[cx-rr,cy-rr],[cx+rr,cy-rr],[cx+rr,cy+rr],[cx-rr,cy+rr]]; }
  function rectPoints(cx,cy,r){ const rx=r*0.95, ry=r*0.65; return [[cx-rx,cy-ry],[cx+rx,cy-ry],[cx+rx,cy+ry],[cx-rx,cy+ry]]; }
  function triPoints(cx,cy,r){ return [[cx,cy+r],[cx+r*0.9,cy-r*0.75],[cx-r*0.9,cy-r*0.75]]; }
  function diamondPoints(cx,cy,r){ return [[cx,cy+r],[cx+r*0.75,cy],[cx,cy-r],[cx-r*0.75,cy]]; }
  function sunPoints(cx,cy,r){
    const pts=[]; for(let i=0;i<24;i++){ const a=-Math.PI/2+i*Math.PI/12; const d=(i%2===0)?r:r*0.58; pts.push([cx+d*Math.cos(a), cy+d*Math.sin(a)]);} return pts;
  }
  function cloudPoints(cx,cy,r){
    const centers=[[-0.55,-0.1],[-0.2,0.2],[0.2,0.25],[0.6,0.0],[0.25,-0.25],[-0.25,-0.25]];
    const radii=[0.38,0.38,0.35,0.34,0.36,0.36];
    const pts=[]; for(let i=0;i<36;i++){ const t=2*Math.PI*i/36; const x=Math.cos(t), y=Math.sin(t); let best=0;
      for(let k=0;k<centers.length;k++){ const [ox,oy]=centers[k], rr=radii[k]; const proy=x*ox+y*oy; const extra = proy + Math.sqrt(Math.max(0.0001, proy*proy - (ox*ox+oy*oy-rr*rr))); best=Math.max(best,extra); }
      pts.push([cx+x*r*best, cy+y*r*best*0.75]); }
    return pts;
  }
  function moonPoints(cx,cy,r){
    const pts=[]; for(let i=0;i<30;i++){ const t=-Math.PI/2 + i*Math.PI/29; pts.push([cx+r*Math.cos(t), cy+r*Math.sin(t)]); }
    for(let i=0;i<30;i++){ const t=Math.PI/2 - i*Math.PI/29; pts.push([cx+r*0.55*Math.cos(t)+r*0.28, cy+r*Math.sin(t)]); }
    return pts;
  }
  function dropPoints(cx,cy,r){
    const pts=[]; for(let i=0;i<36;i++){ const t=2*Math.PI*i/36; const x=Math.sin(t), y=Math.cos(t); const narrow=0.55+0.45*((y+1)/2); pts.push([cx+x*r*narrow*0.85, cy + y*r - r*0.1]); }
    pts[0]=[cx,cy+r]; return pts;
  }
  function boltPoints(cx,cy,r){ return [[cx-r*0.1,cy+r],[cx+r*0.45,cy+r*0.1],[cx+r*0.05,cy+r*0.1],[cx+r*0.25,cy-r],[cx-r*0.35,cy-r*0.05],[cx,cy-r*0.05]]; }
  function treePoints(cx,cy,r){ return [[cx-r*0.18,cy-r],[cx+r*0.18,cy-r],[cx+r*0.18,cy-r*0.35],[cx+r*0.55,cy-r*0.35],[cx+r*0.2,cy+r*0.1],[cx+r*0.45,cy+r*0.1],[cx,cy+r],[cx-r*0.45,cy+r*0.1],[cx-r*0.2,cy+r*0.1],[cx-r*0.55,cy-r*0.35],[cx-r*0.18,cy-r*0.35]]; }
  function butterflyPoints(cx,cy,r){
    const pts=[]; for(let i=0;i<40;i++){ const t=2*Math.PI*i/40; const x=Math.sin(t)*(0.9+0.3*Math.abs(Math.sin(t))); const y=Math.cos(t)*(0.65+0.25*Math.cos(2*t)); pts.push([cx+x*r, cy+y*r]); } return pts;
  }
  function arcPoints(cx,cy,r,from,to,steps){
    const pts=[]; for(let i=0;i<steps;i++){ const t=(from+(to-from)*i/(steps-1))*Math.PI/180; pts.push([cx+r*Math.cos(t), cy+r*Math.sin(t)]); }
    for(let i=steps-2;i>0;i--){ const t=(from+(to-from)*i/(steps-1))*Math.PI/180; pts.push([cx+r*0.82*Math.cos(t), cy+r*0.82*Math.sin(t)+r*0.06]); }
    return pts;
  }
  function stampPoints(shape,cx,cy,r,angle=0){
    const map={circulo:circlePoints,cuadrado:squarePoints,triangulo:triPoints,rectangulo:rectPoints,rombo:diamondPoints,estrella:starPoints,corazon:heartPoints,flor:flowerPoints,sol:sunPoints,nube:cloudPoints,luna:moonPoints,gota:dropPoints,rayo:boltPoints,arbol:treePoints,mariposa:butterflyPoints,carita:circlePoints};
    const fn = map[shape] || circlePoints;
    return rotatePoints(fn(cx,cy,r), cx,cy,angle);
  }
  function stampDetails(shape,cx,cy,r,angle=0){
    if(shape==='carita'){
      const details=[
        circlePoints(cx-r*0.32, cy-r*0.22, r*0.12, 12),
        circlePoints(cx+r*0.32, cy-r*0.22, r*0.12, 12),
        arcPoints(cx, cy+r*0.05, r*0.45, 20, 160, 12),
      ];
      return details.map(d=>rotatePoints(d,cx,cy,angle));
    }
    return [];
  }
  function pointInPolygon(x,y,pts){
    let inside=false; for(let i=0,j=pts.length-1;i<pts.length;j=i++){
      const xi=pts[i][0], yi=pts[i][1], xj=pts[j][0], yj=pts[j][1];
      const intersect=((yi>y)!==(yj>y)) && (x < (xj-xi)*(y-yi)/((yj-yi)||1e-9)+xi);
      if(intersect) inside=!inside;
    } return inside;
  }
  function pointInStamp(shape,cx,cy,r,angle,x,y){ return pointInPolygon(x,y, stampPoints(shape,cx,cy,r,angle)); }

  // ---------- State ----------
  const state = {
    strokes: [],
    fill: null,
    color: DEFAULT_COLOR,
    baseColor: DEFAULT_COLOR,
    size: DEFAULT_SIZE,
    tool: DEFAULT_TOOL,
    stampAngle: 0,
    activePanel: 'colors',
    drawing: null, // {type:'stroke'|'erase'|'fill', ...}
    dirty: false,
  };
  const history = { undo: [], redo: [] };
  const POINTER = { active:false, id:null };

  const canvas = document.getElementById('paper');
  const wrap = document.getElementById('canvas-wrap');
  const ctx = canvas.getContext('2d');

  function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,8); }
  function cloneStroke(s){ return JSON.parse(JSON.stringify(s)); }

  function pushHistory(cmd){
    // cmd: {do, undo}
    const ok = cmd.do();
    if(ok === false) return false;
    history.undo.push(cmd);
    history.redo.length = 0;
    state.dirty = true;
    syncButtons();
    return true;
  }
  function undo(){
    if(state.drawing) return;
    const cmd = history.undo.pop();
    if(!cmd) return;
    cmd.undo();
    history.redo.push(cmd);
    state.dirty = true;
    render(); syncButtons();
  }
  function redo(){
    if(state.drawing) return;
    const cmd = history.redo.pop();
    if(!cmd) return;
    cmd.do();
    history.undo.push(cmd);
    state.dirty = true;
    render(); syncButtons();
  }
  function clearCanvas(){
    if(state.drawing) return;
    const prev = {strokes: state.strokes.map(cloneStroke), fill: state.fill};
    pushHistory({
      do(){ state.strokes = []; state.fill = null; render(); return true; },
      undo(){ state.strokes = prev.strokes.map(cloneStroke); state.fill = prev.fill; render(); return true; }
    });
  }

  // ---------- Geometry helpers ----------
  function distToSegment(px,py,x1,y1,x2,y2){
    const dx=x2-x1, dy=y2-y1;
    if(dx===0 && dy===0) return Math.hypot(px-x1, py-y1);
    let t=((px-x1)*dx + (py-y1)*dy)/(dx*dx+dy*dy);
    t=Math.max(0,Math.min(1,t));
    const cx=x1+t*dx, cy=y1+t*dy;
    return Math.hypot(px-cx, py-cy);
  }
  function strokeHit(stroke, x, y){
    if(isStamp(stroke.tool)){
      const shape = STAMP_BY_ID[stroke.tool].shape;
      const r = (SIZE_WIDTHS[stroke.size]||4.2) * 3.2;
      const p = stroke.points[0]; if(!p) return false;
      return pointInStamp(shape, p[0], p[1], r, stroke.angle||0, x, y);
    }
    const tol = (SIZE_WIDTHS[stroke.size]||4.2) / 2 + 8;
    const pts = stroke.points;
    if(!pts || pts.length===0) return false;
    if(pts.length===1) return Math.hypot(pts[0][0]-x, pts[0][1]-y) <= tol;
    for(let i=0;i<pts.length-1;i++){
      const a=pts[i], b=pts[i+1];
      if(distToSegment(x,y,a[0],a[1],b[0],b[1]) <= tol) return true;
    }
    return false;
  }
  function topStrokeAt(x,y){
    for(let i=state.strokes.length-1;i>=0;i--){
      if(strokeHit(state.strokes[i], x,y)) return state.strokes[i];
    }
    return null;
  }

  // ---------- Rendering ----------
  function resizeCanvas(){
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const w = Math.max(320, Math.floor(rect.width - 16));
    const h = Math.max(280, Math.floor(rect.height - 16));
    const displayW = w;
    const displayH = h;
    const nextW = Math.floor(displayW * dpr);
    const nextH = Math.floor(displayH * dpr);
    if(canvas.width === nextW && canvas.height === nextH) { render(); return; }
    // preserve drawing by scaling strokes? easier keep in logical coords based on canvas size; we'll store in CSS pixels of canvas.
    const oldW = canvas._lw || displayW;
    const oldH = canvas._lh || displayH;
    canvas.width = nextW;
    canvas.height = nextH;
    canvas.style.width = displayW + 'px';
    canvas.style.height = displayH + 'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    // if resized, scale existing points proportionally
    if(state.strokes.length && (oldW !== displayW || oldH !== displayH)){
      const sx = displayW / oldW, sy = displayH / oldH;
      state.strokes.forEach(s => { s.points = s.points.map(([x,y])=>[x*sx,y*sy]); });
    }
    canvas._lw = displayW; canvas._lh = displayH; canvas._dpr = dpr;
    render();
  }
  function canvasPos(e){
    const r = canvas.getBoundingClientRect();
    return [ (e.clientX - r.left) * (canvas._lw / r.width), (e.clientY - r.top) * (canvas._lh / r.height) ];
  }
  function clearBg(context=ctx, w=canvas._lw, h=canvas._lh){
    context.save();
    context.setTransform(canvas._dpr||1,0,0,canvas._dpr||1,0,0);
    context.fillStyle = state.fill || '#FFFFFF';
    context.fillRect(0,0,w,h);
    context.restore();
  }

  function drawStroke(context, stroke, options={}){
    const brush = BRUSH_BY_ID[stroke.tool] || BRUSH_BY_ID.crayon;
    if(isStamp(stroke.tool)){
      drawStamp(context, stroke, options);
      return;
    }
    const pts = stroke.points;
    if(!pts || pts.length===0) return;
    const width = (SIZE_WIDTHS[stroke.size]||4.2) * (brush.factor||1);
    const alpha = brush.alpha ?? 1;
    const color = stroke.color || '#000';
    const style = brush.style;

    const drawLine = (points, w, a, col, cap='round', dash=null, offset=[0,0]) => {
      if(points.length < 1) return;
      context.save();
      context.globalAlpha = a;
      context.strokeStyle = col;
      context.fillStyle = col;
      context.lineWidth = w;
      context.lineCap = cap;
      context.lineJoin = 'round';
      if(dash) context.setLineDash(dash);
      context.beginPath();
      context.moveTo(points[0][0]+offset[0], points[0][1]+offset[1]);
      for(let i=1;i<points.length;i++) context.lineTo(points[i][0]+offset[0], points[i][1]+offset[1]);
      if(points.length===1){ context.lineTo(points[0][0]+offset[0]+0.01, points[0][1]+offset[1]+0.01); }
      context.stroke();
      context.restore();
    };

    const rgba = (hex, a) => {
      const [r,g,b]=hexToRgb(hex); return `rgba(${Math.round(r*255)},${Math.round(g*255)},${Math.round(b*255)},${a})`;
    };
    const lighten = (hex, amt) => { const [r,g,b]=hexToRgb(hex); return rgbToHex(r+(1-r)*amt, g+(1-g)*amt, b+(1-b)*amt); };
    const darken = (hex, amt) => { const [r,g,b]=hexToRgb(hex); return rgbToHex(r*(1-amt), g*(1-amt), b*(1-amt)); };

    if(style === 'agua'){
      drawLine(pts, width*2.2, alpha*0.18, color);
      drawLine(pts, width*1.25, alpha*0.35, color);
      drawLine(pts, width, alpha, color);
      // water speckles
      for(let i=0;i<pts.length;i+=3){ const [x,y]=pts[i]; context.save(); context.globalAlpha=alpha*0.12; context.fillStyle=lighten(color,0.55); context.beginPath(); context.arc(x+((i*7)%5-2)*width*0.2, y+((i*11)%5-2)*width*0.2, width*0.25,0,Math.PI*2); context.fill(); context.restore(); }
    } else if(style === 'marcador'){
      drawLine(pts, width*1.7, alpha*0.22, color, 'square');
      drawLine(pts, width, alpha, color, 'square');
    } else if(style === 'oleo'){
      drawLine(pts, width*1.55, alpha*0.35, darken(color,0.22));
      drawLine(pts, width*1.05, alpha*0.92, color);
      drawLine(pts, width, alpha, color);
      // bristles
      drawLine(pts.map(([x,y],i)=>[x + width*0.20, y - width*0.14]), Math.max(1,width*0.22), alpha*0.28, lighten(color,0.28));
      drawLine(pts.map(([x,y],i)=>[x - width*0.14, y + width*0.1]), Math.max(1,width*0.16), alpha*0.22, darken(color,0.05));
      drawLine(pts.filter((_,i)=>i%2===0).map(([x,y],i)=>[x + width*0.08, y + width*0.05]), Math.max(1,width*0.08), alpha*0.10, lighten(color,0.55));
      drawLine(pts.map(([x,y])=>[x - width*0.24, y + width*0.08]), Math.max(1,width*0.14), 0.18, darken(color,0.25));
    } else if(style === 'acrilico'){
      drawLine(pts, width*1.25, alpha*0.20, color);
      drawLine(pts, width, alpha, color);
      drawLine(pts.map(([x,y],i)=>[x + width*0.16, y - width*0.1]), Math.max(1,width*0.16), alpha*0.22, lighten(color,0.35));
      drawLine(pts.filter((_,i)=>i%2===0).map(([x,y])=>[x-width*0.1,y+width*0.08]), Math.max(1,width*0.1), alpha*0.12, darken(color,0.05));
    } else if(style === 'pincel'){
      drawLine(pts, width*1.15, alpha*0.30, color);
      drawLine(pts, width, alpha, color);
      // bristles
      drawLine(pts.map(([x,y])=>[x+width*0.30, y-width*0.2]), Math.max(1,width*0.10), alpha*0.28, lighten(color,0.45));
      drawLine(pts.map(([x,y])=>[x-width*0.18, y+width*0.12]), Math.max(1,width*0.08), alpha*0.20, lighten(color,0.15));
      drawLine(pts.filter((_,i)=>i%2===0).map(([x,y])=>[x+width*0.05, y-width*0.04]), Math.max(1,width*0.07), alpha*0.16, darken(color,0.1));
    } else if(style === 'pastel' || style === 'tempera' || style === 'gouache' || style === 'grano'){
      const cap = (style==='gouache') ? 'square' : 'round';
      drawLine(pts, width, alpha, color, cap);
      // grain
      const grainAlpha = style==='pastel'?0.34:(style==='tempera'?0.22:(style==='gouache'?0.30:0.28));
      const step = style==='grano'?3:2;
      for(let i=0;i<pts.length;i+=step){
        const [x,y]=pts[i];
        const dx=((i*5)%3-1)*width*0.25;
        const dy=((i*7)%3-1)*width*0.25;
        context.save(); context.globalAlpha=grainAlpha; context.fillStyle=lighten(color, style==='grano'?0.35: (style==='pastel'?0.42:0.12));
        context.beginPath(); context.arc(x+dx,y+dy, Math.max(0.8,width*0.2),0,Math.PI*2); context.fill(); context.restore();
      }
      if(style==='pastel'){
        drawLine(pts, width*0.9, alpha*0.25, lighten(color,0.25));
      }
    } else if(style === 'esponja' || style === 'purpurina'){
      for(let i=0;i<pts.length;i++){
        const [x,y]=pts[i];
        const r = Math.max(1.5, width*0.55);
        const dx=((i*7)%5-2)*r*0.35;
        const dy=((i*11)%5-2)*r*0.35;
        let c = color;
        if(style==='purpurina'){
          const glitter = ['#F44336','#FF9800','#FFEB3B','#4CAF50','#2196F3','#03A9F4','#9C27B0','#E91E63'];
          c = glitter[i % glitter.length];
        }
        context.save(); context.globalAlpha=0.85; context.fillStyle=c;
        context.beginPath(); context.arc(x+dx,y+dy,r,0,Math.PI*2); context.fill(); context.restore();
      }
    } else if(style === 'fibron'){
      drawLine(pts, width, alpha, color, 'round');
      drawLine(pts.filter((_,i)=>i%2===0).map(([x,y])=>[x+width*0.08,y-width*0.05]), Math.max(1,width*0.08), alpha*0.16, lighten(color,0.55));
    } else if(style === 'tinta'){
      drawLine(pts, width, alpha, color, 'round');
    } else if(style === 'fino'){
      drawLine(pts, width, alpha, color, 'round');
    } else { // plano/default
      const cap = (style==='plano') ? 'square' : 'round';
      drawLine(pts, width, alpha, color, cap);
    }
  }

  function drawStamp(context, stroke, options={}){
    const shape = (STAMP_BY_ID[stroke.tool]||{shape:'circulo'}).shape;
    const p = stroke.points && stroke.points[0];
    if(!p) return;
    const [x,y] = p;
    const r = (SIZE_WIDTHS[stroke.size]||4.2) * 3.2;
    const angle = stroke.angle || 0;
    const color = stroke.color || '#000';
    const pts = stampPoints(shape,x,y,r,angle);
    context.save();
    context.fillStyle = color;
    context.globalAlpha = 0.95;
    context.beginPath();
    context.moveTo(pts[0][0], pts[0][1]);
    for(let i=1;i<pts.length;i++) context.lineTo(pts[i][0], pts[i][1]);
    context.closePath();
    context.fill();
    // details
    const details = stampDetails(shape,x,y,r,angle);
    for(const d of details){
      if(!d.length) continue;
      context.save();
      context.fillStyle = (shape==='carita') ? '#FFFFFF' : color;
      context.globalAlpha = 0.95;
      context.beginPath();
      context.moveTo(d[0][0], d[0][1]);
      for(let i=1;i<d.length;i++) context.lineTo(d[i][0], d[i][1]);
      context.closePath();
      context.fill();
      context.restore();
    }
    context.restore();
  }

  function render(){
    const w = canvas._lw || 300;
    const h = canvas._lh || 300;
    ctx.save();
    ctx.setTransform(canvas._dpr||1,0,0,canvas._dpr||1,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = state.fill || '#FFFFFF';
    ctx.fillRect(0,0,w,h);
    for(const stroke of state.strokes){
      drawStroke(ctx, stroke);
    }
    ctx.restore();
  }

  // ---------- Drawing actions ----------
  function setTool(tool){
    state.tool = tool;
    // update UI
    document.querySelectorAll('.tool-btn').forEach(b=>b.classList.remove('active'));
    if(tool === 'fill') document.getElementById('tool-fill').classList.add('active');
    else if(tool === 'borrador') document.getElementById('tool-eraser').classList.add('active');
    else if(isStamp(tool)) { document.getElementById('tool-stamps').classList.add('active'); }
    else { document.getElementById('tool-brushes').classList.add('active'); }
    if(BRUSH_BY_ID[tool]) document.getElementById('current-brush-label').textContent = BRUSH_BY_ID[tool].label;
    if(isStamp(tool)) showPanel('stamps');
    else if(tool === 'borrador' || BRUSH_BY_ID[tool]) showPanel('brushes');
    else if(tool === 'fill') { /* keep current panel */ }
    syncBrushSelection();
    syncStampSelection();
  }

  function beginStroke(x,y){
    if(state.tool === 'borrador'){
      const removed = eraseAt(x,y);
      state.drawing = {type:'erase', removed};
      if(removed.length){ state.dirty = true; render(); syncButtons(); }
      return;
    }
    if(state.tool === 'fill'){
      const target = topStrokeAt(x,y);
      if(target){
        const prev = target.color;
        if(prev === state.color) { state.drawing = {type:'fill', noop:true}; return; }
        pushHistory({
          do(){ target.color = state.color; render(); return true; },
          undo(){ target.color = prev; render(); return true; }
        });
      } else {
        const prev = state.fill;
        if(prev === state.color){ state.drawing = {type:'fill', noop:true}; return; }
        pushHistory({
          do(){ state.fill = state.color; render(); return true; },
          undo(){ state.fill = prev; render(); return true; }
        });
      }
      state.drawing = {type:'fill', done:true};
      return;
    }
    if(isStamp(state.tool)){
      const stroke = {tool: state.tool, color: state.color, size: state.size, points:[[x,y]], angle: state.stampAngle};
      pushHistory({
        do(){ state.strokes.push(stroke); render(); return true; },
        undo(){ const i = state.strokes.indexOf(stroke); if(i>=0) state.strokes.splice(i,1); render(); return true; }
      });
      state.drawing = {type:'stamp'};
      return;
    }
    // brush stroke
    const stroke = {tool: state.tool, color: state.color, size: state.size, points:[[x,y]]};
    state.drawing = {type:'stroke', stroke};
    state.strokes.push(stroke);
    render();
  }

  function eraseAt(x,y){
    const removed = [];
    // remove topmost first? erase any hit
    for(let i=state.strokes.length-1;i>=0;i--){
      if(strokeHit(state.strokes[i], x,y)){
        removed.push({index:i, stroke: state.strokes[i]});
        state.strokes.splice(i,1);
      }
    }
    return removed; // in descending index order
  }

  function moveStroke(x,y){
    const d = state.drawing;
    if(!d) return;
    if(d.type === 'erase'){
      const newly = eraseAt(x,y);
      if(newly.length){
        d.removed.push(...newly);
        render();
      }
      return;
    }
    if(d.type !== 'stroke') return;
    const stroke = d.stroke;
    const last = stroke.points[stroke.points.length-1];
    if(!last) { stroke.points.push([x,y]); render(); return; }
    // smoothing
    const nx = (last[0] + x) / 2;
    const ny = (last[1] + y) / 2;
    const dx = nx-last[0], dy = ny-last[1];
    if(dx*dx+dy*dy < 0.5) return; // skip tiny moves
    stroke.points.push([nx,ny]);
    render();
  }

  function endStroke(){
    const d = state.drawing;
    if(!d) return;
    if(d.type === 'stroke'){
      const stroke = d.stroke;
      if(stroke.points.length === 1){
        const [x,y]=stroke.points[0]; stroke.points.push([x+0.01,y+0.01]);
      }
      // We already pushed stroke to canvas for live drawing; register history command.
      // Remove it now and let command re-do it to keep history consistent.
      const idx = state.strokes.indexOf(stroke);
      if(idx>=0) state.strokes.splice(idx,1);
      const cmd = {
        do(){ if(!state.strokes.includes(stroke)) state.strokes.push(stroke); render(); return true; },
        undo(){ const i = state.strokes.indexOf(stroke); if(i>=0) state.strokes.splice(i,1); render(); return true; }
      };
      // execute do() to re-add
      cmd.do();
      history.undo.push(cmd);
      history.redo.length = 0;
      state.dirty = true;
      syncButtons();
    } else if(d.type === 'erase'){
      if(d.removed.length){
        // removed are in order of removal (descending indices at time of removal). For undo we need to restore.
        // Build a command. We'll store copies.
        const removed = d.removed.map(r => ({index:r.index, stroke:r.stroke})).reverse();
        // The strokes were already removed during drag. Register command whose do() removes them and undo() restores.
        // But they are currently absent. So command should represent current state.
        const cmd = {
          do(){
            // remove by identity
            for(const item of [...removed].reverse()){
              const i = state.strokes.indexOf(item.stroke);
              if(i>=0) state.strokes.splice(i,1);
            }
            render(); return true;
          },
          undo(){
            // restore in ascending index order
            const sorted = [...removed].sort((a,b)=>a.index-b.index);
            for(const item of sorted){
              const i = Math.min(item.index, state.strokes.length);
              if(!state.strokes.includes(item.stroke)) state.strokes.splice(i,0,item.stroke);
            }
            render(); return true;
          }
        };
        history.undo.push(cmd);
        history.redo.length = 0;
        state.dirty = true;
        syncButtons();
      }
    }
    state.drawing = null;
  }

  // ---------- UI ----------
  function $(id){ return document.getElementById(id); }
  function syncButtons(){
    $('btn-undo').disabled = history.undo.length === 0;
    $('btn-redo').disabled = history.redo.length === 0;
    $('btn-undo').style.opacity = history.undo.length? '1':'0.45';
    $('btn-redo').style.opacity = history.redo.length? '1':'0.45';
  }

  function buildColors(){
    const base = $('base-colors');
    base.innerHTML = '';
    COLORS.forEach(([name,hex]) => {
      const b = document.createElement('button');
      b.className = 'color-btn';
      b.style.background = hex;
      b.textContent = name;
      b.style.color = (luminance(hex) > 1.6) ? '#222' : '#fff';
      b.addEventListener('click', () => {
        state.baseColor = hex;
        state.color = hex;
        renderTones();
        syncColorSelection();
        updateSwatch();
      });
      base.appendChild(b);
    });
    renderTones();
    syncColorSelection();
  }
  function renderTones(){
    const row = $('tones-row');
    row.innerHTML = '';
    const tones = tonesOf(state.baseColor);
    tones.forEach(t => {
      const b = document.createElement('button');
      b.className = 'tone-btn';
      b.style.background = t;
      b.title = '';
      b.addEventListener('click', () => {
        state.color = t;
        syncColorSelection();
        updateSwatch();
      });
      row.appendChild(b);
    });
    syncColorSelection();
  }
  function syncColorSelection(){
    const baseBtns = $('base-colors').querySelectorAll('.color-btn');
    COLORS.forEach(([,hex], i) => {
      baseBtns[i].classList.toggle('selected', hex.toUpperCase() === state.baseColor.toUpperCase());
    });
    const toneBtns = $('tones-row').querySelectorAll('.tone-btn');
    const tones = tonesOf(state.baseColor);
    toneBtns.forEach((b,i) => b.classList.toggle('selected', tones[i].toUpperCase() === state.color.toUpperCase()));
  }
  function updateSwatch(){
    $('current-color-swatch').style.background = state.color;
    renderStampPreview();
  }

  function buildSizeRow(containerId, onPick){
    const row = $(containerId);
    row.innerHTML = '';
    SIZES.forEach((size, idx) => {
      const b = document.createElement('button');
      b.className = 'size-btn';
      b.dataset.size = size;
      const dot = document.createElement('span');
      dot.className = 'dot';
      const d = 4 + idx * 2.2;
      dot.style.width = d+'px';
      dot.style.height = d+'px';
      b.appendChild(dot);
      b.addEventListener('click', () => { onPick(size); });
      row.appendChild(b);
    });
  }
  function syncSizeRows(){
    document.querySelectorAll('.size-btn').forEach(b => {
      b.classList.toggle('selected', b.dataset.size === state.size);
    });
  }
  function setSize(size){
    state.size = size;
    syncSizeRows();
    renderStampPreview();
  }

  function buildBrushes(){
    const grid = $('brush-grid');
    grid.innerHTML = '';
    BRUSHES.forEach(brush => {
      const b = document.createElement('button');
      b.className = 'brush-btn';
      b.textContent = brush.label;
      b.dataset.tool = brush.id;
      b.addEventListener('click', () => {
        setTool(brush.id);
        showPanel('brushes');
      });
      grid.appendChild(b);
    });
    syncBrushSelection();
  }
  function syncBrushSelection(){
    document.querySelectorAll('.brush-btn').forEach(b => {
      b.classList.toggle('selected', b.dataset.tool === state.tool);
    });
  }

  function buildStamps(){
    const grid = $('stamp-grid');
    grid.innerHTML = '';
    STAMPS.forEach(st => {
      const b = document.createElement('button');
      b.className = 'stamp-btn';
      b.textContent = st.label;
      b.dataset.tool = st.id;
      b.addEventListener('click', () => {
        state.tool = st.id;
        setTool(st.id);
        renderStampPreview();
        syncStampSelection();
        showPanel('stamps');
      });
      grid.appendChild(b);
    });
    syncStampSelection();
  }
  function syncStampSelection(){
    document.querySelectorAll('.stamp-btn').forEach(b => b.classList.toggle('selected', b.dataset.tool === state.tool));
  }

  function showPanel(name){
    state.activePanel = name;
    ['colors','brushes','stamps'].forEach(p => {
      $('panel-'+p).classList.toggle('hidden', p !== name);
    });
    document.querySelectorAll('.tool-btn[data-panel]').forEach(b => {
      b.classList.toggle('active', b.dataset.panel === name && !['fill','borrador'].includes(state.tool));
    });
    // keep fill/eraser active state
    if(state.tool === 'fill'){
      document.getElementById('tool-fill').classList.add('active');
      document.getElementById('tool-eraser').classList.remove('active');
      document.querySelectorAll('.tool-btn[data-panel]').forEach(b=>b.classList.remove('active'));
    } else if(state.tool === 'borrador'){
      document.getElementById('tool-eraser').classList.add('active');
      document.getElementById('tool-fill').classList.remove('active');
      document.querySelectorAll('.tool-btn[data-panel]').forEach(b=>b.classList.remove('active'));
    } else {
      document.getElementById('tool-fill').classList.remove('active');
      document.getElementById('tool-eraser').classList.remove('active');
    }
  }

  function currentStampShape(){
    const st = STAMP_BY_ID[state.tool];
    return st ? st.shape : 'estrella';
  }
  function renderStampPreview(){
    const c = $('stamp-preview');
    const pctx = c.getContext('2d');
    const w=c.width, h=c.height;
    pctx.clearRect(0,0,w,h);
    pctx.fillStyle = '#FAFAFA';
    pctx.fillRect(0,0,w,h);
    const shape = currentStampShape();
    const r = (SIZE_WIDTHS[state.size]||4.2) * 2.2;
    const pts = stampPoints(shape, w/2, h/2, r, state.stampAngle);
    pctx.save();
    pctx.fillStyle = state.color;
    pctx.globalAlpha = 0.95;
    pctx.beginPath();
    pctx.moveTo(pts[0][0], pts[0][1]);
    for(let i=1;i<pts.length;i++) pctx.lineTo(pts[i][0], pts[i][1]);
    pctx.closePath(); pctx.fill();
    const details = stampDetails(shape, w/2, h/2, r, state.stampAngle);
    for(const d of details){
      pctx.save();
      pctx.fillStyle = (shape==='carita') ? '#FFFFFF' : state.color;
      pctx.beginPath(); pctx.moveTo(d[0][0], d[0][1]);
      for(let i=1;i<d.length;i++) pctx.lineTo(d[i][0], d[i][1]);
      pctx.closePath(); pctx.fill(); pctx.restore();
    }
    pctx.restore();
    // rotate button arrow
    const arrows = ['?','?','?','?','?','?','?','?'];
    const idx = ((state.stampAngle/45)%8+8)%8;
    $('btn-rotate-stamp').textContent = 'Girar ' + arrows[idx];
  }

  function rotateStamp(){
    state.stampAngle = (state.stampAngle + 45) % 360;
    renderStampPreview();
  }

  // ---------- Modal / confirm ----------
  function askConfirm(text){
    return new Promise(resolve => {
      const modal = $('modal');
      $('modal-text').textContent = text;
      modal.classList.remove('hidden');
      const cleanup = (val) => {
        modal.classList.add('hidden');
        ok.removeEventListener('click', onOk);
        cancel.removeEventListener('click', onCancel);
        modal.removeEventListener('click', onBg);
        resolve(val);
      };
      const ok = $('modal-ok');
      const cancel = $('modal-cancel');
      const onOk = () => cleanup(true);
      const onCancel = () => cleanup(false);
      const onBg = (e) => { if(e.target === modal) cleanup(false); };
      ok.addEventListener('click', onOk);
      cancel.addEventListener('click', onCancel);
      modal.addEventListener('click', onBg);
    });
  }

  // ---------- Save / Gallery (localStorage) ----------
  const STORAGE_KEY = 'dibujo_kids_gallery_v1';
  function loadGallery(){
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch { return []; }
  }
  function saveGallery(list){
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }
    catch(e){ alert('No se pudo guardar en este navegador.'); }
  }
  function snapshotData(){
    return {
      id: uid(),
      createdAt: new Date().toISOString(),
      width: canvas._lw,
      height: canvas._lh,
      fill: state.fill,
      strokes: state.strokes.map(cloneStroke),
    };
  }
  function dataToThumb(data){
    const c = document.createElement('canvas');
    const w = 320, h = Math.max(180, Math.round(320 * (data.height/data.width)));
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.fillStyle = data.fill || '#FFFFFF';
    x.fillRect(0,0,w,h);
    const sx = w / data.width, sy = h / data.height;
    x.save();
    x.scale(sx, sy);
    for(const stroke of data.strokes){ drawStroke(x, stroke); }
    x.restore();
    return c.toDataURL('image/png');
  }
  function saveCurrent(){
    const data = snapshotData();
    data.thumb = dataToThumb(data);
    const list = loadGallery();
    list.unshift({id:data.id, createdAt:data.createdAt, thumb:data.thumb, data});
    saveGallery(list.slice(0,30)); // keep it small
    state.dirty = false;
    flashButton($('btn-save'));
  }
  function flashButton(btn){
    const old = btn.style.background;
    btn.style.background = '#DFF7DF';
    setTimeout(()=>{ btn.style.background = old; }, 300);
  }
  function openGallery(){
    renderGallery();
    $('gallery').classList.remove('hidden');
  }
  function closeGallery(){ $('gallery').classList.add('hidden'); }
  function renderGallery(){
    const list = loadGallery();
    const cont = $('gallery-list');
    cont.innerHTML = '';
    if(!list.length){
      cont.innerHTML = '<div style="padding:12px;color:#666;">Todav?a no hay dibujos guardados.</div>';
      return;
    }
    list.forEach(item => {
      const card = document.createElement('div');
      card.className = 'gallery-item';
      const img = document.createElement('img');
      img.src = item.thumb;
      img.alt = 'Dibujo guardado';
      const row = document.createElement('div');
      row.className = 'row';
      const open = document.createElement('button');
      open.className = 'modal-btn ok';
      open.textContent = 'Abrir';
      open.addEventListener('click', async () => {
        if(state.dirty && state.strokes.length){
          const ok = await askConfirm('?Abrir este dibujo?');
          if(!ok) return;
        }
        loadDrawing(item.data);
        closeGallery();
      });
      const del = document.createElement('button');
      del.className = 'modal-btn';
      del.textContent = 'Borrar';
      del.addEventListener('click', async () => {
        const ok = await askConfirm('?Borrar este dibujo?');
        if(!ok) return;
        const next = loadGallery().filter(x => x.id !== item.id);
        saveGallery(next);
        renderGallery();
      });
      row.appendChild(open); row.appendChild(del);
      card.appendChild(img); card.appendChild(row);
      cont.appendChild(card);
    });
  }
  function loadDrawing(data){
    state.fill = data.fill || null;
    // scale to current canvas size
    const sx = (canvas._lw || data.width) / (data.width || canvas._lw || 1);
    const sy = (canvas._lh || data.height) / (data.height || canvas._lh || 1);
    state.strokes = (data.strokes||[]).map(s => {
      const copy = cloneStroke(s);
      copy.points = (copy.points||[]).map(([x,y])=>[x*sx,y*sy]);
      return copy;
    });
    history.undo.length = 0;
    history.redo.length = 0;
    state.dirty = false;
    render();
    syncButtons();
  }

  function exportPNG(){
    // export at current canvas resolution
    const link = document.createElement('a');
    link.download = 'dibujo-kids.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  // ---------- Events ----------
  function onPointerDown(e){
    if(e.button !== undefined && e.button !== 0) return;
    if(POINTER.active) return; // single finger/mouse
    const [x,y] = canvasPos(e);
    POINTER.active = true; POINTER.id = e.pointerId;
    canvas.setPointerCapture(e.pointerId);
    beginStroke(x,y);
    e.preventDefault();
  }
  function onPointerMove(e){
    if(!POINTER.active || e.pointerId !== POINTER.id) return;
    const [x,y] = canvasPos(e);
    moveStroke(x,y);
    e.preventDefault();
  }
  function onPointerUp(e){
    if(!POINTER.active || e.pointerId !== POINTER.id) return;
    POINTER.active = false; POINTER.id = null;
    endStroke();
    e.preventDefault();
  }

  function bindEvents(){
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', (e)=>{ if(POINTER.active && e.pointerId===POINTER.id) onPointerUp(e); });

    $('btn-undo').addEventListener('click', undo);
    $('btn-redo').addEventListener('click', redo);
    $('btn-clear').addEventListener('click', async () => {
      const ok = await askConfirm('?Borrar todo el dibujo?');
      if(ok) clearCanvas();
    });
    $('btn-save').addEventListener('click', saveCurrent);
    $('btn-gallery').addEventListener('click', openGallery);
    $('btn-export').addEventListener('click', exportPNG);
    $('gallery-close').addEventListener('click', closeGallery);
    $('gallery').addEventListener('click', (e)=>{ if(e.target === $('gallery')) closeGallery(); });

    document.querySelectorAll('.tool-btn[data-panel]').forEach(btn => {
      btn.addEventListener('click', () => {
        showPanel(btn.dataset.panel);
        if(btn.dataset.panel === 'brushes' && !BRUSH_BY_ID[state.tool] && state.tool !== 'borrador') setTool('crayon');
        if(btn.dataset.panel === 'colors') { /* keep tool */ }
        if(btn.dataset.panel === 'stamps' && !isStamp(state.tool)) { setTool('sello_estrella'); renderStampPreview(); syncStampSelection(); }
      });
    });
    $('tool-fill').addEventListener('click', () => { setTool('fill'); showPanel(state.activePanel); });
    $('tool-eraser').addEventListener('click', () => { setTool('borrador'); showPanel('brushes'); });

    $('btn-rotate-stamp').addEventListener('click', rotateStamp);

    window.addEventListener('resize', () => { resizeCanvas(); });
  }

  function init(){
    buildColors();
    buildSizeRow('color-sizes', setSize);
    buildSizeRow('brush-sizes', setSize);
    buildSizeRow('stamp-sizes', setSize);
    buildBrushes();
    buildStamps();
    syncSizeRows();
    updateSwatch();
    bindEvents();
    resizeCanvas();
    setTool(DEFAULT_TOOL);
    showPanel('colors');
    renderStampPreview();
    syncButtons();
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
