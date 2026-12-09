"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { User, Phone, Clock, MessageSquare, CheckCircle2, X } from "lucide-react"

interface DecemberEventModalHallimProps {
  isOpen: boolean
  onClose: () => void
  googleSheetUrl?: string
  sheetName?: string
}

/**
 * 마인드휘트니스 한림점 12월 이벤트 상담 예약 모달
 * - 구글 시트 웹앱 URL이 준비되면 DEFAULT_GOOGLE_SHEET_URL 또는 googleSheetUrl prop에 입력하여 바로 연동할 수 있습니다.
 */
const DEFAULT_GOOGLE_SHEET_URL =
  "https://script.google.com/macros/s/AKfycbwpxJLxjH0iNvnFZVF79RtFQU6Ld2Rs7aabbwftThSDgLexeV0hwkujC2zWtyve0IFN/exec"

export function DecemberEventModalHallim({
  isOpen,
  onClose,
  googleSheetUrl = DEFAULT_GOOGLE_SHEET_URL,
  sheetName = "한림점12월이벤트",
}: DecemberEventModalHallimProps) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    preferredTime: "",
    message: "",
  })
  const [agreed, setAgreed] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    if (!isOpen) {
      setIsComplete(false)
    }
  }, [isOpen])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!agreed) {
      alert("개인정보 수집 및 이용에 동의해주세요.")
      return
    }

    setIsSubmitting(true)

    const eventId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const payload = {
      ...formData,
      program: "12월 이벤트 헬스 10개월 199,000원",
      branch: "한림점",
      sheetName,
      timestamp: new Date().toISOString(),
    }

    // 메타 픽셀 + CAPI Lead/SubmitApplication 이벤트 전송
    if (typeof window !== "undefined" && (window as any).fbq) {
      (window as any).fbq(
        "track",
        "SubmitApplication",
        { content_name: "한림점 12월 이벤트 상담 예약" },
        { eventID: eventId }
      )
    }
    fetch("/api/capi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName: "SubmitApplication",
        pathname: window?.location?.pathname || "/caremembership-hallim",
        eventSourceUrl: window?.location?.href || "",
        phone: formData.phone,
        name: formData.name,
        eventId,
      }),
    }).catch((err) => console.error("[CAPI] SubmitApplication error:", err))

    try {
      if (googleSheetUrl) {
        await fetch(googleSheetUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      } else {
        // 구글 시트 URL 연동 전 테스트용 로그
        console.info("[12월 이벤트 예약] 구글 시트 URL 미설정 상태:", payload)
      }

      setIsComplete(true)
      setFormData({
        name: "",
        phone: "",
        preferredTime: "",
        message: "",
      })
    } catch (error) {
      console.error("Error submitting December event booking:", error)
      alert("신청 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-md p-0 rounded-2xl border-0 shadow-2xl z-[100]"
      >
        {/* 모달 상단 헤더 */}
        <div className="bg-gradient-to-b from-[#171412] to-[#231d19] text-white p-6 rounded-t-2xl relative border-b border-[#ff5e00]/30">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-50 p-2 rounded-full bg-white/10 hover:bg-white/20 text-gray-200 hover:text-white border border-white/20 transition-all cursor-pointer"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#ff5e00]/20 border border-[#ff5e00]/50 text-[#ff8a47] text-xs font-bold tracking-wider mb-2.5">
            DECEMBER EVENT · 한림점
          </div>
          <DialogTitle className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            12월 이벤트 상담 예약하기
          </DialogTitle>
          <DialogDescription className="text-gray-300 text-xs sm:text-sm mt-1 break-keep">
            헬스 10개월 199,000원 · 정보를 남겨주시면 순차적으로 안내드립니다.
          </DialogDescription>
        </div>

        {/* 모달 본문 */}
        <div className="p-6 bg-white">
          {isComplete ? (
            <div className="py-8 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-500/15 text-orange-500">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 mb-2">
                상담 예약이 접수되었습니다
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed break-keep mb-6">
                마인드휘트니스 한림점에서 확인 후<br />
                빠르게 안내 연락드리겠습니다.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors cursor-pointer"
              >
                확인
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* 성함 */}
              <div>
                <label
                  htmlFor="dec-event-name"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
                >
                  <User className="h-4 w-4 text-[#ff5e00]" />
                  성함 <span className="text-[#ff5e00]">*</span>
                </label>
                <input
                  type="text"
                  id="dec-event-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="홍길동"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 text-sm transition-all placeholder:text-slate-400 focus:border-[#ff5e00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ff5e00]/20"
                />
              </div>

              {/* 연락처 */}
              <div>
                <label
                  htmlFor="dec-event-phone"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
                >
                  <Phone className="h-4 w-4 text-[#ff5e00]" />
                  연락처 <span className="text-[#ff5e00]">*</span>
                </label>
                <input
                  type="tel"
                  id="dec-event-phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="010-1234-5678"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 text-sm transition-all placeholder:text-slate-400 focus:border-[#ff5e00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ff5e00]/20"
                />
              </div>

              {/* 상담/방문 희망 시간대 */}
              <div>
                <label
                  htmlFor="dec-event-time"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
                >
                  <Clock className="h-4 w-4 text-[#ff5e00]" />
                  방문 · 상담 희망 시간대
                </label>
                <select
                  id="dec-event-time"
                  name="preferredTime"
                  value={formData.preferredTime}
                  onChange={handleChange}
                  className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 text-sm transition-all focus:border-[#ff5e00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ff5e00]/20"
                >
                  <option value="">선택해주세요 (선택사항)</option>
                  <option value="오전 (09:00 ~ 12:00)">오전 (09:00 ~ 12:00)</option>
                  <option value="오후 (12:00 ~ 18:00)">오후 (12:00 ~ 18:00)</option>
                  <option value="저녁 (18:00 ~ 21:00)">저녁 (18:00 ~ 21:00)</option>
                  <option value="시간 상관없음">시간 상관없음</option>
                </select>
              </div>

              {/* 기타 문의 사항 */}
              <div>
                <label
                  htmlFor="dec-event-message"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
                >
                  <MessageSquare className="h-4 w-4 text-[#ff5e00]" />
                  기타 문의 사항 (선택)
                </label>
                <textarea
                  id="dec-event-message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={3}
                  placeholder="궁금하신 내용을 자유롭게 적어주세요"
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 text-sm transition-all placeholder:text-slate-400 focus:border-[#ff5e00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ff5e00]/20"
                />
              </div>

              {/* 개인정보 수집·이용 동의 */}
              <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  required
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#ff5e00] cursor-pointer"
                />
                <span className="text-xs text-slate-600 leading-relaxed break-keep">
                  <strong className="text-slate-800">[필수]</strong> 상담 예약 및 안내를 위한 개인정보(성함, 연락처) 수집 및 이용에 동의합니다.
                </span>
              </label>

              {/* 제출 버튼 */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-4 rounded-xl bg-gradient-to-r from-[#ff5e00] to-[#e04300] hover:brightness-110 text-white font-extrabold text-base shadow-[0_8px_24px_rgba(255,90,0,0.35)] transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? "예약 접수 중..." : "상담 예약 완료하기"}
              </button>

              <p className="text-center text-[11px] text-slate-400 pt-1">
                입력하신 개인정보는 상담 안내 외 다른 목적으로 사용되지 않습니다.
              </p>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
