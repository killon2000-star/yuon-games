// 말랑 팡팡 — 채도 높은 블록. 색과 실루엣으로 바로 구별.
// 귤=주황 원, 유자=노란 레몬, 꽃=분홍 꽃, 젤리=보라 네모, 잎=초록 잎, 베리=파란 물방울.
var INK = 'rgba(60,32,16,.92)';
function rr2(c,x,y,w,h,r){r=Math.max(0.1,r);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function E2(c,x,y,rx,ry,a){c.beginPath();c.ellipse(x,y,rx,ry,a||0,0,7)}
function RG2(c,x,y,r,st){var g=c.createRadialGradient(x,y,0,x,y,r);for(var i=0;i<st.length;i+=2)g.addColorStop(st[i],st[i+1]);return g}

var BLOCKS = {
  guk:    {name:'귤',   hi:'#FFC266', mid:'#FF6A00', lo:'#D44500', shape:'circle'},
  yuza:   {name:'유자', hi:'#FFF066', mid:'#FFD000', lo:'#E0A000', shape:'lemon'},
  flower: {name:'꽃',   hi:'#FF9AC4', mid:'#FF2D7B', lo:'#C40054', shape:'flower'},
  jelly:  {name:'젤리', hi:'#D29BFF', mid:'#9B2EFF', lo:'#6A00D0', shape:'square'},
  leaf:   {name:'잎',   hi:'#7CFF6E', mid:'#00C844', lo:'#008A28', shape:'leaf'},
  berry:  {name:'베리', hi:'#7EC8FF', mid:'#157CFF', lo:'#0050D0', shape:'drop'}
};
var BLOCK_ORDER = ['guk','yuza','flower','jelly','leaf','berry'];

// 점을 각 a만큼 회전시켜 패스에 넣는다. pathShape는 변환을 남기지 않는다.
function rotPt(x,y,a){return [x*Math.cos(a)-y*Math.sin(a), x*Math.sin(a)+y*Math.cos(a)]}
function moveR(c,x,y,a){var p=rotPt(x,y,a);c.moveTo(p[0],p[1])}
function bezierR(c,x1,y1,x2,y2,x3,y3,a){
  var p1=rotPt(x1,y1,a),p2=rotPt(x2,y2,a),p3=rotPt(x3,y3,a);
  c.bezierCurveTo(p1[0],p1[1],p2[0],p2[1],p3[0],p3[1]);
}

// 실루엣만 패스로. 원점 기준, s는 칸 크기.
function pathShape(c, typ, s){
  var k = s * 0.46;
  if(typ==='guk'){
    c.beginPath(); c.arc(0, s*0.02, k, 0, 7);
  } else if(typ==='yuza'){
    // 양 끝이 뾰족한 레몬(살짝 기울임)
    var a=-0.35;
    c.beginPath();
    moveR(c, 0, -k*1.08, a);
    bezierR(c, k*0.92, -k*0.55, k*0.92, k*0.55, 0, k*1.08, a);
    bezierR(c, -k*0.92, k*0.55, -k*0.92, -k*0.55, 0, -k*1.08, a);
    c.closePath();
  } else if(typ==='flower'){
    c.beginPath();
    var pr = s*0.20, d = s*0.20;
    for(var i=0;i<5;i++){
      var ang = -Math.PI/2 + i*Math.PI*2/5;
      var cx = Math.cos(ang)*d, cy = Math.sin(ang)*d;
      c.moveTo(cx+pr, cy); c.arc(cx, cy, pr, 0, 7);
    }
    c.moveTo(s*0.16, 0); c.arc(0, 0, s*0.16, 0, 7);
  } else if(typ==='jelly'){
    rr2(c, -k, -k, k*2, k*2, s*0.12);
  } else if(typ==='leaf'){
    var a=-0.5;
    c.beginPath();
    moveR(c, 0, -k*1.08, a);
    bezierR(c, k*1.05, -k*0.25, k*0.7, k*0.55, 0, k*1.05, a);
    bezierR(c, -k*0.55, k*0.35, -k*0.95, -k*0.2, 0, -k*1.08, a);
    c.closePath();
  } else if(typ==='berry'){
    // 위가 뾰족한 물방울
    c.beginPath();
    c.moveTo(0, -k*1.12);
    c.bezierCurveTo(k*1.05, -k*0.15, k*0.95, k*0.7, 0, k*1.0);
    c.bezierCurveTo(-k*0.95, k*0.7, -k*1.05, -k*0.15, 0, -k*1.12);
    c.closePath();
  } else {
    c.beginPath(); c.arc(0, 0, k, 0, 7);
  }
}

function drawIcon(c, typ, s){
  var t = BLOCKS[typ] || BLOCKS.guk;
  c.lineJoin = c.lineCap = 'round';
  // 그림자
  c.save();
  c.translate(0, s*0.06);
  c.fillStyle = 'rgba(50,30,16,.28)';
  pathShape(c, typ, s);
  c.fill();
  c.restore();

  // 본 채우기
  var g = RG2(c, -s*0.16, -s*0.2, s*0.7, [0, t.hi, 0.38, t.mid, 1, t.lo]);
  pathShape(c, typ, s);
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = Math.max(2.6, s*0.07);
  pathShape(c, typ, s);
  c.stroke();

  // 광택
  c.save();
  pathShape(c, typ, s);
  c.clip();
  c.fillStyle = 'rgba(255,255,255,.55)';
  if(typ==='jelly'){
    rr2(c, -s*0.28, -s*0.32, s*0.36, s*0.22, s*0.1); c.fill();
    c.fillStyle = 'rgba(255,255,255,.28)';
    rr2(c, s*0.08, s*0.04, s*0.18, s*0.22, s*0.08); c.fill();
  } else {
    E2(c, -s*0.12, -s*0.16, s*0.16, s*0.10, -0.5); c.fill();
    c.fillStyle = 'rgba(255,255,255,.22)';
    E2(c, s*0.10, s*0.08, s*0.07, s*0.09, 0.3); c.fill();
  }
  c.restore();

  // 타입별 디테일 (실루엣은 유지)
  c.save();
  pathShape(c, typ, s);
  c.clip();
  if(typ==='guk'){
    c.fillStyle = 'rgba(160,50,0,.28)';
    [[-s*0.1,s*0.1],[s*0.12,s*0.14],[s*0.08,-s*0.02],[-s*0.16,s*0.0],[0,s*0.2]].forEach(function(p){
      c.beginPath(); c.arc(p[0],p[1], s*0.03, 0, 7); c.fill();
    });
  } else if(typ==='yuza'){
    c.fillStyle = 'rgba(200,130,0,.28)';
    [[-s*0.08,s*0.06],[s*0.1,s*0.12],[0,s*0.2],[s*0.12,-s*0.04],[-s*0.14,-s*0.08]].forEach(function(p){
      c.beginPath(); c.arc(p[0],p[1], s*0.035, 0, 7); c.fill();
    });
  } else if(typ==='leaf'){
    c.strokeStyle = 'rgba(40,80,20,.55)';
    c.lineWidth = Math.max(1.6, s*0.04);
    var a=-0.5, p;
    c.beginPath();
    p=rotPt(0,-s*0.36,a); c.moveTo(p[0],p[1]); p=rotPt(0,s*0.36,a); c.lineTo(p[0],p[1]);
    p=rotPt(0,-s*0.08,a); c.moveTo(p[0],p[1]);
    var q=rotPt(s*0.16,0,a), r=rotPt(s*0.18,s*0.1,a);
    c.quadraticCurveTo(q[0],q[1],r[0],r[1]);
    p=rotPt(0,s*0.08,a); c.moveTo(p[0],p[1]);
    q=rotPt(-s*0.14,s*0.12,a); r=rotPt(-s*0.16,s*0.2,a);
    c.quadraticCurveTo(q[0],q[1],r[0],r[1]);
    c.stroke();
  }
  c.restore();

  // 클립 밖 디테일: 귤 꼭지, 유자 잎, 꽃 중심
  if(typ==='guk'){
    c.fillStyle = RG2(c, 0, -s*0.4, s*0.12, [0,'#B6F56A',1,'#1AA040']);
    c.strokeStyle = INK; c.lineWidth = Math.max(1.4, s*0.03);
    E2(c, s*0.02, -s*0.44, s*0.11, s*0.055, 0.45); c.fill(); c.stroke();
  } else if(typ==='yuza'){
    c.fillStyle = RG2(c, s*0.2, -s*0.32, s*0.2, [0,'#B6F56A',1,'#1AA040']);
    c.strokeStyle = INK; c.lineWidth = Math.max(1.5, s*0.032);
    E2(c, s*0.26, -s*0.30, s*0.16, s*0.08, 0.55); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(s*0.16, -s*0.34); c.lineTo(s*0.34, -s*0.24); c.stroke();
  } else if(typ==='flower'){
    c.fillStyle = RG2(c, -s*0.04, -s*0.04, s*0.18, [0,'#FFE566',.55,'#FFC400',1,'#E09000']);
    c.strokeStyle = INK; c.lineWidth = Math.max(1.6, s*0.035);
    c.beginPath(); c.arc(0, 0, s*0.13, 0, 7); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)';
    E2(c, -s*0.04, -s*0.04, s*0.05, s*0.035, -0.4); c.fill();
  }
}

function drawStripes(c, typ, s, dir){
  c.save();
  pathShape(c, typ, s);
  c.clip();
  c.strokeStyle = 'rgba(255,255,255,.82)';
  c.lineWidth = Math.max(3.2, s*0.085);
  var i;
  if(dir==='v'){
    for(i=-s;i<s;i+=s*0.2){c.beginPath();c.moveTo(i,-s);c.lineTo(i,s);c.stroke()}
  } else {
    for(i=-s;i<s;i+=s*0.2){c.beginPath();c.moveTo(-s,i);c.lineTo(s,i);c.stroke()}
  }
  c.restore();
  // 작은 화살 배지
  c.save();
  c.translate(s*0.28, -s*0.30);
  c.fillStyle = '#FFF166';
  c.strokeStyle = INK; c.lineWidth = Math.max(1.5, s*0.032);
  c.beginPath(); c.arc(0,0,s*0.13,0,7); c.fill(); c.stroke();
  c.lineWidth = Math.max(1.7, s*0.038);
  if(dir==='v'){
    c.beginPath(); c.moveTo(0,-s*0.07); c.lineTo(0,s*0.07);
    c.moveTo(-s*0.04,-s*0.02); c.lineTo(0,-s*0.07); c.lineTo(s*0.04,-s*0.02);
    c.moveTo(-s*0.04,s*0.02); c.lineTo(0,s*0.07); c.lineTo(s*0.04,s*0.02);
  } else {
    c.beginPath(); c.moveTo(-s*0.07,0); c.lineTo(s*0.07,0);
    c.moveTo(s*0.02,-s*0.04); c.lineTo(s*0.07,0); c.lineTo(s*0.02,s*0.04);
    c.moveTo(-s*0.02,-s*0.04); c.lineTo(-s*0.07,0); c.lineTo(-s*0.02,s*0.04);
  }
  c.stroke();
  c.restore();
}

function drawBomb(c, s){
  c.save();
  c.fillStyle = 'rgba(50,30,16,.25)';
  c.beginPath(); c.ellipse(2, s*0.32, s*0.3, s*0.1, 0, 0, 7); c.fill();
  var cols = ['#FF2D2D','#FFD000','#00C844','#157CFF','#9B2EFF','#FF2D7B'];
  for(var i=0;i<6;i++){
    c.fillStyle = cols[i];
    c.beginPath();
    c.moveTo(0,0);
    c.arc(0,0,s*0.40, i*Math.PI/3 - 0.28, (i+1)*Math.PI/3 - 0.04);
    c.closePath(); c.fill();
  }
  c.strokeStyle = INK; c.lineWidth = Math.max(2.4, s*0.055);
  c.beginPath(); c.arc(0,0,s*0.40,0,7); c.stroke();
  c.fillStyle = '#FFF8D0';
  c.beginPath(); c.arc(0,0,s*0.13,0,7); c.fill(); c.stroke();
  c.fillStyle = '#fff';
  [[-s*0.22,-s*0.2,s*0.045],[s*0.24,-s*0.08,s*0.035],[s*0.1,s*0.24,s*0.028]].forEach(function(p){
    c.beginPath();
    c.moveTo(p[0], p[1]-p[2]*1.6);
    c.quadraticCurveTo(p[0], p[1], p[0]+p[2]*1.6, p[1]);
    c.quadraticCurveTo(p[0], p[1], p[0], p[1]+p[2]*1.6);
    c.quadraticCurveTo(p[0], p[1], p[0]-p[2]*1.6, p[1]);
    c.quadraticCurveTo(p[0], p[1], p[0], p[1]-p[2]*1.6);
    c.fill();
  });
  c.restore();
}

function drawIce(c, typ, s){
  c.save();
  pathShape(c, typ, s);
  c.clip();
  c.fillStyle = 'rgba(170,220,255,.62)';
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = Math.max(1.8, s*0.036);
  c.beginPath();
  c.moveTo(-s*0.22, -s*0.1); c.lineTo(-s*0.02, s*0.02); c.lineTo(-s*0.12, s*0.22);
  c.moveTo(-s*0.02, s*0.02); c.lineTo(s*0.22, -s*0.16);
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,.9)';
  E2(c, s*0.14, -s*0.18, s*0.07, s*0.045, -0.4); c.fill();
  E2(c, -s*0.16, s*0.16, s*0.045, s*0.035, 0.3); c.fill();
  c.restore();
  // 얼음 테두리
  c.save();
  c.strokeStyle = 'rgba(80,140,200,.95)';
  c.lineWidth = Math.max(2.2, s*0.05);
  pathShape(c, typ, s);
  c.stroke();
  c.restore();
}

function drawSleepy(c, s){
  // 중립 베개 위 졸린 카피바라 (유자는 본 마스코트에만)
  c.save();
  c.fillStyle = 'rgba(50,30,16,.22)';
  rr2(c, -s*0.4+2, -s*0.28+4, s*0.8, s*0.62, s*0.22); c.fill();
  c.fillStyle = RG2(c, 0, -s*0.1, s*0.5, [0,'#FFF4E0',1,'#E8D0B0']);
  c.strokeStyle = INK; c.lineWidth = Math.max(2.2, s*0.05);
  rr2(c, -s*0.4, -s*0.3, s*0.8, s*0.62, s*0.22); c.fill(); c.stroke();
  // 귀
  c.fillStyle = '#8a5a34';
  E2(c, -s*0.16, -s*0.22, s*0.08, s*0.1); c.fill(); c.stroke();
  // 머리
  c.fillStyle = RG2(c, -s*0.06, -s*0.08, s*0.42, [0,'#e8b582',.5,'#c68a55',1,'#8a5a34']);
  rr2(c, -s*0.34, -s*0.2, s*0.56, s*0.46, s*0.2);
  c.fill(); c.stroke();
  // 주둥이
  c.fillStyle = RG2(c, s*0.06, s*0.04, s*0.24, [0,'#d4a06a',1,'#8a5a34']);
  rr2(c, -s*0.04, -s*0.04, s*0.32, s*0.26, s*0.12);
  c.fill(); c.stroke();
  c.strokeStyle = '#3a2416'; c.lineWidth = Math.max(2, s*0.045);
  c.beginPath(); c.arc(-s*0.14, -s*0.02, s*0.07, 0.25, Math.PI-0.25); c.stroke();
  c.fillStyle = 'rgba(235,130,95,.5)';
  E2(c, -s*0.04, s*0.12, s*0.08, s*0.055); c.fill();
  c.fillStyle = '#3a2416';
  E2(c, s*0.16, s*0.06, s*0.018, s*0.028, 0.5); c.fill();
  c.fillStyle = '#157CFF';
  c.strokeStyle = INK;
  c.font = '900 ' + Math.round(s*0.22) + 'px MMF,MMK,sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = Math.max(3, s*0.04);
  c.strokeText('z', s*0.28, -s*0.22);
  c.fillText('z', s*0.28, -s*0.22);
  c.font = '900 ' + Math.round(s*0.16) + 'px MMF,MMK,sans-serif';
  c.strokeText('z', s*0.4, -s*0.36);
  c.fillText('z', s*0.4, -s*0.36);
  c.restore();
}

function drawBlock(c, x, y, s, cell){
  c.save();
  c.translate(x, y);
  if(cell.sel){ c.translate(0, -s*0.08); c.scale(1.08, 1.08); }
  if(cell.special==='bomb'){
    drawBomb(c, s);
  } else if(cell.sleepy){
    drawSleepy(c, s);
  } else {
    drawIcon(c, cell.t, s);
    if(cell.special==='h' || cell.special==='v') drawStripes(c, cell.t, s, cell.special);
    if(cell.ice) drawIce(c, cell.t, s);
  }
  if(cell.sel){
    c.strokeStyle = '#FFD000';
    c.lineWidth = Math.max(4, s*0.08);
    c.shadowColor = 'rgba(255,208,0,.85)';
    c.shadowBlur = 12;
    if(cell.sleepy || cell.special==='bomb'){
      c.beginPath(); c.arc(0,0,s*0.48,0,7); c.stroke();
    } else {
      pathShape(c, cell.t, s*1.04);
      c.stroke();
    }
  }
  if(cell.hint){
    c.strokeStyle = 'rgba(255,208,0,.95)';
    c.lineWidth = Math.max(3, s*0.06);
    c.setLineDash([s*0.1, s*0.08]);
    if(cell.sleepy || cell.special==='bomb'){
      c.beginPath(); c.arc(0,0,s*0.5,0,7); c.stroke();
    } else {
      pathShape(c, cell.t, s*1.08);
      c.stroke();
    }
    c.setLineDash([]);
  }
  c.restore();
}

function drawMini(c, typ, x, y, s, special){
  c.save();
  c.translate(x, y);
  if(special==='bomb'){ drawBomb(c, s); }
  else { drawIcon(c, typ, s); if(special) drawStripes(c, typ, s, special); }
  c.restore();
}

if(typeof module !== 'undefined') module.exports = {drawBlock, drawMini, drawIcon, BLOCKS, BLOCK_ORDER, drawIce, drawSleepy, drawBomb, pathShape};
