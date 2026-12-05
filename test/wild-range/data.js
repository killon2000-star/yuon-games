// Wild Range — static data
'use strict';
const SPECIES = {
  // h: real silhouette height (m), face: direction head points in source ('L'|'R')
  // head/heart: [nx, ny, r] normalised to cutout width/height; r relative to height
  buck:      {h:1.75, face:'R', head:[0.905,0.20,0.075], heart:[0.665,0.60,0.085], ko:'수사슴', en:'Whitetail Buck', speed:1.3, run:11},
  doe:       {h:1.45, face:'R', head:[0.90,0.17,0.085], heart:[0.67,0.57,0.085], ko:'암사슴', en:'Whitetail Doe', speed:1.2, run:11},
  boar:      {h:0.95, face:'L', head:[0.20,0.52,0.13], heart:[0.42,0.66,0.10], ko:'멧돼지', en:'Wild Boar', speed:1.0, run:8},
  pronghorn: {h:1.35, face:'L', head:[0.21,0.17,0.085], heart:[0.38,0.55,0.085], ko:'가지뿔영양', en:'Pronghorn', speed:1.4, run:14},
  coyote:    {h:0.80, face:'R', head:[0.88,0.17,0.10], heart:[0.68,0.47,0.09], ko:'코요테', en:'Coyote', speed:1.4, run:10},
  elk:       {h:2.70, face:'R', head:[0.90,0.36,0.065], heart:[0.66,0.56,0.08], ko:'엘크', en:'Bull Elk', speed:1.2, run:10},
  moose:     {h:2.40, face:'L', head:[0.10,0.36,0.08], heart:[0.29,0.60,0.085], ko:'무스', en:'Moose', speed:1.1, run:9},
  warthog:   {h:0.85, face:'L', head:[0.16,0.50,0.14], heart:[0.38,0.62,0.10], ko:'혹멧돼지', en:'Warthog', speed:1.0, run:8},
  springbok: {h:1.25, face:'R', head:[0.88,0.15,0.08], heart:[0.70,0.47,0.075], ko:'스프링복', en:'Springbok', speed:1.4, run:13},
  giraffe:   {h:5.0,  face:'L', head:[0.50,0.06,0.05], heart:[0.50,0.48,0.05], ko:'기린', en:'Giraffe', speed:0.8, run:9},
  wolf:      {h:0.95, face:'R', head:[0.82,0.22,0.10], heart:[0.68,0.52,0.09], ko:'회색늑대', en:'Gray Wolf', speed:1.4, run:11},
  bighorn:   {h:1.30, face:'L', head:[0.12,0.38,0.10], heart:[0.37,0.56,0.10], ko:'큰뿔양', en:'Bighorn Sheep', speed:1.0, run:9},
  fox:       {h:0.55, face:'L', head:[0.14,0.32,0.14], heart:[0.33,0.56,0.10], ko:'붉은여우', en:'Red Fox', speed:1.2, run:9},
  bison:     {h:1.95, face:'L', head:[0.12,0.45,0.12], heart:[0.31,0.62,0.11], ko:'들소', en:'Bison', speed:0.9, run:8},
};

// zones: x0,x1,y0,y1 (normalised), d0,d1 metres at y0/y1, f = focal (in image heights)
// grade: lum = brightness relative to ground, tint = rgb multiply, sat, haze colour, rim (backlight)
const LEVELS = [
  { id:'forest', bg:'forest', ko:'숲 가장자리', en:'Forest Edge', regionKo:'미국 오리건 · 데슈츠 국유림', regionEn:'Deschutes Forest, Oregon',
    timeKo:'한낮 · 맑음', timeEn:'Midday · Clear',
    zones:[{x0:0.0133,x1:0.32,y0:0.612,y1:0.645,d0:110,d1:28,f:0.75},{x0:0.3467,x1:0.6533,y0:0.612,y1:0.645,d0:110,d1:28,f:0.75},{x0:0.68,x1:0.9867,y0:0.612,y1:0.645,d0:110,d1:28,f:0.75}],
    targets:{buck:2, boar:1}, spawn:{buck:3, boar:2, fox:2}, protect:['fox'],
    ammo:6, time:150, wind:[0,1.2], grade:{lum:0.92, tint:[1,1,0.97], sat:0.95, haze:[200,215,235], hazeK:0.05, shadow:0.38, sdx:-0.35, occl:'grass'},
    reverb:0.8, amb:'forest', start:0.5 },
  { id:'plains', bg:'plains', ko:'라마 초원', en:'Lamar Plains', regionKo:'미국 와이오밍 · 옐로스톤', regionEn:'Yellowstone, Wyoming',
    timeKo:'오후 · 구름 조금', timeEn:'Afternoon · Light Cloud',
    zones:[{x0:0.0667,x1:0.3267,y0:0.765,y1:0.815,d0:250,d1:170,f:1.05},{x0:0.4,x1:0.66,y0:0.765,y1:0.815,d0:250,d1:170,f:1.05},{x0:0.7333,x1:0.9933,y0:0.765,y1:0.815,d0:250,d1:170,f:1.05},{x0:0.02,x1:0.3267,y0:0.815,y1:0.88,d0:170,d1:85,f:1.05},{x0:0.3533,x1:0.66,y0:0.815,y1:0.88,d0:170,d1:85,f:1.05},{x0:0.6867,x1:0.9933,y0:0.815,y1:0.88,d0:170,d1:85,f:1.05}],
    targets:{pronghorn:2, elk:1}, spawn:{pronghorn:4, elk:2, moose:1}, protect:['moose'],
    ammo:6, time:180, wind:[1.5,3.5], grade:{lum:0.95, tint:[1.02,1,0.94], sat:0.95, haze:[205,215,228], hazeK:0.10, shadow:0.42, sdx:0.25, occl:'grass'},
    reverb:0.6, amb:'plains', start:0.517 },
  { id:'savanna', bg:'savanna', ko:'아카시아 사바나', en:'Acacia Savanna', regionKo:'동아프리카', regionEn:'East Africa',
    timeKo:'오전 · 흐림', timeEn:'Morning · Overcast',
    zones:[{x0:0.01,x1:0.3233,y0:0.556,y1:0.66,d0:190,d1:66,f:3.93},{x0:0.3433,x1:0.6567,y0:0.556,y1:0.66,d0:190,d1:66,f:3.93},{x0:0.6767,x1:0.99,y0:0.556,y1:0.66,d0:190,d1:66,f:3.93}],
    targets:{warthog:2, springbok:2}, spawn:{warthog:3, springbok:3, giraffe:2}, protect:['giraffe'],
    ammo:7, time:180, wind:[1,3], grade:{lum:0.9, tint:[0.98,1.02,0.98], sat:0.95, haze:[210,215,220], hazeK:0.07, shadow:0.32, sdx:0.0, occl:'grass'},
    reverb:0.5, amb:'savanna', start:0.5 },
  { id:'snow', bg:'snow', ko:'설산 능선', en:'Snowy Ridge', regionKo:'일본 · 다테야마 연봉', regionEn:'Tateyama Range, Japan',
    timeKo:'오후 · 눈구름', timeEn:'Afternoon · Snow Clouds',
    zones:[{x0:0.0167,x1:0.1933,y0:0.66,y1:0.9,d0:220,d1:90,f:3.1},{x0:0.35,x1:0.5267,y0:0.66,y1:0.9,d0:220,d1:90,f:3.1},{x0:0.6833,x1:0.86,y0:0.66,y1:0.9,d0:220,d1:90,f:3.1},{x0:0.1067,x1:0.2067,y0:0.52,y1:0.58,d0:330,d1:270,f:3.1},{x0:0.44,x1:0.54,y0:0.52,y1:0.58,d0:330,d1:270,f:3.1},{x0:0.7733,x1:0.8733,y0:0.52,y1:0.58,d0:330,d1:270,f:3.1},{x0:0.2067,x1:0.3233,y0:0.64,y1:0.88,d0:230,d1:100,f:3.1},{x0:0.54,x1:0.6567,y0:0.64,y1:0.88,d0:230,d1:100,f:3.1},{x0:0.8733,x1:0.99,y0:0.64,y1:0.88,d0:230,d1:100,f:3.1}],
    targets:{wolf:2, bighorn:1}, spawn:{wolf:3, bighorn:2, fox:2}, protect:['fox'], prefer:{wolf:[0,1,2,6,7,8], fox:[0,1,2,6,7,8], bighorn:[3,4,5,7,8]},
    ammo:6, time:180, wind:[3,6], grade:{lum:0.80, tint:[0.95,0.98,1.06], sat:0.92, haze:[205,210,220], hazeK:0.12, shadow:0.3, sdx:0.0, occl:'snow'},
    reverb:1.2, amb:'snow', start:0.467 },
  { id:'canyon', bg:'canyon', ko:'붉은 협곡', en:'Red Canyon', regionKo:'미국 워싱턴 · 모지스 쿨리', regionEn:'Moses Coulee, Washington',
    timeKo:'해질녘 · 맑음', timeEn:'Golden Hour · Clear',
    zones:[{x0:0.59,x1:0.65,y0:0.5,y1:0.585,d0:340,d1:280,f:2.0,lit:1},{x0:0.0067,x1:0.3267,y0:0.655,y1:0.72,d0:150,d1:60,f:2.0},{x0:0.34,x1:0.66,y0:0.655,y1:0.72,d0:150,d1:60,f:2.0},{x0:0.6733,x1:0.9933,y0:0.655,y1:0.72,d0:150,d1:60,f:2.0}],
    targets:{bighorn:2, coyote:2}, spawn:{bighorn:3, coyote:3, pronghorn:2}, protect:['pronghorn'], prefer:{bighorn:[0], coyote:[1,2,3], pronghorn:[1,2,3]},
    ammo:7, time:200, wind:[3.5,7], grade:{lum:0.74, tint:[0.9,0.95,1.08], sat:0.9, haze:[120,140,170], hazeK:0.10, shadow:0.25, sdx:0.0, occl:'grass',
      litGrade:{lum:1.0, tint:[1.12,0.98,0.84], sat:0.95, haze:[200,170,140], hazeK:0.14}},
    reverb:2.4, amb:'canyon', start:0.533 },
  { id:'dusk', bg:'dusk', ko:'겨울 석양', en:'Winter Dusk', regionKo:'눈 덮인 숲 가장자리', regionEn:'Snowy woodland edge',
    timeKo:'일몰 · 역광', timeEn:'Sunset · Backlit',
    zones:[{x0:0.01,x1:0.3233,y0:0.699,y1:0.745,d0:380,d1:90,f:3.28},{x0:0.3433,x1:0.6567,y0:0.699,y1:0.745,d0:380,d1:90,f:3.28},{x0:0.6767,x1:0.99,y0:0.699,y1:0.745,d0:380,d1:90,f:3.28}],
    targets:{bison:2, elk:1, wolf:1}, spawn:{bison:3, elk:2, wolf:2, fox:2}, protect:['fox'],
    ammo:7, time:150, wind:[2,5], grade:{lum:0.5, tint:[1.12,0.92,0.82], sat:0.88, haze:[235,170,120], hazeK:0.20, shadow:0.35, sdx:-0.6, occl:'snow', rim:[255,190,120]},
    reverb:1.0, amb:'snow', start:0.5 },
];

const WEAPONS = [
  {id:'w1', img:'rifle1', ko:'클래식 레버액션 .30', en:'Classic Lever-Action .30', vel:760, stab:1.0, ammo:0, cycle:0.9, price:0},
  {id:'w2', img:'rifle2', ko:'볼트액션 .308 헌터', en:'.308 Bolt-Action Hunter', vel:850, stab:0.85, ammo:1, cycle:0.75, price:900},
  {id:'w3', img:'rifle3', ko:'롱레인지 .300 매그넘', en:'.300 Magnum Long Range', vel:940, stab:0.72, ammo:2, cycle:0.7, price:2200},
];
const UPGRADES = {
  zoom:   {levels:[4,6,8,10], cost:[0,250,600,1200], ko:'스코프 배율', en:'Scope Power'},
  stab:   {levels:[1,0.85,0.7,0.55], cost:[0,300,700,1400], ko:'안정성', en:'Stability'},
  breath: {levels:[2.5,3.5,4.5,6], cost:[0,200,500,1000], ko:'호흡 조절', en:'Breath Control'},
  dot:    {levels:[0,1], cost:[0,1500], ko:'탄도 보정 조준점', en:'Ballistic Aim Dot'},
};

const I18N = {
  ko: {
    tagline:'실사 스나이퍼 헌팅', play:'사냥 시작', gear:'장비', settings:'설정', back:'뒤로', coins:'코인',
    levels:'사냥터 선택', locked:'잠김', best:'최고', start:'출발', mission:'임무', protectLbl:'보호종 — 쏘지 마세요',
    hunt:'사냥', ammo:'탄약', time:'시간', wind:'바람', range:'거리', drop:'낙차', drift:'편류',
    scope:'스코프', fire:'발사', breath:'숨 참기', exitScope:'스코프 해제', pause:'일시정지', resume:'계속하기', retry:'다시 하기', quit:'사냥터로',
    head:'헤드샷', heart:'심장 명중', body:'몸통 명중', miss:'빗나감', fled:'달아났습니다', protectedHit:'보호종을 맞혔습니다',
    clear:'사냥 성공', fail:'사냥 실패', next:'다음 사냥터', score:'점수', accuracy:'명중률', vitals:'급소 명중', reward:'보상',
    star2:'명중률 70% 이상', star3:'급소 명중 60% 이상 + 명중률 70%', failAmmo:'탄약이 떨어졌습니다', failTime:'시간이 다 됐습니다', failFled:'목표 동물이 모두 달아났습니다',
    weapons:'총기', upgrades:'스코프 · 사격 보조', equip:'장착', equipped:'장착 중', buy:'구매', max:'최대', velocity:'탄속', stability:'안정성', mag:'추가 탄약',
    language:'언어', sound:'효과음', on:'켜기', off:'끄기', sensitivity:'조준 감도', reset:'진행 초기화', resetConfirm:'모든 진행을 초기화할까요?', close:'닫기',
    hintPan:'드래그해서 둘러보고, 동물을 찾으면 스코프를 여세요', hintScope:'숨을 참으면 흔들림이 줄어듭니다', tapToStart:'화면을 터치하면 시작합니다',
    firstClear:'첫 클리어 보너스', kills:'사냥', noCoins:'코인이 부족합니다', bought:'구매 완료', m:'m', s:'초', of:'/',
    briefGo:'사냥 시작', distance:'거리', windLbl:'바람', alert:'동물이 경계합니다', killcam:'킬캠', mps:'m/s', cleared:'클리어',
  },
  en: {
    tagline:'Photoreal Sniper Hunting', play:'Hunt', gear:'Gear', settings:'Settings', back:'Back', coins:'Coins',
    levels:'Hunting Grounds', locked:'Locked', best:'Best', start:'Go', mission:'Mission', protectLbl:'Protected — do not shoot',
    hunt:'Hunt', ammo:'Ammo', time:'Time', wind:'Wind', range:'Range', drop:'Drop', drift:'Drift',
    scope:'Scope', fire:'Fire', breath:'Hold Breath', exitScope:'Exit Scope', pause:'Paused', resume:'Resume', retry:'Retry', quit:'Hunting Grounds',
    head:'Headshot', heart:'Heart Shot', body:'Body Hit', miss:'Missed', fled:'ran off', protectedHit:'You hit a protected animal',
    clear:'Hunt Complete', fail:'Hunt Failed', next:'Next Ground', score:'Score', accuracy:'Accuracy', vitals:'Vital Hits', reward:'Reward',
    star2:'Accuracy 70% or higher', star3:'60%+ vital hits and 70%+ accuracy', failAmmo:'You ran out of ammo', failTime:'Time ran out', failFled:'All the target animals got away',
    weapons:'Rifles', upgrades:'Scope & Shooting Aids', equip:'Equip', equipped:'Equipped', buy:'Buy', max:'Max', velocity:'Velocity', stability:'Stability', mag:'Extra Rounds',
    language:'Language', sound:'Sound Effects', on:'On', off:'Off', sensitivity:'Aim Sensitivity', reset:'Reset Progress', resetConfirm:'Reset all progress?', close:'Close',
    hintPan:'Drag to look around. When you spot an animal, open the scope.', hintScope:'Hold your breath to steady the scope.', tapToStart:'Tap to begin',
    firstClear:'First clear bonus', kills:'Kills', noCoins:'Not enough coins', bought:'Purchased', m:'m', s:'s', of:'/',
    briefGo:'Start Hunt', distance:'Range', windLbl:'Wind', alert:'The animals are on alert', killcam:'Kill Cam', mps:'m/s', cleared:'Cleared',
  }
};
