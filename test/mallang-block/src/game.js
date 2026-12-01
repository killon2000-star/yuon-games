// 말랑 블록 — UI, input, draw loop
var IC={
  pause:'<path d="M8.5 5v14M15.5 5v14"/>',
  play:'<path class="f" d="M7.5 4.6c0-1 1.1-1.6 2-1.1l10.3 6.9c.8.5.8 1.7 0 2.2L9.5 19.5c-.9.5-2-.1-2-1.1z"/>',
  bulb:'<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.8 10.6c.8.7 1.3 1.6 1.3 2.4h5c0-.8.5-1.7 1.3-2.4A6 6 0 0 0 12 3z"/>',
  restart:'<path d="M19.5 13A7.5 7.5 0 1 1 17 6.6"/><path d="M19.5 3.5v5h-5"/>',
  music:'<path d="M9 18V5.5l10.5-2V16"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="17" cy="16" r="2.6"/>',
  full:'<path d="M8 4H4v4M16 4h4v4M8 20H4v-4M16 20h4v-4"/>',
  gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3.2v2.4M12 18.4v2.4M4.6 6.1l1.7 1.7M17.7 16.2l1.7 1.7M3.2 12h2.4M18.4 12h2.4M4.6 17.9l1.7-1.7M17.7 7.8l1.7-1.7"/>'
};
function ICON(n){return '<svg class="i" viewBox="0 0 24 24">'+(IC[n]||'')+'</svg>';}
document.querySelectorAll('i[data-ic]').forEach(function(el){el.outerHTML=ICON(el.getAttribute('data-ic'));});

var I18N={
  ko:{
    title:'말랑 블록', tagline:'블록을 놓고, 줄을 터뜨리세요!', play:'플레이', resume:'이어서 하기',
    how:'게임 방법', settings:'설정', score:'점수', best:'최고', level:'레벨',
    over:'아쉬워요', noSpace:'놓을 자리가 없어요', again:'다시 하기', cont:'이어하기', home:'처음으로',
    pause:'일시정지', keep:'계속', restart:'다시 시작', close:'닫기',
    music:'음악', sfx:'효과음', on:'켜짐', off:'꺼짐', lang:'한',
    daily:'오늘의 목표', dailyDone:'오늘의 목표 달성! 🎉', pts:'점',
    combo:'콤보', perfect:'퍼펙트!', lvUp:'레벨 업!', newBest:'새 최고 기록!',
    confirm:'다시 시작할까요?', yes:'네', no:'아니요',
    ad:'보상형 광고 자리 (시제품)', adTitle:'테스트 광고',
    h1:'아래 블록 3개 중 하나를 8×8 보드로 끌어 놓으세요.',
    h2:'가로·세로 한 줄이 꽉 차면 지워지고 점수를 얻어요.',
    h3:'연속으로 줄을 지우면 콤보!',
    h4:'놓을 자리가 없으면 끝. 미리 자리를 생각하세요!',
    tut1:'이 블록을 빛나는 자리로 끌어다 놓으세요',
    tut2:'가로나 세로 한 줄을 채우면 사라져요',
    tut3:'좋아요! 연달아 지우면 콤보 점수가 올라가요',
    sayHint:'이 줄을 채우면 터져요!', sayClear:'잘했어! 펑!', sayCombo:'콤보다!',
    sayPerfect:'완벽해요!', sayOver:'다음엔 더 잘할 수 있어요', sayPlay:'블록을 끌어 놓아 보세요!',
    praise:['좋아요!','잘했어!','훌륭해요!','멋져요!','대단해요!'],
    comboSub:'멋진 연속이에요',
    exit:'게임 종료', exitAsk:'게임을 종료할까요?', exitYes:'종료', exitNo:'계속하기',
    bye:'다음에 또 만나요!', byeAgain:'다시 시작', closeHint:'브라우저 탭을 닫으면 끝나요'
  },
  en:{
    title:'Mellow Blocks', tagline:'Place the blocks and clear a line!', play:'Play', resume:'Continue',
    how:'How to play', settings:'Settings', score:'Score', best:'Best', level:'Level',
    over:'So close!', noSpace:'No more space', again:'Play again', cont:'Continue', home:'Home',
    pause:'Paused', keep:'Resume', restart:'Restart', close:'Close',
    music:'Music', sfx:'Sound', on:'On', off:'Off', lang:'EN',
    daily:'Daily goal', dailyDone:'Daily goal done! 🎉', pts:'pts',
    combo:'Combo', perfect:'Perfect!', lvUp:'Level up!', newBest:'New best!',
    confirm:'Start a new game?', yes:'Yes', no:'No',
    ad:'Rewarded ad slot (prototype)', adTitle:'Test ad',
    h1:'Drag one of the 3 blocks onto the 8×8 board.',
    h2:'A full row or column clears and scores.',
    h3:'Clear lines on back-to-back moves for a combo.',
    h4:'The game ends when no block fits. Plan ahead!',
    tut1:'Drag this block onto the glowing spot',
    tut2:'Fill a whole row or column to clear it',
    tut3:'Nice! Clear several lines in a row for combo points',
    sayHint:'Fill this line to pop it!', sayClear:'Nice! Pop!', sayCombo:'Combo!',
    sayPerfect:'Perfect!', sayOver:'You will do even better next time', sayPlay:'Drag a block onto the board!',
    praise:['Good!','Great!','Excellent!','Amazing!','Unbelievable!'],
    comboSub:'What a streak!',
    exit:'Exit game', exitAsk:'Leave the game?', exitYes:'Exit', exitNo:'Keep playing',
    bye:'See you next time!', byeAgain:'Start again', closeHint:'Close this browser tab to finish'
  },
  id:{
    title:'Balok Lembut', tagline:'Letakkan balok dan hapus satu baris!', play:'Main', resume:'Lanjutkan',
    how:'Cara bermain', settings:'Pengaturan', score:'Skor', best:'Terbaik', level:'Level',
    over:'Sayang sekali', noSpace:'Tidak ada tempat lagi', again:'Main lagi', cont:'Lanjut', home:'Beranda',
    pause:'Jeda', keep:'Lanjut', restart:'Ulangi', close:'Tutup',
    music:'Musik', sfx:'Suara', on:'Nyala', off:'Mati', lang:'ID',
    daily:'Target harian', dailyDone:'Target harian tercapai! 🎉', pts:'poin',
    combo:'Kombo', perfect:'Sempurna!', lvUp:'Naik level!', newBest:'Rekor baru!',
    confirm:'Mulai permainan baru?', yes:'Ya', no:'Tidak',
    ad:'Slot iklan berhadiah (prototipe)', adTitle:'Iklan uji',
    h1:'Seret salah satu dari 3 balok ke papan 8×8.',
    h2:'Baris atau kolom yang penuh akan terhapus dan dapat poin.',
    h3:'Hapus garis di langkah berturut-turut untuk kombo.',
    h4:'Permainan selesai jika tidak ada balok yang muat. Rencanakan!',
    tut1:'Seret balok ini ke tempat yang bersinar',
    tut2:'Penuhi satu baris atau kolom untuk menghapusnya',
    tut3:'Hebat! Hapus garis berturut-turut untuk poin kombo',
    sayHint:'Isi baris ini untuk menghapusnya!', sayClear:'Bagus! Pop!', sayCombo:'Kombo!',
    sayPerfect:'Sempurna!', sayOver:'Lain kali pasti lebih baik', sayPlay:'Seret balok ke papan!',
    praise:['Bagus!','Hebat!','Luar biasa!','Menakjubkan!','Tak terpercaya!'],
    comboSub:'Beruntun yang keren!',
    exit:'Keluar permainan', exitAsk:'Keluar dari permainan?', exitYes:'Keluar', exitNo:'Tetap main',
    bye:'Sampai jumpa lagi!', byeAgain:'Mulai lagi', closeHint:'Tutup tab browser ini untuk mengakhiri'
  }
};
var LANGS=['ko','en','id'];
function detectLang(){
  var q=/[?&]lang=(ko|en|id)/.exec(location.search); if(q) return q[1];
  try{ var s=localStorage.getItem('mblock_lang'); if(I18N[s]) return s; }catch(e){}
  var list=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'ko'];
  for(var i=0;i<list.length;i++){
    var n=(list[i]||'').toLowerCase();
    if(/^(id|in|ms)\b/.test(n)) return 'id';
    if(/^ko\b/.test(n)) return 'ko';
    if(/^en\b/.test(n)) return 'en';
  }
  return 'ko';
}

function $(id){return document.getElementById(id);}
function lsGet(k,d){try{var v=localStorage.getItem(k); return v==null?d:v;}catch(e){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function lsDel(k){try{localStorage.removeItem(k);}catch(e){}}

var LANG=detectLang();
function T(k){ var t=I18N[LANG]||I18N.ko; return t[k]!=null?t[k]:(I18N.ko[k]||k); }

var NCOL=JELLY.length;
var G={
  screen:'title',
  board:emptyBoard(),
  tray:[null,null,null],
  score:0, shown:0, best:+lsGet('mblock_best',0)||0,
  combo:0, sinceClear:0, level:1, moves:0,
  playing:false, usedCont:false, tut:null,
  drag:null, ptrMouse:false,
  mood:0, moodT:0, blink:false,
  parts:[], flash:[], pops:[], sweeps:[], floats:[],
  shake:0, dirty:true,
  endCoins:0, newBest:false,
  daily:{d:0,done:0,streak:0,last:0}
};
try{ var d=JSON.parse(lsGet('mblock_daily','null')); if(d) G.daily=d; }catch(e){}

function pxVar(name){
  var n=parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return isFinite(n)?n:0;
}
function viewSize(){
  var vv=window.visualViewport;
  return {
    W:Math.round((vv&&vv.width)?vv.width:innerWidth),
    H:Math.round((vv&&vv.height)?vv.height:innerHeight),
    top:Math.round((vv&&vv.offsetTop)?vv.offsetTop:0),
    left:Math.round((vv&&vv.offsetLeft)?vv.offsetLeft:0)
  };
}
function syncViewport(){
  var v=viewSize(), root=document.documentElement, st=root.style;
  st.setProperty('--app-h', v.H+'px');
  st.setProperty('--app-w', v.W+'px');
  st.setProperty('--app-top', v.top+'px');
  st.setProperty('--app-left', v.left+'px');
  st.setProperty('--vh', v.H+'px');
  st.setProperty('--vw', v.W+'px');
  st.setProperty('--minv', Math.min(v.W,v.H)+'px');
  /* Only keep the portion of env(safe-area-*) that still falls INSIDE the visual
     viewport, so Safari's URL/toolbar chrome is not counted twice. */
  var sat=pxVar('--sat'), sab=pxVar('--sab'), sal=pxVar('--sal'), sar=pxVar('--sar');
  var layoutH=Math.max(innerHeight||0, root.clientHeight||0, v.H+v.top);
  var layoutW=Math.max(innerWidth||0, root.clientWidth||0, v.W+v.left);
  var padT=Math.max(0, Math.round(sat-v.top));
  var padB=Math.max(0, Math.round((v.top+v.H)-(layoutH-sab)));
  var padL=Math.max(0, Math.round(sal-v.left));
  var padR=Math.max(0, Math.round((v.left+v.W)-(layoutW-sar)));
  st.setProperty('--pad-top', padT+'px');
  st.setProperty('--pad-bot', padB+'px');
  st.setProperty('--pad-left', padL+'px');
  st.setProperty('--pad-right', padR+'px');
  v.padT=padT; v.padB=padB; v.padL=padL; v.padR=padR;
  v.uW=Math.max(120, v.W-padL-padR);
  v.uH=Math.max(160, v.H-padT-padB);
  return v;
}
function chromeH(s, mrowS, top0, mrow0, tray0, trayFixed){
  return top0*s + mrow0*s*mrowS + tray0*s + trayFixed;
}
function setUiScale(){
  var v=syncViewport(), W=v.uW, H=v.uH, land=v.W>v.H, s, mrowS=1, boost=0, vgap=8;
  var root=document.documentElement;

  /* HUD scale follows the shorter side, but on a normal phone it is the WIDTH,
     matching iPhone 16. Never shrink HUD just because the phone is tall.
     W/H here are the visual-viewport size minus leftover safe-area insets. */
  var sW=(W-16)/420;
  var sMinv=(Math.min(W,H)-16)/420;
  var aspect=land?W/H:H/W;
  var useCols=land || (W>=560 && H/W<1.50);
  var short=!useCols && H<600;
  var compact=!useCols && H<=800;
  var tall=!useCols && H/W>=1.85;
  document.body.classList.toggle('short', short);
  document.body.classList.toggle('compact', compact);
  document.body.classList.toggle('tall', tall);
  document.body.classList.toggle('cols', useCols);
  document.body.classList.toggle('land', land);

  if(useCols){
    /* Two-column: board as large as the height allows, side column fills the rest.
       Scale HUD by min(vw,vh) so it is never tiny on a wide tablet. */
    s=Math.max(0.85, Math.min(sMinv, 2.85));
    mrowS=1;
    var needTop0=(42+6+108+6+100+6+42+6+42+6+44+20)*s;
    var topui0=s;
    if(needTop0>W-12) topui0=Math.max(0.7, s*(W-12)/needTop0);
    var topH=Math.round(54*topui0)+8;
    var availH=Math.max(200, H-topH-10);
    var sideMin=Math.max(220, Math.round(W*0.30));
    var board=Math.min(availH, W-sideMin-16);
    board=Math.max(200, board);
    var sideW=Math.max(sideMin, W-board-20);
    var capyW=Math.min(140*s, sideW*0.9, Math.max(120, availH*0.24), 220);
    capyW=Math.max(76, capyW);
    root.style.setProperty('--side-w', Math.round(sideW)+'px');
    root.style.setProperty('--capy-w', Math.round(capyW)+'px');
    root.style.setProperty('--board-s', Math.round(board)+'px');
    root.style.setProperty('--tray-boost', '0px');
    root.style.setProperty('--vgap', '8px');
  } else {
    /* Narrow portrait: HUD + capy + score scale by WIDTH, same as iPhone 16. */
    s=Math.max(0.42, Math.min(sW, 2.85));
    mrowS=1;
    var top0=54, mrow0=114, tray0=122, trayFixed=short?6:12;
    var gapFloor=short?6:8;
    var boardPref=Math.max(160, W-28);
    var capyFloor=76; /* ~60% of iPhone 16 capy (~126px) */
    var mrowMin=Math.max(0.63, capyFloor/(140*s));
    function room(ms){ return H-chromeH(s,ms,top0,mrow0,tray0,trayFixed)-2*gapFloor-12; }
    var board=boardPref;
    if(room(1)<boardPref){
      if(short){
        /* SE and other short phones: keep capy at least 60% of iPhone 16, shrink the board. */
        mrowS=mrowMin;
        board=Math.max(200, room(mrowS));
      } else {
        /* Taller/larger phones: keep full HUD, let the board sit a little smaller. */
        mrowS=1;
        board=Math.max(200, room(1));
      }
    }
    var leftover=Math.max(0, room(mrowS)-board);
    /* Extra height: modestly taller tray (pieces are width-capped) and even gaps.
       The play-cluster is then centered so the tray sits up next to the board. */
    if(leftover>0 && tall){
      var slotW=(W-28-Math.max(16, 20*s))/3;
      var boostCap=Math.max(0, slotW*1.5 - 108*s);
      boost=Math.min(boostCap, leftover*0.45);
    }
    vgap=Math.round(Math.max(gapFloor, 4));
    root.style.setProperty('--side-w', '0px');
    root.style.setProperty('--capy-w', 'auto');
    root.style.setProperty('--board-s', Math.round(board)+'px');
    root.style.setProperty('--tray-boost', Math.round(boost)+'px');
    root.style.setProperty('--vgap', vgap+'px');
  }
  root.style.setProperty('--ui', String(Math.round(s*1000)/1000));
  root.style.setProperty('--mrow-s', String(Math.round(mrowS*1000)/1000));
  var needTop=(42+6+108+6+100+6+42+6+42+6+44+20)*s;
  var topui=s;
  if(needTop>W-12) topui=Math.max(useCols?0.7:0.46, s*(W-12)/needTop);
  if(!useCols && W<360 && topui*42>W*0.11) topui=Math.max(0.46, topui*0.96);
  root.style.setProperty('--topui', String(Math.round(topui*1000)/1000));
}
function placeLand(){
  var v=viewSize(), land=v.W>v.H;
  var useCols=land || document.body.classList.contains('cols');
  document.body.classList.toggle('land', land);
  document.body.classList.toggle('cols', useCols);
  $('stage').classList.toggle('land', land);
  $('stage').classList.toggle('cols', useCols);
  var body=document.querySelector('.game-body');
  var mrow=$('mrow'), wrap=$('boardWrap'), side=$('side'), tray=$('tray'), cluster=$('playCluster');
  if(!body||!mrow||!wrap||!side||!tray) return;
  if(useCols){
    if(cluster) body.appendChild(cluster);
    side.appendChild(mrow);
    side.appendChild(tray);
    body.appendChild(wrap);
    body.appendChild(side);
  } else {
    body.insertBefore(mrow, cluster||wrap);
    if(cluster){
      cluster.appendChild(wrap);
      cluster.appendChild(tray);
      body.appendChild(cluster);
    } else {
      body.appendChild(wrap);
      body.appendChild(tray);
    }
  }
}
function applyLang(){
  LANG=I18N[LANG]?LANG:'ko';
  try{ lsSet('mblock_lang', LANG); }catch(e){}
  document.documentElement.lang=LANG;
  $('logo').textContent=T('title');
  $('logo').setAttribute('data-x', T('title'));
  document.title=T('title');
  $('tagline').textContent=T('tagline');
  $('lbPlay').textContent=T('play');
  $('lbResume').textContent=T('resume');
  $('lbHow').textContent=T('how');
  $('lbSet').textContent=T('settings');
  $('lbScore').textContent=T('score');
  $('lbSc').textContent=T('score');
  $('lbBest').textContent=T('best');
  $('lbLv').textContent=T('level');
  $('ovTitle').textContent=T('over');
  $('ovRate').textContent=T('noSpace');
  $('lbAgain').textContent=T('again');
  $('lbCont').textContent=T('cont');
  $('lbHome').textContent=T('home');
  $('pTitle').textContent=T('pause');
  $('lbPResume').textContent=T('keep');
  $('lbPRestart').textContent=T('restart');
  $('lbPHome').textContent=T('home');
  $('hTitle').textContent=T('how');
  $('lbHOk').textContent=T('close');
  $('sTitle').textContent=T('settings');
  $('lbSMus').textContent=T('music');
  $('lbSSfx').textContent=T('sfx');
  $('lbSOk').textContent=T('close');
  $('adTitle').textContent=T('adTitle');
  $('adMsg').textContent=T('ad');
  $('cTitle').textContent=T('confirm');
  $('lbYes').textContent=T('yes');
  $('lbNo').textContent=T('no');
  $('lbTQuit').textContent=T('exit');
  $('lbPQuit').textContent=T('exit');
  $('xTitle').textContent=T('exitAsk');
  $('lbXYes').textContent=T('exitYes');
  $('lbXNo').textContent=T('exitNo');
  $('byeMsg').textContent=T('bye');
  $('lbByeAgain').textContent=T('byeAgain');
  $('byeHint').textContent=T('closeHint');
  var how='<li>'+T('h1')+'</li><li>'+T('h2')+'</li><li>'+T('h3')+'</li><li>'+T('h4')+'</li>';
  $('howList').innerHTML=how;
  document.querySelectorAll('.ib.lang').forEach(function(b){ b.textContent=T('lang'); });
  refreshTitleMeta();
  syncMusicBtns();
  if(G.screen==='game') updateHud();
}

function fmtN(n){ return (n|0).toLocaleString(LANG==='id'?'id-ID':LANG==='en'?'en-US':'ko-KR'); }
function coinsUI(){
  var n=Wallet.read();
  document.querySelectorAll('.coin').forEach(function(el){ el.textContent=fmtN(n); });
}
function refreshTitleMeta(){
  $('tBest').textContent=T('best')+'  '+fmtN(G.best);
  var goal=dailyGoal();
  var done=G.daily.d===todayKey()&&G.daily.done;
  $('tDaily').textContent=(done?T('dailyDone'):'🎯 '+T('daily')+'  '+(G.playing||G.score?G.score:0)+' / '+fmtN(goal)+' '+T('pts'));
  var has=!!loadSave();
  $('bResume').classList.toggle('on', has);
}
function syncMusicBtns(){
  ['tMus','gMus'].forEach(function(id){ var b=$(id); if(b) b.classList.toggle('off', !Music.on); });
  var tm=$('tgMus'), ts=$('tgSfx');
  if(tm){ tm.textContent=Music.on?T('on'):T('off'); tm.classList.toggle('on', Music.on); }
  if(ts){ ts.textContent=Sfx.on?T('on'):T('off'); ts.classList.toggle('on', Sfx.on); }
}

function isStandalone(){
  try{
    if(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
    if(window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches) return true;
  }catch(e){}
  return !!navigator.standalone;
}
function layoutBye(){
  sizeCapy('capyBye');
  drawCapyOn('capyBye', 1, false);
  var hint=$('byeHint');
  if(hint) hint.classList.toggle('on', !isStandalone());
}
function showScr(name){
  G.screen=name;
  document.querySelectorAll('.scr').forEach(function(s){ s.classList.toggle('on', s.id==='scr-'+name); });
  closeAllOv();
  $('fxTitle').style.display=name==='title'?'block':'none';
  if(name==='title'){ Music.play('title'); drawCapyOn('capyTitle', 1, false); drawTitleFx(); refreshTitleMeta(); coinsUI(); }
  if(name==='game'){ Music.play('bgm'); layoutGame(); }
  if(name==='bye'){ layoutBye(); }
}
function openExitConfirm(from){
  G.exitFrom=from||'title';
  closeAllOv();
  var el=$('ovExit'); if(el) el.classList.add('on');
}
function confirmExit(){
  try{ saveGame(); }catch(e){}
  G.playing=false;
  closeAllOv();
  if(Music && Music.stop) Music.stop();
  var closed=false;
  try{ window.close(); closed=!!window.closed; }catch(e){ closed=false; }
  setTimeout(function(){
    if(closed || window.closed) return;
    showScr('bye');
  }, 220);
}
function cancelExit(){
  closeAllOv();
  if(G.exitFrom==='pause' && G.playing) openOv('ovPause');
}
function closeAllOv(){
  document.querySelectorAll('.ov').forEach(function(o){ o.classList.remove('on'); });
  $('scr-game').classList.remove('has-ov');
}
function openOv(id){
  closeAllOv();
  var el=$(id); if(!el) return;
  el.classList.add('on');
  $('scr-game').classList.add('has-ov');
  if(id==='ovOver') drawCapyOn('capyO', G.newBest?1:2, false);
  if(id==='ovHow') drawCapyOn('capyHow', 0, false);
}

/* ---------- daily / save ---------- */
function dailyCheck(){
  if(G.daily.d===todayKey()&&G.daily.done) return false;
  if(G.score<dailyGoal()) return false;
  var e=todayKey(), t=new Date(); t.setDate(t.getDate()-1);
  var y=t.getFullYear()*10000+(t.getMonth()+1)*100+t.getDate();
  G.daily.streak=(G.daily.last===y?G.daily.streak:0)+1;
  G.daily.last=e; G.daily.d=e; G.daily.done=1;
  lsSet('mblock_daily', JSON.stringify(G.daily));
  return true;
}
function saveGame(){
  if(!(G.playing||G.tray.some(Boolean))) return;
  var e='', r,c;
  for(r=0;r<N;r++) for(c=0;c<N;c++) e+=G.board[r][c]<0?'.':G.board[r][c];
  lsSet('mblock_save', JSON.stringify({v:2,b:e,t:G.tray.map(function(p){return p?[p.s.k,p.col]:null;}),s:G.score,c:G.combo,n:G.sinceClear,l:G.level,u:G.usedCont?1:0}));
}
function loadSave(){
  try{ var e=JSON.parse(lsGet('mblock_save','null')); return e&&e.v===2&&e.b&&e.b.length===N*N?e:null; }catch(e){ return null; }
}
function clearSave(){ lsDel('mblock_save'); }

/* ---------- layout / draw ---------- */
var L={cell:40, bx:0, by:0, bs:0, inset:8, gap:2, css:400};
function sizeBoard(){
  var wrap=$('boardWrap'), cv=$('board'), fx=$('fxBoard');
  if(!wrap||!cv) return 0;
  var cs=getComputedStyle(wrap);
  var rootCs=getComputedStyle(document.documentElement);
  var ui=parseFloat(rootCs.getPropertyValue('--ui'))||1;
  var padX=(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.paddingRight)||0);
  var padY=(parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0);
  var cw=Math.max(0, wrap.clientWidth-padX), ch=Math.max(0, wrap.clientHeight-padY);
  var preset=parseFloat(rootCs.getPropertyValue('--board-s'))||0;
  var s;
  if(preset>=160){
    /* Width can cap the board; wrap height follows the canvas, so don't use ch. */
    s=Math.max(160, Math.floor(Math.min(preset, cw||preset)));
  } else {
    s=Math.max(160, Math.floor(Math.min(cw, ch)-Math.round(8*ui)));
  }
  var dpr=Math.min(window.devicePixelRatio||1, 3);
  [cv,fx].forEach(function(el){ el.style.width=s+'px'; el.style.height=s+'px'; el.width=Math.round(s*dpr); el.height=Math.round(s*dpr); el.getContext('2d').setTransform(dpr,0,0,dpr,0,0); });
  var br=cv.getBoundingClientRect(), wr=wrap.getBoundingClientRect();
  fx.style.left=(br.left-wr.left)+'px'; fx.style.top=(br.top-wr.top)+'px';
  L.css=s;
  L.inset=s*0.055; L.gap=s*0.01;
  L.cell=(s-L.inset*2-L.gap*7)/8;
  L.bs=s; L.bx=L.inset; L.by=L.inset;
  return s;
}
function cellXY(r,c){ return [L.inset+c*(L.cell+L.gap), L.inset+r*(L.cell+L.gap)]; }

function drawBoard(){
  var cv=$('board'), s=L.css, ctx=cv.getContext('2d');
  ctx.clearRect(0,0,s,s);
  var r,c;
  for(r=0;r<N;r++) for(c=0;c<N;c++){
    var p=cellXY(r,c);
    rrJ(ctx, p[0]+1, p[1]+1, L.cell-2, L.cell-2, L.cell*0.22);
    ctx.fillStyle='#efe0d0'; ctx.fill();
  }
  if(G.drag && G.drag.lines){
    var hl={};
    G.drag.lines.rows.forEach(function(rr){ for(var i=0;i<N;i++) hl[rr*N+i]=1; });
    G.drag.lines.cols.forEach(function(cc){ for(var i=0;i<N;i++) hl[i*N+cc]=1; });
    for(var k in hl){
      r=k/N|0; c=k%N; p=cellXY(r,c);
      rrJ(ctx, p[0]+1, p[1]+1, L.cell-2, L.cell-2, L.cell*0.22);
      ctx.fillStyle='rgba(255,210,80,.35)'; ctx.fill();
    }
  } else if(G.tut && G.tut.step===1 && G.tut.target){
    var sh=G.tray[0]&&G.tray[0].s;
    if(sh) sh.c.forEach(function(cell){
      var p=cellXY(G.tut.target[0]+cell[0], G.tut.target[1]+cell[1]);
      rrJ(ctx, p[0]+2, p[1]+2, L.cell-4, L.cell-4, L.cell*0.22);
      ctx.fillStyle='rgba(255,230,120,.55)'; ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=3; ctx.stroke();
    });
  }
  var skip={};
  G.flash.forEach(function(f){ if(f.t>=0) skip[f.y*N+f.x]=1; });
  for(r=0;r<N;r++) for(c=0;c<N;c++){
    var col=G.board[r][c];
    if(col<0 || skip[r*N+c]) continue;
    var p=cellXY(r,c), pop=null;
    G.pops.forEach(function(o){ if(o.x===c&&o.y===r) pop=o; });
    if(pop){
      var h=L.cell*(1+0.16*Math.sin(pop.t*Math.PI));
      drawJelly(ctx, col, p[0]+(L.cell-h)/2, p[1]+(L.cell-h)/2, h, null);
    } else drawJelly(ctx, col, p[0], p[1], L.cell, null);
  }
  if(G.drag && G.drag.gr!=null){
    var piece=G.tray[G.drag.i];
    if(piece) piece.s.c.forEach(function(cell){
      var p=cellXY(G.drag.gr+cell[0], G.drag.gc+cell[1]);
      drawJelly(ctx, piece.col, p[0], p[1], L.cell, {alpha:0.45});
    });
  }
}
function drawFx(dt){
  var fx=$('fxBoard'), s=L.css, ctx=fx.getContext('2d');
  ctx.clearRect(0,0,s,s);
  ctx.save();
  var ui=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui'))||1;
  rrJ(ctx, 2, 2, s-4, s-4, 22*ui); ctx.clip();
  var i;
  for(i=G.sweeps.length-1;i>=0;i--){
    var v=G.sweeps[i]; v.t+=dt/380;
    if(v.t>=1){ G.sweeps.splice(i,1); continue; }
    ctx.fillStyle='rgba(255,250,200,'+(0.85*(1-v.t))+')';
    if(v.r!=null) rrJ(ctx, L.inset-L.cell*v.t*0.15, cellXY(v.r,0)[1]-L.cell*v.t*0.25, s-L.inset*2+L.cell*v.t*0.3, L.cell*(1+0.5*v.t), L.cell*0.3);
    else { var x=cellXY(0,v.c)[0]; rrJ(ctx, x-L.cell*v.t*0.25, L.inset-L.cell*v.t*0.15, L.cell*(1+0.5*v.t), s-L.inset*2+L.cell*v.t*0.3, L.cell*0.3); }
    ctx.fill();
  }
  for(i=G.flash.length-1;i>=0;i--){
    var f=G.flash[i]; f.t+=dt/340;
    if(f.t>=1){ G.flash.splice(i,1); continue; }
    var p=cellXY(f.y,f.x);
    if(f.t<0){ drawJelly(ctx, f.col, p[0], p[1], L.cell, {flash:0.2}); }
    else {
      var sc=1+0.2*Math.sin(Math.min(1,f.t)*Math.PI);
      drawJelly(ctx, f.col, p[0], p[1], L.cell, {scale:sc, alpha:1-f.t*0.7, flash:0.5*(1-f.t)});
    }
  }
  for(i=G.parts.length-1;i>=0;i--){
    var p=G.parts[i];
    p.x+=p.vx*dt*0.06; p.y+=p.vy*dt*0.06; p.vy+=0.15*dt*0.06; p.l-=dt/700;
    if(p.l<=0){ G.parts.splice(i,1); continue; }
    ctx.globalAlpha=Math.min(1,p.l);
    if(p.star){
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.l*3);
      ctx.fillStyle='#FFE566'; ctx.beginPath();
      var R=p.r, rr=p.r*0.4, k;
      for(k=0;k<5;k++){ var a=-Math.PI/2+k*Math.PI*2/5, b=a+Math.PI/5;
        if(k===0) ctx.moveTo(Math.cos(a)*R, Math.sin(a)*R); else ctx.lineTo(Math.cos(a)*R, Math.sin(a)*R);
        ctx.lineTo(Math.cos(b)*rr, Math.sin(b)*rr);
      }
      ctx.closePath(); ctx.fill(); ctx.strokeStyle='rgba(60,32,16,.6)'; ctx.lineWidth=1.2; ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle=p.col||'#fff';
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill();
      ctx.strokeStyle='rgba(60,32,16,.45)'; ctx.lineWidth=1; ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  ctx.restore();
  // floating texts in wrap coordinates? keep on fx (board space) plus combo is HTML
  for(i=G.floats.length-1;i>=0;i--){
    var fl=G.floats[i]; fl.t+=dt/900; fl.y-=dt*0.04;
    if(fl.t>=1){ G.floats.splice(i,1); continue; }
    ctx.save();
    ctx.globalAlpha=1-fl.t;
    ctx.font='900 '+(fl.big?Math.round(L.cell*0.9):Math.round(L.cell*0.55))+'px MMF,MMK,sans-serif';
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.lineJoin='round'; ctx.lineWidth=6; ctx.strokeStyle='#5b4636';
    ctx.strokeText(fl.s, fl.x, fl.y);
    ctx.fillStyle=fl.combo?'#ff7ca8':'#fff';
    ctx.fillText(fl.s, fl.x, fl.y);
    ctx.restore();
  }
}
function drawTray(){
  G.tray.forEach(function(sh,i){
    var cv=$('slot'+i), slot=cv&&cv.parentElement; if(!cv||!slot) return;
    slot.classList.toggle('dim', !!(G.drag&&G.drag.i===i));
    var dpr=Math.min(window.devicePixelRatio||1,3);
    var box=slot.getBoundingClientRect();
    var cssW=Math.max(40,Math.round(box.width)), cssH=Math.max(40,Math.round(box.height));
    cv.width=Math.round(cssW*dpr); cv.height=Math.round(cssH*dpr);
    var ctx=cv.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,cssW,cssH);
    if(!sh) return;
    var maxC=0,maxR=0;
    sh.s.c.forEach(function(p){ maxR=Math.max(maxR,p[0]+1); maxC=Math.max(maxC,p[1]+1); });
    var cell=Math.min(cssW/(maxC+0.38), cssH/(maxR+0.38));
    var ox=(cssW-maxC*cell)/2, oy=(cssH-maxR*cell)/2;
    var can=canPlace(G.board, sh.s);
    drawJellyShape(ctx, sh.col, sh.s.c, ox, oy, cell, {alpha:can?1:0.4});
  });
}
function drawTitleFx(){
  var cv=$('fxTitle'); if(!cv) return;
  var dpr=Math.min(window.devicePixelRatio||1,2);
  var W=innerWidth, H=innerHeight;
  cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr);
  cv.style.width=W+'px'; cv.style.height=H+'px';
  var c=cv.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0);
  c.clearRect(0,0,W,H);
  var tall=H>780, wide=W>500;
  var items=[
    {col:5,x:0.10,y:0.14,s:0.10,rot:-0.2},{col:1,x:0.90,y:0.15,s:0.09,rot:0.3},
    {col:0,x:0.07,y:0.27,s:0.085,rot:0.15},{col:4,x:0.93,y:0.28,s:0.09,rot:-0.25}
  ];
  if(tall&&wide){
    items.push({col:6,x:0.07,y:0.68,s:0.08,rot:0.1},{col:0,x:0.93,y:0.68,s:0.08,rot:-0.2});
    items.push({col:2,x:0.10,y:0.88,s:0.09,rot:0.4},{col:3,x:0.90,y:0.87,s:0.10,rot:-0.15});
  }
  items.forEach(function(it){
    c.save(); c.translate(it.x*W, it.y*H); c.rotate(it.rot);
    var sz=Math.min(W,H)*it.s; drawJelly(c, it.col, -sz/2, -sz/2, sz, {alpha:0.95});
    c.restore();
  });
}

function updateHud(){
  var lv=lvFrom(G.score);
  G.level=lv[0];
  $('gLv').textContent=T('level')+' '+G.level;
  if(G.shown<G.score) G.shown=Math.min(G.score, G.shown+Math.max(1,Math.ceil(0.18*(G.score-G.shown))));
  else G.shown=G.score;
  $('scoreN').textContent=fmtN(G.shown);
  $('gBest').textContent=T('best')+'  '+fmtN(G.best);
  $('lvBar').style.width=Math.max(6, 100*(lv[1]/lv[2]))+'%';
  coinsUI();
}
function say(key){ $('say').textContent=T(key); }
function setMood(m, dur){ G.mood=m; G.moodT=dur||0; drawCapyOn('capyG', m, G.blink); }
function showCombo(n, sub){
  var el=$('comboEl');
  $('comboTxt').textContent=T('combo')+' x'+n+'!';
  $('comboSub').textContent=sub||T('comboSub');
  el.classList.add('on');
  clearTimeout(showCombo._t);
  showCombo._t=setTimeout(function(){ el.classList.remove('on'); }, 1200);
}
function hideCombo(){ $('comboEl').classList.remove('on'); }
function tip(msg){
  var t=$('tip');
  if(!msg){ t.classList.remove('on'); return; }
  t.textContent=msg; t.classList.add('on');
  // place over board
  t.style.top=(L.css*0.35)+'px';
}

function spawnParts(x,y,col,n,star){
  var hex=JELLY[col%NCOL], i;
  for(i=0;i<n;i++){
    var ang=Math.random()*6.28, sp=1+4*Math.random();
    G.parts.push({x:x,y:y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp-2,l:1,col:star?'#FFE566':(i%2?hex.hi:hex.mid),r:2+3*Math.random(),star:!!star&&i%3===0});
  }
}
function addFloat(s,x,y,opt){
  opt=opt||{};
  G.floats.push({s:s,x:x,y:y,t:0,big:!!opt.big,combo:!!opt.combo});
}

function almostFullHint(){
  var r,c,best=0,kind=null,idx=-1;
  for(r=0;r<N;r++){
    var n=0; for(c=0;c<N;c++) if(G.board[r][c]>=0) n++;
    if(n>best && n>=5 && n<8){ best=n; kind='r'; idx=r; }
  }
  for(c=0;c<N;c++){
    var n=0; for(r=0;r<N;r++) if(G.board[r][c]>=0) n++;
    if(n>best && n>=5 && n<8){ best=n; kind='c'; idx=c; }
  }
  return best>=6;
}

/* ---------- game flow ---------- */
function fillTray(easy){
  G.tray=newTray(G.board, G.score, NCOL, !!easy);
}
function startTut(){
  G.board=emptyBoard();
  [[5,0],[5,1],[5,2],[5,3],[5,4],[5,5],[6,0],[6,1],[6,6],[7,0],[4,0]].forEach(function(e,i){ G.board[e[0]][e[1]]=i%NCOL; });
  G.tray=[{s:SH[1],col:2},{s:SH[2],col:3},{s:SH[5],col:1}];
  G.tut={step:1,target:[5,6]};
  tip(T('tut1'));
}
function tutStep(n){
  if(!G.tut) return;
  G.tut.step=n;
  if(n===2) tip(T('tut2'));
  if(n===3){ tip(T('tut3')); setTimeout(function(){ if(G.tut&&G.tut.step===3) endTut(); }, 2800); }
}
function endTut(){ G.tut=null; lsSet('mblock_tut','1'); tip(null); }

function newGame(){
  G.board=emptyBoard(); G.score=0; G.shown=0; G.combo=0; G.sinceClear=0;
  G.usedCont=false; G.moves=0; G.level=1; G.endCoins=0; G.newBest=false;
  G.parts=[]; G.flash=[]; G.pops=[]; G.sweeps=[]; G.floats=[]; G.shake=0; G.drag=null;
  hideCombo(); setMood(0,0);
  if(lsGet('mblock_tut','')!=='1') startTut(); else fillTray(true);
  G.playing=true;
  Music.play('bgm');
  showScr('game');
  say('sayPlay');
  saveGame(); updateHud(); layoutGame();
}
function resumeGame(){
  var e=loadSave();
  if(!e){ newGame(); return; }
  G.board=emptyBoard();
  var i; for(i=0;i<N*N;i++){ var a=e.b[i]; if(a!=='.') G.board[i/N|0][i%N]=+a; }
  G.tray=(e.t||[]).map(function(p){ return p&&SH[p[0]]?{s:SH[p[0]],col:p[1]%NCOL}:null; });
  if(!G.tray.some(Boolean)) fillTray(false);
  G.score=G.shown=e.s; G.combo=e.c||0; G.sinceClear=e.n||0; G.level=e.l||lvFrom(G.score)[0];
  G.usedCont=!!e.u; G.tut=null; G.playing=true;
  G.parts=[]; G.flash=[]; G.pops=[]; G.sweeps=[]; G.floats=[]; G.drag=null;
  hideCombo(); setMood(0,0); tip(null);
  Music.play('bgm'); showScr('game'); say('sayPlay');
  updateHud(); layoutGame();
  if(!anyMove(G.board,G.tray)) gameOver();
}

function awardEndCoins(){
  var n=5*G.level + Math.floor(G.score/200);
  if(G.newBest) n+=10;
  if(G.daily.d===todayKey()&&G.daily.done) n+=10;
  n=Math.max(5,n);
  G.endCoins=n;
  Wallet.add(n);
  coinsUI();
  return n;
}
function placePiece(idx, r, c){
  var p=G.tray[idx];
  if(!p||!fits(G.board,p.s,r,c)) return false;
  G.moves++;
  p.s.c.forEach(function(cell){
    var y=r+cell[0], x=c+cell[1];
    G.board[y][x]=p.col;
    G.pops.push({y:y,x:x,t:0});
  });
  var cx=L.inset+(c+p.s.w/2)*(L.cell+L.gap), cy=L.inset+(r+p.s.h/2)*(L.cell+L.gap);
  G.tray[idx]=null;
  G.score+=p.s.c.length;
  Sfx.place();
  var lines=linesIf(G.board,{c:[]},0,0);
  var n=lines.rows.length+lines.cols.length;
  if(n){
    G.combo++; G.sinceClear=0;
    var add=10*n*n*G.combo;
    G.score+=add;
    var seen={}, rr,cc;
    lines.rows.forEach(function(row){ for(cc=0;cc<N;cc++) seen[row*N+cc]=1; });
    lines.cols.forEach(function(col){ for(rr=0;rr<N;rr++) seen[rr*N+col]=1; });
    Object.keys(seen).forEach(function(k){
      var y=k/N|0, x=k%N, col=G.board[y][x];
      G.flash.push({x:x,y:y,col:col,t:-0.04*(lines.rows.length?x:y)});
      var pxy=cellXY(y,x);
      spawnParts(pxy[0]+L.cell/2, pxy[1]+L.cell/2, col, 5, true);
      G.board[y][x]=-1;
    });
    lines.rows.forEach(function(row){ G.sweeps.push({r:row,t:0}); });
    lines.cols.forEach(function(col){ G.sweeps.push({c:col,t:0}); });
    var praise=T('praise');
    addFloat(praise[Math.min(n+G.combo-2, praise.length-1)], L.css/2, L.css*0.32, {big:1});
    if(G.combo>1){
      showCombo(G.combo);
      addFloat(T('combo')+' x'+G.combo, L.css/2, L.css*0.48, {combo:1});
    }
    addFloat('+'+add, cx, cy, {});
    G.shake=Math.min(4+2*n+G.combo,12);
    Sfx.clear(n, G.combo);
    setMood(1, 1500);
    say(G.combo>1?'sayCombo':'sayClear');
    var coinsGot=n+(G.combo>=2?G.combo:0);
    Wallet.add(coinsGot);
    var empty=G.board.every(function(row){ return row.every(function(v){ return v<0; }); });
    if(empty){
      G.score+=300;
      addFloat(T('perfect')+' +300', L.css/2, L.css*0.62, {big:1});
      Sfx.perfect(); setMood(1,2000); say('sayPerfect');
      Wallet.add(15);
      for(var k=0;k<40;k++) spawnParts(L.css/2, L.css/2, k%NCOL, 1, k%2===0);
    }
    if(G.tut) tutStep(3);
  } else {
    addFloat('+'+p.s.c.length, cx, cy, {});
    if(++G.sinceClear>=3 && G.combo) G.combo=0;
    if(G.tut && G.tut.step===1) tutStep(2);
    if(almostFullHint()) say('sayHint');
  }
  var lv=lvFrom(G.score)[0];
  if(lv>G.level){
    G.level=lv;
    addFloat('⭐ '+T('lvUp')+' '+G.level, L.css/2, L.css*0.2, {big:1});
    Sfx.lvl(); setMood(1,2000); Music.jingle('levelup');
  }
  if(dailyCheck()){ Music.jingle('levelup'); addFloat(T('dailyDone'), L.css/2, L.css*0.78, {}); Wallet.add(20); }
  if(G.score>G.best){ G.best=G.score; lsSet('mblock_best', G.best); }
  if(!G.tray[0]&&!G.tray[1]&&!G.tray[2]){ if(G.tut) endTut(); fillTray(false); }
  saveGame(); updateHud();
  if(!anyMove(G.board,G.tray)){
    G.playing=false;
    setTimeout(function(){ G.playing=true; gameOver(); }, 650);
  }
  G.dirty=true;
  return true;
}
function gameOver(){
  if(!G.playing && $('ovOver').classList.contains('on')) return;
  G.playing=false; G.drag=null;
  clearSave();
  Sfx.over(); Music.jingle('gameover');
  setMood(2, 1e9);
  say('sayOver');
  if(G.score>G.best){ G.best=G.score; lsSet('mblock_best', G.best); G.newBest=true; }
  else G.newBest=false;
  var gain=awardEndCoins();
  setTimeout(function(){
    $('ovScore').textContent=fmtN(G.score);
    $('ovBest').textContent=fmtN(G.best);
    $('ovLv').textContent=String(G.level);
    $('ovCoins').textContent='+'+gain;
    $('ovTitle').textContent=G.newBest?T('newBest'):T('over');
    $('bCont').classList.toggle('hide', G.usedCont);
    openOv('ovOver');
  }, 800);
}
function doContinue(){
  // AdMob test stub — 3s countdown, no real network ad, test ID only
  G.usedCont=true;
  $('adCnt').textContent='3';
  openOv('ovAd');
  var left=3, t=setInterval(function(){
    left--; $('adCnt').textContent=String(left);
    if(left<=0){
      clearInterval(t);
      closeAllOv();
      Music.play('bgm'); setMood(0,0);
      // clear two fullest rows and one fullest col (same as original)
      var rScore=[], cScore=[], a,b;
      for(a=0;a<N;a++){
        var lr=0,lc=0;
        for(b=0;b<N;b++){ if(G.board[a][b]>=0) lr++; if(G.board[b][a]>=0) lc++; }
        rScore.push([lr,a]); cScore.push([lc,a]);
      }
      rScore.sort(function(x,y){return y[0]-x[0];});
      cScore.sort(function(x,y){return y[0]-x[0];});
      [rScore[0][1], rScore[1][1]].forEach(function(row){
        for(var x=0;x<N;x++){ if(G.board[row][x]>=0) G.flash.push({x:x,y:row,col:G.board[row][x],t:0}); G.board[row][x]=-1; }
        G.sweeps.push({r:row,t:0});
      });
      var col=cScore[0][1];
      for(var y=0;y<N;y++){ if(G.board[y][col]>=0) G.flash.push({x:col,y:y,col:G.board[y][col],t:0}); G.board[y][col]=-1; }
      G.sweeps.push({c:col,t:0});
      var small=SH.filter(function(s){ return s.c.length<=3 && canPlace(G.board,s); });
      G.tray=[];
      for(a=0;a<3;a++) G.tray.push(small.length?{s:small[Math.random()*small.length|0],col:Math.random()*NCOL|0}:{s:SH[0],col:0});
      G.playing=true; say('sayPlay'); saveGame(); updateHud(); G.dirty=true; layoutGame();
    }
  }, 1000);
}

/* ---------- input ---------- */
function lift(){ return G.ptrMouse?0:Math.max(1.5*L.cell, 52); }
function boardRect(){ return $('board').getBoundingClientRect(); }
function posOnBoard(cx, cy){
  var r=boardRect();
  return [cx-r.left, cy-r.top];
}
function slotAt(cx, cy){
  var slots=document.querySelectorAll('.slot'), i;
  for(i=0;i<slots.length;i++){
    var r=slots[i].getBoundingClientRect();
    if(cx>=r.left-8 && cx<=r.right+8 && cy>=r.top-8 && cy<=r.bottom+12) return i;
  }
  return -1;
}
function dragOrigin(piece, x, y){
  // x,y in board css pixels
  return [x-piece.s.w*L.cell/2, y-lift()-piece.s.h*L.cell/2];
}
function updGhost(){
  var d=G.drag, piece=G.tray[d.i]; if(!piece) return;
  var r=boardRect();
  var localX=d.x-r.left, localY=d.y-r.top-lift();
  var col=(localX-L.inset)/(L.cell+L.gap)-piece.s.w/2;
  var row=(localY-L.inset)/(L.cell+L.gap)-piece.s.h/2;
  var rr=Math.round(row), cc=Math.round(col), hit=null;
  if(fits(G.board, piece.s, rr, cc)) hit=[rr,cc];
  else {
    var cand=[], dr,dc;
    for(dr=-1;dr<=1;dr++) for(dc=-1;dc<=1;dc++) if(dr||dc){
      var y=rr+dr, x=cc+dc, dist=Math.abs(y-row)+Math.abs(x-col);
      if(dist<1.2 && fits(G.board, piece.s, y, x)) cand.push([dist,y,x]);
    }
    cand.sort(function(a,b){return a[0]-b[0];});
    if(cand.length) hit=[cand[0][1], cand[0][2]];
  }
  if(hit){ d.gr=hit[0]; d.gc=hit[1]; d.lines=linesIf(G.board, piece.s, hit[0], hit[1]); }
  else { d.gr=null; d.gc=null; d.lines=null; }
}
function drawDrag(){
  var cv=$('dragCv'), dpr=Math.min(window.devicePixelRatio||1, 2);
  var W=innerWidth, H=innerHeight;
  cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr);
  cv.style.width=W+'px'; cv.style.height=H+'px';
  var ctx=cv.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,W,H);
  if(!G.drag) return;
  var piece=G.tray[G.drag.i]; if(!piece) return;
  var cell=L.cell;
  var x=G.drag.x-piece.s.w*cell/2, y=G.drag.y-lift()-piece.s.h*cell/2;
  // shadow
  piece.s.c.forEach(function(p){
    ctx.globalAlpha=0.18; ctx.fillStyle='#000';
    rrJ(ctx, x+p[1]*cell+4, y+p[0]*cell+8, cell-4, cell-4, cell*0.22); ctx.fill();
    ctx.globalAlpha=1;
    drawJelly(ctx, piece.col, x+p[1]*cell, y+p[0]*cell, cell, null);
  });
}

function onDown(x,y,isMouse){
  if(!G.playing || G.drag || document.querySelector('.ov.on')) return;
  var i=slotAt(x,y);
  if(i<0||!G.tray[i]) return;
  G.ptrMouse=!!isMouse;
  G.drag={i:i,x:x,y:y,gr:null,gc:null,lines:null,t0:performance.now()};
  updGhost(); Sfx.pick(); G.dirty=true; drawTray();
}
function onMove(x,y){
  if(!G.drag) return;
  G.drag.x=x; G.drag.y=y; updGhost(); G.dirty=true;
}
function onUp(){
  if(!G.drag) return;
  var d=G.drag; G.drag=null;
  drawDrag();
  if(d.gr!=null) placePiece(d.i, d.gr, d.gc);
  else Sfx.bad();
  G.dirty=true; drawTray();
}

function bindInput(){
  var stage=$('stage');
  if(window.PointerEvent){
    var pid=null;
    function pt(e){ return [e.clientX, e.clientY]; }
    stage.addEventListener('pointerdown', function(e){
      if(pid!=null) return;
      if(e.target.closest && e.target.closest('.ov,button,.ib,.tile,.big,.ghost,.tgbtn')) return;
      pid=e.pointerId;
      try{ stage.setPointerCapture(pid); }catch(err){}
      var p=pt(e); onDown(p[0],p[1], e.pointerType==='mouse');
      e.preventDefault();
    });
    stage.addEventListener('pointermove', function(e){
      if(e.pointerId!==pid) return;
      var p=pt(e); onMove(p[0],p[1]); e.preventDefault();
    });
    var up=function(e){ if(e.pointerId===pid){ pid=null; onUp(); } };
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
  } else {
    stage.addEventListener('touchstart', function(e){
      var t=e.changedTouches[0]; onDown(t.clientX,t.clientY,false); e.preventDefault();
    }, {passive:false});
    stage.addEventListener('touchmove', function(e){
      var t=e.changedTouches[0]; onMove(t.clientX,t.clientY); e.preventDefault();
    }, {passive:false});
    stage.addEventListener('touchend', function(){ onUp(); });
  }
  ['touchmove','gesturestart','dblclick','contextmenu'].forEach(function(ev){
    document.addEventListener(ev, function(t){ if(t.cancelable && !(t.target.closest&&t.target.closest('.ov'))) t.preventDefault(); }, {passive:false});
  });
}

/* ---------- buttons ---------- */
function cycleLang(){
  var i=LANGS.indexOf(LANG); LANG=LANGS[(i+1)%LANGS.length]; applyLang(); G.dirty=true;
}
function toggleFs(){
  var root=document.documentElement;
  if(!document.fullscreenElement){ if(root.requestFullscreen) root.requestFullscreen(); }
  else if(document.exitFullscreen) document.exitFullscreen();
}
function wire(){
  $('bPlay').onclick=function(){ Music.unlock(); Sfx.unlock(); newGame(); };
  $('bResume').onclick=function(){ Music.unlock(); Sfx.unlock(); resumeGame(); };
  $('bHow').onclick=function(){ Music.unlock(); showScr('game'); openOv('ovHow'); };
  $('bSet').onclick=function(){ Music.unlock(); showScr('game'); syncMusicBtns(); openOv('ovSet'); };
  $('hOk').onclick=function(){ closeAllOv(); if(!G.playing) showScr('title'); };
  $('sOk').onclick=function(){ closeAllOv(); if(!G.playing) showScr('title'); };
  $('gPause').onclick=function(){ if(G.playing) openOv('ovPause'); };
  $('pResume').onclick=function(){ closeAllOv(); };
  $('pHome').onclick=function(){ saveGame(); G.playing=false; showScr('title'); };
  $('pRestart').onclick=function(){ openOv('ovConfirm'); };
  $('cYes').onclick=function(){ closeAllOv(); newGame(); };
  $('cNo').onclick=function(){ if(G.playing) openOv('ovPause'); else closeAllOv(); };
  $('bAgain').onclick=function(){ closeAllOv(); newGame(); };
  $('bHome').onclick=function(){ G.playing=false; showScr('title'); };
  $('bCont').onclick=function(){ doContinue(); };
  function mus(){ Music.unlock(); Music.set(!Music.on); syncMusicBtns(); };
  $('tMus').onclick=mus; $('gMus').onclick=mus; $('tgMus').onclick=mus;
  $('tgSfx').onclick=function(){ Sfx.set(!Sfx.on); Sfx.unlock(); syncMusicBtns(); };
  $('tFs').onclick=toggleFs; $('gFs').onclick=toggleFs;
  $('tLang').onclick=cycleLang; $('gLang').onclick=cycleLang;
  $('tQuit').onclick=function(){ openExitConfirm('title'); };
  $('pQuit').onclick=function(){ openExitConfirm('pause'); };
  $('xYes').onclick=function(){ confirmExit(); };
  $('xNo').onclick=function(){ cancelExit(); };
  $('bByeAgain').onclick=function(){ showScr('title'); };
  ['pointerdown','touchend','click','keydown'].forEach(function(ev){
    document.addEventListener(ev, function(){ Music.unlock(); Sfx.unlock(); }, {capture:true, passive:true});
  });
}

/* ---------- loop / layout ---------- */
var last=0, raf=0;
function frame(now){
  raf=requestAnimationFrame(frame);
  var dt=Math.min(50, now-(last||now)); last=now;
  var bl=!!(Math.floor(now/3600)%2===0 && now%3600<140);
  if(bl!==G.blink){ G.blink=bl; if(G.screen==='game') drawCapyOn('capyG', G.mood, G.blink); }
  if(G.moodT>0){ G.moodT-=dt; if(G.moodT<=0){ G.mood=0; if(G.screen==='game') drawCapyOn('capyG', 0, G.blink); } }
  if(G.shake>0) G.shake=Math.max(0, G.shake-dt*0.03);
  var need=G.dirty||G.parts.length||G.flash.length||G.pops.length||G.sweeps.length||G.floats.length||G.shown!==G.score||G.drag||G.shake>0;
  for(var i=G.pops.length-1;i>=0;i--){ G.pops[i].t+=dt/220; if(G.pops[i].t>=1) G.pops.splice(i,1); }
  if(G.screen==='game' && need){
    if(G.shown!==G.score) updateHud();
    var wrap=$('boardWrap');
    if(G.shake>0 && wrap) wrap.style.transform='translate('+(Math.random()-0.5)*G.shake+'px,'+(Math.random()-0.5)*G.shake+'px)';
    else if(wrap) wrap.style.transform='';
    drawBoard(); drawFx(dt); drawDrag();
    G.dirty=false;
  }
}
function sizeCapy(id){
  var el=$(id); if(!el) return;
  var dpr=Math.min(window.devicePixelRatio||1, 3);
  var r=el.getBoundingClientRect();
  var w=Math.max(80, Math.round(r.width*dpr)), h=Math.max(60, Math.round(r.height*dpr));
  if(el.width!==w || el.height!==h){ el.width=w; el.height=h; }
}
function syncHudH(){
  var scr=document.querySelector('.scr.on')||document.getElementById('scr-title');
  var topEl=scr&&scr.querySelector('.top');
  if(topEl) document.documentElement.style.setProperty('--game-top-h', Math.round(topEl.getBoundingClientRect().height)+'px');
}
function layoutGame(){
  syncViewport(); setUiScale(); placeLand(); syncHudH();
  if(G.screen==='title'){ sizeCapy('capyTitle'); drawCapyOn('capyTitle',1,false); drawTitleFx(); }
  else if(G.screen==='bye'){ layoutBye(); }
  else {
    sizeBoard();
    sizeCapy('capyG');
    drawCapyOn('capyG', G.mood, G.blink);
    drawBoard(); drawFx(0); drawTray();
    if($('ovOver').classList.contains('on')){ sizeCapy('capyO'); drawCapyOn('capyO', G.newBest?1:2, false); }
    if($('ovHow').classList.contains('on')){ sizeCapy('capyHow'); drawCapyOn('capyHow', 0, false); }
    G.dirty=true;
  }
  updateHud();
}
function layout(){ layoutGame(); }

document.addEventListener('visibilitychange', function(){
  if(document.hidden){ saveGame(); }
  else { last=0; G.dirty=true; }
});
addEventListener('pagehide', saveGame);
var rzT=0;
function onResize(){ clearTimeout(rzT); rzT=setTimeout(layout, 60); layout(); }
addEventListener('resize', onResize);
addEventListener('orientationchange', function(){ setTimeout(layout, 250); });
if(window.visualViewport){
  visualViewport.addEventListener('resize', onResize);
  visualViewport.addEventListener('scroll', function(){ syncViewport(); syncHudH(); });
}

function ready(){
  applyLang(); coinsUI(); syncMusicBtns(); wire(); bindInput();
  layout();
  var q=/[?&]view=(\w+)/.exec(location.search);
  if(q&&q[1]==='game'){ lsSet('mblock_tut','1'); newGame(); }
  else showScr('title');
  raf=requestAnimationFrame(frame);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ layout(); window.__READY=true; });
  setTimeout(function(){ window.__READY=true; }, 400);
}

// Debug API for playtests (and optional state setup)
window.__mb={
  T:T, get G(){return G;}, get LANG(){return LANG;},
  newGame:newGame, resumeGame:resumeGame, gameOver:gameOver, doContinue:doContinue,
  placePiece:placePiece, fillTray:fillTray, layout:layout, showScr:showScr,
  openExitConfirm:openExitConfirm, confirmExit:confirmExit,
  setBoard:function(b){ G.board=b; G.dirty=true; },
  setTray:function(t){ G.tray=t; drawTray(); },
  setScore:function(n){ G.score=G.shown=n; G.level=lvFrom(n)[0]; updateHud(); },
  say:say, Wallet:Wallet, SH:SH, NCOL:NCOL,
  skipTut:function(){ endTut(); lsSet('mblock_tut','1'); }
};

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', ready);
else ready();
