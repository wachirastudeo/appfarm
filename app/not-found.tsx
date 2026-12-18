import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "ไม่พบหน้านี้",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      "max-image-preview": "none",
      "max-snippet": 0,
      "max-video-preview": 0,
    },
  },
}

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center gap-4 px-5 text-center">
      <p className="text-5xl font-bold text-primary">404</p>
      <h1 className="orchard-title">ไม่พบหน้าที่คุณต้องการ</h1>
      <Link href="/" className="rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground">กลับหน้าหลัก</Link>
    </main>
  )
}
