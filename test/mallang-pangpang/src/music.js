// 말랑 구슬 Suno 트랙 재사용 (title/bgm 루프, clear/stuck 징글). 외부 요청 없음.
var Music=(function(){
  var on=true, unlocked=false, cur=null, els={};
  try{ on=localStorage.getItem('mpang_music')!=='0'; }catch(e){}
  function el(n, loop){
    if(els[n]) return els[n];
    var a=new Audio();
    a.preload='auto';
    a.loop=!!loop;
    a.src='music/'+n+'.mp3';
    els[n]=a; return a;
  }
  ['title','bgm','clear','stuck'].forEach(function(n){ el(n, n==='title'||n==='bgm'); });
  function stopAll(){ Object.keys(els).forEach(function(k){ try{ els[k].pause(); els[k].currentTime=0; }catch(e){} }); cur=null; }
  function play(n){
    if(!on||!unlocked){ cur=n; return; }
    if(cur===n && !els[n].paused) return;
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
  var actx=null;
  function audioCtx(){
    if(actx) return actx;
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return null;
    try{ actx=new AC(); }catch(e){ return null; }
    return actx;
  }
  function tone(ac, freq, t, dur, type, gain, slide){
    var o=ac.createOscillator(), g=ac.createGain();
    o.type=type||'sine';
    o.frequency.setValueAtTime(freq, t);
    if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(40,slide), t+dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain||0.11, t+0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t+dur+0.03);
  }
  function whoosh(ac, t, dur, gain, fromHz, toHz){
    var n=ac.createBufferSource();
    var len=Math.max(1, Math.ceil(ac.sampleRate*dur));
    var buf=ac.createBuffer(1,len,ac.sampleRate);
    var d=buf.getChannelData(0), i;
    for(i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,0.55);
    n.buffer=buf;
    var f=ac.createBiquadFilter(); f.type='lowpass';
    f.frequency.setValueAtTime(fromHz||1600, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(80,toHz||280), t+dur);
    var g=ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain||0.14, t+0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
    n.connect(f); f.connect(g); g.connect(ac.destination);
    n.start(t); n.stop(t+dur+0.03);
  }
  function sfx(kind){
    if(!on||!unlocked) return;
    var ac=audioCtx(); if(!ac) return;
    if(ac.state==='suspended'){ var r=ac.resume(); if(r&&r.catch) r.catch(function(){}); }
    var t=ac.currentTime+0.01;
    if(kind==='undo'){
      whoosh(ac, t, 0.28, 0.12, 400, 1800);
      tone(ac, 620, t, 0.22, 'triangle', 0.09, 160);
    } else if(kind==='hint'){
      tone(ac, 988, t, 0.12, 'sine', 0.12);
      tone(ac, 1480, t+0.08, 0.16, 'sine', 0.10);
    } else if(kind==='shuffle'){
      whoosh(ac, t, 0.32, 0.16, 2000, 260);
      tone(ac, 320, t+0.04, 0.18, 'triangle', 0.05, 180);
    } else if(kind==='retry'){
      whoosh(ac, t, 0.22, 0.12, 1400, 420);
    } else if(kind==='pop'){
      tone(ac, 540, t, 0.07, 'sine', 0.07);
      tone(ac, 820, t+0.02, 0.06, 'sine', 0.05);
    } else if(kind==='combo'){
      tone(ac, 784, t, 0.10, 'sine', 0.10);
      tone(ac, 1176, t+0.07, 0.14, 'sine', 0.09);
    } else if(kind==='fire'){
      whoosh(ac, t, 0.38, 0.16, 2200, 240);
      tone(ac, 392, t, 0.16, 'sawtooth', 0.05, 180);
      tone(ac, 523, t+0.10, 0.18, 'triangle', 0.07, 260);
      tone(ac, 784, t+0.20, 0.22, 'sine', 0.08);
    }
  }
  function unlock(){ if(unlocked) return; unlocked=true; var ac=audioCtx(); if(ac&&ac.state==='suspended'){ var r=ac.resume(); if(r&&r.catch) r.catch(function(){}); } if(on && cur) play(cur); }
  function set(v){
    on=!!v;
    try{ localStorage.setItem('mpang_music', on?'1':'0'); }catch(e){}
    if(on){ unlocked=true; if(cur) play(cur); else play('title'); }
    else stopAll();
  }
  return {play:play,jingle:jingle,sfx:sfx,unlock:unlock,set:set,stop:stopAll, get on(){return on;}, get cur(){return cur;}};
})();
