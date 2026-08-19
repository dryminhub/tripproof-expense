"use client";

import { useMemo, useState } from "react";

type EvidenceItem = { id:string; title:string; detail:string; checked:boolean; category:"법정 참고"|"사내 기준"|"정산 근거" };
type Expense = { id:string; category:string; merchant:string; amount:number; proof:string; checked:boolean; note:string };

const sampleEvidence: EvidenceItem[] = [
  { id:"order", title:"출장명령서·사전 품의", detail:"출장 목적, 기간, 방문지 포함", checked:true, category:"사내 기준" },
  { id:"result", title:"출장 결과보고서", detail:"면담 결과와 후속 조치 기록", checked:false, category:"사내 기준" },
  { id:"car", title:"자가용 이용 사전 승인", detail:"대중교통 대신 자가용을 쓴 사유", checked:false, category:"사내 기준" },
  { id:"route", title:"네이버 지도 거리 화면", detail:"출발지·도착지 주소와 왕복 회차 표시", checked:true, category:"정산 근거" },
  { id:"oil", title:"출장 당일 오피넷 유가", detail:"2026.08.01 전국 평균 휘발유 가격", checked:true, category:"정산 근거" },
  { id:"efficiency", title:"차종 연비 검색 화면", detail:"차종명과 km/L 수치가 보이도록 캡처", checked:true, category:"정산 근거" },
  { id:"photos", title:"회차별 이동 증빙 사진", detail:"출발 회차 있음 · 복귀 회차 누락", checked:false, category:"사내 기준" },
  { id:"attendees", title:"회의 목적·참석자 명단", detail:"참석자 소속과 업무 관련성 기록", checked:false, category:"법정 참고" },
];

const sampleExpenses: Expense[] = [
  { id:"fuel", category:"유류비", merchant:"거리·유가·연비 산식", amount:60865, proof:"산출 근거 3종", checked:true, note:"왕복 326km 기준" },
  { id:"toll", category:"통행료", merchant:"한국도로공사", amount:16400, proof:"하이패스 이용내역", checked:false, note:"복귀 회차 내역 누락" },
  { id:"hotel", category:"숙박비", merchant:"대전 비즈니스호텔", amount:132000, proof:"법인카드 매출전표", checked:true, note:"예약자·숙박일 일치" },
  { id:"meeting", category:"회의비", merchant:"한밭정", amount:128000, proof:"법인카드 매출전표", checked:true, note:"참석자 명단 별도 확인" },
  { id:"parking", category:"주차비", merchant:"대전역 주차장", amount:12000, proof:"카드 영수증", checked:true, note:"출장 시간대 일치" },
];

const won = new Intl.NumberFormat("ko-KR");

export default function Home() {
  const [departure,setDeparture]=useState("서울역");
  const [arrival,setArrival]=useState("대전역");
  const [distance,setDistance]=useState(163);
  const [toll,setToll]=useState(8200);
  const [legs,setLegs]=useState(2);
  const [fuelPrice,setFuelPrice]=useState(1867.02);
  const [efficiency,setEfficiency]=useState(10);
  const [vehicle,setVehicle]=useState("현대 쏘나타 가솔린");
  const [routeMessage,setRouteMessage]=useState("네이버 지도 데모 경로 적용 · 편도 추천 경로");
  const [evidence,setEvidence]=useState(sampleEvidence);
  const [expenses,setExpenses]=useState(sampleExpenses);
  const [copied,setCopied]=useState(false);

  const fuelCost=Math.round((distance*legs*fuelPrice)/Math.max(efficiency,0.1));
  const tollCost=Math.round(toll*legs);
  const normalizedExpenses=expenses.map(item=>item.id==="fuel"?{...item,amount:fuelCost}:item.id==="toll"?{...item,amount:tollCost}:item);
  const total=normalizedExpenses.reduce((sum,item)=>sum+item.amount,0);
  const missingEvidence=evidence.filter(item=>!item.checked);
  const missingReceipts=normalizedExpenses.filter(item=>!item.checked);
  const issueCount=missingEvidence.length+missingReceipts.length;
  const completion=Math.round(((evidence.length+normalizedExpenses.length-issueCount)/(evidence.length+normalizedExpenses.length))*100);

  const report=useMemo(()=>[
    "[TripProof 검토] 2026 AI 인프라 사업 협의",
    `경로: ${departure} → ${arrival} (${legs===2?"왕복":"운행"} ${won.format(distance*legs)}km)`,
    `산식: ${won.format(distance*legs)}km ÷ ${efficiency}km/L × ${won.format(fuelPrice)}원/L = ${won.format(fuelCost)}원`,
    `예상 정산액: ${won.format(total)}원`, `보완 필요: ${issueCount}건`,
    ...missingEvidence.map(item=>`- ${item.title}`), ...missingReceipts.map(item=>`- ${item.category}: ${item.note}`),
  ].join("\n"),[departure,arrival,legs,distance,efficiency,fuelPrice,fuelCost,total,issueCount,missingEvidence,missingReceipts]);

  function findRoute(){
    const start=departure.replace(/\s/g,""); const end=arrival.replace(/\s/g,"");
    if((start.includes("서울역")&&end.includes("대전역"))||(start.includes("대전역")&&end.includes("서울역"))){
      setDistance(163); setToll(8200); setRouteMessage("네이버 지도 데모 경로 적용 · 편도 163km · 통행료 8,200원"); return;
    }
    setRouteMessage("인증키 없는 모드입니다. 네이버 지도 조회 후 거리와 통행료를 직접 입력해 주세요.");
  }
  function resetSample(){ setDeparture("서울역");setArrival("대전역");setDistance(163);setToll(8200);setLegs(2);setFuelPrice(1867.02);setEfficiency(10);setVehicle("현대 쏘나타 가솔린");setEvidence(sampleEvidence);setExpenses(sampleExpenses);setRouteMessage("가상 출장비 서류를 불러왔습니다 · 네이버 지도 데모 경로 적용"); }
  function toggleEvidence(id:string){ setEvidence(items=>items.map(item=>item.id===id?{...item,checked:!item.checked}:item)); }
  function toggleExpense(id:string){ setExpenses(items=>items.map(item=>item.id===id?{...item,checked:!item.checked}:item)); }
  async function copyReport(){ await navigator.clipboard.writeText(report);setCopied(true);window.setTimeout(()=>setCopied(false),1600); }

  return <main className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#top"><span className="brand-mark">✓</span><span>TripProof<small>expense audit</small></span></a>
      <nav aria-label="페이지 메뉴">
        <a className="active" href="#dashboard"><span>01</span>검토 대시보드</a><a href="#calculator"><span>02</span>거리·유류비 계산</a><a href="#evidence"><span>03</span>증빙 자료</a><a href="#expenses"><span>04</span>비용 내역</a><a href="#results"><span>05</span>검토 결과</a>
      </nav>
      <div className="sidebar-foot"><span className="online-dot"/>API KEY 없이 사용 가능<small>외부 데이터는 직접 입력·캡처 방식</small></div>
    </aside>

    <section className="workspace" id="top">
      <header className="topbar"><div><p className="eyebrow">EXPENSE AUDIT TOOL</p><h1>출장·회의비 증빙 점검</h1><p>누락 서류를 찾고, 거리·유가·연비 산식을 한 번에 검토하세요.</p></div><button className="primary" onClick={resetSample}>↻ 가상 서류 불러오기</button></header>
      <div className="legal-note"><strong>검토 원칙</strong><span>법정 적격증빙과 회사 내부 요건을 분리해 확인합니다. 결과는 참고용이며 사내 규정과 세무 전문가의 최종 확인이 필요합니다.</span><a href="https://www.law.go.kr/%EB%B2%95%EB%A0%B9/%EB%B2%95%EC%9D%B8%EC%84%B8%EB%B2%95%EC%8B%9C%ED%96%89%EB%A0%B9/%EC%A0%9C158%EC%A1%B0" target="_blank" rel="noreferrer">관련 기준 ↗</a></div>

      <section id="dashboard" className="section-block"><div className="section-heading"><div><span>검토 현황</span><h2>2026 AI 인프라 사업 협의</h2></div><p>김민준 · 디지털전략팀 <b>2026.08.01</b></p></div>
        <div className="summary-grid"><article className="metric-card"><span className="metric-icon mint">₩</span><div><small>예상 정산액</small><strong>{won.format(total)}원</strong><p>유류비·통행료 자동 반영</p></div></article><article className="metric-card"><span className="metric-icon amber">!</span><div><small>확인 필요</small><strong>{issueCount}건</strong><p>누락 증빙 및 내부 요건</p></div></article><article className="metric-card"><span className="metric-icon blue">%</span><div><small>증빙 준비율</small><strong>{completion}%</strong><div className="progress"><i style={{width:`${completion}%`}}/></div></div></article></div>
      </section>

      <section id="calculator" className="section-block calculator-block"><div className="section-heading"><div><span>NO-KEY CALCULATOR</span><h2>거리·유류비 계산</h2></div><p>검색 가능한 데모 경로 + 직접 입력 대체 방식</p></div>
        <div className="route-card"><div className="route-search"><label>출발지<input list="places" value={departure} onChange={e=>setDeparture(e.target.value)} placeholder="주소 또는 장소 입력"/></label><button className="swap" onClick={()=>{setDeparture(arrival);setArrival(departure)}} aria-label="출발지 도착지 바꾸기">⇄</button><label>도착지<input list="places" value={arrival} onChange={e=>setArrival(e.target.value)} placeholder="주소 또는 장소 입력"/></label><button className="route-button" onClick={findRoute}>경로 찾기</button><datalist id="places"><option value="서울역"/><option value="대전역"/><option value="광화문"/><option value="정부세종청사"/><option value="부산역"/></datalist></div><div className="route-status"><span>●</span>{routeMessage}<a href="https://map.naver.com/p/directions" target="_blank" rel="noreferrer">네이버 지도에서 확인 ↗</a></div></div>
        <div className="calculator-grid"><div className="input-panel"><h3>운행 조건</h3><div className="field-grid">
          <label>편도 거리 (km)<input type="number" min="0" value={distance} onChange={e=>setDistance(Number(e.target.value))}/></label><label>운행 회차<select value={legs} onChange={e=>setLegs(Number(e.target.value))}><option value={1}>편도 1회</option><option value={2}>왕복 2회</option><option value={3}>3회</option><option value={4}>4회</option></select></label><label>편도 통행료 (원)<input type="number" min="0" value={toll} onChange={e=>setToll(Number(e.target.value))}/></label><label>유가 기준일<input type="date" value="2026-08-01" readOnly/></label><label>휘발유 가격 (원/L)<input type="number" step="0.01" min="0" value={fuelPrice} onChange={e=>setFuelPrice(Number(e.target.value))}/></label><label>차종 연비 (km/L)<input type="number" step="0.1" min="0.1" value={efficiency} onChange={e=>setEfficiency(Number(e.target.value))}/></label>
        </div><label className="wide-field">차량 모델<input value={vehicle} onChange={e=>setVehicle(e.target.value)}/></label></div>
        <div className="result-card"><p>예상 유류비</p><strong>{won.format(fuelCost)}<small>원</small></strong><div className="formula">{won.format(distance*legs)}km ÷ {efficiency}km/L × {won.format(fuelPrice)}원/L</div><dl><div><dt>총 운행거리</dt><dd>{won.format(distance*legs)} km</dd></div><div><dt>예상 사용량</dt><dd>{((distance*legs)/Math.max(efficiency,.1)).toFixed(1)} L</dd></div><div><dt>통행료 합계</dt><dd>{won.format(tollCost)}원</dd></div></dl></div></div>
        <div className="source-grid">
          <article><span className="source-logo oil">O</span><div><small>유가 출처</small><h3>오피넷 전국 평균</h3><p>보통휘발유 {won.format(fuelPrice)}원/L · 2026.08.01</p><a href="https://www.opinet.co.kr/user/dopttot/doptTotSelect.do" target="_blank" rel="noreferrer">공식 페이지 열기 ↗</a></div><em>API 인증키 필요</em></article>
          <article><span className="source-logo map">N</span><div><small>거리 출처</small><h3>네이버 지도 추천 경로</h3><p>{departure} → {arrival} · 편도 {distance}km</p><a href="https://map.naver.com/p/directions" target="_blank" rel="noreferrer">거리 화면 캡처 ↗</a></div><em>직접 확인</em></article>
          <article><span className="source-logo car">A</span><div><small>연비 출처</small><h3>{vehicle}</h3><p>적용 연비 {efficiency}km/L</p><a href={`https://search.naver.com/search.naver?query=${encodeURIComponent(`${vehicle} 공인연비`)}`} target="_blank" rel="noreferrer">포털에서 연비 확인 ↗</a></div><em>수치 편집 가능</em></article>
        </div>
      </section>

      <section id="evidence" className="section-block"><div className="section-heading"><div><span>EVIDENCE CHECKLIST</span><h2>필수 증빙 자료</h2></div><p>항목을 눌러 제출 상태를 갱신하세요.</p></div><div className="checklist-grid">{evidence.map(item=><label className={`check-card ${item.checked?"checked":"missing"}`} key={item.id}><input type="checkbox" checked={item.checked} onChange={()=>toggleEvidence(item.id)}/><span className="fake-check">{item.checked?"✓":""}</span><span className="check-copy"><small>{item.category}</small><strong>{item.title}</strong><em>{item.detail}</em></span><b>{item.checked?"확인":"누락"}</b></label>)}</div></section>

      <section id="expenses" className="section-block"><div className="section-heading"><div><span>EXPENSE LEDGER</span><h2>가상 출장비 서류</h2></div><p>총 {normalizedExpenses.length}건 · {won.format(total)}원</p></div><div className="table-wrap"><table><thead><tr><th>구분</th><th>사용처·산출 근거</th><th>금액</th><th>제출 증빙</th><th>상태</th></tr></thead><tbody>{normalizedExpenses.map(item=><tr key={item.id}><td><strong>{item.category}</strong></td><td>{item.merchant}<small>{item.note}</small></td><td>{won.format(item.amount)}원</td><td>{item.proof}</td><td><button className={`status-pill ${item.checked?"pass":"warn"}`} onClick={()=>toggleExpense(item.id)}>{item.checked?"✓ 확인":"! 보완"}</button></td></tr>)}</tbody><tfoot><tr><td colSpan={2}>예상 정산 합계</td><td>{won.format(total)}원</td><td colSpan={2}>유류비 산식 실시간 반영</td></tr></tfoot></table></div></section>

      <section id="results" className="section-block result-section"><div className="section-heading"><div><span>AUDIT RESULT</span><h2>검토 결과</h2></div><button className="outline" onClick={copyReport}>{copied?"✓ 복사됨":"검토 리포트 복사"}</button></div><div className="audit-result"><div className="score-ring" style={{"--score":`${completion*3.6}deg`} as React.CSSProperties}><span><strong>{completion}</strong><small>/ 100</small></span></div><div className="verdict"><span className="verdict-badge">보완 후 제출</span><h3>핵심 증빙 {issueCount}건을 확인해 주세요.</h3><p>증빙이 추가되면 점수와 제출 준비율이 즉시 갱신됩니다.</p></div><div className="issue-list">{[...missingEvidence.map(item=>item.title),...missingReceipts.map(item=>`${item.category} — ${item.note}`)].slice(0,5).map(title=><p key={title}><span>!</span>{title}</p>)}{issueCount===0&&<p className="all-clear"><span>✓</span>현재 입력 기준으로 누락 항목이 없습니다.</p>}</div></div></section>
      <footer><span>TripProof</span><p>인증키 없이 작동하는 출장비 증빙 사전 점검 데모</p><small>외부 수치는 제출 시점의 원본 화면과 반드시 대조하세요.</small></footer>
    </section>
  </main>;
}
