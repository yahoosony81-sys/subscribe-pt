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

// tel 이 비어 있는 지점은 전화 버튼이 나오지 않습니다. 사진은 public/images/10th-event/branch-{id}.jpg 입니다. place 는 네이버 플레이스 번호, pin 은 지도에 적는 짧은 이름, x, y 는 지도(340×175) 위 핀 끝 위치, side 는 지점명이 놓이는 방향입니다.
const BRANCHES = [
  { id: "nohyeong", place: "1485921447", name: "노형점", region: "제주시", pin: "노형점", x: 154.2, y: 48.3, side: "left", tel: "064-805-0799" },
  { id: "terminal", place: "1161375366", name: "제주터미널점", region: "제주시", pin: "터미널점", x: 174.5, y: 50.0, side: "bottom", tel: "0507-1302-0795" },
  { id: "jungang", place: "1840405943", name: "제주중앙점", region: "제주시", pin: "중앙점", x: 188.4, y: 36.5, side: "right", tel: "064-803-0790" },
  { id: "hallim", place: "1549272067", name: "한림점", region: "서쪽", pin: "한림점", x: 96.1, y: 68.6, side: "left", tel: "064-805-0793" },
  { id: "edu", place: "1487017214", name: "영어교육도시점", region: "서쪽", pin: "영어교육도시점", x: 99.1, y: 123.3, side: "left", tel: "0507-1335-0792" },
  { id: "seohong", place: "1647569204", name: "서홍점", region: "서귀포", pin: "서홍점", x: 195.1, y: 135.1, side: "left", tel: "0507-1446-0790" },
  { id: "donghong", place: "1069617460", name: "동홍점", region: "서귀포", pin: "동홍점", x: 210.4, y: 122.0, side: "right", tel: "0507-1352-0797" },
]
const REGIONS = ["제주시", "서쪽", "서귀포"]

type TrackingWindow = Window & {
  fbq?: (...args: unknown[]) => void
  gtag?: (...args: unknown[]) => void
}
type UtmParams = {
  utm_source: string
  utm_medium: string
  utm_campaign: string
  utm_content: string
}

const EMPTY_UTM: UtmParams = {
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
  utm_content: "",
}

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
  const utmRef = useRef<UtmParams>(EMPTY_UTM)
  const convertedRef = useRef(false)

  useEffect(() => {
    const kst = new Date(Date.now() + 9 * 3600e3)
    const today = Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate())
    setDaysLeft(Math.round((DEADLINE - today) / 864e5))

    const params = new URLSearchParams(window.location.search)
    utmRef.current = {
      utm_source: params.get("utm_source")?.trim() ?? "",
      utm_medium: params.get("utm_medium")?.trim() ?? "",
      utm_campaign: params.get("utm_campaign")?.trim() ?? "",
      utm_content: params.get("utm_content")?.trim() ?? "",
    }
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
    if (sending || done || closed) return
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
    const utm = utmRef.current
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
          utm_source: utm.utm_source,
          utm_medium: utm.utm_medium,
          utm_campaign: utm.utm_campaign,
          utm_content: utm.utm_content,
          timestamp: new Date().toISOString(),
        }),
      })
    } catch (error) {
      console.error("10주년 이벤트 신청 전송 오류:", error)
      setSendError("신청이 전송되지 않았습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.")
      setSending(false)
      return
    }

    // 신청 전송이 끝난 뒤에만 Lead와 구글 애즈 전환을 보냅니다. 브라우저와 서버가 같은 eventId를 써서 한 건으로 집계됩니다.
    // 개인정보 동의 문구에 광고 매체 제공이 없으므로 이름과 전화번호는 보내지 않습니다.
    const eventId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const leadData = { content_name: "헬스 10개월 199000원", branch: picked.name }
    ;(window as TrackingWindow).fbq?.("track", "Lead", leadData, { eventID: eventId })
    if (!convertedRef.current) {
      convertedRef.current = true
      ;(window as TrackingWindow).gtag?.("event", "conversion", {
        send_to: "AW-18669554749/onS5CPHq_9kdEL2Yq8ZF",
      })
    }
    fetch("/api/capi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        eventName: "Lead",
        pathname: window.location.pathname,
        eventSourceUrl: window.location.href,
        eventId,
        customData: leadData,
      }),
    }).catch((err) => console.error("[CAPI] Lead 오류:", err))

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
            <p className="te-title">마인드휘트니스 10주년 감사 이벤트</p>
          </div>
          <h1>
            <span className="te-whatrow">
              <span className="te-what">헬스 10개월</span>
              <span className="te-bubble">한 달 <em><b>19,900</b>원꼴</em></span>
            </span>
            <span className="te-price"><b>199,000</b>원</span>
          </h1>
          <div className="te-until">
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
            <p>1월 10일까지</p>
            <p className="te-dday">{dday}</p>
          </div>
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
              <svg aria-hidden="true" viewBox="0 0 340 175">
                <path d="M51.0 100.5 L51.2 98.5 L54.1 95.8 L58.2 93.5 L61.7 90.5 L64.3 87.1 L67.8 84.4 L70.8 84.2 L73.8 81.5 L77.2 78.3 L79.2 75.7 L79.5 72.6 L81.2 70.0 L81.2 67.1 L84.8 65.8 L88.3 64.1 L92.5 63.3 L96.6 60.1 L100.0 55.3 L104.2 53.8 L107.3 54.8 L111.5 52.1 L116.4 49.6 L119.4 49.4 L123.2 47.0 L126.3 45.3 L129.7 47.9 L134.2 45.8 L137.7 45.3 L141.1 43.5 L144.9 43.5 L148.3 42.2 L151.7 43.0 L155.5 39.2 L159.3 36.9 L162.8 34.6 L166.9 33.5 L172.2 32.7 L177.9 32.7 L182.9 31.0 L187.4 32.0 L193.2 30.2 L197.9 31.4 L200.8 28.5 L206.4 28.0 L214.1 26.3 L221.7 24.0 L229.2 22.5 L238.8 20.9 L246.3 19.0 L251.1 18.3 L254.9 19.4 L257.8 18.1 L262.5 18.7 L264.4 16.8 L269.5 16.6 L273.3 18.1 L276.8 19.4 L280.6 18.1 L284.4 18.1 L286.6 20.9 L286.6 23.6 L289.7 25.5 L292.0 28.2 L295.8 29.3 L299.2 32.3 L301.8 30.4 L305.6 30.6 L309.4 30.4 L312.9 33.9 L313.6 37.7 L317.0 39.2 L317.4 43.7 L314.4 46.0 L313.6 48.7 L317.0 51.3 L320.4 53.4 L323.5 52.9 L326.1 51.3 L326.5 54.8 L329.2 56.7 L327.7 58.9 L324.2 57.8 L321.6 60.5 L320.8 64.3 L322.0 66.9 L325.0 68.4 L324.2 70.9 L320.8 69.6 L318.9 68.1 L317.4 72.6 L315.5 77.2 L315.5 81.4 L312.9 84.0 L308.7 85.9 L304.9 89.3 L302.6 92.8 L301.8 97.7 L298.8 101.9 L295.0 105.7 L290.8 108.7 L293.5 110.6 L290.4 114.0 L286.6 117.1 L282.4 117.5 L276.8 118.6 L272.2 117.5 L268.0 117.1 L264.6 120.1 L260.0 124.3 L255.8 127.7 L252.4 127.0 L246.3 128.9 L238.8 130.8 L231.2 131.9 L225.4 130.4 L221.3 131.9 L217.1 136.5 L212.5 138.7 L209.9 142.2 L203.8 144.4 L198.8 141.4 L193.5 141.4 L192.4 145.2 L190.9 143.1 L183.7 143.3 L175.3 142.9 L170.7 146.0 L166.2 146.3 L163.5 148.1 L156.7 147.7 L153.6 145.2 L151.0 142.5 L146.8 144.1 L142.2 145.2 L138.8 142.2 L134.6 140.8 L130.4 142.9 L125.9 145.2 L120.6 147.3 L116.4 144.4 L111.5 144.6 L108.0 144.8 L104.6 142.2 L100.8 144.1 L97.8 147.5 L93.6 149.8 L91.7 153.9 L91.7 160.4 L88.7 157.7 L85.2 159.3 L81.8 159.6 L81.4 156.2 L77.6 153.9 L75.0 151.3 L72.7 147.9 L68.5 144.1 L64.0 141.8 L60.5 141.4 L56.4 138.4 L52.2 135.3 L49.1 130.8 L46.1 127.0 L44.4 123.5 L46.5 119.7 L45.0 116.3 L46.1 111.4 L48.8 105.7 Z" fill="#FFF0D6" stroke="#E3AE58" strokeWidth="1.2" strokeLinejoin="round" />
              </svg>
              {BRANCHES.map((b) => (
                <button key={b.id} type="button" className={`te-pin te-pin-${b.side}`} aria-label={b.name} aria-pressed={b.id === branchId} onClick={() => setBranchId(b.id)} style={{ left: `${b.x / 3.4}%`, top: `${b.y / 1.75}%` }}>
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

        <p className="te-terms">마인드휘트니스 10주년 기념 감사 이벤트 · {OFFER} · 선착순 1월 10일까지. 포함·제외 조건 등 세부 내용은 선택하신 지점에서 상담할 때 안내해 드립니다.</p>
      </section>
    </div>
  )
}
