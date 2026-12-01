// Shared coin wallet with 말랑 구슬 (mm2) and 말랑 팡팡 (mpang-save-v1).
// Only updates those keys if they already exist, so we never invent a foreign save.
var Wallet=(function(){
  var KEY='mblock_coins';
  function parse(k){try{var s=localStorage.getItem(k);return s?JSON.parse(s):null;}catch(e){return null;}}
  function read(){
    var vals=[];
    try{var n=+localStorage.getItem(KEY); if(isFinite(n)) vals.push(n|0);}catch(e){}
    try{var s=parse('mm2'); if(s&&typeof s.coins==='number') vals.push(s.coins|0);}catch(e){}
    try{var s=parse('mpang-save-v1'); if(s&&typeof s.coins==='number') vals.push(s.coins|0);}catch(e){}
    return vals.length?Math.max.apply(null,vals):0;
  }
  function write(n){
    n=Math.max(0,n|0);
    try{localStorage.setItem(KEY,String(n));}catch(e){}
    try{
      var s=parse('mm2');
      if(s&&s.v===2){s.coins=n; localStorage.setItem('mm2',JSON.stringify(s));}
    }catch(e){}
    try{
      var s=parse('mpang-save-v1');
      if(s&&typeof s==='object'){s.coins=n; localStorage.setItem('mpang-save-v1',JSON.stringify(s));}
    }catch(e){}
    return n;
  }
  function add(d){return write(read()+(d|0));}
  return {read:read,write:write,add:add};
})();
