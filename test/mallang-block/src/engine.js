// 말랑 블록 — board, shapes, tray, scoring. Port of the existing 8×8 block-puzzle rules.
var N=8;
var SHAPE_SRC=[["x",0],["xx",0],["x/x",0],["xxx",0],["x/x/x",0],["xx/xx",0],["xx/x.",0],["xx/.x",0],["x./xx",0],[".x/xx",0],["xxxx",1],["x/x/x/x",1],["x./x./xx",1],["xx/.x/.x",1],["..x/xxx",1],["xxx/x..",1],["xxx/.x.",1],[".x./xxx",1],["x./xx/x.",1],[".x/xx/.x",1],["xx./.xx",1],[".xx/xx.",1],["x./xx/.x",1],[".x/xx/x.",1],["x../.x./..x",2],["..x/.x./x..",2],["xxxxx",2],["x/x/x/x/x",2],["xxx/xxx",2],["xx/xx/xx",2],["xxx/xxx/xxx",2],["x../x../xxx",2],["xxx/..x/..x",2],["..x/..x/xxx",2],["xxx/x../x..",2]];

function parseShape(src){
  var cells=[], rows=src.split('/'), r, c, h=rows.length, w=0;
  for(r=0;r<rows.length;r++){
    if(rows[r].length>w) w=rows[r].length;
    for(c=0;c<rows[r].length;c++) if(rows[r][c]==='x') cells.push([r,c]);
  }
  return {c:cells,h:h,w:w};
}

var SH=SHAPE_SRC.map(function(e,i){
  var s=parseShape(e[0]);
  s.g=e[1]; s.k=i; s.src=e[0];
  return s;
});

function emptyBoard(){
  var b=[],r,c;
  for(r=0;r<N;r++){ b.push([]); for(c=0;c<N;c++) b[r].push(-1); }
  return b;
}
function fits(board, shape, r, c){
  var i,y,x;
  for(i=0;i<shape.c.length;i++){
    y=r+shape.c[i][0]; x=c+shape.c[i][1];
    if(y<0||x<0||y>=N||x>=N||board[y][x]>=0) return false;
  }
  return true;
}
function canPlace(board, shape){
  var r,c;
  for(r=0;r<=N-shape.h;r++) for(c=0;c<=N-shape.w;c++) if(fits(board,shape,r,c)) return true;
  return false;
}
function flat(board){
  var e=new Uint8Array(N*N),r,c;
  for(r=0;r<N;r++) for(c=0;c<N;c++) e[r*N+c]=board[r][c]>=0?1:0;
  return e;
}
function fitsB(flatB, shape, r, c){
  var i,y,x;
  for(i=0;i<shape.c.length;i++){
    y=r+shape.c[i][0]; x=c+shape.c[i][1];
    if(y<0||x<0||y>=N||x>=N||flatB[y*N+x]) return false;
  }
  return true;
}
function placeB(flatB, shape, r, c){
  var i,o,l, next=new Uint8Array(flatB);
  for(i=0;i<shape.c.length;i++) next[(r+shape.c[i][0])*N+c+shape.c[i][1]]=1;
  var rows=[], cols=[];
  for(o=0;o<N;o++){
    var fr=1, fc=1;
    for(l=0;l<N;l++){ if(!next[o*N+l]) fr=0; if(!next[l*N+o]) fc=0; }
    if(fr) rows.push(o); if(fc) cols.push(o);
  }
  rows.forEach(function(rr){ for(var t=0;t<N;t++) next[rr*N+t]=0; });
  cols.forEach(function(cc){ for(var t=0;t<N;t++) next[t*N+cc]=0; });
  return next;
}
function solvable(shapes, board){
  var budget=2000;
  function rec(flatB, rest){
    if(!rest.length) return true;
    var seen={}, i,s,r,c;
    for(i=0;i<rest.length;i++){
      s=rest[i];
      if(seen[s.k]) continue;
      seen[s.k]=1;
      var next=rest.slice(0,i).concat(rest.slice(i+1));
      for(r=0;r<=N-s.h;r++) for(c=0;c<=N-s.w;c++) if(fitsB(flatB,s,r,c)){
        if(--budget<0) return true;
        if(rec(placeB(flatB,s,r,c), next)) return true;
      }
    }
    return false;
  }
  return rec(flat(board), shapes);
}
function fillRatio(board){
  var n=0,r,c;
  for(r=0;r<N;r++) for(c=0;c<N;c++) if(board[r][c]>=0) n++;
  return n/(N*N);
}
function linesIf(board, shape, r, c){
  var occ={}, i, rr, cc, rows=[], cols=[];
  if(shape) for(i=0;i<shape.c.length;i++) occ[(r+shape.c[i][0])*N+(c+shape.c[i][1])]=1;
  for(rr=0;rr<N;rr++){
    var fullR=true, fullC=true;
    for(cc=0;cc<N;cc++){
      if(board[rr][cc]<0 && !occ[rr*N+cc]) fullR=false;
      if(board[cc][rr]<0 && !occ[cc*N+rr]) fullC=false;
    }
    if(fullR) rows.push(rr);
    if(fullC) cols.push(rr);
  }
  return {rows:rows, cols:cols};
}
function pickShape(score, easy){
  var a=Math.min(1, Math.max(0, score-300)/5000), weights=[], total=0, t, g, w;
  for(t=0;t<SH.length;t++){
    g=SH[t].g;
    w=g===0?(easy?3:2.2-1.2*a):g===1?1.2:(easy?0.08:0.3+1.3*a);
    if(SH[t].c.length===1) w*=easy?0.4:0.5;
    weights.push(w); total+=w;
  }
  var x=Math.random()*total;
  for(t=0;t<SH.length;t++) if((x-=weights[t])<=0) return SH[t];
  return SH[0];
}
function clearers(board){
  var a=flat(board), rowN=[], colN=[], out=[], e,t;
  for(e=0;e<N;e++){
    var lr=0, lc=0;
    for(t=0;t<N;t++){ lr+=a[e*N+t]; lc+=a[t*N+e]; }
    rowN.push(lr); colN.push(lc);
  }
  for(var s=0;s<SH.length;s++){
    var sh=SH[s], found=false, u,d;
    for(u=0;u<=N-sh.h && !found;u++) for(d=0;d<=N-sh.w && !found;d++) if(fitsB(a,sh,u,d)){
      var h={}, p={}, g;
      for(g=0;g<sh.c.length;g++){ var y=u+sh.c[g][0], x=d+sh.c[g][1]; h[y]=(h[y]||0)+1; p[x]=(p[x]||0)+1; }
      for(var k in h) if(rowN[k]+h[k]===N) found=true;
      for(var k2 in p) if(colN[k2]+p[k2]===N) found=true;
    }
    if(found) out.push(sh);
  }
  return out;
}
function genTray(board, score, easy){
  var tryHard=score<3000||Math.random()<Math.max(.35,1-(score-3000)/9000);
  var t=null, ok=false, r;
  for(r=0;r<(tryHard?24:10)&&!ok;r++){
    t=[pickShape(score,easy),pickShape(score,easy),pickShape(score,easy)];
    if(t[0].k===t[1].k && t[1].k===t[2].k) continue;
    if(t.filter(function(s){return s.c.length>=5;}).length>1 && Math.random()<.8) continue;
    var o=fillRatio(board);
    if(o>.45 && Math.random()<1.8*(o-.35)){
      var small=SH.filter(function(s){return s.c.length<=3 && canPlace(board,s);});
      if(small.length) t[Math.random()*3|0]=small[Math.random()*small.length|0];
    }
    if(Math.random()<(score<1500?0.45:0.25)){
      var cl=clearers(board);
      if(cl.length) t[Math.random()*3|0]=cl[Math.random()*cl.length|0];
    }
    ok=tryHard?solvable(t,board):t.some(function(s){return canPlace(board,s);});
  }
  if(!ok && t && !t.some(function(s){return canPlace(board,s);})){
    var fit=SH.filter(function(s){return canPlace(board,s);});
    if(fit.length){
      fit.sort(function(a,b){return a.c.length-b.c.length;});
      t[Math.random()*3|0]=fit[Math.random()*Math.min(fit.length,6)|0];
    }
  }
  return t||[SH[0],SH[1],SH[5]];
}
function newTray(board, score, nColors, easy){
  var shapes=genTray(board,score,easy), start=Math.random()*nColors|0;
  return shapes.map(function(s,i){
    return {s:s, col:(start+2*i+(Math.random()*2|0))%nColors};
  });
}
function anyMove(board, tray){
  return tray.some(function(p){ return p && canPlace(board, p.s); });
}
function lvNeed(lv){ return 150+100*lv; }
function lvFrom(score){
  var lv=1, need;
  while(score>=(need=lvNeed(lv))){ score-=need; lv++; }
  return [lv, score, need];
}
function todayKey(){
  var d=new Date();
  return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
}
function dailyGoal(){ return 400+(9301*todayKey()+49297)%233280%7*100; }

if(typeof module!=='undefined') module.exports={N,SH,emptyBoard,fits,canPlace,linesIf,newTray,anyMove,lvNeed,lvFrom,dailyGoal,todayKey,fillRatio,clearers};
