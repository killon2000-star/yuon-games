// 말랑 팡팡 — 매치3 규칙 엔진 (DOM 없음, Node/브라우저 공용)
var TYPES = ['guk','yuza','flower','jelly','leaf','berry'];
var N = 8;
var DIR4 = [[-1,0],[1,0],[0,-1],[0,1]];

function rngSeed(s){
  var a = (s>>>0) || 1;
  return {
    next: function(){ a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
    int: function(n){ return (this.next()*n)|0; },
    pick: function(arr){ return arr[this.int(arr.length)]; }
  };
}
function cloneCell(c){ return c ? {t:c.t, special:c.special||null, ice:c.ice|0, sleepy:!!c.sleepy, id:c.id} : null; }
function cloneBoard(b){ return b.map(function(row){ return row.map(cloneCell); }); }
var _cid = 1;
function makeCell(t, extra){
  var c = {t:t||null, special:null, ice:0, sleepy:false, id:_cid++};
  if(extra) Object.keys(extra).forEach(function(k){ c[k]=extra[k]; });
  return c;
}
function emptyBoard(n){ n=n||N; var b=[],r,c; for(r=0;r<n;r++){ b[r]=[]; for(c=0;c<n;c++) b[r][c]=null; } return b; }
function inb(r,c,n){ n=n||N; return r>=0&&c>=0&&r<n&&c<n; }
function adj(a,b){ return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1; }
function swappable(cell){ return !!(cell && !cell.sleepy); }

function cellKey(r,c){ return r+','+c; }

// 가로·세로 3개 이상 연속(같은 색). 폭탄·졸린 카피바라는 색 매치에 안 들어감.
function findMatches(board){
  var n=board.length, groups=[], r,c,k,t;
  function run(cells){
    var i=0,j,g;
    while(i<cells.length){
      var cell=cells[i].cell;
      if(!cell || cell.sleepy || cell.special==='bomb' || !cell.t){ i++; continue; }
      t=cell.t; j=i+1;
      while(j<cells.length && cells[j].cell && !cells[j].cell.sleepy && cells[j].cell.special!=='bomb' && cells[j].cell.t===t) j++;
      if(j-i>=3){
        g={t:t, dir:cells[0].dir, cells:[]};
        for(k=i;k<j;k++) g.cells.push({r:cells[k].r,c:cells[k].c});
        groups.push(g);
      }
      i=j;
    }
  }
  for(r=0;r<n;r++){
    var row=[]; for(c=0;c<n;c++) row.push({r:r,c:c,cell:board[r][c],dir:'h'});
    run(row);
  }
  for(c=0;c<n;c++){
    var col=[]; for(r=0;r<n;r++) col.push({r:r,c:c,cell:board[r][c],dir:'v'});
    run(col);
  }
  return groups;
}

function matchedSet(groups){
  var s={},g,i,k;
  for(i=0;i<groups.length;i++){
    g=groups[i];
    for(k=0;k<g.cells.length;k++) s[cellKey(g.cells[k].r,g.cells[k].c)]={r:g.cells[k].r,c:g.cells[k].c};
  }
  return s;
}

function hasMatchAtOrAfterSwap(board, r1,c1,r2,c2){
  if(!inb(r1,c1)||!inb(r2,c2)||!adj([r1,c1],[r2,c2])) return false;
  var a=board[r1][c1], b=board[r2][c2];
  if(!swappable(a)||!swappable(b)) return false;
  // 특수 블록을 바꾸면 바로 발동
  if((a&&a.special)||(b&&b.special)) return true;
  var tmp=cloneBoard(board);
  tmp[r1][c1]=cloneCell(b); tmp[r2][c2]=cloneCell(a);
  return findMatches(tmp).length>0;
}

function listValidMoves(board){
  var n=board.length, moves=[], r,c;
  for(r=0;r<n;r++) for(c=0;c<n;c++){
    if(c+1<n && hasMatchAtOrAfterSwap(board,r,c,r,c+1)) moves.push([[r,c],[r,c+1]]);
    if(r+1<n && hasMatchAtOrAfterSwap(board,r,c,r+1,c)) moves.push([[r,c],[r+1,c]]);
  }
  return moves;
}
function hasValidMove(board){ return listValidMoves(board).length>0; }

function specialsFromGroups(groups, prefer){
  // 5개 이상(한 줄 5, 또는 같은 색이 두 줄로 5칸 이상) → 폭탄
  // 한 줄 4개 → 줄무늬
  var byType={},i,g,k,key,spawns=[];
  groups.forEach(function(g){
    if(!byType[g.t]) byType[g.t]={cells:{}, runs:[]};
    g.cells.forEach(function(p){ byType[g.t].cells[cellKey(p.r,p.c)]=p; });
    byType[g.t].runs.push(g);
  });
  Object.keys(byType).forEach(function(t){
    var info=byType[t], cells=Object.keys(info.cells).map(function(k){return info.cells[k];});
    var long=info.runs.slice().sort(function(a,b){return b.cells.length-a.cells.length;})[0];
    var special=null, dir='h';
    if(cells.length>=5 || (long && long.cells.length>=5)){ special='bomb'; }
    else if(long && long.cells.length>=4){ special=long.dir; dir=long.dir; }
    if(!special) return;
    var place=null;
    if(prefer){
      for(i=0;i<prefer.length;i++){
        key=cellKey(prefer[i][0],prefer[i][1]);
        if(info.cells[key]){ place=info.cells[key]; break; }
      }
    }
    if(!place) place=long.cells[(long.cells.length/2)|0];
    spawns.push({r:place.r,c:place.c,t:t,special:special,dir:dir});
  });
  return spawns;
}

function addClear(set, r,c){ if(inb(r,c)) set[cellKey(r,c)]={r:r,c:c}; }

function activationClears(board, specials){
  // specials: [{r,c,kind,color}]
  var set={}, n=board.length,i,r,c,sp,cell;
  specials.forEach(function(sp){
    if(sp.kind==='h'){ for(c=0;c<n;c++) addClear(set,sp.r,c); }
    else if(sp.kind==='v'){ for(r=0;r<n;r++) addClear(set,r,sp.c); }
    else if(sp.kind==='bomb'){
      var col=sp.color;
      if(col){
        for(r=0;r<n;r++) for(c=0;c<n;c++){
          cell=board[r][c];
          if(cell && !cell.sleepy && cell.t===col) addClear(set,r,c);
        }
      } else {
        // 색깔이 없으면 가장 많은 색
        var cnt={},best=null,bestN=-1;
        for(r=0;r<n;r++) for(c=0;c<n;c++){
          cell=board[r][c];
          if(cell && !cell.sleepy && cell.t){ cnt[cell.t]=(cnt[cell.t]||0)+1; if(cnt[cell.t]>bestN){bestN=cnt[cell.t];best=cell.t;} }
        }
        if(best){
          for(r=0;r<n;r++) for(c=0;c<n;c++){
            cell=board[r][c];
            if(cell && !cell.sleepy && cell.t===best) addClear(set,r,c);
          }
        }
      }
      addClear(set,sp.r,sp.c);
    } else if(sp.kind==='board'){
      for(r=0;r<n;r++) for(c=0;c<n;c++) addClear(set,r,c);
    }
  });
  return set;
}

function iceAndWake(board, sourceSet){
  // sourceSet: 매치·발동으로 지워지는 칸
  var ice={}, wake={}, n=board.length, k,r,c,nr,nc,i,d;
  Object.keys(sourceSet).forEach(function(k){
    var p=sourceSet[k];
    if(board[p.r][p.c] && board[p.r][p.c].ice) ice[k]=p;
    for(i=0;i<4;i++){
      d=DIR4[i]; nr=p.r+d[0]; nc=p.c+d[1];
      if(!inb(nr,nc,n)) continue;
      var nb=board[nr][nc];
      if(!nb) continue;
      if(nb.ice) ice[cellKey(nr,nc)]={r:nr,c:nc};
      if(nb.sleepy) wake[cellKey(nr,nc)]={r:nr,c:nc};
    }
  });
  // 줄 삭제 등으로 졸린 칸 자체가 지워지면 깨우기
  Object.keys(sourceSet).forEach(function(k){
    var p=sourceSet[k];
    if(board[p.r][p.c] && board[p.r][p.c].sleepy) wake[k]=p;
  });
  return {ice:ice, wake:wake};
}

function gravityAndFill(board, types, rng){
  var n=board.length, r,c,wr, moves=[], spawns=[];
  for(c=0;c<n;c++){
    wr=n-1;
    for(r=n-1;r>=0;r--){
      if(board[r][c]){
        if(wr!==r){
          moves.push({from:[r,c], to:[wr,c], cell:cloneCell(board[r][c])});
          board[wr][c]=board[r][c];
          board[r][c]=null;
        }
        wr--;
      }
    }
    while(wr>=0){
      var t=rng.pick(types);
      var cell=makeCell(t);
      board[wr][c]=cell;
      spawns.push({r:wr,c:c,cell:cloneCell(cell)});
      wr--;
    }
  }
  return {moves:moves, spawns:spawns};
}

function resolvePulse(board, groups, extraSpecials, prefer, types, rng){
  // 한 번의 '톡' : 매치 + 특수 발동 + 얼음/깨우기 + 특수 생성 + 낙하
  var popSet=matchedSet(groups);
  var fire=[];
  // 매치된 특수 블록 발동 (이번 펄스에 새로 생긴 건 아직 보드에 없음)
  Object.keys(popSet).forEach(function(k){
    var p=popSet[k], cell=board[p.r][p.c];
    if(!cell || !cell.special) return;
    fire.push({r:p.r,c:p.c,kind:cell.special,color:cell.t});
  });
  if(extraSpecials && extraSpecials.length) fire=fire.concat(extraSpecials);

  var actSet=activationClears(board, fire);
  Object.keys(actSet).forEach(function(k){ popSet[k]=actSet[k]; });

  // 줄/폭탄에 맞은 또 다른 특수 블록도 연쇄 발동
  var guard=0;
  while(guard++<16){
    var added=false;
    Object.keys(popSet).forEach(function(k){
      var p=popSet[k], cell=board[p.r][p.c];
      if(!cell || !cell.special) return;
      var already=fire.some(function(f){ return f.r===p.r && f.c===p.c; });
      if(already) return;
      var sp={r:p.r,c:p.c,kind:cell.special,color:cell.t};
      fire.push(sp);
      var more=activationClears(board,[sp]);
      Object.keys(more).forEach(function(mk){ if(!popSet[mk]){ popSet[mk]=more[mk]; added=true; } });
    });
    if(!added) break;
  }

  var iw=iceAndWake(board, popSet);
  var collected={}, iceBroke=[], woke=[], popped=[], r,c,cell;
  var spawnPlan=specialsFromGroups(groups, prefer);

  // 얼음만 깨지는 칸(인접)은 블록을 지우지 않음
  Object.keys(iw.ice).forEach(function(k){
    var p=iw.ice[k];
    iceBroke.push({r:p.r,c:p.c});
  });
  Object.keys(iw.wake).forEach(function(k){
    var p=iw.wake[k];
    woke.push({r:p.r,c:p.c});
  });

  // 수집·삭제
  var clearTile={};
  Object.keys(popSet).forEach(function(k){ clearTile[k]=popSet[k]; });
  Object.keys(iw.wake).forEach(function(k){ clearTile[k]=iw.wake[k]; });

  Object.keys(clearTile).forEach(function(k){
    var p=clearTile[k];
    cell=board[p.r][p.c];
    if(!cell) return;
    // 2단계 이상 얼음이 남은 매치 칸은 한 겹만 깨고 블록은 남김
    if(cell.ice>1 && popSet[k]){
      return;
    }
    // 1단계 얼음이 있고 이 칸이 매치면 얼음도 깨지고 블록도 사라짐
    if(cell.sleepy){
      // woke
    } else if(cell.t){
      collected[cell.t]=(collected[cell.t]||0)+1;
    }
    popped.push({r:p.r,c:p.c,cell:cloneCell(cell)});
    board[p.r][p.c]=null;
  });

  // 남은 얼음 칸: 한 겹씩 감소 (이미 지워진 칸은 스킵)
  Object.keys(iw.ice).forEach(function(k){
    var p=iw.ice[k];
    if(board[p.r][p.c] && board[p.r][p.c].ice){
      board[p.r][p.c].ice=Math.max(0, (board[p.r][p.c].ice|0)-1);
    }
  });

  // 특수 블록 생성 (비어 있는 칸에)
  var spawned=[];
  spawnPlan.forEach(function(s){
    var place={r:s.r,c:s.c};
    // 칸이 비어 있지 않으면(인접 얼음만 깨진 경우 등) 매치 칸 중 빈 칸으로
    if(board[place.r][place.c]){
      var alt=groups.reduce(function(acc,g){ return acc.concat(g.cells); },[]).find(function(p){ return !board[p.r][p.c]; });
      if(alt) place=alt; else return;
    }
    var nc;
    if(s.special==='bomb') nc=makeCell(null,{special:'bomb'});
    else nc=makeCell(s.t,{special:s.special});
    board[place.r][place.c]=nc;
    spawned.push({r:place.r,c:place.c,cell:cloneCell(nc)});
  });

  var gf=gravityAndFill(board, types, rng);
  return {
    popped:popped, iceBroke:iceBroke, woke:woke, collected:collected,
    spawned:spawned, falls:gf.moves, fills:gf.spawns, fired:fire
  };
}

function swapSpecialActivation(a,b,r1,c1,r2,c2){
  // 두 칸을 바꾼 직후, 특수 발동 목록
  var out=[];
  function kind(cell){ return cell && cell.special; }
  var ka=kind(a), kb=kind(b);
  if(!ka && !kb) return out;
  if(ka==='bomb' && kb==='bomb'){
    out.push({r:r1,c:c1,kind:'board'}); return out;
  }
  if((ka==='bomb' && (kb==='h'||kb==='v')) || (kb==='bomb' && (ka==='h'||ka==='v'))){
    var stripe=ka==='bomb'?b:a, br=ka==='bomb'?r2:r1, bc=ka==='bomb'?c2:c1;
    var bm=ka==='bomb'?a:b, bmr=ka==='bomb'?r1:r2, bmc=ka==='bomb'?c1:c2;
    out.push({r:bmr,c:bmc,kind:'bomb',color:stripe.t});
    out.push({r:br,c:bc,kind:stripe.special,color:stripe.t});
    return out;
  }
  if((ka==='h'||ka==='v') && (kb==='h'||kb==='v')){
    out.push({r:r1,c:c1,kind:a.special});
    out.push({r:r2,c:c2,kind:b.special});
    return out;
  }
  if(ka==='bomb'){ out.push({r:r1,c:c1,kind:'bomb',color:b && b.t}); }
  if(kb==='bomb'){ out.push({r:r2,c:c2,kind:'bomb',color:a && a.t}); }
  if(ka==='h'||ka==='v'){ out.push({r:r1,c:c1,kind:ka,color:a.t}); }
  if(kb==='h'||kb==='v'){ out.push({r:r2,c:c2,kind:kb,color:b.t}); }
  return out;
}

function applySwap(board, r1,c1,r2,c2, types, rng){
  var result={ok:false, invalid:false, steps:[], collected:{}, iceBroke:0, woke:0, board:board};
  if(!inb(r1,c1)||!inb(r2,c2)||!adj([r1,c1],[r2,c2])){ result.invalid=true; return result; }
  var A=board[r1][c1], B=board[r2][c2];
  if(!swappable(A)||!swappable(B)){ result.invalid=true; return result; }

  var before=cloneBoard(board);
  board[r1][c1]=B; board[r2][c2]=A;
  // after swap, A is at r2,c2 and B at r1,c1
  var aNow=board[r1][c1], bNow=board[r2][c2];
  var extra=swapSpecialActivation(aNow,bNow,r1,c1,r2,c2);
  var groups=findMatches(board);
  if(!groups.length && !extra.length){
    // 무효: 원위치
    board[r1][c1]=A; board[r2][c2]=B;
    result.invalid=true;
    result.steps.push({type:'swapback', a:[r1,c1], b:[r2,c2]});
    return result;
  }
  result.ok=true;
  result.steps.push({type:'swap', a:[r1,c1], b:[r2,c2]});

  var safety=0, prefer=[[r1,c1],[r2,c2]];
  // 첫 펄스는 extra 발동 포함, 이후는 매치만 (새로 떨어진 특수 블록은 매치돼야 발동)
  var firstExtra=extra;
  while(safety++<30){
    groups=findMatches(board);
    if(!groups.length && !(firstExtra && firstExtra.length)) break;
    var pulse=resolvePulse(board, groups, firstExtra, prefer, types, rng);
    firstExtra=null;
    prefer=null;
    result.steps.push({type:'pulse', pulse:pulse});
    Object.keys(pulse.collected).forEach(function(t){ result.collected[t]=(result.collected[t]||0)+pulse.collected[t]; });
    result.iceBroke += pulse.iceBroke.length;
    result.woke += pulse.woke.length;
  }

  if(!hasValidMove(board)){
    var sh=reshuffleBoard(board, types, rng);
    result.steps.push({type:'reshuffle', board:cloneBoard(board)});
    result.reshuffled=true;
  }
  result.board=board;
  return result;
}

function applyBurst(board, extraSpecials, types, rng){
  var result={ok:true, steps:[], collected:{}, iceBroke:0, woke:0, board:board};
  var firstExtra=extraSpecials||[];
  var safety=0;
  while(safety++<30){
    var groups=findMatches(board);
    if(!groups.length && !(firstExtra && firstExtra.length)) break;
    var pulse=resolvePulse(board, groups, firstExtra, null, types, rng);
    firstExtra=null;
    result.steps.push({type:'pulse', pulse:pulse});
    Object.keys(pulse.collected).forEach(function(typ){ result.collected[typ]=(result.collected[typ]||0)+pulse.collected[typ]; });
    result.iceBroke += pulse.iceBroke.length;
    result.woke += pulse.woke.length;
  }
  if(!hasValidMove(board)){
    reshuffleBoard(board, types, rng);
    result.steps.push({type:'reshuffle', board:cloneBoard(board)});
    result.reshuffled=true;
  }
  result.board=board;
  return result;
}

function fillNoMatch(n, types, rng){
  var b=emptyBoard(n), r,c,i;
  for(r=0;r<n;r++) for(c=0;c<n;c++){
    var forbid={};
    if(c>=2 && b[r][c-1] && b[r][c-2] && b[r][c-1].t===b[r][c-2].t) forbid[b[r][c-1].t]=1;
    if(r>=2 && b[r-1][c] && b[r-2][c] && b[r-1][c].t===b[r-2][c].t) forbid[b[r-1][c].t]=1;
    var opts=types.filter(function(t){ return !forbid[t]; });
    if(!opts.length) opts=types;
    b[r][c]=makeCell(rng.pick(opts));
  }
  return b;
}

function reshuffleBoard(board, types, rng){
  var n=board.length, r,c, keep=[], i, tries=0;
  for(r=0;r<n;r++) for(c=0;c<n;c++){
    var cell=board[r][c];
    if(cell && cell.sleepy) continue;
    keep.push({r:r,c:c,ice:cell?cell.ice:0});
  }
  while(tries++<80){
    var tmp=fillNoMatch(n, types, rng);
    for(r=0;r<n;r++) for(c=0;c<n;c++){
      if(board[r][c] && board[r][c].sleepy){ tmp[r][c]=cloneCell(board[r][c]); continue; }
    }
    keep.forEach(function(p){ if(tmp[p.r][p.c]) tmp[p.r][p.c].ice=p.ice; });
    if(findMatches(tmp).length) continue;
    if(!hasValidMove(tmp)) continue;
    for(r=0;r<n;r++) for(c=0;c<n;c++) board[r][c]=tmp[r][c];
    return true;
  }
  return false;
}

function generateBoard(spec, rng){
  var n=spec.n||N, types=spec.types||TYPES, tries=0, b, r,c;
  while(tries++<60){
    b=fillNoMatch(n, types, rng);
    // 얼음
    (spec.ice||[]).forEach(function(p){ if(b[p[0]] && b[p[0]][p[1]]) b[p[0]][p[1]].ice=p[2]||1; });
    // 졸린 카피바라: 그 칸을 막음
    (spec.sleepy||[]).forEach(function(p){ b[p[0]][p[1]]=makeCell(null,{sleepy:true}); });
    if(findMatches(b).length) continue;
    if(!hasValidMove(b)) continue;
    return b;
  }
  // 최후: 섞기
  b=fillNoMatch(n, types, rng);
  (spec.ice||[]).forEach(function(p){ if(b[p[0]] && b[p[0]][p[1]]) b[p[0]][p[1]].ice=p[2]||1; });
  (spec.sleepy||[]).forEach(function(p){ b[p[0]][p[1]]=makeCell(null,{sleepy:true}); });
  reshuffleBoard(b, types, rng);
  return b;
}

function hint(board, goals){
  var moves=listValidMoves(board);
  if(!moves.length) return null;
  // 목표에 더 도움이 되는 수를 앞세움
  function score(mv){
    var tmp=cloneBoard(board);
    var types=TYPES;
    // 가벼운 평가: 한 펄스만
    var A=tmp[mv[0][0]][mv[0][1]], B=tmp[mv[1][0]][mv[1][1]];
    tmp[mv[0][0]][mv[0][1]]=B; tmp[mv[1][0]][mv[1][1]]=A;
    var groups=findMatches(tmp);
    var s=groups.reduce(function(n,g){return n+g.cells.length;},0);
    if(A&&A.special) s+=8;
    if(B&&B.special) s+=8;
    groups.forEach(function(g){
      if(g.cells.length>=5) s+=12;
      else if(g.cells.length>=4) s+=6;
      if(goals){
        goals.forEach(function(gl){
          if(gl.kind==='collect' && gl.t===g.t && gl.n>0) s+=g.cells.length*3;
        });
      }
    });
    if(goals){
      var needIce=goals.some(function(gl){ return gl.kind==='ice' && gl.n>0; });
      var needWake=goals.some(function(gl){ return gl.kind==='wake' && gl.n>0; });
      if(needIce || needWake){
        var seen={};
        groups.forEach(function(g){
          g.cells.forEach(function(p){ seen[p.r+','+p.c]=1; });
        });
        Object.keys(seen).forEach(function(k){
          var rc=k.split(','), r=+rc[0], c=+rc[1];
          var cell=tmp[r]&&tmp[r][c];
          if(needIce && cell && cell.ice) s+=8;
          if(needWake || needIce){
            DIR4.forEach(function(d){
              var nr=r+d[0], nc=c+d[1], nb=tmp[nr]&&tmp[nr][nc];
              if(!nb) return;
              if(needIce && nb.ice) s+=5;
              if(needWake && nb.sleepy) s+=18;
            });
          }
        });
      }
    }
    return s;
  }
  moves.sort(function(a,b){ return score(b)-score(a); });
  return moves[0];
}

function starsFor(left, max){
  if(left>=Math.max(3, Math.ceil(max*0.35))) return 3;
  if(left>=Math.max(1, Math.ceil(max*0.15))) return 2;
  return 1;
}

function goalsDone(goals){ return goals.every(function(g){ return g.n<=0; }); }
function applyCollected(goals, collected, iceBroke, woke){
  goals.forEach(function(g){
    if(g.kind==='collect' && collected[g.t]) g.n=Math.max(0, g.n-collected[g.t]);
    if(g.kind==='ice') g.n=Math.max(0, g.n-iceBroke);
    if(g.kind==='wake') g.n=Math.max(0, g.n-woke);
  });
}

function makeLevelState(spec, seed){
  var rng=rngSeed(seed||((spec.id||1)*997+13));
  var types=(spec.colorCount? TYPES.slice(0, spec.colorCount): (spec.types||TYPES)).slice();
  if(spec.types) types=spec.types.slice();
  var board=generateBoard({n:spec.n||N, types:types, ice:spec.ice, sleepy:spec.sleepy}, rng);
  var goals=(spec.goals||[]).map(function(g){ return {kind:g.kind, t:g.t||null, n:g.n, max:g.n}; });
  return {
    id:spec.id, name:spec.name, board:board, types:types, rng:rng,
    moves:spec.moves, movesMax:spec.moves, goals:goals,
    undos:5, hints:3, shuffles:2,
    won:false, lost:false, stars:0
  };
}

var Engine = {
  TYPES:TYPES, N:N, rngSeed:rngSeed, cloneBoard:cloneBoard, cloneCell:cloneCell, makeCell:makeCell,
  emptyBoard:emptyBoard, findMatches:findMatches, hasValidMove:hasValidMove, listValidMoves:listValidMoves,
  hasMatchAtOrAfterSwap:hasMatchAtOrAfterSwap, applySwap:applySwap, generateBoard:generateBoard,
  reshuffleBoard:reshuffleBoard, applyBurst:applyBurst, hint:hint, starsFor:starsFor, goalsDone:goalsDone,
  applyCollected:applyCollected, makeLevelState:makeLevelState, fillNoMatch:fillNoMatch, adj:adj, swappable:swappable
};
if(typeof module!=='undefined') module.exports=Engine;
if(typeof window!=='undefined') window.Engine=Engine;
