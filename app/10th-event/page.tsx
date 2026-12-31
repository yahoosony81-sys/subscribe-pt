import { Archivo, Gothic_A1 } from "next/font/google"
import { TenthEventLanding } from "./tenth-event-landing"

const gothic = Gothic_A1({ subsets: ["latin"], weight: ["500", "700", "800", "900"], variable: "--te-kr" })
const archivo = Archivo({ subsets: ["latin"], weight: ["700", "800"], variable: "--te-num" })

const title = "마인드휘트니스 10주년 | 헬스 10개월 199,000원"
const description = "제주 7개 지점에서 선착순 1월 10일까지. 가까운 지점을 고르고 이름과 번호만 남겨 주세요."

export const metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    url: "https://mindfitness-online.com/10th-event",
    images: [{ url: "https://mindfitness-online.com/images/10th-event/hero.jpg", width: 1170, height: 861, alt: "마인드휘트니스" }],
  },
}

export default function TenthEventPage() {
  return (
    <main className={`${gothic.variable} ${archivo.variable} te`}>
      <TenthEventLanding />
    </main>
  )
}
