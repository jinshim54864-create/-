import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Swords, Shield, Sparkles, Star, Search, ChevronRight, RotateCcw, Menu, X } from "lucide-react";
import "./style.css";
import { guides } from "./guides.js";
import { matchupGuides } from "./matchups.js";

const parseRuneLine = value => { const parts=(value||"").split(" — "); return {tree:parts[0]||value,picks:(parts.slice(1).join(" — ").split(/[,.]/).map(x=>x.trim()).filter(Boolean))}; };

const champions = [
  {name:"티모",key:"Teemo",role:"AD / AP",type:"원거리 견제",tags:["원거리","견제","실명"],rune:"집중 공격 / 콩콩이",spell:"점멸 + 점화",start:"도란의 반지 또는 도란의 검",items:"내셔의 이빨 · 리안드리 · 균열 생성기",good:["근접 전사","평타 의존"],bad:["긴 사거리","강한 돌진"],desc:"실명과 지속 견제로 상대의 라인전을 불편하게 만든다."},
  {name:"샤코",key:"Shaco",role:"AD / AP",type:"교란 · 함정",tags:["기습","교란","함정"],rune:"칼날비 / 유성",spell:"점멸 + 점화",start:"도란의 반지 또는 도란의 검",items:"빌드 방향에 따라 치명타·주문력 선택",good:["기동성 낮은 챔피언","예측 가능한 진입"],bad:["강한 유지력","광역 탐지"],desc:"박스와 분신으로 상대의 판단을 흔들고 정글 개입을 유도한다."},
  {name:"트위스티드 페이트",key:"TwistedFate",role:"AD / AP",type:"원거리 유틸",tags:["원거리","기절","합류"],rune:"기민한 발놀림 / 감전",spell:"점멸 + 순간이동",start:"도란의 반지 또는 도란의 검",items:"공격 속도·주문력 빌드 선택",good:["짧은 사거리","이동기 부족"],bad:["강한 올인","긴 사거리"],desc:"골드 카드로 교전을 끊고 궁극기로 사이드 영향력을 만든다."},
  {name:"쓰레쉬",key:"Thresh",role:"서포트형 AD",type:"유틸 · 픽",tags:["그랩","기절","세이브"],rune:"여진 / 빙결 강화",spell:"점멸 + 점화",start:"도란의 방패",items:"상황형 방어·유틸 아이템",good:["진입 의존","이동기 부족"],bad:["긴 사거리","지속 견제"],desc:"그랩과 랜턴으로 상대의 움직임을 제한하는 변칙 픽."},
  {name:"마스터 이",key:"MasterYi",role:"AD",type:"근접 캐리",tags:["진입","지속 전투","성장"],rune:"정복자",spell:"점멸 + 순간이동",start:"도란의 검",items:"공격 속도·생존 아이템",good:["기동성 낮은 조합","약한 초반 압박"],bad:["강한 초반 견제","확정 군중 제어"],desc:"초반을 버티고 성장한 뒤 사이드와 교전에서 압박한다."},
  {name:"볼리베어",key:"Volibear",role:"AD / AP",type:"근접 압박",tags:["다이브","유지력","교전"],rune:"착취 / 정복자",spell:"점멸 + 순간이동",start:"도란의 방패 또는 도란의 검",items:"체력·공격 속도·주문력 상황 선택",good:["짧은 사거리","약한 초반"],bad:["긴 사거리","카이팅"],desc:"강한 근접 교전과 포탑 다이브 위협으로 라인을 압박한다."},
  {name:"루시안",key:"Lucian",role:"AD",type:"원거리 폭딜",tags:["원거리","기동성","견제"],rune:"집중 공격",spell:"점멸 + 순간이동",start:"도란의 검",items:"치명타·공격력 중심",good:["짧은 사거리","약한 초반"],bad:["강한 진입","방어력 높은 탱커"],desc:"초반 사거리와 순간 폭딜로 상대의 파밍을 방해한다."},
  {name:"벡스",key:"Vex",role:"AP",type:"원거리 폭딜",tags:["공포","반진입","폭딜"],rune:"감전",spell:"점멸 + 순간이동",start:"도란의 반지",items:"마법 관통·주문력",good:["돌진형 챔피언","기동성 의존"],bad:["긴 사거리","안전한 유지력"],desc:"돌진을 받아치는 공포와 궁극기 연계가 핵심."},
  {name:"모르가나",key:"Morgana",role:"AP",type:"속박 · 장판",tags:["속박","견제","보호막"],rune:"유성 / 콩콩이",spell:"점멸 + 순간이동",start:"도란의 반지",items:"주문력·스킬 가속",good:["이동기 부족","근접 접근"],bad:["긴 사거리","강한 유지력"],desc:"속박과 장판으로 접근 경로를 통제하는 픽."},
  {name:"릴리아",key:"Lillia",role:"AP",type:"기동 견제",tags:["이동 속도","지속 피해","광역"],rune:"정복자",spell:"점멸 + 순간이동",start:"도란의 반지",items:"지속 피해·주문력",good:["기동성 낮은 근접","체력 위주"],bad:["즉발 폭딜","확정 CC"],desc:"이동 속도를 활용해 거리 조절을 반복하며 체력을 깎는다."},
  {name:"소나",key:"Sona",role:"AP",type:"원거리 유틸",tags:["견제","회복","유틸"],rune:"콩콩이",spell:"점멸 + 순간이동",start:"도란의 반지",items:"주문력·마나·유틸",good:["짧은 사거리","약한 진입"],bad:["강한 다이브","긴 사거리"],desc:"짧은 견제와 회복으로 라인 유지력을 노리는 초변칙 픽."},
  {name:"흐웨이",key:"Hwei",role:"AP",type:"장거리 포킹",tags:["원거리","포킹","지역 장악"],rune:"유성",spell:"점멸 + 순간이동",start:"도란의 반지",items:"마나·주문력·스킬 가속",good:["짧은 사거리","기동성 낮음"],bad:["강한 진입","측면 압박"],desc:"다양한 스킬 조합으로 사거리와 지역 장악력을 살린다."}
];

const enemies = {
  "말파이트":["방어력","진입"],"다리우스":["근접","진입"],"가렌":["근접","회복"],"레넥톤":["진입","폭딜"],"잭스":["근접","진입"],"세트":["근접","폭딜"],"요네":["진입","기동성"],"이렐리아":["진입","기동성"],"아트록스":["근접","회복"],"케넨":["원거리","기동성"],"퀸":["원거리","견제"],"제이스":["원거리","포킹"],"베인":["원거리","견제"],"나서스":["성장","회복"],"문도":["탱커","회복"],"올라프":["근접","진입"]
};
function App(){
  const [page,setPage]=useState("home"),[enemy,setEnemy]=useState(""),[comp,setComp]=useState(""),[selected,setSelected]=useState(""),[draftPick,setDraftPick]=useState("티모"),[draftGoal,setDraftGoal]=useState("견제와 라인 압박"),[pickOrder,setPickOrder]=useState("후픽"),[allyComp,setAllyComp]=useState(""),[enemyJungle,setEnemyJungle]=useState(""),[enemyMid,setEnemyMid]=useState(""),[enemyAdc,setEnemyAdc]=useState(""),[enemySupport,setEnemySupport]=useState(""),[favorites,setFavorites]=useState(["티모","샤코"]),[query,setQuery]=useState(""),[mobileMenu,setMobileMenu]=useState(false);
  const results=useMemo(()=>{
    const e=enemies[enemy.trim()]||[];
    const words=(comp+" "+enemy+" "+enemyJungle+" "+enemyMid+" "+enemyAdc+" "+enemySupport+" "+allyComp).toLowerCase();
    return champions.map(c=>{
      let score=50,why=[];
      if(e.includes("근접")&&c.tags.includes("원거리")){score+=17;why.push("근접 상대를 사거리로 압박");}
      if(e.includes("진입")&&c.tags.includes("공포")){score+=17;why.push("진입을 받아치는 수단 보유");}
      if(e.includes("기동성")&&c.tags.includes("공포")){score+=8;why.push("돌진 견제 가능");}
      if(e.includes("원거리")&&c.tags.includes("기동성")){score+=10;why.push("거리 좁히기 유리");}
      if(/탱커|탱|앞라인/.test(words)&&["릴리아","티모","흐웨이"].includes(c.name)){score+=10;why.push("체력형 전열 상대로 지속 압박");}
      if(/암살|진입|돌진/.test(words)&&["벡스","볼리베어","모르가나"].includes(c.name)){score+=8;why.push("진입 대응 또는 역공 가능");}
      if(/포킹|원거리|견제/.test(words)&&["샤코","릴리아","루시안"].includes(c.name)){score+=7;why.push("교전 각도와 거리 조절");} if(/앞라인 없음|탱커 없음|탱커 부족/.test(allyComp)&&["볼리베어","쓰레쉬"].includes(c.name)){score+=9;why.push("아군 앞라인 보완");} if(/ap 부족|마법 피해 부족/.test(allyComp)&&["흐웨이","릴리아","벡스","모르가나"].includes(c.name)){score+=9;why.push("아군 AP 피해 보완");} if(/ad 부족|물리 피해 부족/.test(allyComp)&&["루시안","마스터 이","티모"].includes(c.name)){score+=6;why.push("아군 물리 피해 보완");} if(pickOrder==="선픽"&&["샤코","티모","흐웨이","릴리아"].includes(c.name)){score+=5;why.push("선픽 단계에서 계획을 세우기 쉬운 원거리·변칙 운영");}
      return {...c,score:Math.min(score,95),why:why.length?why:[c.desc]};
    }).sort((a,b)=>b.score-a.score).slice(0,5);
  },[enemy,comp,enemyJungle,enemyMid,enemyAdc,enemySupport,allyComp,pickOrder]);
  const banAnalysis=useMemo(()=>{
    const rows=(matchupGuides[draftPick]||[]).map(([name,grade,plan,danger])=>{
      const base=grade==="불리한 편"?90:grade==="주의"?58:25;
      const sameTop=enemy.trim()===name;
      const score=base+(sameTop?35:0);
      let reason=grade==="불리한 편"?"이 챔피언의 라인전 약점을 직접 찌르기 쉬운 상대야.":grade==="주의"?"스킬 교환과 거리 조절을 어렵게 만드는 상대야.":"현재 공략 기준으로는 밴 우선도가 낮은 편이야.";
      if(sameTop) reason="상대가 이 챔피언을 골랐으므로, 현재 선택한 픽의 라인전 위험을 직접 줄이는 밴 후보야.";
      return {name,grade,plan,danger,score,reason};
    }).sort((a,b)=>b.score-a.score);
    const words=(comp+" "+draftGoal+" "+enemyJungle+" "+enemyMid+" "+enemyAdc+" "+enemySupport).toLowerCase();
    const teamThreats=[];
    if(/진입|돌진|암살|다이브/.test(words)) teamThreats.push("상대의 진입·다이브가 강하면 라인전 상성 외에 진입을 보조하는 챔피언도 밴 후보로 고려해.");
    if(/포킹|원거리|견제/.test(words)) teamThreats.push("포킹·원거리 조합이면 라인전 카운터보다 사거리와 포킹을 보강하는 챔피언을 우선 검토해.");
    if(/탱커|앞라인|탱/.test(words)) teamThreats.push("상대 전열이 두꺼우면 현재 픽이 처리하기 어려운 탱커 대응 수단을 팀 차원에서 확인해."); if(/암살|돌진|진입|다이브/.test(words)) teamThreats.push("정글·미드의 진입 경로까지 고려해, 탑 상성보다 게임 전체를 무너뜨리는 핵심 진입 챔피언 밴을 검토해."); if(pickOrder==="선픽") teamThreats.push("선픽은 탑 카운터를 직접 확인하기 어려우므로, 범용성이 높은 픽을 우선하고 남은 밴은 아군이 어려워하는 라인에 맞추는 편이 좋아.");
    return {rows:rows.slice(0,5),teamThreats};
  },[draftPick,draftGoal,enemy,comp,enemyJungle,enemyMid,enemyAdc,enemySupport,pickOrder]);
  const filtered=champions.filter(c=>c.name.includes(query)||c.type.includes(query)||c.role.toLowerCase().includes(query.toLowerCase()));
  const toggleFav=n=>setFavorites(v=>v.includes(n)?v.filter(x=>x!==n):[...v,n]);
  const nav=[["home","홈"],["draft","밴픽 분석"],["champions","챔피언 도감"],["favorites","즐겨찾기"]];
  const go=p=>{setPage(p);setMobileMenu(false);window.scrollTo(0,0)};
  return <div className="app">
    <header><button className="menuBtn" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="메뉴">{mobileMenu?<X/>:<Menu/>}</button><button className="brand" onClick={()=>go("home")}><span className="brandMark">HEX</span><span>LANE HEX</span></button><nav>{nav.map(([id,label])=><button key={id} className={page===id?"active":""} onClick={()=>go(id)}>{label}</button>)}</nav><span className="patch">TOP LANE LAB</span></header>
    {mobileMenu&&<div className="mobileNav">{nav.map(([id,label])=><button key={id} onClick={()=>go(id)}>{label}<ChevronRight size={17}/></button>)}</div>}
    {page==="home"&&<main className="hero">
      <div className="heroArt"><img src="https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Teemo_0.jpg" alt="티모 챔피언 아트"/><div className="artTint"/></div>
      <div className="heroCopy"><div className="eyebrow"><Sparkles size={15}/> THE ART OF TOP LANE HARASSMENT</div><h1>상대 탑을<br/><em>괴롭히는 데에는</em><br/>다 이유가 있다.</h1><p>픽은 감이 아니라 설계다.</p><button className="primary" onClick={()=>go("draft")}>밴픽 설계 시작하기 <ChevronRight size={18}/></button></div>
      <div className="heroFoot"><span>LANE HEX / 001</span><span>UNUSUAL PICKS. SMART DRAFTS.</span></div>
    </main>}
    {page==="draft"&&<main className="content"><div className="pageHead"><div className="eyebrow"><Swords size={16}/> DRAFT WORKSHOP</div><h1>밴픽 분석</h1><p>하고 싶은 픽부터 정하고, 그 픽을 살리기 위한 밴을 설계해.</p></div><section className="panel draftPlan"><div className="draftPlanHead"><div><span className="runeTag">MY DRAFT PLAN</span><h2>이번 판에 하고 싶은 픽</h2><p>내가 고른 챔피언의 약점을 기준으로 밴 우선순위를 계산해.</p></div><div className="draftHex">HEX<br/>PICK</div></div><div className="draftChoices"><label>하고 싶은 챔피언<select value={draftPick} onChange={e=>setDraftPick(e.target.value)}>{champions.map(c=><option key={c.name} value={c.name}>{c.name} · {c.role}</option>)}</select></label><label>이번 판에서 원하는 플레이<select value={draftGoal} onChange={e=>setDraftGoal(e.target.value)}><option>견제와 라인 압박</option><option>안정적인 성장</option><option>사이드 운영과 캐리</option><option>한타 기여와 유틸</option><option>초반 킬 압박</option></select></label></div><div className="draftPickSummary"><img src={`https://ddragon.leagueoflegends.com/cdn/15.24.1/img/champion/${champions.find(c=>c.name===draftPick)?.key}.png`} alt=""/><div><b>{draftPick} 중심 밴픽</b><p>{champions.find(c=>c.name===draftPick)?.desc}</p></div><span>{draftGoal}</span></div></section>
      <section className="panel draftInputs"><div className="draftInputHead"><h2>드래프트 정보 입력</h2><span>TEAM COMPOSITION SCAN</span></div><div className="draftChoices"><label>내 픽 순서<select value={pickOrder} onChange={e=>setPickOrder(e.target.value)}><option>선픽</option><option>후픽</option></select></label><label>아군 조합의 현재 상태<input value={allyComp} onChange={e=>setAllyComp(e.target.value)} placeholder="예: AP 부족, 앞라인 없음, 이니시 충분"/></label></div><div className="draftRoleGrid"><label>상대 탑<input value={enemy} onChange={e=>setEnemy(e.target.value)} placeholder="예: 다리우스"/></label><label>상대 정글<input value={enemyJungle} onChange={e=>setEnemyJungle(e.target.value)} placeholder="예: 자르반 4세"/></label><label>상대 미드<input value={enemyMid} onChange={e=>setEnemyMid(e.target.value)} placeholder="예: 아리"/></label><label>상대 원딜<input value={enemyAdc} onChange={e=>setEnemyAdc(e.target.value)} placeholder="예: 진"/></label><label>상대 서폿<input value={enemySupport} onChange={e=>setEnemySupport(e.target.value)} placeholder="예: 레오나"/></label><label>상대 조합 특징<input value={comp} onChange={e=>setComp(e.target.value)} placeholder="예: 돌진 많음, 포킹, 탱커 2명"/></label></div><button className="primary" onClick={()=>{if(!enemy.trim()&&!comp.trim()&&!enemyJungle.trim()&&!enemyMid.trim()&&!enemyAdc.trim()&&!enemySupport.trim())setEnemy("말파이트")}}>전체 조합 분석 <Sparkles size={17}/></button><p className="hint">모르는 칸은 비워도 돼. 입력한 정보만으로 픽·밴 우선순위를 계산해.</p></section><section className="draftBanSection"><div className="sectionTitle"><h2>{draftPick}을 위한 밴 추천</h2><span>PROTECT YOUR PICK</span></div><p className="draftExplain">선택한 챔피언의 매치업 공략에서 불리한 상대와 주의 상대를 우선 정렬했어. 상대 탑을 입력하면 해당 챔피언을 우선 밴 후보로 올려.</p><div className="draftBanGrid">{banAnalysis.rows.map((b,i)=><article className="draftBanCard" key={b.name}><div className="draftBanTop"><span className="banRank">BAN {i+1}</span><b>{b.name}</b><span className={b.grade==="불리한 편"?"bad":b.grade==="주의"?"caution":"good"}>{b.grade}</span></div><p>{b.reason}</p><small>{b.danger}</small></article>)}</div>{banAnalysis.teamThreats.length>0&&<div className="draftTeamNotes"><b>상대 조합 추가 체크</b>{banAnalysis.teamThreats.map((x,i)=><p key={i}>{x}</p>)}</div>}</section>
      <div className="sectionTitle"><h2>추천 픽 TOP 5</h2><span>{pickOrder} · 아군 조합 반영</span></div><div className="recommendList">{results.map((c,i)=><article className="recommend" key={c.name}><div className="rank">{String(i+1).padStart(2,"0")}</div><img src={`https://ddragon.leagueoflegends.com/cdn/15.24.1/img/champion/${c.key}.png`} alt=""/><div className="recInfo"><h3>{c.name}<small>{c.role} · {c.type}</small></h3><p>{c.why.join(" · ")}</p></div><div className="score">{c.score}<small>FIT</small></div><button className="detailBtn" onClick={()=>{setSelected(c.name);go("guide")}}>상세 <ChevronRight size={15}/></button>{selected===c.name&&<div className="detail"><p>{c.desc}</p><p><b>룬 방향</b> {c.rune}　<b>스펠</b> {c.spell}</p><p><b>시작 아이템</b> {c.start}</p><p><b>아이템 방향</b> {c.items}</p></div>}</article>)}</div>
      <section className="banPanel"><Shield/><div><b>밴픽 설계 메모</b><p>내가 하고 싶은 픽을 기준으로 라인전 카운터를 먼저 줄이고, 남은 밴은 상대 팀의 진입·포킹·탱커 구성에 맞춰 결정하시오. 팀 전체 밴픽은 아군 조합과 남은 픽 순서도 함께 고려해야 해.</p></div></section>
    </main>}
    {page==="champions"&&<main className="content"><div className="pageHead"><div className="eyebrow"><Sparkles size={16}/> CHAMPION INDEX</div><h1>챔피언 도감</h1><p>현재 등록된 탑 변칙 픽 12명.</p></div><div className="search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="챔피언 / 유형 검색"/></div><div className="champGrid">{filtered.map(c=><article className="champCard" key={c.name} onClick={()=>{setSelected(c.name);go("guide")}} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==="Enter"){setSelected(c.name);go("guide") }}}><img src={`https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${c.key}_0.jpg`} alt=""/><div className="champShade"/><button className="star" onClick={e=>{e.stopPropagation();toggleFav(c.name)}} aria-label="즐겨찾기"><Star fill={favorites.includes(c.name)?"currentColor":"none"}/></button><div className="champText"><small>{c.role} · {c.type}</small><h3>{c.name}</h3><p>{c.desc}</p><div className="tags">{c.tags.map(t=><span key={t}>{t}</span>)}</div><small className="openGuide">상세 공략 보기　↗</small></div></article>)}</div></main>}

    {page==="guide"&&selected&&guides[selected]&&<main className="guidePage">
      <div className="guidePageBar"><button className="guideBack" onClick={()=>go("champions")}>← 챔피언 도감</button><span>LANE HEX · FULL GUIDE · PATCH {guides[selected].patch}</span><div className="guidePageNav"><button onClick={()=>{const i=champions.findIndex(c=>c.name===selected);setSelected(champions[(i+champions.length-1)%champions.length].name);window.scrollTo(0,0)}}>이전 챔피언</button><button onClick={()=>{const i=champions.findIndex(c=>c.name===selected);setSelected(champions[(i+1)%champions.length].name);window.scrollTo(0,0)}}>다음 챔피언 →</button></div></div>
      <div className="guidePageHero"><img src={`https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${champions.find(c=>c.name===selected)?.key}_0.jpg`} alt=""/><div><div className="eyebrow">CHAMPION FIELD MANUAL</div><h1>{selected}</h1><p>{guides[selected].subtitle}</p></div></div>
      <div className="guidePageBody">
      <section className="guideSection"><h3>스킬 설명</h3><div className="skillList">{guides[selected].skills.map(([key,name,desc])=><article className="skillRow" key={key}><b>{key}</b><div><strong>{name}</strong><p>{desc}</p></div></article>)}</div><p className="guideOrder"><b>스킬 선마 / 레벨 순서</b>　{guides[selected].skillOrder}</p></section>
      <section className="guideSection"><h3>실전 콤보</h3><ol className="guideList">{guides[selected].combos.map((x,i)=><li key={i}>{x}</li>)}</ol></section>
      <section className="guideSection"><h3>추천 룬 · 상황별 선택</h3><div className="runeCompare"><article className="runeOption"><span className="runeTag">기본 추천</span><h4>{guides[selected].runes.main.split(" — ")[0]}</h4><div className="runeTree"><b>주 룬 · {parseRuneLine(guides[selected].runes.main).tree}</b><div className="runeChips">{parseRuneLine(guides[selected].runes.main).picks.map((r,i)=><span key={i}>{r}</span>)}</div></div><div className="runeTree"><b>보조 룬 · {parseRuneLine(guides[selected].runes.sub).tree}</b><div className="runeChips">{parseRuneLine(guides[selected].runes.sub).picks.map((r,i)=><span key={i}>{r}</span>)}</div></div><p><b>능력치 파편</b>{guides[selected].runes.shards}</p><p><b>선택 이유</b>기본 라인전에서 가장 무난하게 활용할 수 있는 페이지. 상대 조합과 교전 길이에 따라 보조 룬과 파편을 조정하시오.</p></article><article className="runeOption altRune"><span className="runeTag">상황별 대안</span><h4>대체 룬 선택</h4><p><b>대체 핵심 선택</b>{guides[selected].runes.alt}</p><p><b>운용 기준</b>상대가 근접인지, 짧은 교전을 반복하는지, 장기 맞딜을 허용하는지에 따라 선택하시오.</p><p><b>주의점</b>기본 페이지보다 특정 상황에서 강하지만, 모든 매치업에서 더 좋은 선택은 아닙니다.</p></article></div></section>
      <section className="guideSection"><h3>소환사 주문</h3><p>{guides[selected].spells}</p><h3 className="subHead">시작 아이템</h3><p>{guides[selected].start}</p></section>
      <section className="guideSection"><h3>아이템 빌드</h3><div className="buildList">{guides[selected].builds.map(([name,items])=><article key={name}><b>{name}</b><p>{items}</p></article>)}</div></section>
      <section className="guideSection"><h3>라인전 · 운영</h3><ol className="guideList">{guides[selected].plan.map((x,i)=><li key={i}>{x}</li>)}</ol></section>
      <section className="guideSection matchupSection"><div className="matchupHeading"><div><h3>상대 탑별 매치업 공략</h3><p>자주 만나는 탑 챔피언 8명 기준. 유불리뿐 아니라 실제 라인 운영법과 주의할 스킬을 정리했어.</p></div><span>TOP MATCHUPS</span></div><div className="matchupGrid">{(matchupGuides[selected]||[]).map(([enemyName,grade,plan,danger])=><article className="matchupCard" key={enemyName}><div className="matchupCardTop"><b>{enemyName}</b><span className={grade==="유리한 편"?"good":grade==="불리한 편"?"bad":"caution"}>{grade}</span></div><p><strong>공략</strong>{plan}</p><p><strong>주의</strong>{danger}</p></article>)}</div></section>
      <div className="guideNote"><b>패치 / 데이터 참고</b><p>{guides[selected].note}</p><small>룬·아이템은 패치와 매치업에 따라 달라질 수 있어. 특히 탑 비주류 픽은 표본이 작으므로 고정 정답이 아닌 시작점으로 활용해.</small></div>
      </div></main>}
    {page==="favorites"&&<main className="content"><div className="pageHead"><div className="eyebrow"><Star size={16}/> SAVED PICKS</div><h1>즐겨찾기</h1><p>자주 쓰는 챔피언을 모아두는 공간.</p></div><div className="champGrid">{champions.filter(c=>favorites.includes(c.name)).map(c=><article className="champCard" key={c.name}><img src={`https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${c.key}_0.jpg`} alt=""/><div className="champShade"/><button className="star" onClick={()=>toggleFav(c.name)}><Star fill="currentColor"/></button><div className="champText"><small>{c.role}</small><h3>{c.name}</h3><p>{c.desc}</p></div></article>)}</div>{favorites.length===0&&<p className="empty">아직 즐겨찾기가 없어. 도감에서 별을 눌러 추가해 줘.</p>}</main>}
    <footer><b>LANE HEX</b><span>PATCH DATA & BUILDS REQUIRE PERIODIC REVIEW · NOT A WINRATE PREDICTOR</span></footer>
  </div>
}
createRoot(document.getElementById("root")).render(<App/>);