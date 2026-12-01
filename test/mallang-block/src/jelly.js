// Vivid glossy jelly blocks. Each color has a unique motif so they stay distinct.
// Commercially original drawing (no third-party assets).
var INK = 'rgba(60,32,16,.92)';

function rrJ(c,x,y,w,h,r){
  r=Math.max(0.1,Math.min(r,w/2,h/2));
  c.beginPath();
  c.moveTo(x+r,y);
  c.arcTo(x+w,y,x+w,y+h,r);
  c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r);
  c.arcTo(x,y,x+w,y,r);
  c.closePath();
}
function EJ(c,x,y,rx,ry,a){c.beginPath();c.ellipse(x,y,rx,ry,a||0,0,7)}
function RGJ(c,x,y,r,st){var g=c.createRadialGradient(x,y,0,x,y,r);for(var i=0;i<st.length;i+=2)g.addColorStop(st[i],st[i+1]);return g}
function shadeHex(hex,t){
  var n=parseInt(hex.slice(1),16), r=n>>16, g=n>>8&255, b=n&255;
  function o(v){return 0|Math.max(0,Math.min(255,t>0?v+(255-v)*t:v*(1+t)))}
  return 'rgb('+o(r)+','+o(g)+','+o(b)+')';
}

// 7 vivid colors, mid tones clearly separated (pink / yellow / green / blue / purple / orange / teal)
var JELLY = [
  {id:'pink',   hi:'#FF9EBC', mid:'#FF3D7A', lo:'#C81054', motif:'heart'},
  {id:'yellow', hi:'#FFF38A', mid:'#FFD000', lo:'#E09A00', motif:'star'},
  {id:'green',  hi:'#8CFF7A', mid:'#12C84A', lo:'#008A28', motif:'leaf'},
  {id:'blue',   hi:'#8ED0FF', mid:'#1A78FF', lo:'#0050D0', motif:'bubbles'},
  {id:'purple', hi:'#D6A6FF', mid:'#9B2EFF', lo:'#6A00D0', motif:'diamond'},
  {id:'orange', hi:'#FFC266', mid:'#FF6A00', lo:'#D44500', motif:'dots'},
  {id:'teal',   hi:'#7AFFF4', mid:'#00C4B8', lo:'#007A78', motif:'wave'}
];

function drawMotif(c, typ, s){
  c.save();
  c.fillStyle='rgba(255,255,255,.92)';
  c.strokeStyle='rgba(60,32,16,.45)';
  c.lineWidth=Math.max(1, s*0.035);
  c.lineJoin='round'; c.lineCap='round';
  if(typ==='heart'){
    var k=s*0.16;
    c.beginPath();
    c.moveTo(0, k*0.7);
    c.bezierCurveTo(-k*1.15, -k*0.15, -k*0.55, -k*1.15, 0, -k*0.45);
    c.bezierCurveTo(k*0.55, -k*1.15, k*1.15, -k*0.15, 0, k*0.7);
    c.fill();
  } else if(typ==='star'){
    var R=s*0.20, r=s*0.08;
    c.beginPath();
    for(var i=0;i<5;i++){
      var a=-Math.PI/2+i*Math.PI*2/5, b=a+Math.PI/5;
      if(i===0) c.moveTo(Math.cos(a)*R, Math.sin(a)*R);
      else c.lineTo(Math.cos(a)*R, Math.sin(a)*R);
      c.lineTo(Math.cos(b)*r, Math.sin(b)*r);
    }
    c.closePath(); c.fill();
  } else if(typ==='leaf'){
    c.beginPath();
    c.moveTo(0, -s*0.20);
    c.bezierCurveTo(s*0.20, -s*0.06, s*0.16, s*0.12, 0, s*0.20);
    c.bezierCurveTo(-s*0.16, s*0.12, -s*0.20, -s*0.06, 0, -s*0.20);
    c.fill();
    c.strokeStyle='rgba(0,80,30,.45)';
    c.beginPath(); c.moveTo(0,-s*0.12); c.lineTo(0,s*0.12); c.stroke();
  } else if(typ==='bubbles'){
    c.beginPath(); c.arc(-s*0.06, s*0.02, s*0.09, 0, 7); c.fill();
    c.beginPath(); c.arc(s*0.10, -s*0.08, s*0.055, 0, 7); c.fill();
    c.beginPath(); c.arc(s*0.08, s*0.12, s*0.04, 0, 7); c.fill();
  } else if(typ==='diamond'){
    var k=s*0.16;
    c.beginPath();
    c.moveTo(0,-k); c.lineTo(k,0); c.lineTo(0,k); c.lineTo(-k,0);
    c.closePath(); c.fill();
  } else if(typ==='dots'){
    [[-s*0.08,s*0.04],[s*0.09,s*0.10],[s*0.06,-s*0.08],[-s*0.12,-s*0.08],[0,s*0.16]].forEach(function(p){
      c.beginPath(); c.arc(p[0],p[1], s*0.035, 0, 7); c.fill();
    });
  } else if(typ==='wave'){
    c.strokeStyle='rgba(255,255,255,.9)';
    c.lineWidth=Math.max(1.6, s*0.055);
    c.beginPath();
    c.moveTo(-s*0.16, s*0.04);
    c.quadraticCurveTo(-s*0.06, -s*0.10, 0, s*0.02);
    c.quadraticCurveTo(s*0.08, s*0.14, s*0.16, 0);
    c.stroke();
    c.beginPath();
    c.moveTo(-s*0.16, s*0.14);
    c.quadraticCurveTo(-s*0.04, 0.02, s*0.04, s*0.12);
    c.stroke();
  }
  c.restore();
}

// Draw one jelly cell. (x,y) top-left, s = cell size in CSS pixels.
// opt.scale (1), opt.alpha (1), opt.flash (0-1 white overlay)
function drawJelly(c, col, x, y, s, opt){
  opt=opt||{};
  var t=JELLY[col%JELLY.length];
  var sc=opt.scale==null?1:opt.scale;
  var a=opt.alpha==null?1:opt.alpha;
  if(a<=0||sc<=0) return;
  c.save();
  c.globalAlpha=a;
  c.translate(x+s/2, y+s/2);
  c.scale(sc, sc);
  c.translate(-s/2, -s/2);
  c.lineJoin='round'; c.lineCap='round';

  var pad=s*0.07;
  var bw=s-pad*2, bh=s-pad*2;
  var rad=s*0.26;

  // drop shadow
  c.fillStyle='rgba(50,30,16,.22)';
  rrJ(c, pad+s*0.04, pad+s*0.08, bw, bh, rad);
  c.fill();

  // body
  var g=c.createLinearGradient(pad, pad, pad+bw, pad+bh);
  g.addColorStop(0, t.hi);
  g.addColorStop(0.42, t.mid);
  g.addColorStop(1, t.lo);
  rrJ(c, pad, pad, bw, bh, rad);
  c.fillStyle=g;
  c.fill();

  // inner bottom shade
  c.save();
  rrJ(c, pad, pad, bw, bh, rad);
  c.clip();
  var g2=c.createLinearGradient(0, pad+bh*0.45, 0, pad+bh);
  g2.addColorStop(0,'rgba(0,0,0,0)');
  g2.addColorStop(1,'rgba(40,10,0,.22)');
  c.fillStyle=g2;
  c.fillRect(pad, pad, bw, bh);
  c.restore();

  // stroke
  rrJ(c, pad, pad, bw, bh, rad);
  c.strokeStyle=INK;
  c.lineWidth=Math.max(2.4, s*0.075);
  c.stroke();

  // gloss
  c.save();
  rrJ(c, pad, pad, bw, bh, rad);
  c.clip();
  c.fillStyle='rgba(255,255,255,.62)';
  EJ(c, pad+bw*0.32, pad+bh*0.28, bw*0.28, bh*0.16, -0.5);
  c.fill();
  c.fillStyle='rgba(255,255,255,.28)';
  EJ(c, pad+bw*0.68, pad+bh*0.62, bw*0.12, bh*0.16, 0.4);
  c.fill();
  c.restore();

  // motif
  c.save();
  c.translate(s*0.52, s*0.54);
  drawMotif(c, t.motif, s);
  c.restore();

  if(opt.flash>0){
    c.fillStyle='rgba(255,255,255,'+(0.75*opt.flash)+')';
    rrJ(c, pad, pad, bw, bh, rad);
    c.fill();
  }
  c.restore();
}

function drawJellyShape(c, col, cells, ox, oy, cell, opt){
  cells.forEach(function(p){
    drawJelly(c, col, ox+p[1]*cell, oy+p[0]*cell, cell, opt);
  });
}

if(typeof module!=='undefined') module.exports={JELLY, drawJelly, drawJellyShape, rrJ, EJ, RGJ};
