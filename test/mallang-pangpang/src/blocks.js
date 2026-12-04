// 말랑 팡팡 — 채도 높은 블록. 색과 실루엣으로 바로 구별.
// 사과, 별, 꽃, 보석, 잎, 물방울.
var INK = 'rgba(60,32,16,.92)';
function rr2(c,x,y,w,h,r){r=Math.max(0.1,r);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function E2(c,x,y,rx,ry,a){c.beginPath();c.ellipse(x,y,rx,ry,a||0,0,7)}
function RG2(c,x,y,r,st){var g=c.createRadialGradient(x,y,0,x,y,r);for(var i=0;i<st.length;i+=2)g.addColorStop(st[i],st[i+1]);return g}

var BLOCKS = {
  guk:    {name:'사과',   hi:'#FFC266', mid:'#FF6A00', lo:'#D44500', shape:'circle'},
  yuza:   {name:'별', hi:'#FFF066', mid:'#FFD000', lo:'#E0A000', shape:'lemon'},
  flower: {name:'꽃',   hi:'#FF9AC4', mid:'#FF2D7B', lo:'#C40054', shape:'flower'},
  jelly:  {name:'보석', hi:'#D29BFF', mid:'#9B2EFF', lo:'#6A00D0', shape:'square'},
  leaf:   {name:'잎',   hi:'#7CFF6E', mid:'#00C844', lo:'#008A28', shape:'leaf'},
  berry:  {name:'물방울', hi:'#7EC8FF', mid:'#157CFF', lo:'#0050D0', shape:'drop'}
};
var BLOCK_ORDER = ['guk','yuza','flower','jelly','leaf','berry'];
var TYPE_NAMES = {guk:'사과', yuza:'별', flower:'꽃', jelly:'보석', leaf:'잎', berry:'물방울'};
function typeName(t){ return TYPE_NAMES[t]||t; }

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
    if(cell.ice) drawIce(c, cell.t, s, cell.ice);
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

// ---- 인식성 샘플 변형 A(색 칸) / B(큰 아이콘). 기본값은 지금 그림. ----
var BLOCK_STYLE = 'C';
var ICE_STYLE = 'B';
var INK_BOLD = 'rgba(28,12,4,.96)';
var BLOCKS_BOLD = {
  guk:    {name:'사과',   hi:'#FFD080', mid:'#FF5500', lo:'#C32800', tile:'#FFD4A8', rim:'#E89650'},
  yuza:   {name:'별', hi:'#FFF8A0', mid:'#FFE200', lo:'#C99000', tile:'#FFF3A8', rim:'#E0C040'},
  flower: {name:'꽃',   hi:'#FFB3D0', mid:'#FF1478', lo:'#B8004A', tile:'#FFC8DC', rim:'#E878A0'},
  jelly:  {name:'보석', hi:'#E0B8FF', mid:'#8A10FF', lo:'#5600B4', tile:'#E0C8FF', rim:'#B080E0'},
  leaf:   {name:'잎',   hi:'#A8FF90', mid:'#00B822', lo:'#007018', tile:'#C8F2B4', rim:'#62C060'},
  berry:  {name:'물방울', hi:'#A8D8FF', mid:'#005CFF', lo:'#0038B0', tile:'#C4DCFF', rim:'#5A90E0'}
};
function setBlockStyle(st){
  st=String(st||'current');
  if(st==='a'||st==='b'||st==='c'||st==='d') st=st.toUpperCase();
  BLOCK_STYLE=(st==='A'||st==='B'||st==='C'||st==='D')?st:'current';
  if(typeof applyBoardChrome==='function') applyBoardChrome();
}
function getBlockStyle(){ return BLOCK_STYLE; }
function setIceStyle(st){
  st=String(st||'now');
  if(st==='a'||st==='b'||st==='c') st=st.toUpperCase();
  if(st==='now'||st==='current'||st==='old') ICE_STYLE='now';
  else ICE_STYLE=(st==='A'||st==='B'||st==='C')?st:'now';
}
function getIceStyle(){ return ICE_STYLE; }
function icePath(c, typ, s){
  if(typ && typeof isPopStyle==='function' && isPopStyle() && typeof pathShapePop==='function') pathShapePop(c, typ, s);
  else if(typ && typeof isBoldStyle==='function' && isBoldStyle() && typeof pathShapeBold==='function') pathShapeBold(c, typ, s);
  else if(typ && typeof pathShape==='function') pathShape(c, typ, s);
  else { c.beginPath(); c.arc(0,0,s*0.46,0,7); }
}
function drawIceSpark(c, x, y, r, rot){
  c.save(); c.translate(x,y); c.rotate(rot||0.6);
  c.fillStyle='rgba(255,255,255,.95)';
  c.beginPath();
  c.moveTo(0,-r); c.lineTo(r*0.28,0); c.lineTo(0,r); c.lineTo(-r*0.28,0);
  c.closePath(); c.fill();
  c.restore();
}
function drawIceA(c, typ, s, layer){
  var thick=layer>=2;
  c.save();
  c.lineJoin='round'; c.lineCap='round';
  // 반투명 얼음 판은 가장자리 띠만 — 한가운데 모양은 그대로 보이게
  icePath(c, typ, s*1.04);
  c.strokeStyle=thick?'rgba(150,220,250,.78)':'rgba(165,225,255,.58)';
  c.lineWidth=Math.max(thick?11:8.5, s*(thick?0.20:0.15));
  c.stroke();
  icePath(c, typ, s*1.03);
  c.strokeStyle=thick?'#1A5F96':'#2A7AB0';
  c.lineWidth=Math.max(thick?5.4:4.2, s*(thick?0.1:0.08));
  c.stroke();
  icePath(c, typ, s*1.03);
  c.strokeStyle='rgba(255,255,255,.95)';
  c.lineWidth=Math.max(2, s*0.038);
  c.stroke();
  if(thick){
    icePath(c, typ, s*0.78);
    c.strokeStyle='rgba(30,100,160,.7)';
    c.lineWidth=Math.max(2.2, s*0.042);
    c.stroke();
  }
  drawIceSpark(c, -s*0.28, -s*0.22, s*0.07, 0.5);
  drawIceSpark(c, s*0.24, s*0.18, s*(thick?0.06:0.048), 0.8);
  c.restore();
}
function drawIceB(c, typ, s, layer){
  var thick=layer>=2;
  c.save();
  icePath(c, typ, s*1.02);
  c.clip();
  c.fillStyle=thick?'rgba(185,230,255,.28)':'rgba(200,236,255,.16)';
  c.fill();
  var cracks=thick?[
    [-0.28,-0.32, -0.06,-0.02, 0.20,-0.22],
    [0.08,-0.10, 0.00,0.16, 0.26,0.10],
    [-0.22,0.06, -0.10,0.24, 0.10,0.28],
    [0.16,0.18, 0.04,0.02, -0.18,-0.08]
  ]:[
    [-0.24,-0.28, -0.04,0.00, 0.20,-0.18],
    [0.06,-0.08, 0.02,0.18, 0.24,0.12]
  ];
  c.lineCap='round'; c.lineJoin='round';
  cracks.forEach(function(d){
    c.strokeStyle='rgba(40,110,170,.55)';
    c.lineWidth=Math.max(thick?2.6:2.0, s*(thick?0.05:0.038));
    c.beginPath(); c.moveTo(d[0]*s,d[1]*s); c.lineTo(d[2]*s,d[3]*s); c.lineTo(d[4]*s,d[5]*s); c.stroke();
    c.strokeStyle='rgba(255,255,255,.92)';
    c.lineWidth=Math.max(1.2, s*0.022);
    c.beginPath(); c.moveTo(d[0]*s,d[1]*s); c.lineTo(d[2]*s,d[3]*s); c.lineTo(d[4]*s,d[5]*s); c.stroke();
  });
  c.restore();
  c.save();
  c.lineJoin='round';
  icePath(c, typ, s*1.03);
  c.strokeStyle=thick?'#1A5F96':'#3A8EC8';
  c.lineWidth=Math.max(thick?4.4:3.2, s*(thick?0.08:0.06));
  c.stroke();
  icePath(c, typ, s*1.03);
  c.strokeStyle='rgba(255,255,255,.9)';
  c.lineWidth=Math.max(1.6, s*0.03);
  c.stroke();
  [[-0.34,-0.28,0.075],[-0.30,0.26,0.05],[0.30,-0.24,0.06],[0.28,0.22,0.055]].forEach(function(d,i){
    if(!thick && i>2) return;
    drawIceSpark(c, d[0]*s, d[1]*s, d[2]*s, 0.5+i*0.4);
  });
  c.restore();
}
function drawIceC(c, typ, s, layer){
  var thick=layer>=2;
  var w=s*(thick?1.08:1.02), h=s*(thick?1.08:1.02), r=s*0.18;
  c.save();
  c.lineJoin='round'; c.lineCap='round';
  rr2(c, -w/2, -h/2, w, h, r);
  var g=RG2(c,-s*0.16,-s*0.2,s*0.85,[0,'rgba(255,255,255,'+(thick?0.28:0.16)+')',0.55,'rgba(180,228,255,'+(thick?0.22:0.10)+')',1,'rgba(90,170,220,'+(thick?0.18:0.08)+')']);
  c.fillStyle=g; c.fill();
  c.strokeStyle=thick?'#174E80':'#2A7AB0';
  c.lineWidth=Math.max(thick?5.2:4.0, s*(thick?0.095:0.075));
  c.stroke();
  rr2(c, -w/2, -h/2, w, h, r);
  c.strokeStyle='rgba(255,255,255,.95)';
  c.lineWidth=Math.max(2, s*0.036);
  c.stroke();
  if(thick){
    rr2(c, -w*0.38, -h*0.38, w*0.76, h*0.76, r*0.7);
    c.strokeStyle='rgba(30,100,160,.55)';
    c.lineWidth=Math.max(2, s*0.036);
    c.stroke();
  }
  c.fillStyle='rgba(255,255,255,.72)';
  c.beginPath();
  c.moveTo(-w*0.32, -h*0.38);
  c.lineTo(-w*0.08, -h*0.44);
  c.lineTo(-w*0.18, -h*0.18);
  c.closePath(); c.fill();
  drawIceSpark(c, w*0.28, -h*0.26, s*0.06, 0.7);
  drawIceSpark(c, -w*0.22, h*0.24, s*0.045, 0.3);
  c.restore();
}
function isBoldStyle(){ return BLOCK_STYLE==='A'||BLOCK_STYLE==='B'; }
function isPopStyle(){ return BLOCK_STYLE==='C'||BLOCK_STYLE==='D'; }
function boldPal(typ){ return BLOCKS_BOLD[typ]||BLOCKS_BOLD.guk; }

function pathShapeBold(c, typ, s){
  var k=s*0.46;
  if(typ==='guk'){
    c.beginPath(); c.arc(0,0,k,0,7); c.closePath();
  } else if(typ==='yuza'){
    var a=-0.74, L=s*0.50, W=s*0.30;
    var t1=rotPt(0,-L,a), t2=rotPt(0,L,a);
    var r1=rotPt(W,-L*0.12,a), r2=rotPt(W,L*0.12,a);
    var l1=rotPt(-W,-L*0.12,a), l2=rotPt(-W,L*0.12,a);
    c.beginPath();
    c.moveTo(t1[0],t1[1]);
    c.bezierCurveTo(r1[0],r1[1], r2[0],r2[1], t2[0],t2[1]);
    c.bezierCurveTo(l2[0],l2[1], l1[0],l1[1], t1[0],t1[1]);
    c.closePath();
  } else if(typ==='flower'){
    var tip=s*0.48, inn=s*0.15, n=5, i, a, aL, aR, mid, w, px, py, mx, my, tx, ty, lx, ly, rx, ry;
    c.beginPath();
    for(i=0;i<n;i++){
      a=-Math.PI/2+i*Math.PI*2/n;
      aL=a-Math.PI/n; aR=a+Math.PI/n;
      tx=Math.cos(a)*tip; ty=Math.sin(a)*tip;
      lx=Math.cos(aL)*inn; ly=Math.sin(aL)*inn;
      rx=Math.cos(aR)*inn; ry=Math.sin(aR)*inn;
      mid=s*0.30; mx=Math.cos(a)*mid; my=Math.sin(a)*mid;
      w=s*0.20; px=Math.cos(a+Math.PI/2)*w; py=Math.sin(a+Math.PI/2)*w;
      if(i===0) c.moveTo(lx,ly); else c.lineTo(lx,ly);
      c.quadraticCurveTo(mx+px*0.9, my+py*0.9, tx, ty);
      c.quadraticCurveTo(mx-px*0.9, my-py*0.9, rx, ry);
    }
    c.closePath();
  } else if(typ==='jelly'){
    var w=s*0.90;
    rr2(c,-w/2,-w/2,w,w,s*0.14);
  } else if(typ==='leaf'){
    var a=-0.58, k2=s*0.48;
    var tip=rotPt(0,-k2,a), base=rotPt(0,k2*0.80,a);
    var r1=rotPt(k2*1.08,-k2*0.12,a), r2=rotPt(k2*0.88,k2*0.48,a);
    var l1=rotPt(-k2*0.58,-k2*0.18,a), l2=rotPt(-k2*0.50,k2*0.42,a);
    c.beginPath();
    c.moveTo(tip[0],tip[1]);
    c.bezierCurveTo(r1[0],r1[1], r2[0],r2[1], base[0],base[1]);
    c.bezierCurveTo(l2[0],l2[1], l1[0],l1[1], tip[0],tip[1]);
    c.closePath();
  } else if(typ==='berry'){
    var k2=s*0.48;
    c.beginPath();
    c.moveTo(0,-k2);
    c.bezierCurveTo(k2*0.12,-k2*0.52, k2*0.98,-k2*0.02, k2*0.86,k2*0.34);
    c.bezierCurveTo(k2*0.68,k2*0.94, -k2*0.68,k2*0.94, -k2*0.86,k2*0.34);
    c.bezierCurveTo(-k2*0.98,-k2*0.02, -k2*0.12,-k2*0.52, 0,-k2);
    c.closePath();
  } else {
    c.beginPath(); c.arc(0,0,k,0,7); c.closePath();
  }
}

function drawTypeTile(c, typ, s){
  var b=boldPal(typ), w=s*0.92, rad=s*0.26;
  rr2(c,-w/2,-w/2,w,w,rad);
  c.fillStyle=b.tile;
  c.fill();
  c.save();
  rr2(c,-w/2,-w/2,w,w,rad);
  c.clip();
  var g=c.createLinearGradient(0,-w/2,0,w*0.05);
  g.addColorStop(0,'rgba(255,255,255,.42)');
  g.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=g;
  c.fillRect(-w/2,-w/2,w,w*0.55);
  c.restore();
  rr2(c,-w/2,-w/2,w,w,rad);
  c.strokeStyle=b.rim||'rgba(80,48,28,.4)';
  c.lineWidth=Math.max(1.6,s*0.04);
  c.lineJoin='round';
  c.stroke();
}

function strokeShapeBold(c, typ, s){
  pathShapeBold(c, typ, s);
  c.strokeStyle=INK_BOLD;
  c.lineWidth=Math.max(3.4,s*0.09);
  c.lineJoin='round'; c.lineCap='round';
  c.stroke();
}

function drawIconBold(c, typ, s){
  if(!typ) return;
  var b=boldPal(typ);
  pathShapeBold(c, typ, s);
  var g=RG2(c,-s*0.16,-s*0.20,s*0.72,[0,b.hi,0.45,b.mid,1,b.lo]);
  c.fillStyle=g; c.fill();
  strokeShapeBold(c, typ, s);
  // highlight
  c.save();
  pathShapeBold(c, typ, s); c.clip();
  c.globalAlpha=0.72;
  if(typ==='jelly'){
    rr2(c,-s*0.28,-s*0.32,s*0.34,s*0.20,s*0.08);
    c.fillStyle='rgba(255,255,255,.85)'; c.fill();
  } else if(typ==='yuza'){
    c.rotate(-0.74);
    E2(c,0,-s*0.16,s*0.10,s*0.22,0);
    c.fillStyle='rgba(255,255,255,.8)'; c.fill();
  } else if(typ==='berry'){
    E2(c,-s*0.10,-s*0.02,s*0.10,s*0.16,-0.3);
    c.fillStyle='rgba(255,255,255,.8)'; c.fill();
  } else if(typ==='leaf'){
    c.rotate(-0.58);
    E2(c,-s*0.08,-s*0.08,s*0.10,s*0.16,0);
    c.fillStyle='rgba(255,255,255,.7)'; c.fill();
  } else if(typ==='flower'){
    E2(c,-s*0.04,-s*0.22,s*0.10,s*0.08,0);
    c.fillStyle='rgba(255,255,255,.7)'; c.fill();
  } else {
    E2(c,-s*0.12,-s*0.16,s*0.16,s*0.11,-0.4);
    c.fillStyle='rgba(255,255,255,.8)'; c.fill();
  }
  c.restore();
  // type details
  if(typ==='guk'){
    c.save();
    c.fillStyle='#2EAA22'; c.strokeStyle=INK_BOLD; c.lineWidth=Math.max(1.4,s*0.035);
    c.beginPath();
    c.moveTo(-s*0.04,-s*0.46); c.quadraticCurveTo(-s*0.22,-s*0.62, -s*0.02,-s*0.70);
    c.quadraticCurveTo(s*0.16,-s*0.58, s*0.04,-s*0.46);
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle='rgba(90,30,0,.28)';
    [[-0.12,-0.04,0.05],[0.14,0.08,0.045],[0.02,0.20,0.04],[-0.16,0.16,0.035]].forEach(function(d){
      c.beginPath(); c.arc(d[0]*s,d[1]*s,d[2]*s,0,7); c.fill();
    });
    c.restore();
  } else if(typ==='yuza'){
    c.save();
    c.rotate(-0.74);
    c.strokeStyle='rgba(160,90,0,.35)'; c.lineWidth=Math.max(1,s*0.03);
    c.beginPath(); c.moveTo(0,-s*0.36); c.lineTo(0,s*0.36); c.stroke();
    c.restore();
    // small leaf at the tip
    c.save();
    var tip=rotPt(0,-s*0.50,-0.74);
    c.translate(tip[0],tip[1]);
    c.rotate(-1.15);
    c.fillStyle='#2EAA22'; c.strokeStyle=INK_BOLD; c.lineWidth=Math.max(1.3,s*0.032);
    c.beginPath();
    c.moveTo(0,0); c.quadraticCurveTo(s*0.10,-s*0.10, s*0.02,-s*0.22);
    c.quadraticCurveTo(-s*0.08,-s*0.10, 0,0);
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  } else if(typ==='flower'){
    c.fillStyle='#FFE45A'; c.strokeStyle=INK_BOLD; c.lineWidth=Math.max(1.6,s*0.04);
    c.beginPath(); c.arc(0,0,s*0.13,0,7); c.fill(); c.stroke();
  } else if(typ==='leaf'){
    c.save();
    c.rotate(-0.58);
    c.strokeStyle=INK_BOLD; c.globalAlpha=0.55;
    c.lineWidth=Math.max(1.8,s*0.045); c.lineCap='round';
    c.beginPath(); c.moveTo(0,-s*0.40); c.lineTo(0,s*0.38); c.stroke();
    c.lineWidth=Math.max(1.2,s*0.03);
    c.beginPath(); c.moveTo(0,-s*0.08); c.quadraticCurveTo(s*0.22,0.02*s, s*0.32,s*0.16); c.stroke();
    c.beginPath(); c.moveTo(0,s*0.04); c.quadraticCurveTo(-s*0.14,s*0.10, -s*0.20,s*0.18); c.stroke();
    c.globalAlpha=1;
    // stem sticks out
    c.strokeStyle=INK_BOLD; c.lineWidth=Math.max(2.2,s*0.055);
    c.beginPath(); c.moveTo(0,s*0.38); c.lineTo(0,s*0.52); c.stroke();
    c.restore();
  } else if(typ==='berry'){
    c.fillStyle='rgba(255,255,255,.85)';
    c.beginPath(); c.arc(-s*0.10,-s*0.02,s*0.07,0,7); c.fill();
  }
}

function drawIceBold(c, typ, s){
  if(!typ){
    c.save();
    c.beginPath(); c.arc(0,0,s*0.46,0,7);
    c.fillStyle='rgba(210,240,255,0.28)'; c.fill();
    c.strokeStyle='rgba(70,140,200,0.65)'; c.lineWidth=Math.max(2,s*0.05); c.stroke();
    c.restore();
    return;
  }
  c.save();
  pathShapeBold(c, typ, s);
  c.fillStyle='rgba(230,248,255,0.22)';
  c.fill();
  pathShapeBold(c, typ, s);
  c.strokeStyle='rgba(255,255,255,0.9)';
  c.lineWidth=Math.max(2.2,s*0.05);
  c.stroke();
  pathShapeBold(c, typ, s);
  c.strokeStyle='rgba(50,130,190,0.6)';
  c.lineWidth=Math.max(1.8,s*0.04);
  c.stroke();
  // frost sparkles — do not cover the silhouette
  var spark=[[-0.28,-0.22,0.06],[0.26,-0.14,0.05],[0.18,0.24,0.045],[-0.22,0.20,0.04]];
  spark.forEach(function(d){
    c.save();
    c.translate(d[0]*s,d[1]*s);
    c.rotate(0.6);
    c.fillStyle='rgba(255,255,255,0.85)';
    c.beginPath();
    c.moveTo(0,-d[2]*s); c.lineTo(d[2]*s*0.28,0); c.lineTo(0,d[2]*s); c.lineTo(-d[2]*s*0.28,0);
    c.closePath(); c.fill();
    c.restore();
  });
  c.restore();
}

function drawSleepyBody(c, s){
  c.fillStyle='#8B5A2A';
  E2(c,0,s*0.08,s*0.36,s*0.30,0); c.fill();
  E2(c,-s*0.22,-s*0.16,s*0.13,s*0.12,0); c.fill();
  E2(c,s*0.22,-s*0.16,s*0.13,s*0.12,0); c.fill();
  c.fillStyle='#C4A882';
  E2(c,0,s*0.14,s*0.22,s*0.18,0); c.fill();
  c.fillStyle='#5A3A1A';
  E2(c,-s*0.12,s*0.02,s*0.06,s*0.04,0.2); c.fill();
  E2(c,s*0.12,s*0.02,s*0.06,s*0.04,-0.2); c.fill();
  c.strokeStyle='#5A3A1A'; c.lineWidth=Math.max(1.2,s*0.03);
  c.beginPath(); c.arc(0,s*0.16,s*0.07,0.15,Math.PI-0.15); c.stroke();
  c.fillStyle='#3A2412';
  c.font='bold '+Math.round(s*0.22)+'px Jua, sans-serif';
  c.textAlign='center'; c.textBaseline='middle';
  c.fillText('z', s*0.32, -s*0.32);
  c.fillText('z', s*0.44, -s*0.48);
}

function drawSleepyBold(c, typ, s, special){
  if(typ){
    if(BLOCK_STYLE==='A') drawTypeTile(c, typ, s);
    drawIconBold(c, typ, s*0.92);
    if(special==='h'||special==='v') drawStripes(c, typ, s*0.92, special);
    c.save();
    c.translate(0, s*0.10);
    c.scale(0.68, 0.68);
    drawSleepyBody(c, s);
    c.restore();
  } else {
    if(BLOCK_STYLE==='A'){
      var w=s*0.92, rad=s*0.26;
      rr2(c,-w/2,-w/2,w,w,rad);
      c.fillStyle='#F3E6CC';
      c.fill();
      c.strokeStyle='rgba(180,140,90,.45)';
      c.lineWidth=Math.max(1.6,s*0.04);
      c.lineJoin='round';
      c.stroke();
    }
    drawSleepyBody(c, s);
  }
}

function drawBlockBold(c,x,y,s,cell){
  c.save();
  c.translate(x,y);
  c.rotate(cell.rot||0);
  var typ=cell.t;
  if(cell.sleepy){
    drawSleepyBold(c, typ, s, cell.special);
    if(cell.ice) drawIce(c, typ, s, cell.ice);
  } else if(cell.special==='bomb'){
    if(BLOCK_STYLE==='A' && typ) drawTypeTile(c, typ, s);
    drawBomb(c, s);
    if(cell.ice) drawIce(c, typ, s, cell.ice);
  } else {
    if(BLOCK_STYLE==='A' && typ) drawTypeTile(c, typ, s);
    drawIconBold(c, typ, s);
    if(cell.special==='h'||cell.special==='v') drawStripes(c, typ, s, cell.special);
    if(cell.ice) drawIce(c, typ, s, cell.ice);
  }
  if(cell.sel){
    c.strokeStyle='rgba(255,230,80,.95)';
    c.lineWidth=Math.max(3,s*0.07);
    c.setLineDash([s*0.12,s*0.08]);
    if(cell.sleepy||cell.special==='bomb'){ c.beginPath(); c.arc(0,0,s*0.52,0,7); c.stroke(); }
    else { pathShapeBold(c, typ, s*1.08); c.stroke(); }
    c.setLineDash([]);
  }
  c.restore();
}

var drawBlockCurrent=drawBlock;
var drawMiniCurrent=drawMini;
drawBlock=function(c,x,y,s,cell){
  if(isPopStyle()) return drawBlockPop(c,x,y,s,cell||{});
  if(isBoldStyle()) return drawBlockBold(c,x,y,s,cell||{});
  return drawBlockCurrent(c,x,y,s,cell);
};
drawMini=function(c,typ,x,y,s,special){
  if(isPopStyle()){
    c.save(); c.translate(x,y);
    if(special==='bomb') drawBomb(c,s);
    else { drawIconPop(c, typ, s); if(special) drawStripes(c, typ, s, special); }
    c.restore();
    return;
  }
  if(isBoldStyle()){
    c.save(); c.translate(x,y);
    if(special==='bomb') drawBomb(c,s);
    else { drawIconBold(c, typ, s); if(special) drawStripes(c, typ, s, special); }
    c.restore();
    return;
  }
  return drawMiniCurrent(c,typ,x,y,s,special);
};

var drawIceCurrent=drawIce;
var drawSleepyCurrent=drawSleepy;
drawIce=function(c,typ,s,layer){
  layer=Math.max(1, layer|0);
  if(ICE_STYLE==='A') return drawIceA(c, typ, s, layer);
  if(ICE_STYLE==='B') return drawIceB(c, typ, s, layer);
  if(ICE_STYLE==='C') return drawIceC(c, typ, s, layer);
  if(isPopStyle()) return drawIcePop(c, typ, s, layer);
  if(isBoldStyle()) return drawIceBold(c, typ, s, layer);
  return drawIceCurrent(c, typ, s);
};
drawSleepy=function(c,s,typ,special){
  if(isPopStyle()) return drawSleepyPop(c, typ, s, special);
  if(isBoldStyle()) return drawSleepyBold(c, typ, s, special);
  return drawSleepyCurrent(c, s);
};


// ---- 시안 C/D: 칸 사각형 배경 없이, 크고 채도 높은 아이콘만 (배포 전 샘플) ----
var INK_POP = 'rgba(20,8,0,.96)';
var BLOCKS_POP = {
  guk:    {name:'사과',   hi:'#FF7A4A', mid:'#FF2200', lo:'#B00000'},
  yuza:   {name:'별', hi:'#FFF6A0', mid:'#FFE000', lo:'#D4A000'},
  flower: {name:'꽃',   hi:'#FFF4FB', mid:'#FF8BE0', lo:'#FF58C8'},
  jelly:  {name:'보석', hi:'#E0B0FF', mid:'#9B20FF', lo:'#5A00B8'},
  leaf:   {name:'잎',   hi:'#8CFF60', mid:'#00C020', lo:'#007818'},
  berry:  {name:'물방울', hi:'#7EC8FF', mid:'#0066FF', lo:'#0038C8'}
};
function popPal(typ){ return BLOCKS_POP[typ]||BLOCKS_POP.guk; }

function applyBoardChrome(){
  var el=typeof document!=='undefined' && document.getElementById('board');
  if(!el) return;
  if(BLOCK_STYLE==='D') el.style.background='linear-gradient(#6A5240,#4A362C)';
  else if(BLOCK_STYLE==='C') el.style.background='linear-gradient(#FBF3E6,#F0DCC4)';
  else el.style.background='';
}

function paintPlainBoard(c, cv, L, n){
  var dark=BLOCK_STYLE==='D';
  c.fillStyle=dark?'#5A4434':'#F4E4C4';
  c.fillRect(0,0,cv.width,cv.height);
  // 아주 흐린 칸 선만
  c.strokeStyle=dark?'rgba(255,236,210,.14)':'rgba(120,80,40,.13)';
  c.lineWidth=Math.max(1, L.cell*0.02);
  var r, col, x, y;
  for(r=0;r<n;r++) for(col=0;col<n;col++){
    x=L.pad+col*(L.cell+L.gap); y=L.pad+r*(L.cell+L.gap);
    c.strokeRect(x+0.5, y+0.5, L.cell-1, L.cell-1);
  }
}

function pathShapePop(c, typ, s){
  var k=s*0.45;
  if(typ==='guk'){
    // 빨간 사과
    c.beginPath();
    c.moveTo(0,-k*0.58);
    c.bezierCurveTo(k*0.18,-k*0.98, k*1.08,-k*0.5, k*0.94,k*0.16);
    c.bezierCurveTo(k*0.82,k*0.88, -k*0.82,k*0.88, -k*0.94,k*0.16);
    c.bezierCurveTo(-k*1.08,-k*0.5, -k*0.18,-k*0.98, 0,-k*0.58);
    c.closePath();
  } else if(typ==='yuza'){
    // 노란 별
    var i, a, a2, outer=s*0.48, inn=s*0.20;
    c.beginPath();
    for(i=0;i<5;i++){
      a=-Math.PI/2+i*Math.PI*2/5;
      a2=a+Math.PI/5;
      if(i===0) c.moveTo(Math.cos(a)*outer, Math.sin(a)*outer);
      else c.lineTo(Math.cos(a)*outer, Math.sin(a)*outer);
      c.lineTo(Math.cos(a2)*inn, Math.sin(a2)*inn);
    }
    c.closePath();
  } else if(typ==='flower'){
    var tip=s*0.48, inn=s*0.18, n=5, i, a, aL, aR, mid, w, px, py, mx, my, tx, ty, lx, ly, rx, ry;
    c.beginPath();
    for(i=0;i<n;i++){
      a=-Math.PI/2+i*Math.PI*2/n;
      aL=a-Math.PI/n; aR=a+Math.PI/n;
      tx=Math.cos(a)*tip; ty=Math.sin(a)*tip;
      lx=Math.cos(aL)*inn; ly=Math.sin(aL)*inn;
      rx=Math.cos(aR)*inn; ry=Math.sin(aR)*inn;
      mid=s*0.32; mx=Math.cos(a)*mid; my=Math.sin(a)*mid;
      w=s*0.28; px=Math.cos(a+Math.PI/2)*w; py=Math.sin(a+Math.PI/2)*w;
      if(i===0) c.moveTo(lx,ly); else c.lineTo(lx,ly);
      c.quadraticCurveTo(mx+px*0.9, my+py*0.9, tx, ty);
      c.quadraticCurveTo(mx-px*0.9, my-py*0.9, rx, ry);
    }
    c.closePath();
  } else if(typ==='jelly'){
    // 보라 보석 (육각 다이아)
    c.beginPath();
    c.moveTo(0,-k);
    c.lineTo(k*0.74,-k*0.22);
    c.lineTo(k*0.74,k*0.28);
    c.lineTo(0,k);
    c.lineTo(-k*0.74,k*0.28);
    c.lineTo(-k*0.74,-k*0.22);
    c.closePath();
  } else if(typ==='leaf'){
    var a=-0.58, k2=s*0.48;
    var tip=rotPt(0,-k2,a), base=rotPt(0,k2*0.80,a);
    var r1=rotPt(k2*1.08,-k2*0.12,a), r2=rotPt(k2*0.88,k2*0.48,a);
    var l1=rotPt(-k2*0.58,-k2*0.18,a), l2=rotPt(-k2*0.50,k2*0.42,a);
    c.beginPath();
    c.moveTo(tip[0],tip[1]);
    c.bezierCurveTo(r1[0],r1[1], r2[0],r2[1], base[0],base[1]);
    c.bezierCurveTo(l2[0],l2[1], l1[0],l1[1], tip[0],tip[1]);
    c.closePath();
  } else if(typ==='berry'){
    var k2=s*0.48;
    c.beginPath();
    c.moveTo(0,-k2);
    c.bezierCurveTo(k2*0.12,-k2*0.52, k2*0.98,-k2*0.02, k2*0.86,k2*0.34);
    c.bezierCurveTo(k2*0.68,k2*0.94, -k2*0.68,k2*0.94, -k2*0.86,k2*0.34);
    c.bezierCurveTo(-k2*0.98,-k2*0.02, -k2*0.12,-k2*0.52, 0,-k2);
    c.closePath();
  } else {
    c.beginPath(); c.arc(0,0,k,0,7); c.closePath();
  }
}

function drawIconPop(c, typ, s){
  if(!typ) return;
  var b=popPal(typ);
  pathShapePop(c, typ, s);
  var g=RG2(c,-s*0.16,-s*0.20,s*0.72,[0,b.hi,0.42,b.mid,1,b.lo]);
  c.fillStyle=g; c.fill();
  pathShapePop(c, typ, s);
  c.strokeStyle=INK_POP;
  c.lineWidth=Math.max(3.8, typ==='flower'?s*0.075:s*0.10);
  c.lineJoin='round'; c.lineCap='round';
  c.stroke();
  // 꽃은 테두리가 잎을 가리지 않게 분홍을 한 번 더 채움
  if(typ==='flower'){
    pathShapePop(c, typ, s);
    c.fillStyle=g; c.fill();
  }
  // highlight
  c.save();
  pathShapePop(c, typ, s); c.clip();
  c.globalAlpha=0.75;
  if(typ==='yuza'){
    c.fillStyle='rgba(255,255,255,.75)';
    c.beginPath(); c.arc(0,-s*0.06,s*0.10,0,7); c.fill();
  } else if(typ==='jelly'){
    c.fillStyle='rgba(255,255,255,.8)';
    c.beginPath(); c.moveTo(-s*0.12,-s*0.32); c.lineTo(s*0.08,-s*0.38); c.lineTo(s*0.02,-s*0.12); c.closePath(); c.fill();
  } else if(typ==='flower'){
    c.fillStyle='rgba(255,255,255,.55)';
    c.beginPath(); c.arc(0,-s*0.22,s*0.10,0,7); c.fill();
  } else if(typ==='berry'){
    c.fillStyle='rgba(255,255,255,.8)';
    E2(c,-s*0.10,-s*0.02,s*0.10,s*0.16,-0.3); c.fill();
  } else if(typ==='leaf'){
    c.rotate(-0.58);
    c.fillStyle='rgba(255,255,255,.7)';
    E2(c,-s*0.08,-s*0.08,s*0.10,s*0.16,0); c.fill();
  } else {
    c.fillStyle='rgba(255,255,255,.8)';
    E2(c,-s*0.12,-s*0.12,s*0.14,s*0.10,-0.4); c.fill();
  }
  c.restore();
  // details
  if(typ==='guk'){
    c.save();
    c.strokeStyle=INK_POP; c.fillStyle='#2EAA22';
    c.lineWidth=Math.max(1.8,s*0.045); c.lineCap='round';
    c.beginPath(); c.moveTo(0,-s*0.42); c.lineTo(0,-s*0.62); c.stroke();
    c.beginPath();
    c.moveTo(0,-s*0.54); c.quadraticCurveTo(s*0.18,-s*0.70, s*0.22,-s*0.50);
    c.quadraticCurveTo(s*0.10,-s*0.48, 0,-s*0.54);
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  } else if(typ==='flower'){
    c.fillStyle='#FFE45A'; c.strokeStyle=INK_POP; c.lineWidth=Math.max(1.8,s*0.045);
    c.beginPath(); c.arc(0,0,s*0.13,0,7); c.fill(); c.stroke();
  } else if(typ==='leaf'){
    c.save();
    c.rotate(-0.58);
    c.strokeStyle=INK_POP; c.globalAlpha=0.55;
    c.lineWidth=Math.max(2,s*0.05); c.lineCap='round';
    c.beginPath(); c.moveTo(0,-s*0.40); c.lineTo(0,s*0.38); c.stroke();
    c.globalAlpha=1;
    c.lineWidth=Math.max(2.2,s*0.055);
    c.beginPath(); c.moveTo(0,s*0.38); c.lineTo(0,s*0.52); c.stroke();
    c.restore();
  } else if(typ==='jelly'){
    c.strokeStyle='rgba(255,255,255,.45)';
    c.lineWidth=Math.max(1.4,s*0.03);
    c.beginPath(); c.moveTo(0,-s*0.45); c.lineTo(0,s*0.45); c.stroke();
    c.beginPath(); c.moveTo(-s*0.33,-s*0.18); c.lineTo(s*0.33,-s*0.18); c.stroke();
  } else if(typ==='berry'){
    c.fillStyle='rgba(255,255,255,.9)';
    c.beginPath(); c.arc(-s*0.10,-s*0.02,s*0.07,0,7); c.fill();
  }
}

function drawIcePop(c, typ, s, layer){
  // 서리를 아주 얇게 — 색이 탁해지지 않게 채우기는 하지 않음
  layer=Math.max(1, layer|0);
  c.save();
  if(typ){
    pathShapePop(c, typ, s);
  } else {
    c.beginPath(); c.arc(0,0,s*0.46,0,7);
  }
  c.strokeStyle='rgba(255,255,255,.92)';
  c.lineWidth=Math.max(layer>=2?3.2:2.2,s*(layer>=2?0.075:0.055));
  c.stroke();
  if(typ) pathShapePop(c, typ, s);
  else { c.beginPath(); c.arc(0,0,s*0.46,0,7); }
  c.strokeStyle=layer>=2?'rgba(60,140,210,.75)':'rgba(80,160,220,.45)';
  c.lineWidth=Math.max(layer>=2?2.2:1.2,s*(layer>=2?0.05:0.03));
  c.stroke();
  // 가장자리 반짝이 두 개만
  [[-0.30,-0.22,0.055],[0.26,0.20,0.045]].forEach(function(d){
    c.save();
    c.translate(d[0]*s,d[1]*s);
    c.rotate(0.6);
    c.fillStyle='rgba(255,255,255,0.9)';
    c.beginPath();
    c.moveTo(0,-d[2]*s); c.lineTo(d[2]*s*0.28,0); c.lineTo(0,d[2]*s); c.lineTo(-d[2]*s*0.28,0);
    c.closePath(); c.fill();
    c.restore();
  });
  c.restore();
}

function drawSleepyPop(c, typ, s, special){
  if(typ){
    drawIconPop(c, typ, s*0.92);
    if(special==='h'||special==='v') drawStripes(c, typ, s*0.92, special);
    c.save();
    c.translate(0, s*0.10);
    c.scale(0.68, 0.68);
    drawSleepyBody(c, s);
    c.restore();
  } else {
    drawSleepyBody(c, s);
  }
}

function drawBlockPop(c,x,y,s,cell){
  c.save();
  c.translate(x,y);
  c.rotate(cell.rot||0);
  var typ=cell.t;
  if(cell.sleepy){
    drawSleepyPop(c, typ, s, cell.special);
    if(cell.ice) drawIce(c, typ, s, cell.ice);
  } else if(cell.special==='bomb'){
    drawBomb(c, s);
    if(cell.ice) drawIce(c, typ, s, cell.ice);
  } else {
    drawIconPop(c, typ, s);
    if(cell.special==='h'||cell.special==='v') drawStripes(c, typ, s, cell.special);
    if(cell.ice) drawIce(c, typ, s, cell.ice);
  }
  if(cell.sel){
    c.strokeStyle='rgba(255,230,80,.95)';
    c.lineWidth=Math.max(3,s*0.07);
    c.setLineDash([s*0.12,s*0.08]);
    if(cell.sleepy||cell.special==='bomb'){ c.beginPath(); c.arc(0,0,s*0.52,0,7); c.stroke(); }
    else { pathShapePop(c, typ, s*1.08); c.stroke(); }
    c.setLineDash([]);
  }
  c.restore();
}


function drawIceBadge(c, s){
  // 목표 칸용 얼음 결정. 보라 보석과 다르게 옅은 청록.
  c.save();
  var k=s*0.44;
  c.beginPath();
  c.moveTo(0,-k*1.02);
  c.lineTo(k*0.70,-k*0.22);
  c.lineTo(k*0.52,k*0.42);
  c.lineTo(0,k*0.98);
  c.lineTo(-k*0.52,k*0.42);
  c.lineTo(-k*0.70,-k*0.22);
  c.closePath();
  var g=RG2(c,-s*0.12,-s*0.22,s*0.72,[0,'#F6FCFF',0.4,'#B8EBFF',1,'#5AAED8']);
  c.fillStyle=g; c.fill();
  c.strokeStyle='rgba(20,70,110,.92)';
  c.lineWidth=Math.max(3.2,s*0.08);
  c.lineJoin='round'; c.lineCap='round';
  c.stroke();
  c.strokeStyle='rgba(255,255,255,.8)';
  c.lineWidth=Math.max(1.5,s*0.03);
  c.beginPath(); c.moveTo(0,-k*0.78); c.lineTo(0,k*0.72); c.stroke();
  c.beginPath(); c.moveTo(-k*0.48,-k*0.14); c.lineTo(k*0.48,-k*0.14); c.stroke();
  c.fillStyle='rgba(255,255,255,.95)';
  c.beginPath();
  c.moveTo(-k*0.14,-k*0.52); c.lineTo(k*0.10,-k*0.60); c.lineTo(k*0.02,-k*0.22);
  c.closePath(); c.fill();
  // 작은 반짝이
  [[-0.28,0.22,0.055],[0.30,0.10,0.045]].forEach(function(d){
    c.save(); c.translate(d[0]*s,d[1]*s); c.rotate(0.7);
    c.beginPath();
    c.moveTo(0,-d[2]*s); c.lineTo(d[2]*s*0.28,0); c.lineTo(0,d[2]*s); c.lineTo(-d[2]*s*0.28,0);
    c.closePath(); c.fill();
    c.restore();
  });
  c.restore();
}

if(typeof module !== 'undefined') module.exports = {drawBlock, drawMini, drawIcon, BLOCKS, BLOCK_ORDER, drawIce, drawSleepy, drawBomb, pathShape, setBlockStyle, getBlockStyle, setIceStyle, getIceStyle, BLOCKS_BOLD, BLOCKS_POP, paintPlainBoard, applyBoardChrome, TYPE_NAMES, typeName, drawIceBadge};
