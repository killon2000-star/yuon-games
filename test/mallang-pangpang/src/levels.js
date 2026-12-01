// 말랑 팡팡 — 손수 만든 10레벨 (점점 규칙이 열림)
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
  { id:9, name:'온천 아침', colorCount:6, moves:30,
    sleepy:[[1,4],[6,3]],
    ice:[[2,2],[2,5],[3,0],[3,7],[4,0],[4,7],[5,2],[5,5]],
    goals:[{kind:'wake', n:2},{kind:'ice', n:8},{kind:'collect', t:'leaf', n:12}] },
  { id:10, name:'한바탕 톡톡', colorCount:6, moves:32,
    sleepy:[[0,0],[0,7],[7,0],[3,4]],
    ice:[[1,1],[1,6],[2,3],[2,4],[3,2],[3,5],[4,3],[4,4],[5,1],[5,6],[6,3],[6,4]],
    goals:[{kind:'wake', n:3},{kind:'ice', n:10},{kind:'collect', t:'guk', n:10},{kind:'collect', t:'berry', n:8}] }
];

function getLevel(id){
  for(var i=0;i<LEVELS.length;i++) if(LEVELS[i].id===id) return LEVELS[i];
  return LEVELS[0];
}
if(typeof module!=='undefined') module.exports={LEVELS:LEVELS,getLevel:getLevel};
if(typeof window!=='undefined'){ window.LEVELS=LEVELS; window.getLevel=getLevel; }
