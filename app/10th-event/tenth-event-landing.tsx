"use client"

import { useEffect, useRef, useState } from "react"
import "./tenth-event.css"

/* ─── 신청 설정 ─── */
// 구글 시트 웹앱 URL ("한림점199000원회원권 신청서" 시트, 12월 이벤트와 같은 주소). 비우면 신청을 받지 않습니다.
const GOOGLE_SHEET_URL =
  "https://script.google.com/macros/s/AKfycbwpxJLxjH0iNvnFZVF79RtFQU6Ld2Rs7aabbwftThSDgLexeV0hwkujC2zWtyve0IFN/exec"
const SHEET_NAME = "10주년이벤트"
const RETENTION = "1년"

const OFFER = "헬스 10개월 199,000원"
// 마감일: 2027년 1월 10일 (한국 시간)
const DEADLINE = Date.UTC(2027, 0, 10)

// tel 이 비어 있는 지점은 전화 버튼이 나오지 않습니다. 사진은 public/images/10th-event/branch-{id}.jpg 입니다. place 는 네이버 플레이스 번호, pin 은 지도에 적는 짧은 이름, x, y 는 지도(340×190) 위 핀 끝 위치입니다.
const BRANCHES = [
  { id: "nohyeong", place: "1485921447", name: "노형점", region: "제주시", pin: "노형점", x: 92, y: 68, tel: "064-805-0799" },
  { id: "terminal", place: "1161375366", name: "제주터미널점", region: "제주시", pin: "터미널점", x: 162, y: 42, tel: "0507-1302-0795" },
  { id: "jungang", place: "1840405943", name: "제주중앙점", region: "제주시", pin: "중앙점", x: 238, y: 64, tel: "064-803-0790" },
  { id: "hallim", place: "1549272067", name: "한림점", region: "서쪽", pin: "한림점", x: 46, y: 100, tel: "064-805-0793" },
  { id: "edu", place: "1487017214", name: "영어교육도시점", region: "서쪽", pin: "영어교육도시점", x: 52, y: 148, tel: "0507-1335-0792" },
  { id: "seohong", place: "1647569204", name: "서홍점", region: "서귀포", pin: "서홍점", x: 180, y: 146, tel: "0507-1446-0790" },
  { id: "donghong", place: "1069617460", name: "동홍점", region: "서귀포", pin: "동홍점", x: 248, y: 128, tel: "0507-1352-0797" },
]
const REGIONS = ["제주시", "서쪽", "서귀포"]

type FbqWindow = Window & { fbq?: (...args: unknown[]) => void }

const placeUrl = (code: string) => `https://m.place.naver.com/place/${code}/home`

function formatPhone(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 11)
  const mid = d.length > 10 ? 7 : 6
  if (d.length < 4) return d
  if (d.length < 7) return `${d.slice(0, 3)}-${d.slice(3)}`
  return `${d.slice(0, 3)}-${d.slice(3, mid)}-${d.slice(mid)}`
}

export function TenthEventLanding() {
  const [branchId, setBranchId] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [agree, setAgree] = useState(false)
  const [tried, setTried] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState("")
  const [done, setDone] = useState(false)
  // 날짜는 접속한 시점에 계산합니다(빌드한 날짜로 굳지 않도록).
  const [daysLeft, setDaysLeft] = useState<number | null>(null)

  const branchRef = useRef<HTMLHeadingElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const phoneRef = useRef<HTMLInputElement>(null)
  const agreeRef = useRef<HTMLInputElement>(null)
  const doneRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const kst = new Date(Date.now() + 9 * 3600e3)
    const today = Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate())
    setDaysLeft(Math.round((DEADLINE - today) / 864e5))
  }, [])

  useEffect(() => {
    if (!done) return
    doneRef.current?.focus({ preventScroll: true })
    doneRef.current?.scrollIntoView({ block: "center" })
  }, [done])

  const picked = BRANCHES.find((b) => b.id === branchId)
  const okName = name.trim().length > 0
  const okPhone = /^01\d-\d{3,4}-\d{4}$/.test(phone)
  const closed = daysLeft !== null && daysLeft < 0
  const ready = !!picked && okName && okPhone && agree && !closed

  const dday = daysLeft === null ? "1/10 마감" : daysLeft > 0 ? `D-${daysLeft}` : daysLeft === 0 ? "오늘 마감" : "마감"
  const cta = closed
    ? "이벤트가 마감됐습니다"
    : sending
      ? "보내는 중…"
      : !picked
        ? "지점을 골라 주세요"
        : !okName
          ? "이름을 입력해 주세요"
          : !okPhone
            ? "번호를 입력해 주세요"
            : !agree
              ? "동의에 체크해 주세요"
              : `${picked.name} 신청하기`

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (sending || closed) return
    if (!picked || !ready) {
      setTried(true)
      if (!picked) {
        branchRef.current?.focus({ preventScroll: true })
        branchRef.current?.scrollIntoView({ block: "start" })
      } else if (!okName) nameRef.current?.focus()
      else if (!okPhone) phoneRef.current?.focus()
      else agreeRef.current?.focus()
      return
    }
    if (!GOOGLE_SHEET_URL) {
      setSendError("온라인 신청을 준비하고 있습니다. 전화로 문의해 주세요.")
      return
    }

    setSending(true)
    setSendError("")
    try {
      await fetch(GOOGLE_SHEET_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone,
          branch: picked.name,
          sheetName: SHEET_NAME,
          program: `10주년 이벤트 ${OFFER}`,
          preferredTime: "",
          message: "",
          timestamp: new Date().toISOString(),
        }),
      })
    } catch (error) {
      console.error("10주년 이벤트 신청 전송 오류:", error)
      setSendError("신청이 전송되지 않았습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.")
      setSending(false)
      return
    }

    // 브라우저 픽셀과 CAPI에 같은 eventId를 보내 한 건으로 집계되게 합니다.
    const eventId = crypto.randomUUID()
    ;(window as FbqWindow).fbq?.("track", "SubmitApplication", { content_name: `10주년 이벤트 ${picked.name}` }, { eventID: eventId })
    fetch("/api/capi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName: "SubmitApplication",
        pathname: window.location.pathname,
        eventSourceUrl: window.location.href,
        phone,
        name: name.trim(),
        eventId,
      }),
    }).catch((err) => console.error("[CAPI] SubmitApplication 오류:", err))

    setSending(false)
    setTried(false)
    setDone(true)
  }

  return (
    <div className="te-wrap">
      <section className="te-offer">
        <img className="te-hero" src="/images/10th-event/hero.jpg" width={1170} height={861} alt="한쪽 무릎을 꿇고 스트레칭 자세를 취한 마인드휘트니스 코치 두 명" fetchPriority="high" />
        <div className="te-pad te-offer-body">
          <div className="te-top">
            <p>마인드휘트니스 10주년 본사 이벤트</p>
            <p className="te-dday">{dday}</p>
          </div>
          <h1>
            <span className="te-what">헬스 10개월</span>
            <span className="te-price"><b>199,000</b>원</span>
          </h1>
          <div className="te-months" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => <span key={i}>{i + 1}</span>)}
          </div>
          <div className="te-facts"><span>한 달에 19,900원꼴</span><span>선착순 · 1월 10일까지</span></div>
        </div>
      </section>

      <section className="te-panel te-pad">
        {done && picked ? (
          <div className="te-done">
            <svg aria-hidden="true" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#2E1A05" /><path d="M18 33l10 10 19-21" fill="none" stroke="#FFBD59" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <h2 ref={doneRef} tabIndex={-1}>{picked.name}에<br />신청이 접수됐어요</h2>
            <p>2일 이내에 {picked.name}에서 아래 번호로 전화드려 이용 조건과 등록 방법을 안내해 드립니다.</p>
            <dl>
              <dt>이름</dt><dd>{name}</dd>
              <dt>휴대폰</dt><dd>{phone}</dd>
              <dt>이벤트</dt><dd>{OFFER}</dd>
            </dl>
            {picked.tel && <a className="te-callnow" href={`tel:${picked.tel.replace(/-/g, "")}`}>지금 바로 전화하기 {picked.tel}</a>}
            <a className="te-place" aria-label={`${picked.name} 위치보기, 네이버 플레이스 새 창`} href={placeUrl(picked.place)} target="_blank" rel="noopener noreferrer">
              <svg aria-hidden="true" width="18" height="22" viewBox="0 0 24 30"><path d="M12 1C6 1 1.5 5.4 1.5 11.2 1.5 18.6 12 29 12 29s10.5-10.4 10.5-17.8C22.5 5.4 18 1 12 1Z" fill="currentColor" /><circle cx="12" cy="11" r="4" fill="#fff" /></svg>
              {picked.pin} 위치보기
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <h2 ref={branchRef} tabIndex={-1}>어느 지점에서 운동하실래요?</h2>
            <div className="te-map">
              <svg aria-hidden="true" viewBox="0 0 340 190">
                <path d="M16 122 C18 104 34 92 50 78 C70 62 96 50 124 38 C150 27 184 20 214 24 C246 26 280 32 304 48 C322 58 332 72 326 88 C318 104 296 116 274 128 C250 140 224 150 196 156 C168 160 142 158 118 168 C96 178 70 170 48 160 C30 152 14 140 16 122 Z" fill="#FFF0D6" />
                <path d="M120 100 C126 84 150 76 174 77 C200 78 220 88 218 100 C214 114 192 120 168 119 C144 118 118 114 120 100 Z" fill="#FFE2B0" />
                <path d="M150 99 C154 91 166 89 174 90 C184 91 192 95 190 101 C186 107 176 108 168 108 C158 107 148 105 150 99 Z" fill="#FFCF85" />
              </svg>
              {BRANCHES.map((b) => (
                <button key={b.id} type="button" className="te-pin" aria-label={b.name} aria-pressed={b.id === branchId} onClick={() => setBranchId(b.id)} style={{ left: `${b.x / 3.4}%`, top: `${b.y / 1.9}%` }}>
                  <svg aria-hidden="true" viewBox="0 0 24 30"><path d="M12 1C6 1 1.5 5.4 1.5 11.2 1.5 18.6 12 29 12 29s10.5-10.4 10.5-17.8C22.5 5.4 18 1 12 1Z" fill="#E02B20" /><circle cx="12" cy="11" r="4" fill="#fff" /></svg>
                  <span>{b.pin}</span>
                </button>
              ))}
            </div>
            <div className="te-regions">
              {REGIONS.map((region) => (
                <div key={region} role="group" aria-label={region}>
                  <span>{region}</span>
                  <div>
                    {BRANCHES.filter((b) => b.region === region).map((b) => (
                      <button key={b.id} type="button" aria-pressed={b.id === branchId} onClick={() => setBranchId(b.id)}>{b.name}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {picked && (
              <figure className="te-photo" key={picked.id}>
                <img src={`/images/10th-event/branch-${picked.id}.jpg`} width={960} height={540} alt={`${picked.name} 운동 공간`} />
                <figcaption>마인드휘트니스 {picked.name}</figcaption>
              </figure>
            )}
            {picked && (
              <a className="te-place" aria-label={`${picked.name} 위치보기, 네이버 플레이스 새 창`} href={placeUrl(picked.place)} target="_blank" rel="noopener noreferrer">
                <svg aria-hidden="true" width="18" height="22" viewBox="0 0 24 30"><path d="M12 1C6 1 1.5 5.4 1.5 11.2 1.5 18.6 12 29 12 29s10.5-10.4 10.5-17.8C22.5 5.4 18 1 12 1Z" fill="currentColor" /><circle cx="12" cy="11" r="4" fill="#fff" /></svg>
                {picked.pin} 위치보기
              </a>
            )}
            {tried && !picked && <p className="te-error" role="alert">가까운 지점을 하나 골라 주세요.</p>}
            <p className="te-note">공항점과 중문점은 이번 이벤트에 참여하지 않습니다.</p>

            <h2 className="te-second">연락드릴 곳을 알려 주세요</h2>
            <p className="te-when">신청 후 2일 이내에 선택하신 지점에서 전화드립니다.</p>
            <label className="te-field">이름
              <input ref={nameRef} type="text" autoComplete="name" placeholder="홍길동" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={tried && !okName} />
            </label>
            {tried && !okName && <p className="te-error" role="alert">이름을 입력해 주세요.</p>}
            <label className="te-field">휴대폰 번호
              <input ref={phoneRef} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="010-0000-0000" value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} aria-invalid={tried && !okPhone} />
            </label>
            {tried && !okPhone && <p className="te-error" role="alert">휴대폰 번호를 끝자리까지 입력해 주세요.</p>}
            <label className="te-agree">
              <input ref={agreeRef} type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />개인정보 수집·이용에 동의합니다
            </label>
            {tried && !agree && <p className="te-error" role="alert">동의해 주셔야 연락드릴 수 있어요.</p>}
            <details className="te-details">
              <summary>수집 내용 보기</summary>
              <p>항목: 이름, 휴대폰 번호, 희망 지점<br />목적: 이벤트 상담 안내 (그 외에는 사용하지 않습니다)<br />보유 기간: {RETENTION}<br />동의하지 않을 수 있으며, 이 경우 온라인 신청이 제한됩니다.</p>
            </details>

            <div className="te-bar">
              {sendError && <p className="te-error" role="alert">{sendError}</p>}
              <div>
                {picked?.tel && (
                  <a href={`tel:${picked.tel.replace(/-/g, "")}`} aria-label={`${picked.name} 전화 ${picked.tel}`}>
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round"><path d="M5 3h4l2 5-2.5 1.8a12 12 0 0 0 5.7 5.7L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" /></svg>전화
                  </a>
                )}
                <button type="submit" className={ready ? "is-ready" : ""} disabled={closed || sending}>{cta}</button>
              </div>
            </div>
          </form>
        )}

        <p className="te-terms">마인드휘트니스 10주년 기념 본사 이벤트 · {OFFER} · 선착순 1월 10일까지. 포함·제외 조건 등 세부 내용은 선택하신 지점에서 상담할 때 안내해 드립니다.</p>
      </section>
    </div>
  )
}
