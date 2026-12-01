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
  function unlock(){ if(unlocked) return; unlocked=true; if(on && cur) play(cur); }
  function set(v){
    on=!!v;
    try{ localStorage.setItem('mpang_music', on?'1':'0'); }catch(e){}
    if(on){ unlocked=true; if(cur) play(cur); else play('title'); }
    else stopAll();
  }
  return {play:play,jingle:jingle,unlock:unlock,set:set,stop:stopAll, get on(){return on;}, get cur(){return cur;}};
})();
