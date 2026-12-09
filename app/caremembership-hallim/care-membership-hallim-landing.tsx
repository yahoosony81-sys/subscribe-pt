"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import Image from "next/image"
import "./care-membership-hallim.css"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { RegistrationSectionHallim } from "@/components/registration-section-hallim"
import { DecemberEventModalHallim } from "@/components/december-event-modal-hallim"
import { CheckCircle2, AlertCircle, Plus, ChevronDown, Phone, MessageSquare, Smartphone, Clock, MapPin, Eye, Sparkles, Gift, Zap, Coffee, X } from "lucide-react"

/* ─── 슬라이드쇼 이미지 목록 (1번: 12월 이벤트 고정 노출) ─── */
const HERO_SLIDES = [
  {
    src: "/images/hallim-dec-event.jpg",
    alt: "마인드휘트니스 한림점 12월 이벤트 헬스 10개월 199,000원",
    isPromo: true,
  },
  {
    src: "/images/히어로11.png",
    alt: "슬라이드 배경 2",
    isPromo: false,
  },
  {
    src: "/images/히어로22.png",
    alt: "슬라이드 배경 3",
    isPromo: false,
  },
  {
    src: "/images/히어로333.png",
    alt: "슬라이드 배경 4",
    isPromo: false,
  },
  {
    src: "/images/히어로44.png",
    alt: "슬라이드 배경 5",
    isPromo: false,
  },
]

const SLIDE_DURATION = 2000

/* ─── Scroll Reveal Hook ─── */
function useScrollReveal(threshold = 0.18) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold, rootMargin: "0px 0px -60px 0px" }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])
  return { ref, visible }
}

/* ─── 지그재그 섹션 데이터 ─── */
type ZigzagItem = {
  image: string;
  tag: string;
  tagColor: string;
  title: string;
  lead: string;
  body: string;
  cta: string;
  highlight: string;
  reverse: boolean;
  objectPosition?: string;
}

const ZIGZAG_ITEMS: ZigzagItem[] = [
  {
    image: "/images/애플힙케어.png",
    objectPosition: "center bottom",
    tag: "APPLE HIP CARE",
    tagColor: "#c8a96e",
    title: "애플힙 케어\n멤버십",
    lead: "이젠 흔적만 남은 엉덩이를 위해.\n앞 허벅지가 아닌 엉덩이로\n움직이는 법부터 다시 만듭니다.",
    body: "스쿼트를 해도 앞 허벅지만 발달하시나요? 오래 앉아 있어 엉덩이 사용감이 떨어진 분들을 위해 준비했습니다. 대퇴직근·둔근 등 꼼꼼한 근육 이완부터 브릿지·힙 쓰러스트 같은 체계적인 근력 강화, 그리고 힙 힌지 연습과 고관절 스트레칭 등 일상 습관 교정까지 책임집니다.",
    cta: "옆에서 봤을 때 평평하거나 처진 엉덩이가 고민이시라면,\n지금 바로 애플힙 케어 멤버십을 시작해 보세요.",
    highlight: "엉덩이 근육 집중 케어",
    reverse: false,
  },
  {
    image: "/images/코어핏케어.png",
    objectPosition: "center bottom",
    tag: "CORE FIT CARE",
    tagColor: "#7a8fa6",
    title: "코어핏 케어\n멤버십",
    lead: "배를 덮는 외투 없이는 앉아 있기가 힘드신가요?\n복부에 힘을 주는 방법부터\n앉는 습관까지 관리해 드립니다.",
    body: "앉았을 때 유독 접히고 앞으로 밀리는 뱃살, 허리와 등이 굽는 자세가 고민이신가요? 폼롤러를 활용한 복부·대퇴직근 이완부터 90/90 호흡, 데드버그, 플랭크 등 코어 중심의 탄탄한 근력 강화 훈련을 진행합니다. 바르게 앉는 자세 교정과 활동량 늘리기 등 건강한 습관까지 함께 만들어 드립니다.",
    cta: "배를 가리는 옷 대신 당당하게!\n무너진 체형을 바로잡는 코어핏 케어 멤버십을 만나보세요.",
    highlight: "코어·복부 집중 케어",
    reverse: true,
  },
  {
    image: "/images/슬림암케어.png",
    tag: "SLIM ARM CARE",
    tagColor: "#c8a96e",
    title: "슬림암 케어\n멤버십",
    lead: "가디건 없이는 민소매 옷이 부담스럽다면?\n팔만 운동하지 않습니다.\n등과 어깨 라인까지 함께 만듭니다.",
    body: "민소매 입기가 망설여지고 둔해 보이는 상체 라인이 고민이신 분들을 위한 프로그램입니다. 흉추·광배근·삼두근 이완으로 시작해 Y/T 레이즈, 킥백, 로우 등 팔과 등, 어깨 라인을 동시에 다듬는 운동을 진행합니다. 굽은 어깨와 목을 바로잡아 숨겨진 옷맵시를 찾아드립니다.",
    cta: "올여름엔 가디건 없이 당당하게!\n매끄러운 어깨와 팔 라인을 위한 슬림암 케어 멤버십과 함께하세요.",
    highlight: "팔·어깨 라인 집중 케어",
    reverse: false,
  },
  {
    image: "/images/밸러스업케어.png",
    tag: "BALANCE UP CARE",
    tagColor: "#7a8fa6",
    title: "밸런스업 케어\n멤버십",
    lead: "자세가 바뀌면, 보이는 인상과 움직임이 달라집니다.\n굽은 등, 말린 어깨,\n앞으로 나온 목을 위한 케어",
    body: "거북목, 라운드숄더, 좌우 비대칭으로 피로감을 달고 사시나요? 흉추와 광배근 이완을 통해 굳어있는 상체를 부드럽게 풀고, 로망체어, W레이즈, 버드독 등으로 무너진 밸런스와 척추 기립근을 바로 세웁니다. 바른 무게 중심 찾기와 짝다리 방지 등 근본적인 체형 교정을 도와드립니다.",
    cta: "굽은 어깨와 목을 활짝 펴고,\n자신감 있는 자세를 되찾고 싶다면 밸런스업 케어를 시작해 보세요.",
    highlight: "체형 비대칭·자세 교정 케어",
    reverse: true,
  },
  {
    image: "/images/라이트레스케어.png",
    objectPosition: "center bottom",
    tag: "LIGHT LEG CARE",
    tagColor: "#c8a96e",
    title: "라이트레그 케어\n멤버십",
    lead: "아침엔 편했던 신발이 퇴근길 내 발을 조이고 있다면?\n발목부터 엉덩이까지,\n무겁고 답답한 하체를 위한 케어",
    body: "오후만 되면 퉁퉁 붓고 무거운 다리 때문에 퇴근길 발걸음이 무거우신가요? 둔근부터 종아리까지 꼼꼼한 이완 관리를 시작으로, 카프레이즈, 런지, 스텝업 등 하체 전반의 밸런스와 근력을 깨우는 운동을 진행합니다. 발목 펌핑과 계단 이용 등 일상 속 붓기 관리 습관 교정도 병행합니다.",
    cta: "무겁고 답답한 하체 고민,\n이제 라이트레그 케어로 가볍고 시원한 다리를 되찾으세요.",
    highlight: "하체 부종·피로 회복 케어",
    reverse: false,
  },
]

/* ─── 전문가 패시브 마사지 상시 프로그램 지그재그 섹션 데이터 ─── */
const PASSIVE_MASSAGE_SECTIONS = [
  {
    step: "01",
    subtitle: "DAILY RECOVERY",
    title: "무너진 일상과\n삶의 질 회복",
    desc: "일상생활의 잘못된 자세나 반복적인 작업은 특정 부위의 통증을 유발하여 삶의 질을 크게 떨어뜨립니다. 편안하고 건강한 일상을 되찾기 위해서는 반드시 이 문제를 짚고 넘어가야 합니다.",
    image: "/images/패시브스트레칭사진.jpg",
    alt: "무너진 일상과 삶의 질 회복",
  },
  {
    step: "02",
    subtitle: "ROOT CAUSE SOLUTION",
    title: "일시적 완화가 아닌\n근본적 원인 해결",
    desc: "단순히 병원에 방문하여 약을 복용하거나 일반적인 물리치료를 받는 것은 근본적인 해결책이 될 수 없습니다. 마인드휘트니스의 전문가 패시브 마사지는 통증을 유발하는 정확한 부위를 진단하고, 그 통증이 발생한 진짜 원인을 찾아 해결하는 데 가장 큰 목표를 둡니다.",
    image: "/images/패시브마사지-캐러셀마지막이미지.png",
    alt: "일시적 완화가 아닌 근본적 원인 해결",
  },
  {
    step: "03",
    subtitle: "REHABILITATION & STRENGTH",
    title: "정확한 이완부터 원인 근육의\n재활 및 강화까지",
    desc: "통증이 발생한 부위의 긴장된 근육을 정확하게 찾아내어 풀어냅니다. 이에 그치지 않고, 통증을 유발한 원인 근육 자체를 재활하고 강화시켜 다시는 동일한 통증이 반복되지 않도록 몸의 균형을 맞추는 것이 패시브 마사지의 궁극적인 목적입니다.",
    image: "/images/패시브3번재사진.png",
    alt: "정확한 이완부터 원인 근육의 재활 및 강화까지",
  },
]

export function CareMembershipHallimLanding() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [prevSlide, setPrevSlide] = useState<number | null>(null)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [textVisible, setTextVisible] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [isMassagePriceOpen, setIsMassagePriceOpen] = useState(false)
  const [isEventBookingOpen, setIsEventBookingOpen] = useState(false)

  const sec1 = useScrollReveal()
  const sec2 = useScrollReveal()
  const sec3 = useScrollReveal()
  const sec4 = useScrollReveal()
  const sec5 = useScrollReveal()
  const secPackages = useScrollReveal()
  const secPromoGift = useScrollReveal()
  const secRefs = [sec1, sec2, sec3, sec4, sec5]

  /* ─── 슬라이드 이동 ─── */
  const goToSlide = useCallback(
    (index: number) => {
      if (isTransitioning || index === currentSlide) return
      setIsTransitioning(true)
      setPrevSlide(currentSlide)
      setCurrentSlide(index)
      setTimeout(() => { setPrevSlide(null); setIsTransitioning(false) }, 1000)
    },
    [currentSlide, isTransitioning]
  )

  const nextSlide = useCallback(() => {
    goToSlide((currentSlide + 1) % HERO_SLIDES.length)
  }, [currentSlide, goToSlide])

  const prevSlideBtn = useCallback(() => {
    goToSlide((currentSlide - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
  }, [currentSlide, goToSlide])

  useEffect(() => {
    const timer = setTimeout(nextSlide, SLIDE_DURATION)
    return () => clearTimeout(timer)
  }, [currentSlide, nextSlide])

  useEffect(() => {
    const t = setTimeout(() => setTextVisible(true), 300)
    return () => clearTimeout(t)
  }, [])

  const isPromoSlide = HERO_SLIDES[currentSlide]?.isPromo ?? false

  const generateEventId = () =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`

  const handleCtaClick = (type: 'care' | 'massage' | 'dec-promo' = 'care') => {
    // ── 메타 이벤트: 연락처 보기 CTA 클릭 시 Contact 이벤트 전송 ──
    const eventId = generateEventId();
    const contentName =
      type === 'dec-promo'
        ? '12월 이벤트 상담'
        : type === 'massage'
          ? '패시브 마사지 상담'
          : '케어멤버십 상담';
    // 클라이언트 사이드 (브라우저 픽셀)
    if (typeof window !== 'undefined' && (window as any).fbq) {
      (window as any).fbq('track', 'Contact', { content_name: contentName }, { eventID: eventId });
    }
    // 서버 사이드 (Conversions API — iOS 쿠키 제한 우회)
    fetch('/api/capi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventName: 'Contact',
        pathname: window?.location?.pathname || '/caremembership-hallim',
        eventSourceUrl: window?.location?.href || '',
        eventId,
      }),
    }).catch(err => console.error('[CAPI] Contact event error:', err));

    setIsFormOpen(true)
  }

  const handleOpenRegistrationFromDetails = () => {
    // ── 메타 이벤트: 상세 팝업 내 CTA 클릭 시 Contact 이벤트 전송 ──
    const eventId = generateEventId();
    if (typeof window !== 'undefined' && (window as any).fbq) {
      (window as any).fbq('track', 'Contact', {}, { eventID: eventId });
    }
    fetch('/api/capi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventName: 'Contact',
        pathname: window?.location?.pathname || '/caremembership-hallim',
        eventSourceUrl: window?.location?.href || '',
        eventId,
      }),
    }).catch(err => console.error('[CAPI] Contact event error:', err));

    setIsDetailsOpen(false)
    setTimeout(() => setIsFormOpen(true), 300)
  }

  const scrollToDecemberEvent = () => {
    document.getElementById('december-event-section')?.scrollIntoView({ behavior: 'smooth' })
  }

  const renderSlideImage = (slide: (typeof HERO_SLIDES)[number], interactive = true) => {
    if (slide.isPromo) {
      return (
        <div className="cm-hero__promo-wrap">
          <img
            src={slide.src}
            alt=""
            aria-hidden="true"
            className="cm-hero__promo-bg"
          />
          <img
            src={slide.src}
            alt={slide.alt}
            className="cm-hero__promo-img"
          />
          <button
            type="button"
            onClick={interactive ? scrollToDecemberEvent : undefined}
            tabIndex={interactive ? 0 : -1}
            className={`cm-hero__promo-cta ${interactive ? "" : "pointer-events-none"}`}
            aria-label="12월 이벤트 상담 예약하기 섹션으로 이동"
          >
            <span>상담 예약하기</span>
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      )
    }
    return (
      <Image
        src={slide.src}
        alt={slide.alt}
        fill
        style={{ objectFit: "cover", objectPosition: "center" }}
        priority
      />
    )
  }

  return (
    <div className="cm-landing">

      {/* ═══ HERO SECTION ═══ */}
      <section className="cm-hero" aria-label="메인 히어로 섹션">
        <div className="cm-hero__slides">
          {prevSlide !== null && (
            <div className="cm-hero__slide cm-hero__slide--exit pointer-events-none" key={`prev-${prevSlide}`}>
              {renderSlideImage(HERO_SLIDES[prevSlide], false)}
            </div>
          )}
          <div className="cm-hero__slide cm-hero__slide--active" key={`current-${currentSlide}`}>
            {renderSlideImage(HERO_SLIDES[currentSlide], true)}
          </div>
        </div>

        <div
          className="cm-hero__overlay transition-opacity duration-700"
          style={{ opacity: isPromoSlide ? 0 : 1, pointerEvents: "none" }}
        />

        <button className="cm-hero__arrow cm-hero__arrow--prev" onClick={prevSlideBtn} aria-label="이전 슬라이드">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
        </button>
        <button className="cm-hero__arrow cm-hero__arrow--next" onClick={nextSlide} aria-label="다음 슬라이드">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
        </button>

        <div
          className={`cm-hero__content ${textVisible && !isPromoSlide ? "cm-hero__content--visible" : "pointer-events-none"}`}
          aria-hidden={isPromoSlide}
        >
          <div className="cm-hero__badge"><span>MIND FITNESS</span></div>
          <p className="cm-hero__subtitle">마인드의 케어멤버십</p>
          <h1 className="cm-hero__title" style={{ marginBottom: "16px" }}>MIND<br />FITNESS</h1>
          <p className="cm-hero__branch">한림점</p>
          <div className="cm-hero__divider">
            <span className="cm-hero__divider-line" />
            <span className="cm-hero__divider-text">FITNESS &amp; WELLNESS</span>
            <span className="cm-hero__divider-line" />
          </div>
          {/* ═══ HERO NAVIGATION TAB MENU ═══ */}
          <div className="mt-8 flex items-center justify-center w-full px-2">
            <nav
              className="inline-flex items-center justify-center gap-2 sm:gap-5 py-2 select-none"
              aria-label="섹션 바로가기 탭 메뉴"
            >
              <button
                type="button"
                onClick={() => {
                  document.getElementById('care-membership-targets')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group flex items-center gap-1.5 sm:gap-2 text-white hover:text-[#c8a96e] transition-all duration-300 cursor-pointer font-extrabold text-[16px] sm:text-[22px] md:text-[26px] tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
                aria-label="케어멤버십 섹션으로 이동"
              >
                <span>케어멤버십</span>
                <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 text-[#c8a96e] group-hover:translate-y-1 transition-transform duration-300" />
              </button>

              <span className="text-[#c8a96e]/70 font-light select-none text-base sm:text-2xl drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">|</span>

              <button
                type="button"
                onClick={() => {
                  document.getElementById('october-passive-stretching')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group flex items-center gap-1.5 sm:gap-2 text-white hover:text-[#c8a96e] transition-all duration-300 cursor-pointer font-extrabold text-[16px] sm:text-[22px] md:text-[26px] tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
                aria-label="전문가 패시브 마사지 섹션으로 이동"
              >
                <span>전문가 패시브 마사지</span>
                <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 text-[#c8a96e] group-hover:translate-y-1 transition-transform duration-300" />
              </button>
            </nav>
          </div>
        </div>

        <div className="cm-hero__dots" role="tablist" aria-label="슬라이드 인디케이터">
          {HERO_SLIDES.map((_, i) => (
            <button key={i} className={`cm-hero__dot ${i === currentSlide ? "cm-hero__dot--active" : ""}`} onClick={() => goToSlide(i)} aria-label={`슬라이드 ${i + 1}`} role="tab" aria-selected={i === currentSlide} />
          ))}
        </div>

        <div className="cm-hero__scroll-indicator" aria-hidden="true">
          <div className="cm-hero__scroll-mouse"><div className="cm-hero__scroll-wheel" /></div>
          <span>SCROLL</span>
        </div>
      </section>


      {/* ═══ ZIGZAG TARGET SECTION ═══ */}
      <section id="care-membership-targets" className="cm-targets" aria-label="케어 멤버십 대상">
        {/* 섹션 헤더 */}
        <div className="cm-targets__header">
          <p className="cm-targets__header-en">WHO IS IT FOR</p>
          <h2 className="cm-targets__header-title">
            당신을 위한<br />
            <span>맞춤 케어 멤버십</span>
          </h2>
          <div className="cm-targets__header-line" />
        </div>

        {/* 지그재그 아이템 */}
        {ZIGZAG_ITEMS.map((item, idx) => {
          const { ref, visible } = secRefs[idx]
          return (
            <div
              key={idx}
              ref={ref}
              className={[
                "cm-target-row",
                item.reverse ? "cm-target-row--reverse" : "",
                visible ? "cm-target-row--visible" : "",
              ].join(" ")}
            >
              {/* 이미지 패널 */}
              <div className="cm-target-row__image-wrap">
                <div className="cm-target-row__image-inner">
                  <Image
                    src={item.image}
                    alt={item.title.replace(/\n/g, " ")}
                    fill
                    style={{ objectFit: "cover", objectPosition: item.objectPosition || "center top" }}
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  {/* 이미지 위 태그 배지 */}
                  <div className="cm-target-row__image-tag" style={{
                    borderColor: item.tagColor,
                    color: item.tagColor === "#7a8fa6" ? "#ffffff" : item.tagColor,
                    backgroundColor: "rgba(0,0,0,0.4)",
                    textShadow: "0 2px 4px rgba(0,0,0,0.8)"
                  }}>
                    {item.tag}
                  </div>
                  {/* 가격 및 프로그램 보기 버튼 */}
                  <button className="cm-target-row__detail-btn" onClick={() => setIsDetailsOpen(true)} type="button" aria-label="가격 및 프로그램 보기">
                    <Plus className="w-4 h-4" />
                    <span>가격및 프로그램 보기</span>
                  </button>
                </div>
              </div>

              {/* 텍스트 패널 */}
              <div className="cm-target-row__text">
                <p className="cm-target-row__tag" style={{ color: item.tagColor }}>{item.tag}</p>
                <h3 className="cm-target-row__title">
                  {item.title.split("\n").map((line, i) => (
                    <span key={i}>{line}{i < item.title.split("\n").length - 1 && <br />}</span>
                  ))}
                </h3>
                <p className="cm-target-row__lead">
                  {item.lead.split("\n").map((line, i) => (
                    <span key={i}>{line}{i < item.lead.split("\n").length - 1 && <br />}</span>
                  ))}
                </p>
                <p className="cm-target-row__body">{item.body}</p>
                <div className="cm-target-row__cta-box">
                  <p className="cm-target-row__cta-text">
                    {item.cta.split("\n").map((line, i) => (
                      <span key={i}>{line}{i < item.cta.split("\n").length - 1 && <br />}</span>
                    ))}
                  </p>
                  <span className="cm-target-row__highlight" style={{ color: item.tagColor }}>
                    {item.highlight}
                  </span>
                </div>
              </div>
            </div>
          )
        })}

        {/* ═══ 케어멤버십 고정형 CTA 버튼 (라이트레그 케어 멤버십 아래 중앙) ═══ */}
        <div className="mt-12 sm:mt-16 mb-6 sm:mb-10 flex justify-center w-full px-4">
          <div className="w-full max-w-[480px]">
            <button
              type="button"
              className="cm-sticky-cta"
              onClick={() => handleCtaClick('care')}
            >
              <span>케어멤버십 전화/문자 상담 가능한 연락처 보기 &rarr;</span>
            </button>
          </div>
        </div>
      </section>

      {/* ═══ 전문가 패시브 마사지 상시 프로그램 섹션 (지그재그 배치) ═══ */}
      <section
        id="october-passive-stretching"
        ref={secPromoGift.ref}
        className={`cm-promo-gift ${secPromoGift.visible ? "cm-promo-gift--visible" : ""}`}
        aria-label="전문가 패시브 마사지 프로그램"
      >
        <div className="cm-promo-gift__container max-w-6xl mx-auto px-4 sm:px-6">
          {/* Header Badge & Title */}
          <div className="cm-promo-gift__header text-center mb-14 sm:mb-20">
            <div className="cm-promo-gift__badge inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#c8a96e]/15 border border-[#c8a96e]/40 text-[#c8a96e] text-xs font-bold tracking-wider mb-4 sm:mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>PASSIVE MASSAGE PROGRAM</span>
            </div>
            <p className="text-gray-300 text-sm sm:text-base md:text-lg font-medium tracking-tight mb-3 sm:mb-4 break-keep">
              지속되는 통증, 약과 물리치료가 정답일까요?
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[42px] font-extrabold text-white leading-[1.45] sm:leading-[1.4] md:leading-[1.38] tracking-[-0.02em] break-keep">
              전문가 패시브 마사지로<br />
              통증의 <span className="text-[#c8a96e] font-black inline-block drop-shadow-[0_2px_12px_rgba(200,169,110,0.35)]">&apos;근본 원인&apos;</span>을 해결하세요.
            </h2>
            <div className="w-14 h-[2px] bg-[#c8a96e] mx-auto mt-6 sm:mt-7 opacity-85" />
          </div>

          {/* 콘텐츠 리스트 (왼쪽 사진, 오른쪽 텍스트 통일) */}
          <div className="flex flex-col gap-10 sm:gap-16 lg:gap-20">
            {PASSIVE_MASSAGE_SECTIONS.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col md:flex-row items-center gap-8 sm:gap-12 lg:gap-16 bg-[#1a1815] border border-[#c8a96e]/25 rounded-3xl p-8 sm:p-12 lg:p-14 pb-12 sm:pb-16 lg:pb-16 shadow-[0_15px_40px_rgba(0,0,0,0.5)] transition-all duration-300 hover:border-[#c8a96e]/50"
              >
                {/* 이미지 영역 (이미지 자리 확보) */}
                <div className="w-full md:w-1/2 flex-1">
                  <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-2xl overflow-hidden shadow-2xl bg-[#141210] border border-white/10 group">
                    {item.image ? (
                      <>
                        <Image
                          src={item.image}
                          alt={item.alt}
                          fill
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                          sizes="(max-width: 768px) 100vw, 50vw"
                        />
                        <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md border border-[#c8a96e]/40 text-[#c8a96e] text-xs font-bold px-3 py-1 rounded-full">
                          STEP {item.step}
                        </div>
                      </>
                    ) : (
                      /* 추후 이미지 추가용 플레이스홀더 */
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center border-2 border-dashed border-[#c8a96e]/35 rounded-2xl bg-[#161412] group-hover:border-[#c8a96e] transition-colors">
                        <div className="w-14 h-14 rounded-full bg-[#c8a96e]/10 border border-[#c8a96e]/30 flex items-center justify-center text-[#c8a96e] mb-3">
                          <Eye className="w-6 h-6" />
                        </div>
                        <span className="text-[#c8a96e] text-xs font-bold tracking-widest uppercase mb-1">
                          IMAGE SLOT {item.step}
                        </span>
                        <span className="text-white text-base sm:text-lg font-bold mb-1">이미지 추가 영역</span>
                        <p className="text-gray-400 text-xs sm:text-sm max-w-xs break-keep">
                          {item.step}번 주제에 맞는 맞춤형 이미지가 들어갈 자리입니다.
                        </p>
                      </div>
                    )}

                    {/* 이미지 우하단 가격정보 버튼 (케어멤버십 버튼과 동일한 디자인) */}
                    <button
                      type="button"
                      onClick={() => setIsMassagePriceOpen(true)}
                      className="cm-target-row__detail-btn !z-10"
                      aria-label="가격정보 자세히 보기"
                    >
                      <Plus className="w-4 h-4" />
                      <span>가격정보 자세히 보기</span>
                    </button>
                  </div>
                </div>

                {/* 텍스트 내용 영역 */}
                <div className="w-full md:w-1/2 flex-1 flex flex-col justify-center">
                  <div className="flex items-center gap-3 mb-5 sm:mb-6">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black tracking-wider bg-[#c8a96e]/15 border border-[#c8a96e]/40 text-[#c8a96e]">
                      STEP {item.step}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold tracking-widest text-[#c8a96e]/85 uppercase">
                      {item.subtitle}
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold text-white leading-[1.38] tracking-[-0.02em] whitespace-pre-line break-keep">
                    {item.title}
                  </h3>

                  {/* 제목과 설명 텍스트 사이 여유 있는 간격 & 구분선 */}
                  <div className="w-12 h-[2px] bg-[#c8a96e]/50 my-6 sm:my-8 lg:my-10" />

                  <div className="relative pl-5 sm:pl-7 border-l-2 border-[#c8a96e]/70 bg-gradient-to-r from-[#c8a96e]/[0.09] via-[#c8a96e]/[0.03] to-transparent py-5 sm:py-6 pr-5 rounded-r-2xl">
                    <p className="text-gray-200 text-sm sm:text-base lg:text-[16px] font-normal leading-[1.9] sm:leading-[2.0] break-keep">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ═══ 전문가 패시브 마사지 섹션 전용 고정 CTA 버튼 ═══ */}
          <div className="mt-20 sm:mt-28 md:mt-32 pt-8 sm:pt-12 mb-12 sm:mb-20 flex justify-center w-full px-4">
            <div className="w-full max-w-[480px]">
              <button
                type="button"
                className="cm-sticky-cta"
                onClick={() => handleCtaClick('massage')}
              >
                <span>전문가 패시브 마사지 상담 가능한 연락처 보기 &rarr;</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 12월 특별 이벤트 섹션 (패시브스트래칭 하단) ═══ */}
      <section
        id="december-event-section"
        className="w-full bg-[#0e1015] py-12 sm:py-20 border-t border-white/10"
        aria-label="왜 마인드피트니스 한림점일까요"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="w-full overflow-hidden rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] border border-white/10">
            <img
              src="/images/hallim-why-mindfitness.jpg"
              alt="왜, 마인드피트니스 한림점일까요? 웨이트존, 유산소존, 샤워 어메니티, 무료 주차, 프라이빗 스트레칭존, 반신욕기, 제주 서쪽 최대 규모"
              className="w-full h-auto block"
            />
          </div>

          {/* 이미지 하단 상담 예약하기 CTA 버튼 */}
          <div className="mt-8 sm:mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => setIsEventBookingOpen(true)}
              className="w-full sm:w-auto min-w-[260px] sm:min-w-[340px] py-4 sm:py-5 px-8 sm:px-12 rounded-full bg-gradient-to-r from-[#ff5e00] to-[#e04300] hover:brightness-110 text-white font-extrabold text-base sm:text-xl tracking-wide shadow-[0_12px_32px_rgba(255,90,0,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 border border-white/25"
            >
              <span>상담 예약하기</span>
              <span>&rarr;</span>
            </button>
          </div>
        </div>
      </section>

      {/* ═══ EXPERT PROFILE SECTION ═══ */}
      <section className="cm-expert" aria-label="프로그램 개발 및 교육 책임자">
        <div className="cm-expert__container">
          <div className="cm-expert__header">
            <p className="cm-expert__header-en">EXPERT PROFILE</p>
            <h2 className="cm-expert__title">
              케어 멤버십 프로그램 개발 및<br />
              <span>교육 총괄 책임코치</span>
            </h2>
            <div className="cm-expert__line" />
          </div>

          <div className="cm-expert__content">
            <div className="cm-expert__image">
              <Image
                src="/images/이서진이사님사진.jpg"
                alt="이서진 교육 이사"
                fill
                style={{ objectFit: "cover", objectPosition: "center top" }}
              />
            </div>

            <div className="cm-expert__info">
              <h3 className="cm-expert__name">이서진 <span>이사</span></h3>

              <div className="cm-expert__career">
                <div className="cm-expert__group">
                  <h4>주요 직책 및 경력</h4>
                  <ul>
                    <li>마인드휘트니스 '케어멤버십 프로그램' 개발 및 교육 총괄 책임코치</li>
                    <li>마인드피트니스 교육이사</li>
                    <li>IFGA 교육이사</li>
                    <li>대한예방운동협회 자문위원</li>
                    <li>전) 네이버 지식iN 하이닥 운동전문 상담위원</li>
                    <li>전) KBS 스포츠예술과학원 스포츠예술학부 외래교수</li>
                  </ul>
                </div>

                <div className="cm-expert__group">
                  <h4>학력 사항</h4>
                  <ul>
                    <li>경희대학교 체육학과/스포츠의학과 졸업</li>
                    <li>경희대학교 일반대학원 운동생리학 석사 졸업</li>
                  </ul>
                </div>

                <div className="cm-expert__group">
                  <h4>보유 자격</h4>
                  <ul>
                    <li>건강운동관리사 (문화체육관광부)</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>





      {/* ═══ CONSULTATION CONTACT MODAL ═══ */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent showCloseButton={false} className="bg-[#171717] border border-[#333] text-white sm:max-w-md p-6 sm:p-8 rounded-3xl shadow-2xl z-[100] max-h-[90vh] overflow-y-auto">
          {/* 오른쪽 상단 X 닫기 버튼 */}
          <button
            type="button"
            onClick={() => setIsFormOpen(false)}
            className="absolute top-4 right-4 sm:top-5 sm:right-5 z-50 p-2 rounded-full bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white border border-white/20 transition-all cursor-pointer"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center">
            {/* 뱃지 */}
            <div className="border border-[#c8a96e] text-[#c8a96e] px-4 py-1 rounded-full text-xs font-bold mb-4 tracking-wider">
              CONSULTATION CONTACT
            </div>

            {/* 제목 */}
            <DialogTitle className="text-2xl font-bold text-white mb-2">
              상담 가능 연락처
            </DialogTitle>
            <DialogDescription className="text-gray-400 text-sm mb-6 text-center">
              전화 연결 및 문자 상담을 바로 이용하실 수 있습니다.
            </DialogDescription>

            {/* 전화번호 박스 */}
            <div className="w-full bg-[#202020] rounded-2xl p-5 mb-6 flex flex-col items-center border border-white/5">
              <span className="text-gray-400 text-xs mb-2">상담 가능 전화번호</span>
              <span className="text-[#c8a96e] text-3xl font-extrabold tracking-widest mb-5">
                010-9970-0432
              </span>

              <div className="flex w-full gap-3 mb-4">
                <a href="tel:010-9970-0432" className="flex-1 bg-[#c8a96e] text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-[#b59863] transition-colors">
                  <Phone className="w-4 h-4" /> 전화 연결
                </a>
                <a href="sms:010-9970-0432" className="flex-1 bg-transparent border border-gray-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-white/10 transition-colors">
                  <MessageSquare className="w-4 h-4" /> 문자 상담하기
                </a>
              </div>
              <p className="text-[11px] text-gray-500 text-center break-keep flex items-start gap-1 justify-center">
                <Smartphone className="w-3.5 h-3.5 text-[#00b4d8] shrink-0" />
                <span>모바일 환경에서는 버튼 선택 시 통화 또는 문자 전송 화면으로 바로 연결됩니다.</span>
              </p>
            </div>

            {/* 상담가능시간 */}
            <div className="w-full bg-transparent border border-white/10 rounded-2xl p-4 mb-6 flex justify-between items-center">
              <div className="flex items-center gap-2 text-gray-400">
                <Clock className="w-4 h-4 text-[#c8a96e]" />
                <span className="text-sm font-medium">상담가능시간</span>
              </div>
              <span className="font-bold text-white">평일 09:00 ~ 21:00</span>
            </div>

            {/* 하단 링크 */}
            <div className="w-full flex flex-col gap-2 mt-2">
              <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-1">
                <MapPin className="w-3.5 h-3.5 text-red-500" />
                마인드휘트니스 한림점 지도 및 시설 안내
              </div>
              <div className="flex w-full gap-3">
                <a
                  href="https://map.naver.com/p/search/%EB%A7%88%EC%9D%B8%EB%93%9C%ED%9C%98%ED%8A%B8%EB%8B%88%EC%8A%A4/place/1549272067?c=15.00,0,0,0,dh&placePath=/home?bk_query=%EB%A7%88%EC%9D%B8%EB%93%9C%ED%9C%98%ED%8A%B8%EB%8B%88%EC%8A%A4"
                  target="_blank" rel="noreferrer"
                  className="flex-1 bg-[#c8a96e] text-black font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 hover:bg-[#b59863] transition-colors text-sm"
                >
                  <MapPin className="w-4 h-4" /> 지점위치 보기
                </a>
                <a
                  href="https://map.naver.com/p/search/%EB%A7%88%EC%9D%B8%EB%93%9C%ED%9C%98%ED%8A%B8%EB%8B%88%EC%8A%A4/place/1549272067?c=15.00,0,0,0,dh&placePath=/photo?bk_query=%EB%A7%88%EC%9D%B8%EB%93%9C%ED%9C%98%ED%8A%B8%EB%8B%88%EC%8A%A4"
                  target="_blank" rel="noreferrer"
                  className="flex-1 bg-[#c8a96e] text-black font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 hover:bg-[#b59863] transition-colors text-sm"
                >
                  <Eye className="w-4 h-4" /> 센터내부 둘러보기
                </a>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ═══ DETAILS MODAL ═══ */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent showCloseButton={false} className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-2xl p-0 rounded-2xl border-0 shadow-2xl z-[100]">
          <div className="bg-slate-50 p-6 sm:p-8 rounded-t-2xl border-b border-slate-100 relative">
            {/* 오른쪽 상단 X 닫기 버튼 */}
            <button
              type="button"
              onClick={() => setIsDetailsOpen(false)}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 z-50 p-2 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-700 hover:text-slate-900 border border-slate-300 transition-all cursor-pointer"
              aria-label="닫기"
            >
              <X className="w-5 h-5" />
            </button>

            <DialogTitle className="text-2xl sm:text-3xl font-bold text-slate-900 text-center mb-2">
              케어 멤버십 패키지 안내
            </DialogTitle>
            <DialogDescription className="text-center text-slate-600 font-medium">
              합리적인 가격으로 프리미엄 케어를 경험하세요
            </DialogDescription>
          </div>

          <div className="p-6 sm:p-8 space-y-8 bg-white">
            {/* 멤버십 회원권 */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="bg-[#c8a96e] text-white py-3 px-5 font-bold text-lg flex items-center justify-between">
                <span>케어 멤버십 회원권</span>
              </div>
              <div className="p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-slate-100 pb-3 gap-1">
                  <span className="font-semibold text-slate-800 text-base">1개월 5회 케어PT</span>
                  <div className="text-left sm:text-right">
                    <div className="font-bold text-[#c8a96e] text-lg">총 190,000원</div>
                    <div className="text-sm text-slate-500 font-medium">월 190,000원</div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-slate-100 pb-3 gap-1">
                  <span className="font-semibold text-slate-800 text-base">3개월 15회 케어PT</span>
                  <div className="text-left sm:text-right">
                    <div className="font-bold text-[#c8a96e] text-lg">총 450,000원</div>
                    <div className="text-sm text-slate-500 font-medium">월 150,000원</div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                  <span className="font-semibold text-slate-800 text-base">6개월 45회 케어PT</span>
                  <div className="text-left sm:text-right">
                    <div className="font-bold text-[#c8a96e] text-lg">총 690,000원</div>
                    <div className="text-sm text-slate-500 font-medium">월 115,000원</div>
                  </div>
                </div>
                <div className="mt-4 bg-slate-50 p-3 rounded-lg flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-600 leading-relaxed break-keep">매월 헬스장 이용권 기본 제공 + 월 5회 (회당 30분) 1:1 케어 PT 포함</p>
                </div>
              </div>
            </div>

            {/* 충전권 */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="bg-slate-800 text-white py-3 px-5 font-bold text-lg flex items-center justify-between">
                <span>케어 PT 충전권</span>
                <span className="text-xs sm:text-sm font-medium bg-white/20 px-2 py-1 rounded">멤버십 회원 전용</span>
              </div>
              <div className="p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-slate-100 pb-3 gap-1">
                  <span className="font-semibold text-slate-800 text-base">10회 충전권</span>
                  <span className="font-bold text-slate-700 text-lg">210,000원</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-slate-100 pb-3 gap-1">
                  <span className="font-semibold text-slate-800 text-base">30회 충전권</span>
                  <span className="font-bold text-slate-700 text-lg">540,000원</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                  <span className="font-semibold text-slate-800 text-base">50회 충전권</span>
                  <span className="font-bold text-slate-700 text-lg">750,000원</span>
                </div>
                <div className="mt-4 bg-orange-50 p-3 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-700 leading-relaxed break-keep">위 충전권은 <strong>케어 멤버십 회원에 한하여</strong> 저렴하게 추가 구매 가능한 상품입니다.</p>
                </div>
              </div>
            </div>

            {/* 유의사항 */}
            <div className="text-xs text-slate-500 bg-slate-50 p-4 rounded-lg break-keep leading-relaxed space-y-1">
              <p>· 본 케어 멤버십은 노형점/한림점 전용 상품으로 타 지점에서는 이용이 불가합니다.</p>
              <p>· 특별 할인가 상품으로 휴회 및 양도가 불가하오니 이 점 양해 부탁드립니다.</p>
            </div>
          </div>

          {/* 하단 고정 액션 버튼 */}
          <div className="sticky bottom-0 bg-white border-t border-slate-200 p-4 sm:p-6 rounded-b-2xl shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
            <button
              type="button"
              onClick={handleOpenRegistrationFromDetails}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-extrabold py-4 rounded-xl text-lg sm:text-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-orange-500/30"
            >
              케어멤버십 전화/문자 상담 가능한 연락처 보기 &rarr;
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ═══ PASSIVE MASSAGE PRICE MODAL ═══ */}
      <Dialog open={isMassagePriceOpen} onOpenChange={setIsMassagePriceOpen}>
        <DialogContent showCloseButton={false} className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-xl p-0 rounded-2xl border-0 shadow-2xl z-[100]">
          {/* 모달 상단 헤더 */}
          <div className="bg-gradient-to-b from-[#1c1917] to-[#292524] text-white p-6 sm:p-8 rounded-t-2xl relative border-b border-[#c8a96e]/30">
            {/* 오른쪽 상단 X 닫기 버튼 */}
            <button
              type="button"
              onClick={() => setIsMassagePriceOpen(false)}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 z-50 p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#c8a96e] hover:text-white border border-[#c8a96e]/40 transition-all cursor-pointer"
              aria-label="닫기"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c8a96e]/20 border border-[#c8a96e]/40 text-[#c8a96e] text-xs font-bold tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>PASSIVE MASSAGE PRICE</span>
            </div>
            <DialogTitle className="text-2xl sm:text-3xl font-extrabold text-white mb-2 tracking-tight">
              전문가 패시브 마사지 가격 안내
            </DialogTitle>
            <DialogDescription className="text-gray-300 text-sm sm:text-base font-medium break-keep">
              통증의 근본 원인을 해결하는 1:1 맞춤형 전문가 리커버리 케어
            </DialogDescription>
          </div>

          <div className="p-6 sm:p-8 space-y-6 bg-slate-50/50">
            {/* 가격 리스트 카드 */}
            <div className="space-y-3.5">
              {/* 10회 */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm hover:border-[#c8a96e]/60 transition-colors flex items-center justify-between">
                <div>
                  <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-0.5">Basic Program</div>
                  <div className="text-slate-900 font-bold text-lg sm:text-xl">10회 패키지</div>
                  <div className="text-slate-400 text-xs sm:text-sm mt-0.5">총 650,000원</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 font-medium">1회당</div>
                  <div className="text-xl sm:text-2xl font-black text-[#c8a96e]">65,000<span className="text-sm font-bold text-slate-700">원</span></div>
                </div>
              </div>

              {/* 20회 (추천) */}
              <div className="relative bg-white rounded-xl border-2 border-[#c8a96e] p-4 sm:p-5 shadow-md shadow-[#c8a96e]/10 flex items-center justify-between">
                <div className="absolute -top-3 right-4 bg-[#c8a96e] text-black font-extrabold text-[11px] px-2.5 py-0.5 rounded-full tracking-wider shadow-sm">
                  MOST POPULAR
                </div>
                <div>
                  <div className="text-[#c8a96e] text-xs font-bold uppercase tracking-wider mb-0.5">Standard Program</div>
                  <div className="text-slate-900 font-bold text-lg sm:text-xl">20회 패키지</div>
                  <div className="text-slate-400 text-xs sm:text-sm mt-0.5">총 1,200,000원</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 font-medium">1회당</div>
                  <div className="text-xl sm:text-2xl font-black text-[#c8a96e]">60,000<span className="text-sm font-bold text-slate-700">원</span></div>
                </div>
              </div>

              {/* 30회 (최대 혜택) */}
              <div className="relative bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm hover:border-[#c8a96e]/60 transition-colors flex items-center justify-between">
                <div className="absolute -top-3 right-4 bg-slate-800 text-white font-bold text-[11px] px-2.5 py-0.5 rounded-full tracking-wider">
                  BEST VALUE
                </div>
                <div>
                  <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-0.5">Premium Program</div>
                  <div className="text-slate-900 font-bold text-lg sm:text-xl">30회 패키지</div>
                  <div className="text-slate-400 text-xs sm:text-sm mt-0.5">총 1,650,000원</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 font-medium">1회당</div>
                  <div className="text-xl sm:text-2xl font-black text-[#c8a96e]">55,000<span className="text-sm font-bold text-slate-700">원</span></div>
                </div>
              </div>
            </div>

            {/* 안내 뱃지 / 혜택 안내 */}
            <div className="bg-white p-4 rounded-xl border border-slate-200/80 space-y-2">
              <div className="flex items-start gap-2 text-slate-700 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-[#c8a96e] shrink-0 mt-0.5" />
                <span>전문 코치의 1:1 맞춤 근육 정밀 진단 및 타겟 이완 관리</span>
              </div>
              <div className="flex items-start gap-2 text-slate-700 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-[#c8a96e] shrink-0 mt-0.5" />
                <span>긴장된 근육 이완과 통증 원인 근육의 재활·강화 운동 병행</span>
              </div>
              <div className="flex items-start gap-2 text-slate-700 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-[#c8a96e] shrink-0 mt-0.5" />
                <span>마인드휘트니스 한림점 전용 프로그램</span>
              </div>
            </div>
          </div>

          {/* 하단 고정 액션 버튼 */}
          <div className="sticky bottom-0 bg-white border-t border-slate-200 p-4 sm:p-5 rounded-b-2xl shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
            <button
              type="button"
              onClick={() => {
                setIsMassagePriceOpen(false);
                setTimeout(() => handleCtaClick('massage'), 200);
              }}
              className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold py-3.5 sm:py-4 rounded-xl text-base sm:text-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 cursor-pointer"
            >
              <span>전문가 패시브 마사지 상담 가능한 연락처 보기 &rarr;</span>
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ═══ 12월 이벤트 개인정보 입력 상담 예약 모달 (구글 시트 연동 준비) ═══ */}
      <DecemberEventModalHallim
        isOpen={isEventBookingOpen}
        onClose={() => setIsEventBookingOpen(false)}
      />
    </div>
  )
}
