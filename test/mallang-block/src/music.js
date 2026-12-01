// Suno tracks from the existing block puzzle (title/bgm loops, levelup/gameover jingles). No external requests.
var Music=(function(){
  var on=true, unlocked=false, cur=null, els={};
  try{on=localStorage.getItem('mblock_music')!=='0';}catch(e){}
  function el(n, loop){
    if(els[n]) return els[n];
    var a=new Audio();
    a.preload='auto';
    a.loop=!!loop;
    a.src='music/'+n+'.mp3';
    els[n]=a; return a;
  }
  ['title','bgm','levelup','gameover'].forEach(function(n){ el(n, n==='title'||n==='bgm'); });
  function stopAll(){ Object.keys(els).forEach(function(k){ try{ els[k].pause(); els[k].currentTime=0; }catch(e){} }); cur=null; }
  function play(n){
    if(!on||!unlocked){ cur=n; return; }
    if(cur===n && els[n] && !els[n].paused) return;
    ['title','bgm'].forEach(function(k){ if(k!==n){ try{ els[k].pause(); }catch(e){} } });
    var a=el(n,true);
    var p=a.play(); if(p&&p.catch) p.catch(function(){});
    cur=n;
  }
  function jingle(n){
    if(!on||!unlocked) return;
    var a=el(n,false);
    try{ a.currentTime=0; }catch(e){}
    var p=a.play(); if(p&&p.catch) p.catch(function(){});
  }
  function unlock(){ if(unlocked) return; unlocked=true; if(on && cur) play(cur); }
  function set(v){
    on=!!v;
    try{ localStorage.setItem('mblock_music', on?'1':'0'); }catch(e){}
    if(on){ unlocked=true; if(cur) play(cur); else play('title'); }
    else { var keep=cur; stopAll(); cur=keep; }
  }
  return {play:play,jingle:jingle,unlock:unlock,set:set,stop:stopAll, get on(){return on;}, get cur(){return cur;}};
})();

var Sfx=(function(){
  var on=true, ctx=null;
  try{on=localStorage.getItem('mblock_sfx')!=='0';}catch(e){}
  function ac(){
    if(!on) return null;
    try{
      if(!ctx){ var K=window.AudioContext||window.webkitAudioContext; if(!K) return null; ctx=new K(); }
      if(ctx.state==='suspended') ctx.resume();
    }catch(e){ return null; }
    return ctx;
  }
  function tone(f,t,type,g,delay){
    var o=ac(); if(!o) return;
    try{
      var t0=o.currentTime+(delay||0);
      var osc=o.createOscillator(), gain=o.createGain();
      osc.type=type||'sine';
      osc.frequency.setValueAtTime(f,t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1,1.5*f), t0+t);
      gain.gain.setValueAtTime(g||.15,t0);
      gain.gain.exponentialRampToValueAtTime(.001,t0+t);
      osc.connect(gain); gain.connect(o.destination);
      osc.start(t0); osc.stop(t0+t+.02);
    }catch(e){}
  }
  function thud(f,t,g,delay){
    var o=ac(); if(!o) return;
    try{
      var t0=o.currentTime+(delay||0);
      var osc=o.createOscillator(), gain=o.createGain();
      osc.type='sine';
      osc.frequency.setValueAtTime(f,t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1,.45*f), t0+t);
      gain.gain.setValueAtTime(g,t0);
      gain.gain.exponentialRampToValueAtTime(.001,t0+t);
      osc.connect(gain); gain.connect(o.destination);
      osc.start(t0); osc.stop(t0+t+.02);
    }catch(e){}
  }
  var PENTA=[0,2,4,7,9,12,14,16,19,21,24,26,28];
  function set(v){ on=!!v; try{ localStorage.setItem('mblock_sfx', on?'1':'0'); }catch(e){} }
  return {
    get on(){return on;}, set:set, unlock:ac,
    pick:function(){tone(660,.05,'triangle',.06);},
    place:function(){thud(190,.11,.22); tone(900,.03,'triangle',.04);},
    bad:function(){thud(120,.14,.12);},
    clear:function(n,combo){
      var a=Math.min((combo||1)-1,6), f=440*Math.pow(2,a/12*2);
      thud(110,.25,.18);
      for(var r=0;r<Math.min(n+3,7);r++) tone(f*Math.pow(2,PENTA[r]/12),.18,'triangle',.11,.05*r);
      if(n>1) tone(4*f,.3,'sine',.05,.3);
    },
    perfect:function(){[523,659,784,1046,1318].forEach(function(e,i){tone(e,.2,'triangle',.11,.07*i);});},
    lvl:function(){[523,659,784,1046].forEach(function(e,i){tone(e,.16,'triangle',.1,.07*i);});},
    over:function(){thud(90,.4,.2); tone(196,.4,'sine',.08,.05);},
    coin:function(){tone(880,.08,'triangle',.08); tone(1320,.1,'triangle',.06,.06);}
  };
})();
