// ===== 테마: 카피바라 마스코트 (클레이 토이 스타일, v1에서 이식) =====
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function E(c,x,y,rx,ry,a){c.beginPath();c.ellipse(x,y,rx,ry,a||0,0,7)}
function RG(c,x,y,r,st){var g=c.createRadialGradient(x,y,0,x,y,r);for(var i=0;i<st.length;i+=2)g.addColorStop(st[i],st[i+1]);return g}
function capy3d(c,mood,bl,noYuzu,H){ // 클레이 토이 카피바라 (3/4 측면, 원점 기준)
 c.lineJoin=c.lineCap='round';var O='rgba(80,52,30,.75)';c.strokeStyle=O;c.lineWidth=2.2;
 c.fillStyle='#7a4e2e';rr(c,-44,30,11,16,5);c.fill();rr(c,-2,30,11,16,5);c.fill(); // 뒷다리(먼쪽)
 if(H&&H.fb){c.save();H.fb(c);c.restore()}
 c.fillStyle=RG(c,-30,-2,62,[0,'#e2ad78',.55,'#c08452',1,'#875733']);rr(c,-54,-6,78,46,23);c.fill(); // 통통한 몸통
 c.save();rr(c,-54,-6,78,46,23);c.clip();c.strokeStyle='rgba(255,228,190,.7)';c.lineWidth=5;rr(c,-57,-9,78,46,23);c.stroke();
 c.fillStyle='rgba(70,40,20,.22)';c.beginPath();c.ellipse(14,10,18,24,0,0,7);c.fill();c.restore();rr(c,-54,-6,78,46,23);c.stroke();
 if(H&&H.body){c.save();H.body(c);c.restore();c.strokeStyle=O;c.lineWidth=2.2}
 c.fillStyle=RG(c,-30,40,14,[0,'#a8774c',1,'#6e4428']);rr(c,-36,32,12,15,5);c.fill();c.stroke();rr(c,8,32,12,15,5);c.fill();c.stroke(); // 앞다리
 if(H&&H.feet){c.save();H.feet(c);c.restore();c.strokeStyle=O;c.lineWidth=2.2}
 c.fillStyle=RG(c,10,-26,7,[0,'#b98657',1,'#6e4428']);E(c,10,-24,5.5,5);c.fill();c.stroke();c.fillStyle='#5a3820';E(c,10.5,-23.5,2.5,2.4);c.fill(); // 작은 귀(높고 뒤)
 c.lineWidth=4.4;rr(c,2,-24,46,40,15);c.stroke();rr(c,30,-17,30,32,13);c.stroke();c.lineWidth=2.2;
 c.fillStyle=RG(c,16,-20,50,[0,'#e8b582',.5,'#c68a55',1,'#8a5a34']);rr(c,2,-24,46,40,15);c.fill(); // 네모난 머리(평평한 정수리)
 c.save();rr(c,2,-24,46,40,15);c.clip();c.fillStyle='rgba(255,226,186,.55)';E(c,22,6,11,8);c.fill(); // 밝은 볼
 c.strokeStyle='rgba(255,230,200,.6)';c.lineWidth=4;rr(c,0,-26,46,40,15);c.stroke();c.restore();
 c.fillStyle=RG(c,40,-12,30,[0,'#c99062',.6,'#b07849',1,'#86562f']);rr(c,30,-17,30,32,13);c.fill(); // 길고 뭉툭한 주둥이
c.save();rr(c,30,-17,30,32,13);c.clip();c.fillStyle='rgba(70,40,20,.2)';c.fillRect(30,-17,32,8);c.restore();
  c.fillStyle='rgba(255,240,215,.55)';E(c,40,-12,8,2.6,-.1);c.fill(); // 주둥이 하이라이트
 c.fillStyle='#3a2416';E(c,51,-9,1.8,3.2,.6);c.fill();E(c,56.5,-8,1.5,2.8,.6);c.fill(); // 콧구멍 슬릿
 c.strokeStyle='#4a2e1c';c.lineWidth=1.8;c.beginPath();c.moveTo(54,4);c.lineTo(54,8);c.moveTo(47,10);c.quadraticCurveTo(54,mood===2?7:12,59,9);c.stroke(); // 입
 c.lineWidth=2.4;c.strokeStyle='#3a2416';
 if(mood===1){c.beginPath();c.arc(22,-10,3.6,Math.PI*1.1,-.1);c.stroke()}
 else if(mood===2){c.beginPath();c.moveTo(17,-17);c.lineTo(27,-14);c.stroke();c.beginPath();c.arc(22,-10,3,.2,Math.PI-.2);c.stroke();
  c.fillStyle=RG(c,21,-2,7,[0,'#e6f3ff',.5,'#9ec9ff',1,'#5d9be0']);c.beginPath();c.moveTo(22,-6);c.quadraticCurveTo(27,2,22,5);c.quadraticCurveTo(17,2,22,-6);c.fill();c.fillStyle='#fff';E(c,20.6,0,1.1,1.8);c.fill()}
 else if(bl){c.beginPath();c.arc(22,-11,3.2,.3,Math.PI-.3);c.stroke()}
 else{c.fillStyle=RG(c,21,-11,4,[0,'#5a3c2a',1,'#1e130c']);E(c,22,-10,2.8,3);c.fill();c.fillStyle='#fff';E(c,21,-11,1,1.1);c.fill();
  c.strokeStyle='#6e4428';c.lineWidth=2.2;c.beginPath();c.moveTo(18.5,-11.5);c.lineTo(25.5,-11.5);c.stroke()} // 졸린 눈꺼풀
 c.fillStyle=RG(c,28,1,6,[0,'rgba(235,130,95,.45)',1,'rgba(235,130,95,0)']);E(c,28,1,6,4);c.fill();
 if(!noYuzu)yuzuAt(c,22,-31,1)}
// 유자(브랜드 표시): 항상 보이게 — 모자를 써도 맨 마지막에 그림. (x,y)=열매 중심, sh=그림자
function yuzuAt(c,x,y,sh){c.save();c.translate(x,y);c.lineJoin=c.lineCap='round';if(sh){c.fillStyle='rgba(70,40,20,.25)';E(c,0,6.5,8,2);c.fill()}
 c.strokeStyle='rgba(80,52,30,.75)';c.lineWidth=2.2;c.fillStyle=RG(c,-3,-3,10,[0,'#fff6c2',.45,'#ffd36e',1,'#e09a2e']);c.beginPath();c.arc(0,0,7.5,0,7);c.fill();c.stroke();
 c.fillStyle='rgba(255,255,255,.9)';E(c,-2.5,-3,2.4,1.5,-.6);c.fill();c.fillStyle='rgba(200,130,40,.35)';c.beginPath();c.arc(-2,0,.6,0,7);c.arc(2,3,.6,0,7);c.fill();
 c.fillStyle=RG(c,5,-7,8,[0,'#d4f7de',1,'#5fbf7f']);E(c,7,-5,6.5,3.2,.5);c.fill();c.stroke();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1;c.beginPath();c.moveTo(3,-7);c.lineTo(10,-4);c.stroke();c.restore()}
function capyShadow(c){c.fillStyle=RG(c,0,0,1,[0,'rgba(91,70,54,.38)',.6,'rgba(91,70,54,.16)',1,'rgba(91,70,54,0)']);c.save();c.scale(48,9);c.beginPath();c.arc(0,0,1,0,7);c.restore();c.fill()}

// 잘리지 않게 여유 상자(모자 높이)로 그려 유자·발·그림자가 캔버스 안에 들어오게 한다.
var CAPY_BOX = {w:136, h:128, ox:62, oy:68};
function drawCapyOn(el, mood, blink){
  var e = typeof el === 'string' ? document.getElementById(el) : el;
  if(!e) return;
  var w = e.width, h = e.height, c = e.getContext('2d');
  c.clearRect(0, 0, w, h);
  var B = CAPY_BOX, k = Math.min(w / B.w, h / (B.h + 8));
  var ox = (w - B.w * k) / 2, oy = (h - (B.h + 8) * k) / 2;
  c.save();
  c.translate(ox, oy);
  c.scale(k, k);
  c.translate(B.ox, B.oy);
  c.save();
  c.translate(-5, 46);
  capyShadow(c);
  c.restore();
  capy3d(c, mood || 0, !!blink, false);
  c.restore();
}
function poseWinDance(stars, u){
  stars=stars|0; if(stars<1) stars=1; if(stars>3) stars=3;
  u=((u%1)+1)%1;
  var p={x:0,y:0,rot:0,sx:1,sy:1,yz:0};
  var a, hop, t;
  if(stars<=1){
    a=u*Math.PI*2;
    p.x=Math.sin(a)*16;
    p.y=Math.sin(a*2)*2;
    p.rot=Math.sin(a)*0.22;
    p.sx=1+Math.sin(a)*0.06;
    p.sy=1-Math.sin(a)*0.05;
    p.yz=Math.sin(a*2)*2;
  }else if(stars===2){
    a=Math.sin(u*Math.PI*2)*0.22;
    if(u<0.14){
      t=u/0.14;
      p.sy=1-0.24*t; p.sx=1+0.22*t; p.y=3*t; p.rot=a*0.45;
    }else if(u<0.52){
      t=(u-0.14)/0.38;
      hop=Math.sin(t*Math.PI);
      p.y=3-24*hop;
      p.sy=0.76+0.40*hop;
      p.sx=1.22-0.28*hop;
      p.rot=a;
      p.yz=-8*hop;
    }else if(u<0.70){
      t=(u-0.52)/0.18;
      hop=Math.sin(t*Math.PI);
      p.y=4*hop; p.sy=0.76+0.08*t; p.sx=1.20-0.08*t; p.rot=a*0.6; p.yz=2*hop;
    }else{
      t=(u-0.70)/0.30;
      p.sy=0.84+0.16*t; p.sx=1.12-0.12*t; p.y=3*(1-t); p.rot=a*(1-t*0.5);
    }
  }else{
    if(u<0.12){
      t=u/0.12;
      p.sy=1-0.28*t; p.sx=1+0.24*t; p.y=5*t;
    }else if(u<0.58){
      t=(u-0.12)/0.46;
      hop=Math.sin(t*Math.PI);
      p.y=5-32*hop;
      p.rot=t*Math.PI*2;
      p.sy=0.72+0.46*hop;
      p.sx=1.24-0.28*hop;
      p.yz=-16*hop;
    }else if(u<0.78){
      t=(u-0.58)/0.20;
      hop=Math.sin(t*Math.PI);
      p.y=5+3*hop; p.sy=0.70+0.14*t; p.sx=1.26-0.14*t; p.yz=5*hop;
    }else{
      t=(u-0.78)/0.22;
      p.sy=0.84+0.16*t; p.sx=1.12-0.12*t; p.y=5*(1-t);
    }
  }
  return p;
}

function drawCapyWin(el, mood, pose){
  var e=typeof el==='string'?document.getElementById(el):el;
  if(!e) return;
  var w=e.width, h=e.height, c=e.getContext('2d');
  c.clearRect(0,0,w,h);
  pose=pose||{x:0,y:0,rot:0,sx:1,sy:1,yz:0};
  var B=CAPY_BOX, jumpRoom=54, sideRoom=28;
  var k=Math.min(w/(B.w+sideRoom*2), h/(B.h+8+jumpRoom));
  var ox=(w-B.w*k)/2, oy=(h-(B.h+8)*k)/2+(jumpRoom*k)*0.42;
  c.save();
  c.translate(ox,oy);
  c.scale(k,k);
  c.translate(B.ox,B.oy);
  var lift=Math.max(0, -pose.y/32);
  c.save();
  c.translate(-5+pose.x*0.25, 46);
  c.scale(1-0.32*lift, 1-0.12*lift);
  capyShadow(c);
  c.restore();
  c.save();
  c.translate(pose.x, pose.y);
  c.rotate(pose.rot||0);
  c.translate(0, 42);
  c.scale(pose.sx||1, pose.sy||1);
  c.translate(0, -42);
  capy3d(c, mood||1, false, true);
  c.restore();
  var hx=22, hy=-31, ca=Math.cos(pose.rot||0), sa=Math.sin(pose.rot||0);
  var sx=pose.sx||1, sy=pose.sy||1;
  var fx=hx*sx, fy=42+(hy-42)*sy;
  var wx=pose.x + fx*ca - fy*sa;
  var wy=pose.y + fx*sa + fy*ca + (pose.yz||0);
  yuzuAt(c, wx, wy, 1);
  c.restore();
}

if(typeof module !== 'undefined') module.exports = {drawCapyOn, drawCapyWin, poseWinDance, capy3d, yuzuAt, capyShadow, rr, E, RG, CAPY_BOX};
