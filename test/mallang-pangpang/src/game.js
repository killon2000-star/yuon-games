// 말랑 팡팡 — 화면, 입력, 애니메이션, 저장
var SAVE_KEY='mpang-save-v1';
var SAY={
  idle:['같은 색 세 개, 옆으로 바꿔 보세요!','톡! 하고 맞추면 터져요.','유자는 항상 내 머리 위에 있어요.'],
  match:['톡! 잘했어요!','좋아요, 이 느낌이에요!','또 맞춰 봐요!'],
  special:['4개를 맞추면 한 줄이 터져요!','줄무늬 블록이다!'],
  bomb:['색 폭탄이다!','한 색이 모두 터져요!'],
  ice:['얼음이 깨졌어요!','시원하게 톡!'],
  wake:['일어나요, 친구!','졸음이 달아났어요!'],
  reshuffle:['둘 곳이 없어서 판을 섞었어요!'],
  win:['완벽해요!','정말 잘했어요!'],
  fail:['다음엔 할 수 있어요!','한 번 더 해볼까요?']
};
function pickSay(k){ var a=SAY[k]||SAY.idle; return a[(Math.random()*a.length)|0]; }

var G={
  screen:'title', st:null, save:{coins:0, max:1, stars:{}, music:true, plv:1, xp:0},
  sel:null, busy:false, fast:false, say:'', mood:0, blink:false,
  sprites:[], parts:[], hintCells:null, lastSnap:null,
  layout:{pad:36, gap:8, cell:80, size:0, land:false}
};

function loadSave(){
  try{ var r=JSON.parse(localStorage.getItem(SAVE_KEY)||'null'); if(r&&typeof r==='object') G.save=Object.assign(G.save,r); }catch(e){}
}
function writeSave(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(G.save)); }catch(e){} }
function coins(n){ if(n!=null){ G.save.coins=Math.max(0,(G.save.coins|0)+n); writeSave(); } return G.save.coins|0; }

var IC={
  pause:'<path d="M8.5 5v14M15.5 5v14"/>',
  play:'<path class="f" d="M7.5 4.6c0-1 1.1-1.6 2-1.1l10.3 6.9c.8.5.8 1.7 0 2.2L9.5 19.5c-.9.5-2-.1-2-1.1z"/>',
  undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  bulb:'<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.8 10.6c.8.7 1.3 1.6 1.3 2.4h5c0-.8.5-1.7 1.3-2.4A6 6 0 0 0 12 3z"/>',
  restart:'<path d="M19.5 13A7.5 7.5 0 1 1 17 6.6"/><path d="M19.5 3.5v5h-5"/>',
  map:'<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/>',
  gift:'<rect x="3.5" y="8" width="17" height="5" rx="1.5"/><path d="M5.5 13v7.5h13V13M12 8v12.5"/><path d="M12 8C10.5 4 6.5 3.5 6.5 6S12 8 12 8zm0 0c1.5-4 5.5-4.5 5.5-2S12 8 12 8z"/>',
  cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  home:'<path d="M3.5 11.5 12 4l8.5 7.5"/><path d="M6 10v10.5h4.5v-6h3v6H18V10"/>',
  music:'<path d="M9 18V5.5l10.5-2V16"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="17" cy="16" r="2.6"/>',
  shirt:'<path d="M8.5 3.8 3.5 7l2.2 4 2.3-1.2v10.4h8V9.8l2.3 1.2 2.2-4-5-3.2c-.6 1.7-2 2.7-3.5 2.7S9.1 5.5 8.5 3.8z"/>',
  trophy:'<path d="M7.5 4h9v5.5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 9.5H5a3 3 0 0 0 3 3M16.5 9.5H19a3 3 0 0 1-3 3"/><path d="M12 14.5v3M9 20.5h6"/>',
  full:'<path d="M8 4H4v4M16 4h4v4M8 20H4v-4M16 20h4v-4"/>',
  shuffle:'<path d="M4 7h4.5L16 17H20"/><path d="M17 14.5 20 17l-3 2.5"/><path d="M4 17h4.5L16 7H20"/><path d="M17 9.5 20 7l-3-2.5"/>'
};
function ICON(n){ return '<svg class="i" viewBox="0 0 24 24">'+(IC[n]||'')+'</svg>'; }

function $(id){ return document.getElementById(id); }
function showScr(name){
  G.screen=name;
  document.querySelectorAll('.scr').forEach(function(s){ s.classList.toggle('on', s.id==='scr-'+name); });
  document.querySelectorAll('.ov').forEach(function(s){ s.classList.remove('on'); });
  $('stage').classList.toggle('has-ov', false);
  var fx=$('fxTitle'); if(fx) fx.style.display = name==='title' ? 'block' : 'none';
  if(name==='title'){ Music.play('title'); drawCapyOn('capyTitle', 1, false); drawTitleFx(); }
  if(name==='game'){ Music.play('bgm'); }
}

function toast(msg){
  var t=$('toast'); if(!t) return;
  t.textContent=msg; t.classList.add('on');
  clearTimeout(toast._t); toast._t=setTimeout(function(){ t.classList.remove('on'); }, 1800);
}

function say(k){ G.say=pickSay(k); var b=$('say'); if(b) b.textContent=G.say; }
function mood(m, dur){
  G.mood=m; drawMascot();
  clearTimeout(mood._t);
  if(dur) mood._t=setTimeout(function(){ G.mood=0; drawMascot(); }, dur);
}
function drawMascot(){ var el=$('capyG'); if(el) drawCapyOn(el, G.mood, G.blink); }

function dur(ms){ return G.fast ? Math.max(8, ms*0.12) : ms; }
function wait(ms){ return new Promise(function(res){ setTimeout(res, dur(ms)); }); }
function anim(ms, fn){
  return new Promise(function(res){
    var t0=performance.now(), d=dur(ms);
    function tick(now){
      var p=d<=0?1:Math.min(1,(now-t0)/d);
      fn(p); if(p<1) requestAnimationFrame(tick); else res();
    }
    requestAnimationFrame(tick);
  });
}

function cellCenter(r,c){
  var L=G.layout;
  return {x:L.pad+c*(L.cell+L.gap)+L.cell/2, y:L.pad+r*(L.cell+L.gap)+L.cell/2};
}
function syncSprites(){
  if(!G.st) return;
  var b=G.st.board, n=b.length, r,c, list=[];
  for(r=0;r<n;r++) for(c=0;c<n;c++){
    if(!b[r][c]) continue;
    var p=cellCenter(r,c);
    list.push({id:b[r][c].id, cell:Engine.cloneCell(b[r][c]), r:r, c:c, x:p.x, y:p.y, scale:1, alpha:1});
  }
  G.sprites=list;
}

function measureBoard(){
  var wrap=document.querySelector('.board-wrap');
  var cv=$('board'); if(!wrap||!cv) return;
  var land=document.body.classList.contains('land');
  G.layout.land=land;
  var cs=getComputedStyle(wrap);
  var padX=(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.paddingRight)||0);
  var padY=(parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0);
  var w=Math.max(160, wrap.clientWidth-padX), h=Math.max(160, wrap.clientHeight-padY);
  var size=Math.floor(Math.max(160, Math.min(w, h)));
  var pad=Math.max(16, Math.round(size*0.036));
  var gap=Math.max(4, Math.round(size*0.01));
  var cell=(size-pad*2-gap*7)/8;
  G.layout={pad:pad,gap:gap,cell:cell,size:size,land:land};
  cv.width=size; cv.height=size;
  cv.style.width=size+'px'; cv.style.height=size+'px';
}

function drawBoardCanvas(){
  var cv=$('board'); if(!cv) return;
  var c=cv.getContext('2d'), L=G.layout, n=8, r, col;
  c.clearRect(0,0,cv.width,cv.height);
  var sty=(typeof getBlockStyle==='function')?getBlockStyle():'current';
  if((sty==='C'||sty==='D') && typeof paintPlainBoard==='function'){
    paintPlainBoard(c, cv, L, n);
  } else {
    c.fillStyle='rgba(91,70,54,.06)';
    var styA=sty==='A';
    for(r=0;r<n;r++) for(col=0;col<n;col++){
      if(styA && G.st && G.st.board && G.st.board[r] && G.st.board[r][col]) continue;
      var x=L.pad+col*(L.cell+L.gap), y=L.pad+r*(L.cell+L.gap);
      var rr=L.cell*0.28;
      c.beginPath(); c.moveTo(x+rr,y); c.arcTo(x+L.cell,y,x+L.cell,y+L.cell,rr); c.arcTo(x+L.cell,y+L.cell,x,y+L.cell,rr); c.arcTo(x,y+L.cell,x,y,rr); c.arcTo(x,y,x+L.cell,y,rr); c.fill();
    }
  }
  // hint
  if(G.hintCells){
    G.hintCells.forEach(function(p){
      var q=cellCenter(p[0],p[1]);
      c.save(); c.strokeStyle='rgba(255,208,0,.95)'; c.lineWidth=Math.max(3,L.cell*0.06);
      c.setLineDash([L.cell*0.1,L.cell*0.08]);
      c.beginPath(); c.arc(q.x,q.y,L.cell*0.48,0,7); c.stroke(); c.restore();
    });
  }
  G.sprites.forEach(function(sp){
    if(sp.alpha<=0.01) return;
    c.save(); c.globalAlpha=sp.alpha;
    var sel=G.sel && G.sel[0]===sp.r && G.sel[1]===sp.c;
    var sty=(typeof getBlockStyle==='function')?getBlockStyle():'current';
    var bsc=(sty==='A'||sty==='B'||sty==='C'||sty==='D')?1:0.96;
    drawBlock(c, sp.x, sp.y, L.cell*bsc*sp.scale, Object.assign({}, sp.cell, {sel:sel}));
    c.restore();
  });
  // particles
  G.parts.forEach(function(p){
    c.globalAlpha=Math.max(0,p.life);
    c.fillStyle=p.col;
    c.beginPath(); c.arc(p.x,p.y,p.r,0,7); c.fill();
    c.globalAlpha=1;
  });
}

function burst(x,y, typ){
  var mid=(BLOCKS[typ]&&BLOCKS[typ].mid)||'#FFD000';
  for(var i=0;i<10;i++){
    var a=Math.random()*Math.PI*2, sp=1.2+Math.random()*3.2;
    G.parts.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-1, r:2+Math.random()*3.5, col:mid, life:1});
  }
}
function tickParts(){
  G.parts=G.parts.filter(function(p){
    p.x+=p.vx; p.y+=p.vy; p.vy+=0.12; p.life-=0.03; return p.life>0;
  });
}

var rafOn=false;
function loop(){
  rafOn=true;
  tickParts();
  if(G.screen==='game' || $('ovWin').classList.contains('on') || $('ovFail').classList.contains('on')) drawBoardCanvas();
  requestAnimationFrame(loop);
}

function drawGoals(){
  var box=$('goals'); if(!box||!G.st) return;
  box.innerHTML='';
  G.st.goals.forEach(function(g,i){
    var d=document.createElement('div'); d.className='goal';
    var cv=document.createElement('canvas'); cv.width=104; cv.height=104;
    var ctx=cv.getContext('2d');
    var name='', lab=(g.max-g.n)+'/'+g.max;
    if(g.kind==='collect'){ name=(typeof typeName==='function'?typeName(g.t):g.t); drawMini(ctx,g.t,52,54,84); lab=(g.max-g.n)+'/'+g.max; }
    else if(g.kind==='ice'){ name='얼음'; ctx.save(); ctx.translate(52,54); if(typeof drawIceBadge==='function') drawIceBadge(ctx,84); else { drawMini(ctx,'yuza',0,0,84); drawIce(ctx,'yuza',84); } ctx.restore(); }
    else { name='깨우기'; ctx.save(); ctx.translate(52,54); drawSleepy(ctx,84); ctx.restore(); }
    var now=g.max-g.n;
    d.innerHTML='';
    d.appendChild(cv);
    var n=document.createElement('div'); n.className='name'; n.textContent=name; d.appendChild(n);
    var l=document.createElement('div'); l.className='lab'; l.innerHTML='<span class="now">'+now+'</span>/'+g.max; d.appendChild(l);
    box.appendChild(d);
  });
  $('movesN').textContent=G.st.moves;
  $('gLv').textContent='스테이지 '+G.st.id;
  $('nUndo').textContent=G.st.undos;
  $('nHint').textContent=G.st.hints;
  document.querySelectorAll('.coin').forEach(function(el){ el.textContent=coins().toLocaleString('ko-KR'); });
  var sh=$('nShuf'); if(sh) sh.textContent=G.st.shuffles;
}

function drawTitleFx(){
  var cv=$('fxTitle'); if(!cv) return;
  var st=$('stage').getBoundingClientRect();
  cv.width=Math.max(1,$('stage').clientWidth); cv.height=Math.max(1,$('stage').clientHeight);
  var c=cv.getContext('2d'), W=cv.width, H=cv.height;
  c.clearRect(0,0,W,H);
  var items=[
    {x:W*0.10,y:H*0.22,s:Math.min(96,W*0.09),t:'guk'},
    {x:W*0.92,y:H*0.23,s:Math.min(86,W*0.08),t:'yuza'},
    {x:W*0.09,y:H*0.36,s:Math.min(88,W*0.08),t:'flower'},
    {x:W*0.93,y:H*0.36,s:Math.min(80,W*0.075),t:'jelly',special:'h'},
    {x:W*0.10,y:H*0.58,s:Math.min(84,W*0.08),t:'leaf'},
    {x:W*0.92,y:H*0.62,s:Math.min(92,W*0.085),special:'bomb'},
    {x:W*0.11,y:H*0.88,s:Math.min(82,W*0.08),t:'berry'},
    {x:W*0.92,y:H*0.90,s:Math.min(76,W*0.075),t:'guk'}
  ];
  items.forEach(function(it){ drawMini(c, it.t||'yuza', it.x, it.y, it.s, it.special); });
}

function snapshot(){
  if(!G.st) return;
  G.lastSnap={
    board:Engine.cloneBoard(G.st.board),
    moves:G.st.moves, goals:G.st.goals.map(function(g){ return {kind:g.kind,t:g.t,n:g.n,max:g.max}; }),
    undos:G.st.undos
  };
}
function nextLevelId(){
  return ((G.st&&G.st.id)||1)+1;
}

function startLevel(id, seed){
  id=id||1;
  var spec=getLevel(id);
  var useSeed=(seed!=null)?seed:(spec.seed!=null?spec.seed:((Date.now()%100000)+id*17));
  G.st=Engine.makeLevelState(spec, useSeed);
  G.sel=null; G.hintCells=null; G.lastSnap=null; G.busy=false; G.parts=[];
  showScr('game');
  closeOv();
  say('idle'); mood(0);
  requestAnimationFrame(function(){
    measureBoard();
    syncSprites();
    drawGoals();
    drawMascot();
    drawBoardCanvas();
    updatePlayBtn();
  });
}

function closeOv(){
  document.querySelectorAll('.ov').forEach(function(s){ s.classList.remove('on'); });
  $('stage').classList.remove('has-ov');
}

function openOv(id){
  closeOv();
  $(id).classList.add('on');
  $('stage').classList.add('has-ov');
}

function finishWin(){
  G.st.won=true;
  G.st.stars=Engine.starsFor(G.st.moves, G.st.movesMax);
  coins(30);
  if(G.st.id>= (G.save.max||1)) G.save.max=G.st.id+1;
  var prev=G.save.stars[G.st.id]|0;
  if(G.st.stars>prev) G.save.stars[G.st.id]=G.st.stars;
  var before={plv:playerLv(), xp:playerXp(), need:xpToNext(playerLv())};
  var xpGain=xpForStars(G.st.stars);
  var xpRes=grantXp(xpGain);
  writeSave();
  drawGoals();
  drawXpHud();
  say('win'); mood(1, 2000);
  Music.jingle('clear');
  $('wTitle').textContent='스테이지 클리어!';
  $('wRate').textContent=G.st.stars>=3?'완벽해요!':(G.st.stars===2?'잘했어요!':'클리어!');
  $('wMoves').textContent=G.st.moves;
  $('wBest').textContent=G.st.moves;
  $('wCoins').textContent='+30';
  var stars=document.querySelectorAll('#ovWin .stars i');
  for(var i=0;i<3;i++) stars[i].classList.toggle('off', i>=G.st.stars);
  drawCapyOn('capyW', 1, false);
  paintXp('W', before.plv, before.xp, before.need);
  if($('xpNumW')) $('xpNumW').textContent='+'+xpGain;
  openOv('ovWin');
  updatePlayBtn();
  animateWinXp(before, xpRes);
}
function finishFail(){
  G.st.lost=true;
  say('fail'); mood(2, 2400);
  Music.jingle('stuck');
  drawCapyOn('capyF', 2, false);
  openOv('ovFail');
}

async function playSwap(r1,c1,r2,c2){
  if(!G.st||G.busy||G.st.won||G.st.lost) return {ok:false};
  if(!Engine.hasMatchAtOrAfterSwap(G.st.board,r1,c1,r2,c2) && !(G.st.board[r1][c1]&&G.st.board[r1][c1].special) && !(G.st.board[r2][c2]&&G.st.board[r2][c2].special)){
    // still animate invalid via applySwap
  }
  G.busy=true; G.hintCells=null; G.sel=null;
  snapshot();
  var res=Engine.applySwap(G.st.board, r1,c1,r2,c2, G.st.types, G.st.rng);
  if(res.invalid){
    await animateSwap(r1,c1,r2,c2, true);
    G.busy=false; syncSprites(); drawBoardCanvas();
    return res;
  }
  await animateSwap(r1,c1,r2,c2, false);
  G.st.moves=Math.max(0, G.st.moves-1);
  drawGoals();
  for(var i=0;i<res.steps.length;i++){
    var step=res.steps[i];
    if(step.type==='pulse'){
      var pulse=step.pulse;
      Engine.applyCollected(G.st.goals, pulse.collected||{}, pulse.iceBroke?pulse.iceBroke.length:0, pulse.woke?pulse.woke.length:0);
      drawGoals();
      await animatePulse(pulse);
    } else if(step.type==='reshuffle'){ say('reshuffle'); toast('판을 섞었어요'); await wait(200); syncSprites(); }
  }
  if((res.collected&&Object.keys(res.collected).length) || res.iceBroke || res.woke){
    if(res.steps.some(function(s){ return s.type==='pulse' && s.pulse.spawned.some(function(p){return p.cell.special==='bomb';}); })){ say('bomb'); mood(1,800); }
    else if(res.steps.some(function(s){ return s.type==='pulse' && s.pulse.fired.length; })){ say('special'); mood(1,800); }
    else if(res.woke) say('wake');
    else if(res.iceBroke) say('ice');
    else { say('match'); mood(1,600); }
  }
  drawGoals();
  syncSprites(); drawBoardCanvas();
  if(Engine.goalsDone(G.st.goals)) { drawGoals(); finishWin(); }
  else if(G.st.moves<=0) { drawGoals(); finishFail(); }
  G.busy=false;
  return res;
}

function spriteAt(r,c){ return G.sprites.find(function(s){ return s.r===r && s.c===c; }); }

async function animateSwap(r1,c1,r2,c2, back){
  var a=spriteAt(r1,c1), b=spriteAt(r2,c2);
  if(!a||!b){ syncSprites(); return; }
  var a0={x:a.x,y:a.y}, b0={x:b.x,y:b.y};
  await anim(180, function(p){
    var e=1-Math.pow(1-p,2);
    a.x=a0.x+(b0.x-a0.x)*e; a.y=a0.y+(b0.y-a0.y)*e;
    b.x=b0.x+(a0.x-b0.x)*e; b.y=b0.y+(a0.y-b0.y)*e;
    drawBoardCanvas();
  });
  if(back){
    await anim(180, function(p){
      var e=1-Math.pow(1-p,2);
      a.x=b0.x+(a0.x-b0.x)*e; a.y=b0.y+(a0.y-b0.y)*e;
      b.x=a0.x+(b0.x-a0.x)*e; b.y=a0.y+(b0.y-a0.y)*e;
      drawBoardCanvas();
    });
    a.x=a0.x;a.y=a0.y;b.x=b0.x;b.y=b0.y;
  } else {
    var tr=a.r,tc=a.c; a.r=b.r; a.c=b.c; b.r=tr; b.c=tc;
  }
}

async function animatePulse(pulse){
  // pop
  var popIds={};
  (pulse.popped||[]).forEach(function(p){
    popIds[p.cell.id]=1;
    var sp=G.sprites.find(function(s){ return s.id===p.cell.id; });
    if(sp) burst(sp.x,sp.y, p.cell.t);
  });
  await anim(200, function(p){
    G.sprites.forEach(function(s){ if(popIds[s.id]){ s.scale=1-p; s.alpha=1-p; } });
    drawBoardCanvas();
  });
  G.sprites=G.sprites.filter(function(s){ return !popIds[s.id]; });
  (pulse.iceBroke||[]).forEach(function(p){
    G.sprites.forEach(function(s){ if(s.r===p.r&&s.c===p.c&&s.cell) s.cell.ice=0; });
  });
  // spawn specials in place
  (pulse.spawned||[]).forEach(function(s){
    var q=cellCenter(s.r,s.c);
    G.sprites.push({id:s.cell.id, cell:Engine.cloneCell(s.cell), r:s.r, c:s.c, x:q.x, y:q.y, scale:0.2, alpha:1});
  });
  if(pulse.spawned&&pulse.spawned.length){
    await anim(160, function(p){
      var e=1-Math.pow(1-p,2);
      G.sprites.forEach(function(s){
        if(pulse.spawned.some(function(p){ return p.cell.id===s.id; })) s.scale=0.2+0.8*e;
      });
      drawBoardCanvas();
    });
  }
  // falls + fills
  var L=G.layout;
  (pulse.falls||[]).forEach(function(f){
    var sp=G.sprites.find(function(s){ return s.id===f.cell.id; });
    var dest=cellCenter(f.to[0],f.to[1]);
    if(sp){ sp._tx=dest.x; sp._ty=dest.y; sp.r=f.to[0]; sp.c=f.to[1]; }
  });
  (pulse.fills||[]).forEach(function(s){
    var dest=cellCenter(s.r,s.c);
    var startY=dest.y-(s.r+2)*(L.cell+L.gap);
    G.sprites.push({id:s.cell.id, cell:Engine.cloneCell(s.cell), r:s.r, c:s.c, x:dest.x, y:startY, _tx:dest.x, _ty:dest.y, scale:1, alpha:1});
  });
  var movers=G.sprites.filter(function(s){ return s._tx!=null; });
  if(movers.length){
    movers.forEach(function(s){ s._sx=s.x; s._sy=s.y; });
    await anim(260, function(p){
      var e=1-Math.pow(1-p,3);
      movers.forEach(function(s){ s.x=s._sx+(s._tx-s._sx)*e; s.y=s._sy+(s._ty-s._sy)*e; });
      drawBoardCanvas();
    });
    movers.forEach(function(s){ s.x=s._tx; s.y=s._ty; delete s._tx; delete s._ty; delete s._sx; delete s._sy; });
  }
}

function cellFromEvent(ev){
  var cv=$('board'), L=G.layout;
  var rect=cv.getBoundingClientRect();
  var x=(ev.clientX-rect.left)*(cv.width/rect.width);
  var y=(ev.clientY-rect.top)*(cv.height/rect.height);
  var c=Math.floor((x-L.pad)/(L.cell+L.gap));
  var r=Math.floor((y-L.pad)/(L.cell+L.gap));
  if(r<0||c<0||r>7||c>7) return null;
  var cx=L.pad+c*(L.cell+L.gap), cy=L.pad+r*(L.cell+L.gap);
  if(x<cx||y<cy||x>cx+L.cell||y>cy+L.cell) return null;
  return [r,c];
}

var ptr=null;
function onDown(ev){
  if(G.screen!=='game'||G.busy||!G.st||G.st.won||G.st.lost) return;
  if($('ovWin').classList.contains('on')||$('ovFail').classList.contains('on')||$('ovPause').classList.contains('on')) return;
  var p=cellFromEvent(ev); if(!p) return;
  ev.preventDefault();
  ptr={start:p, last:p, id:ev.pointerId};
  try{ ev.target.setPointerCapture(ev.pointerId); }catch(e){}
  Music.unlock();
}
function onMove(ev){
  if(!ptr||G.busy) return;
  var p=cellFromEvent(ev); if(!p) return;
  if(p[0]===ptr.start[0]&&p[1]===ptr.start[1]) return;
  if(Engine.adj(ptr.start,p)){
    var a=ptr.start; ptr=null;
    playSwap(a[0],a[1],p[0],p[1]);
  }
}
function onUp(ev){
  if(!ptr) return;
  var p=cellFromEvent(ev)||ptr.start;
  var start=ptr.start; ptr=null;
  if(p[0]===start[0]&&p[1]===start[1]){
    if(G.sel && Engine.adj(G.sel, start)){
      var s=G.sel; G.sel=null; playSwap(s[0],s[1],start[0],start[1]);
    } else {
      var cell=G.st.board[start[0]][start[1]];
      if(Engine.swappable(cell)){ G.sel=start; drawBoardCanvas(); }
    }
  }
}

function doUndo(){
  if(!G.st||G.busy||!G.lastSnap||G.st.undos<=0||G.st.won||G.st.lost) return;
  G.st.board=Engine.cloneBoard(G.lastSnap.board);
  G.st.moves=G.lastSnap.moves;
  G.st.goals=G.lastSnap.goals.map(function(g){ return {kind:g.kind,t:g.t,n:g.n,max:g.max}; });
  G.st.undos--;
  G.lastSnap=null; G.sel=null; G.hintCells=null;
  syncSprites(); drawGoals(); drawBoardCanvas();
}
function doHint(){
  if(!G.st||G.busy||G.st.won||G.st.lost) return;
  var mv=Engine.hint(G.st.board, G.st.goals);
  if(!mv){ toast('둘 곳이 없어요'); return; }
  if(G.st.hints>0) G.st.hints--;
  G.hintCells=mv;
  drawGoals(); drawBoardCanvas();
  return mv;
}
function doShuffle(){
  if(!G.st||G.busy||G.st.shuffles<=0||G.st.won||G.st.lost) return;
  Engine.reshuffleBoard(G.st.board, G.st.types, G.st.rng);
  G.st.shuffles--; G.sel=null; G.hintCells=null;
  say('reshuffle'); toast('판을 섞었어요');
  syncSprites(); drawGoals(); drawBoardCanvas();
}
function doRetry(){ if(!G.st) return; closeOv(); startLevel(G.st.id); }

function updatePlayBtn(){
  var n=G.save.max||1;
  var lab=$('tLv'); if(lab) lab.textContent='스테이지 '+n;
  drawXpHud();
}
function renderMap(){
  var box=$('mapGrid'); if(!box) return;
  box.innerHTML='';
  var cap=typeof HANDCRAFTED==='number'?HANDCRAFTED:50;
  var last=Math.max(cap, G.save.max||1);
  var i;
  for(i=1;i<=last;i++){
    if(i===cap+1){
      var hd=document.createElement('div');
      hd.className='map-end';
      hd.textContent='50레벨 다음부터는 끝없이 이어져요';
      box.appendChild(hd);
    }
    var b=document.createElement('button');
    var unlocked=i<= (G.save.max||1);
    b.className='nd'+(unlocked?'':' lock');
    b.disabled=!unlocked;
    var st=G.save.stars[i]|0;
    b.innerHTML='<b>'+i+'</b><small>'+(unlocked?('★★★'.slice(0,st)+'☆☆☆'.slice(st,3)):'잠김')+'</small>';
    b.setAttribute('data-id', String(i));
    (function(id, ok){ b.onclick=function(){ if(ok) startLevel(id); }; })(i, unlocked);
    box.appendChild(b);
  }
}

function viewSize(){
  var vv=window.visualViewport;
  return {
    W:Math.round((vv&&vv.width)?vv.width:window.innerWidth),
    H:Math.round((vv&&vv.height)?vv.height:window.innerHeight),
    top:Math.round((vv&&vv.offsetTop)?vv.offsetTop:0)
  };
}
function syncViewport(){
  var v=viewSize();
  var root=document.documentElement;
  root.style.setProperty('--app-h', v.H+'px');
  root.style.setProperty('--app-top', v.top+'px');
  if(document.body){ document.body.style.height=v.H+'px'; }
}
function setUiScale(){
  var v=viewSize(), W=v.W, H=v.H, land=W>H, s;
  if(!land){
    var chrome=86+36+140+190+200; // top+xp+hud+mascot+boosters
    s=Math.min(1.05, (W-16)/500, (W-24)/(4*120+3*22));
    var boardWant=Math.max(160, W-32);
    var room=H-boardWant-20;
    if(room<chrome*s) s=Math.min(s, room/chrome);
    s=Math.max(0.42, s);
  } else {
    var sideW=Math.min(480, W*0.38);
    var sideH=Math.max(200, H-80);
    s=Math.min(sideW/420, sideH/640, 1.05);
    var botW=4*88+3*16;
    s=Math.min(s, (sideW-8)/botW);
    s=Math.max(0.5, s);
  }
  document.documentElement.style.setProperty('--ui', String(Math.round(s*1000)/1000));
}
function orient(){
  syncViewport();
  var v=viewSize();
  var land=v.W>v.H;
  document.body.classList.toggle('land', land);
  $('stage').classList.toggle('land', land);
  $('stage').classList.toggle('portrait', !land);
  setUiScale();
  if(typeof window.__placeLand==='function') window.__placeLand();
  if(G.screen==='title') drawTitleFx();
  if(G.screen==='game' && G.st){ measureBoard(); syncSprites(); drawBoardCanvas(); }
}


function playerLv(){ return Math.max(1, G.save.plv|0 || 1); }
function playerXp(){ return Math.max(0, G.save.xp|0); }
function xpToNext(lv){ lv=lv||1; return 30+(lv-1)*12; }
function xpForStars(stars){ return stars>=3?40:stars===2?25:15; }
function totalXpHeld(){
  var lv=playerLv(), xp=playerXp(), tot=xp, i;
  for(i=1;i<lv;i++) tot+=xpToNext(i);
  return tot;
}
function xpFromClearedStages(){
  var stars=G.save.stars||{}, max=Math.max(1, G.save.max|0), tot=0, id, s;
  // 클리어한 스테이지(max 이전)와 별 기록에서 경험치를 합산
  var seen={};
  Object.keys(stars).forEach(function(k){
    s=stars[k]|0;
    if(s>0){ tot+=xpForStars(s); seen[String(k|0)]=true; }
  });
  for(id=1;id<max;id++){
    if(!seen[String(id)]) tot+=xpForStars(1);
  }
  return tot;
}
function applyTotalXp(total){
  total=Math.max(0, total|0);
  var lv=1, xp=total;
  while(xp>=xpToNext(lv)){
    xp-=xpToNext(lv);
    lv+=1;
  }
  G.save.plv=lv;
  G.save.xp=xp;
}
function migrateXp(){
  // 경험치 기능 이전 저장에도 별/클리어 기록만큼 소급 적용. 레벨업 코인은 다시 주지 않음.
  if(!(G.save.plv>=1)) G.save.plv=1;
  if(!(G.save.xp>=0)) G.save.xp=0;
  if(!G.save.stars) G.save.stars={};
  var earned=xpFromClearedStages();
  var held=totalXpHeld();
  if(earned>held){
    applyTotalXp(earned);
    writeSave();
  }
}
function grantXp(amount){
  var ups=[], lv=playerLv(), xp=playerXp();
  amount=amount|0; if(amount<0) amount=0;
  xp+=amount;
  while(xp>=xpToNext(lv)){
    xp-=xpToNext(lv);
    lv+=1;
    var reward=20+lv*5;
    G.save.coins=Math.max(0,(G.save.coins|0)+reward);
    ups.push({lv:lv, coins:reward});
  }
  G.save.plv=lv; G.save.xp=xp;
  writeSave();
  return {amount:amount, ups:ups, plv:lv, xp:xp, need:xpToNext(lv)};
}
function paintXp(suf, lv, xp, need){
  var badge=$('xpBadge'+suf), bar=$('xpBar'+suf), num=$('xpNum'+suf);
  if(badge) badge.textContent='Lv '+lv;
  if(bar){
    bar.style.transition='none';
    bar.style.width=Math.max(0, Math.min(100, need? (xp/need*100):0))+'%';
  }
  if(num && suf!=='W') num.textContent=xp+'/'+need;
}
function drawXpHud(){
  var lv=playerLv(), xp=playerXp(), need=xpToNext(lv);
  paintXp('T', lv, xp, need);
  paintXp('G', lv, xp, need);
}
function animateWinXp(before, res){
  var bar=$('xpBarW'), badge=$('xpBadgeW');
  if(!bar) return;
  function setW(pct, trans){
    bar.style.transition=trans?('width '+trans+'ms ease'):'none';
    bar.style.width=Math.max(0,Math.min(100,pct))+'%';
  }
  function showUp(){
    if(!res.ups||!res.ups.length) return;
    var last=res.ups[res.ups.length-1];
    var coins=res.ups.reduce(function(n,u){ return n+u.coins; },0);
    if($('upRate')) $('upRate').textContent='Lv '+last.lv;
    if($('upCoins')) $('upCoins').textContent='+'+coins;
    if($('capyUp')) drawCapyOn('capyUp', 1, false);
    var ov=$('ovLvup'); if(ov){ ov.classList.add('on'); $('stage').classList.add('has-ov'); }
    drawXpHud();
  }
  setW(before.need? (before.xp/before.need*100):0, 0);
  requestAnimationFrame(function(){
    if(res.ups && res.ups.length){
      setTimeout(function(){ setW(100, 500); }, 40);
      setTimeout(function(){
        if(badge) badge.textContent='Lv '+res.plv;
        setW(0, 0);
        requestAnimationFrame(function(){ setW(res.need?(res.xp/res.need*100):0, 500); });
      }, 620);
      setTimeout(showUp, 1200);
    } else {
      setTimeout(function(){ setW(res.need?(res.xp/res.need*100):0, 600); }, 40);
    }
  });
}

var quitFrom=null;
function isStandalone(){
  if(window.navigator && window.navigator.standalone) return true;
  try{ return !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches); }catch(e){ return false; }
}
function askQuit(from){
  quitFrom=from||'title';
  openOv('ovQuit');
}
function cancelQuit(){
  if(quitFrom==='pause') openOv('ovPause');
  else closeOv();
  quitFrom=null;
}
function confirmQuit(){
  writeSave();
  if(typeof Music!=='undefined' && Music.stop) Music.stop();
  try{ window.close(); }catch(e){}
  setTimeout(function(){
    var hint=$('byeHint');
    if(hint) hint.style.display=isStandalone()?'none':'block';
    if($('capyBye')) drawCapyOn('capyBye', 1, false);
    openOv('ovBye');
  }, 60);
}
function restartFromBye(){
  closeOv();
  if(typeof Music!=='undefined' && Music.on){ Music.unlock(); Music.play('title'); }
  showScr('title');
}

function soon(){ toast('곧 열려요. 지금은 본편을 먼저 해요!'); }

function bind(){
  document.querySelectorAll('i[data-ic]').forEach(function(el){ el.outerHTML=ICON(el.getAttribute('data-ic')); });
  $('bPlay').onclick=function(){ Music.unlock(); startLevel(G.save.max||1); };
  $('bLevels').onclick=function(){ Music.unlock(); renderMap(); showScr('levels'); };
  $('lBack').onclick=function(){ showScr('title'); };
  $('bDaily').onclick=soon; $('bGift').onclick=soon; $('bShop').onclick=soon; $('bRank').onclick=soon;
  $('gMenu').onclick=function(){ if(G.st&&!G.st.won&&!G.st.lost) openOv('ovPause'); };
  $('pResume').onclick=function(){ closeOv(); };
  $('pRetry').onclick=doRetry; $('pMap').onclick=function(){ closeOv(); renderMap(); showScr('levels'); };
  $('pHome').onclick=function(){ closeOv(); showScr('title'); };
  if($('bQuit')) $('bQuit').onclick=function(){ askQuit('title'); };
  if($('pQuit')) $('pQuit').onclick=function(){ askQuit('pause'); };
  if($('qNo')) $('qNo').onclick=cancelQuit;
  if($('qYes')) $('qYes').onclick=confirmQuit;
  if($('byeRestart')) $('byeRestart').onclick=restartFromBye;
  if($('upOk')) $('upOk').onclick=function(){ document.getElementById('ovLvup').classList.remove('on'); };

  $('bUndo').onclick=doUndo; $('bHint').onclick=doHint; $('bShuffle').onclick=doShuffle; $('bRestart').onclick=doRetry;
  $('wNext').onclick=function(){ closeOv(); startLevel(nextLevelId()); };
  $('wReplay').onclick=doRetry; $('wMap').onclick=function(){ closeOv(); renderMap(); showScr('levels'); };
  $('wHome').onclick=function(){ closeOv(); showScr('title'); };
  $('fRetry').onclick=doRetry; $('fMap').onclick=function(){ closeOv(); renderMap(); showScr('levels'); };
  $('fHome').onclick=function(){ closeOv(); showScr('title'); };
  function hookMusic(el){ if(!el) return; el.onclick=function(){ Music.unlock(); Music.set(!Music.on); document.querySelectorAll('#bMus,#gMus').forEach(function(b){ b.classList.toggle('off', !Music.on); }); }; }
  hookMusic($('bMus')); hookMusic($('gMus'));
  function hookFs(el){ if(!el) return; el.onclick=function(){
    var root=document.documentElement;
    if(!document.fullscreenElement){ if(root.requestFullscreen) root.requestFullscreen(); }
    else if(document.exitFullscreen) document.exitFullscreen();
  }; }
  hookFs($('bFs')); hookFs($('gFs'));
  function hookLang(el){ if(!el) return; el.onclick=function(){ toast('지금은 한국어만 쓸 수 있어요'); }; }
  hookLang($('bLang')); hookLang($('gLang'));
  var cv=$('board');
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', function(){ ptr=null; });
  document.addEventListener('pointerdown', function(){ Music.unlock(); }, {passive:true});
  window.addEventListener('resize', function(){ syncViewport(); clearTimeout(orient._t); orient._t=setTimeout(orient, 80); });
  window.addEventListener('orientationchange', function(){ syncViewport(); clearTimeout(orient._t); orient._t=setTimeout(orient, 80); });
  if(window.visualViewport){
    visualViewport.addEventListener('resize', function(){ syncViewport(); clearTimeout(orient._t); orient._t=setTimeout(orient, 40); });
    visualViewport.addEventListener('scroll', function(){ syncViewport(); });
  }
  setInterval(function(){
    if(G.screen!=='game'||G.mood) return;
    G.blink=true; drawMascot();
    setTimeout(function(){ G.blink=false; drawMascot(); }, 140);
  }, 3800);
}

function hookApi(){
  window.Pang={
    get ready(){ return true; },
    startLevel:startLevel,
    state:function(){
      if(!G.st) return {screen:G.screen, coins:coins(), max:G.save.max};
      return {
        screen:G.screen, id:G.st.id, moves:G.st.moves, movesMax:G.st.movesMax,
        goals:G.st.goals.map(function(g){ return {kind:g.kind,t:g.t,n:g.n,max:g.max}; }),
        won:!!G.st.won, lost:!!G.st.lost, stars:G.st.stars, coins:coins(),
        busy:G.busy, undos:G.st.undos, hints:G.st.hints, shuffles:G.st.shuffles,
        hasSpecial: G.st.board.some(function(row){ return row.some(function(c){ return c&&c.special; }); }), plv:playerLv(), xp:playerXp(), xpNeed:xpToNext(playerLv())
      };
    },
    hint:function(){ return G.st?Engine.hint(G.st.board,G.st.goals):null; },
    playHint:function(){ var mv=doHint(); if(!mv) return Promise.resolve({ok:false}); return playSwap(mv[0][0],mv[0][1],mv[1][0],mv[1][1]); },
    swap:function(a,b,c,d){ return playSwap(a,b,c,d); },
    setFast:function(v){ G.fast=!!v; },
    setMoves:function(n){ if(G.st) G.st.moves=n; drawGoals(); },
    hudText:function(){
      var lab=document.querySelector('#goals .lab');
      var name=document.querySelector('#goals .name');
      return {
        goals:($('goals')&&$('goals').innerText||'').replace(/\s+/g,' ').trim(),
        lab:lab?lab.innerText.trim():'',
        name:name?name.innerText.trim():'',
        moves:$('movesN')?$('movesN').textContent:'',
        coins:(document.querySelector('#coinPill2 .coin')||{}).textContent||''
      };
    },
    clickNext:function(){ $('wNext').click(); },
    retry:doRetry,
    askQuit:function(from){ askQuit(from||'title'); },
    confirmQuit:confirmQuit,
    grantXp:grantXp,
    migrateXp:migrateXp,
    totalXpHeld:totalXpHeld,
    xpFromClearedStages:xpFromClearedStages,
    drawXpHud:drawXpHud,
    playerLv:playerLv,
    setBlockStyle:function(s){
      if(typeof setBlockStyle==='function') setBlockStyle(s);
      if(G.screen==='game'){ drawGoals(); drawBoardCanvas(); }
    },
    getBlockStyle:function(){ return (typeof getBlockStyle==='function')?getBlockStyle():'current'; },
    setDemoBoard:function(rows){
      if(!G.st||!rows) return false;
      G.st.board=rows;
      syncSprites();
      drawGoals();
      drawBoardCanvas();
      return true;
    },
    showTitle:function(){ closeOv(); showScr('title'); },

    showMap:function(){ closeOv(); renderMap(); showScr('levels'); },
    cellPoint:function(r,c){
      var cv=$('board'), L=G.layout, rect=cv.getBoundingClientRect();
      var p=cellCenter(r,c);
      return {x:rect.left+p.x*(rect.width/cv.width), y:rect.top+p.y*(rect.height/cv.height)};
    },
    boxes:function(){
      var ids=['bMus','bFs','bLang','gMus','gFs','gLang','gMenu','gLv','coinPill','coinPill2','capyG','capyTitle','logo','board','goals','moves','bot','say','xpTitle','xpGame','bQuit','pQuit'];
      var o={};
      ids.forEach(function(id){
        var el=$(id); if(!el) el=document.querySelector('.'+id);
        if(!el) return;
        var r=el.getBoundingClientRect();
        o[id]={x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom, visible:r.width>0&&r.height>0};
      });
      return o;
    }
  };
}

function boot(){
  loadSave();
  if(typeof applyBoardChrome==='function') applyBoardChrome();
  if(typeof Music!=='undefined'){ /* already loaded */ }
  bind();
  document.querySelectorAll('.coin').forEach(function(el){ el.textContent=coins().toLocaleString('ko-KR'); });
  var tot=0; Object.keys(G.save.stars||{}).forEach(function(k){ tot+=G.save.stars[k]|0; });
  document.querySelectorAll('.stot').forEach(function(el){ el.textContent=tot; });
  document.querySelectorAll('#bMus,#gMus').forEach(function(b){ b.classList.toggle('off', !Music.on); });
  migrateXp();
  updatePlayBtn();
  drawXpHud();
  syncViewport();
  orient();
  showScr('title');
  hookApi();
  if(!rafOn) loop();
  document.fonts.ready.then(function(){ drawCapyOn('capyTitle',1,false); drawTitleFx(); document.documentElement.dataset.ready='1'; window.__READY=true; });
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
