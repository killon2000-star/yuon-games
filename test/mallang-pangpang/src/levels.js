// 말랑 팡팡 — 손수 만든 50레벨, 51부터는 씨앗 있는 끝없는 스테이지
var HANDCRAFTED = 50;

var LEVELS = [
  { id:1, name:'첫 톡', colorCount:4, moves:25,
    goals:[{kind:'collect', t:'guk', n:12}] },
  { id:2, name:'유자 바구니', colorCount:5, moves:24,
    goals:[{kind:'collect', t:'yuza', n:15}] },
  { id:3, name:'꽃과 잎', colorCount:6, moves:26,
    goals:[{kind:'collect', t:'flower', n:12},{kind:'collect', t:'leaf', n:12}] },
  { id:4, name:'살살 얼음', colorCount:5, moves:26,
    ice:[[1,1],[1,6],[3,2],[3,5],[5,1],[5,6]],
    goals:[{kind:'collect', t:'guk', n:10},{kind:'ice', n:6}] },
  { id:5, name:'서리 칸', colorCount:6, moves:26,
    ice:[[0,3],[0,4],[2,1],[2,6],[3,3],[3,4],[5,1],[5,6],[7,3],[7,4]],
    goals:[{kind:'collect', t:'berry', n:12},{kind:'ice', n:8}] },
  { id:6, name:'얼음 미로', colorCount:6, moves:28,
    ice:[[1,2],[1,3],[1,4],[1,5],[3,1],[3,6],[4,1],[4,6],[6,2],[6,3],[6,4],[6,5]],
    goals:[{kind:'collect', t:'jelly', n:10},{kind:'collect', t:'yuza', n:10},{kind:'ice', n:10}] },
  { id:7, name:'졸린 친구', colorCount:5, moves:26,
    sleepy:[[3,3],[4,4]],
    goals:[{kind:'collect', t:'guk', n:10},{kind:'wake', n:2}] },
  { id:8, name:'낮잠 시간', colorCount:6, moves:28,
    sleepy:[[2,2],[2,5],[5,3]],
    ice:[[3,3],[3,4],[4,3]],
    goals:[{kind:'wake', n:3},{kind:'ice', n:3},{kind:'collect', t:'flower', n:10}] },
  { id:9, name:'온천 아침', colorCount:6, moves:34,
    sleepy:[[1,4],[6,3]],
    ice:[[2,2],[2,5],[3,0],[3,7],[4,0],[4,7],[5,2],[5,5]],
    goals:[{kind:'wake', n:2},{kind:'ice', n:8},{kind:'collect', t:'leaf', n:12}] },
  { id:10, name:'한바탕 톡톡', colorCount:6, moves:32,
    sleepy:[[0,0],[0,7],[7,0],[3,4]],
    ice:[[1,1],[1,6],[2,3],[2,4],[3,2],[3,5],[4,3],[4,4],[5,1],[5,6],[6,3],[6,4]],
    goals:[{kind:'wake', n:3},{kind:'ice', n:10},{kind:'collect', t:'guk', n:10},{kind:'collect', t:'berry', n:8}] },

  { id:11, name:'달콤한 숨', colorCount:5, moves:28,
    goals:[{kind:'collect', t:'yuza', n:12},{kind:'collect', t:'guk', n:8}] },
  { id:12, name:'잎새 모으기', colorCount:6, moves:26,
    goals:[{kind:'collect', t:'leaf', n:16}] },
  { id:13, name:'젤리 상자', colorCount:6, moves:26,
    goals:[{kind:'collect', t:'jelly', n:14},{kind:'collect', t:'flower', n:10}] },
  { id:14, name:'얇은 성애', colorCount:6, moves:26,
    ice:[[0,0],[0,7],[3,3],[3,4],[7,0],[7,7]],
    goals:[{kind:'collect', t:'berry', n:12},{kind:'ice', n:6}] },
  { id:15, name:'한숨 돌리기', colorCount:4, moves:28,
    goals:[{kind:'collect', t:'guk', n:14}] },
  { id:16, name:'얼음 길', colorCount:6, moves:26,
    ice:[[2,0],[2,1],[2,2],[2,5],[2,6],[2,7],[5,0],[5,1],[5,2],[5,5],[5,6],[5,7]],
    goals:[{kind:'ice', n:10},{kind:'collect', t:'yuza', n:12}] },
  { id:17, name:'둘이서 낮잠', colorCount:5, moves:26,
    sleepy:[[2,3],[5,4]],
    goals:[{kind:'wake', n:2},{kind:'collect', t:'flower', n:12}] },
  { id:18, name:'찬 바람', colorCount:6, moves:26,
    ice:[[1,1],[1,6],[3,0],[3,7],[4,0],[4,7],[6,1],[6,6]],
    goals:[{kind:'ice', n:8},{kind:'collect', t:'jelly', n:10},{kind:'collect', t:'leaf', n:8}] },
  { id:19, name:'깨워 주세요', colorCount:6, moves:26,
    sleepy:[[1,1],[1,6],[6,3]],
    goals:[{kind:'wake', n:3},{kind:'collect', t:'guk', n:10}] },
  { id:20, name:'반짝 아침', colorCount:6, moves:28,
    sleepy:[[0,3],[7,4]],
    ice:[[2,2],[2,5],[3,3],[3,4],[4,3],[4,4],[5,2],[5,5]],
    goals:[{kind:'wake', n:2},{kind:'ice', n:6},{kind:'collect', t:'berry', n:10}] },

  { id:21, name:'노란 바구니', colorCount:5, moves:26,
    goals:[{kind:'collect', t:'yuza', n:16},{kind:'collect', t:'guk', n:10}] },
  { id:22, name:'느긋한 오후', colorCount:5, moves:30,
    goals:[{kind:'collect', t:'flower', n:12}] },
  { id:23, name:'서리가 내려요', colorCount:6, moves:26,
    ice:[[0,2],[0,5],[1,1],[1,6],[2,0],[2,7],[3,3],[3,4],[4,3],[4,4],[5,0],[5,7],[6,1],[6,6],[7,2],[7,5]],
    goals:[{kind:'ice', n:12},{kind:'collect', t:'leaf', n:10}] },
  { id:24, name:'세 친구', colorCount:6, moves:26,
    sleepy:[[2,2],[2,5],[5,3]],
    goals:[{kind:'wake', n:3},{kind:'collect', t:'jelly', n:10}] },
  { id:25, name:'빙글빙글 얼음', colorCount:6, moves:26,
    ice:[[1,3],[1,4],[2,2],[2,5],[3,1],[3,6],[4,1],[4,6],[5,2],[5,5],[6,3],[6,4],[0,0],[0,7],[7,0],[7,7]],
    goals:[{kind:'ice', n:14},{kind:'collect', t:'yuza', n:10},{kind:'collect', t:'guk', n:8}] },
  { id:26, name:'깊은 잠', colorCount:6, moves:26,
    sleepy:[[1,2],[1,5],[6,2],[6,5]],
    goals:[{kind:'wake', n:4},{kind:'collect', t:'berry', n:10}] },
  { id:27, name:'꽃밭 청소', colorCount:6, moves:24,
    goals:[{kind:'collect', t:'flower', n:16},{kind:'collect', t:'leaf', n:12}] },
  { id:28, name:'미로 또 한 번', colorCount:6, moves:26,
    sleepy:[[0,4],[7,3]],
    ice:[[1,1],[1,2],[1,5],[1,6],[3,0],[3,3],[3,4],[3,7],[4,0],[4,3],[4,4],[4,7],[6,1],[6,2],[6,5],[6,6]],
    goals:[{kind:'ice', n:12},{kind:'wake', n:2},{kind:'collect', t:'jelly', n:8}] },
  { id:29, name:'따뜻한 온천', colorCount:5, moves:30,
    sleepy:[[3,3],[4,4]],
    goals:[{kind:'wake', n:2},{kind:'collect', t:'yuza', n:10}] },
  { id:30, name:'한가운데', colorCount:6, moves:28,
    sleepy:[[2,2],[2,5],[5,4]],
    ice:[[0,3],[0,4],[1,1],[1,6],[3,0],[3,7],[4,0],[4,7],[6,1],[6,6],[7,3],[7,4]],
    goals:[{kind:'wake', n:3},{kind:'ice', n:10},{kind:'collect', t:'guk', n:12},{kind:'collect', t:'flower', n:8}] },

  { id:31, name:'빠르게 톡', colorCount:6, moves:24,
    goals:[{kind:'collect', t:'berry', n:16},{kind:'collect', t:'leaf', n:10}] },
  { id:32, name:'찬 공기', colorCount:6, moves:24,
    ice:[[0,1],[0,6],[1,0],[1,2],[1,5],[1,7],[2,1],[2,6],[5,1],[5,6],[6,0],[6,2],[6,5],[6,7],[7,1],[7,6]],
    goals:[{kind:'ice', n:14},{kind:'collect', t:'jelly', n:12}] },
  { id:33, name:'네 친구', colorCount:6, moves:26,
    sleepy:[[1,1],[1,6],[6,1],[6,6]],
    goals:[{kind:'wake', n:4},{kind:'collect', t:'guk', n:10}] },
  { id:34, name:'겹겹 목표', colorCount:6, moves:24,
    goals:[{kind:'collect', t:'flower', n:12},{kind:'collect', t:'yuza', n:10},{kind:'collect', t:'leaf', n:8}] },
  { id:35, name:'서리 언덕', colorCount:6, moves:24,
    ice:[[0,0],[0,3],[0,4],[0,7],[2,2],[2,5],[3,0],[3,3],[3,4],[3,7],[4,0],[4,3],[4,4],[4,7],[5,2],[5,5],[7,0],[7,3],[7,4],[7,7]],
    goals:[{kind:'ice', n:16},{kind:'collect', t:'berry', n:10}] },
  { id:36, name:'숨 고르기', colorCount:5, moves:28,
    goals:[{kind:'collect', t:'guk', n:12},{kind:'collect', t:'yuza', n:8}] },
  { id:37, name:'잠꼬대', colorCount:6, moves:24,
    sleepy:[[2,3],[3,5],[5,2]],
    ice:[[1,1],[1,6],[3,0],[3,7],[4,0],[4,7],[6,1],[6,6]],
    goals:[{kind:'wake', n:3},{kind:'ice', n:8},{kind:'collect', t:'jelly', n:12}] },
  { id:38, name:'좁은 수', colorCount:6, moves:26,
    goals:[{kind:'collect', t:'flower', n:14},{kind:'collect', t:'leaf', n:10}] },
  { id:39, name:'얼음 숲', colorCount:6, moves:24,
    sleepy:[[0,0],[7,7]],
    ice:[[1,2],[1,3],[1,4],[1,5],[2,1],[2,6],[3,1],[3,6],[4,1],[4,6],[5,1],[5,6],[6,2],[6,3],[6,4],[6,5]],
    goals:[{kind:'ice', n:16},{kind:'wake', n:2},{kind:'collect', t:'yuza', n:10}] },
  { id:40, name:'꼭대기 초입', colorCount:6, moves:32,
    sleepy:[[1,3],[3,6],[6,2]],
    ice:[[0,1],[0,6],[2,0],[2,3],[2,4],[2,7],[5,0],[5,3],[5,4],[5,7],[7,1],[7,6]],
    goals:[{kind:'wake', n:3},{kind:'ice', n:12},{kind:'collect', t:'guk', n:10},{kind:'collect', t:'berry', n:10}] },

  { id:41, name:'재빠른 손', colorCount:6, moves:24,
    goals:[{kind:'collect', t:'jelly', n:16},{kind:'collect', t:'flower', n:10}] },
  { id:42, name:'단단한 서리', colorCount:6, moves:24,
    ice:[[0,2],[0,5],[1,0],[1,3],[1,4],[1,7],[2,1],[2,6],[3,0],[3,7],[4,0],[4,7],[5,1],[5,6],[6,0],[6,3],[6,4],[6,7],[7,2],[7,5]],
    goals:[{kind:'ice', n:18},{kind:'collect', t:'leaf', n:12}] },
  { id:43, name:'짧은 햇살', colorCount:5, moves:28,
    sleepy:[[3,2],[4,5]],
    goals:[{kind:'wake', n:2},{kind:'collect', t:'yuza', n:12}] },
  { id:44, name:'다섯 친구', colorCount:6, moves:26,
    sleepy:[[0,3],[2,1],[2,6],[5,2],[7,4]],
    goals:[{kind:'wake', n:5},{kind:'collect', t:'guk', n:8}] },
  { id:45, name:'사방 얼음', colorCount:6, moves:24,
    ice:[[0,0],[0,1],[0,6],[0,7],[1,0],[1,7],[2,3],[2,4],[3,2],[3,5],[4,2],[4,5],[5,3],[5,4],[6,0],[6,7],[7,0],[7,1],[7,6],[7,7]],
    goals:[{kind:'ice', n:18},{kind:'collect', t:'berry', n:10},{kind:'collect', t:'jelly', n:8}] },
  { id:46, name:'바쁜 아침', colorCount:6, moves:24,
    goals:[{kind:'collect', t:'flower', n:14},{kind:'collect', t:'leaf', n:12},{kind:'collect', t:'yuza', n:8}] },
  { id:47, name:'깊은 잠결', colorCount:6, moves:24,
    sleepy:[[1,1],[1,6],[6,1],[6,6]],
    ice:[[0,3],[0,4],[3,0],[3,7],[4,0],[4,7],[7,3],[7,4],[2,2],[2,5],[5,2],[5,5]],
    goals:[{kind:'wake', n:4},{kind:'ice', n:12},{kind:'collect', t:'guk', n:10}] },
  { id:48, name:'마지막 연습', colorCount:6, moves:24,
    sleepy:[[0,7],[3,1],[7,0]],
    ice:[[1,3],[1,4],[2,2],[2,5],[3,3],[3,4],[4,3],[4,4],[5,2],[5,5],[6,3],[6,4],[0,0],[7,7]],
    goals:[{kind:'ice', n:14},{kind:'wake', n:3},{kind:'collect', t:'jelly', n:10},{kind:'collect', t:'berry', n:8}] },
  { id:49, name:'숨 한 번 더', colorCount:6, moves:28,
    goals:[{kind:'collect', t:'yuza', n:12},{kind:'collect', t:'leaf', n:10}] },
  { id:50, name:'큰 잔치', colorCount:6, moves:34,
    sleepy:[[0,0],[0,7],[7,0],[7,7]],
    ice:[[1,1],[1,6],[2,3],[2,4],[3,0],[3,2],[3,5],[3,7],[4,0],[4,2],[4,5],[4,7],[5,3],[5,4],[6,1],[6,6]],
    goals:[{kind:'wake', n:4},{kind:'ice', n:16},{kind:'collect', t:'guk', n:12},{kind:'collect', t:'flower', n:10},{kind:'collect', t:'berry', n:8}] }
];

function lvRng(s){
  var a=(s>>>0)||1;
  return {
    next:function(){ a=(a+0x6D2B79F5)|0; var t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; },
    int:function(n){ return (this.next()*n)|0; }
  };
}
function pickCells(rng, n, used){
  var out=[], tries=0; used=used||{};
  while(out.length<n && tries++<500){
    var r=rng.int(8), c=rng.int(8), k=r+','+c;
    if(used[k]) continue;
    used[k]=1; out.push([r,c]);
  }
  return out;
}

function makeEndless(id){
  var seed=id*10007+17;
  var rng=lvRng(seed);
  var t=Math.min(1, Math.max(0,(id-51)/19));
  var iceN=Math.round(6+t*10);
  var sleepyN=Math.round(1+t*3);
  var moves=Math.round(34-t*5);
  var used={};
  var sleepy=pickCells(rng, sleepyN, used);
  var ice=pickCells(rng, iceN, used);
  var types=['guk','yuza','flower','jelly','leaf','berry'];
  var a=types[rng.int(types.length)], b=types[(rng.int(types.length-1)+types.indexOf(a)+1)%types.length];
  var goals=[
    {kind:'collect', t:a, n:Math.round(10+t*6)},
    {kind:'ice', n:Math.max(4, iceN-3)},
    {kind:'wake', n:sleepyN}
  ];
  if(t>=0.45) goals.push({kind:'collect', t:b, n:Math.round(8+t*4)});
  return {
    id:id, name:'끝없는 '+id, colorCount:6, moves:moves,
    ice:ice, sleepy:sleepy, goals:goals, seed:seed, endless:true
  };
}

function getLevel(id){
  id=id|0; if(id<1) id=1;
  for(var i=0;i<LEVELS.length;i++) if(LEVELS[i].id===id) return LEVELS[i];
  return makeEndless(id);
}

if(typeof module!=='undefined') module.exports={LEVELS:LEVELS,getLevel:getLevel,makeEndless:makeEndless,HANDCRAFTED:HANDCRAFTED};
if(typeof window!=='undefined'){ window.LEVELS=LEVELS; window.getLevel=getLevel; window.makeEndless=makeEndless; window.HANDCRAFTED=HANDCRAFTED; }
