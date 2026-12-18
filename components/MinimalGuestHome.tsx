"use client"
import OrchardIcon from "./OrchardIcon"

import { useEffect, useRef } from "react"
import Image from "next/image"
import { ArrowRight, Download, Sprout } from "lucide-react"
import type { Article, Product } from "@/lib/store"
import ShinyButton from "@/components/magicui/shiny-button"

interface Props {
  articles: Article[]
  products: Product[]
  onLogin: () => void
  onReadArticles: (articleId?: string) => void
  onOpenProducts: () => void
  onOpenSandbox: (tab: "tasks" | "plots" | "activities" | "finance") => void
  onInstall: () => Promise<void>
  isInstalled: boolean
}

const FEATURES = [
  { title: "แผนงานสวน", description: "จัดการงานประจำวันและติดตามสถานะได้ในที่เดียว", icon: "operations" as const, tab: "tasks" as const },
  { title: "แปลงและต้นทุเรียน", description: "เก็บข้อมูลแปลง สุขภาพต้น และระยะการเติบโต", icon: "plots" as const, tab: "plots" as const },
  { title: "บันทึกสวน", description: "จดการรดน้ำ ฝนตก ใส่ปุ๋ย และงานดูแลสวน", icon: "activities" as const, tab: "activities" as const },
  { title: "ติดตามการเงิน", description: "ดูรายรับ รายจ่าย ต้นทุน และภาพรวมกำไรของสวน", icon: "finance" as const, tab: "finance" as const },
  { title: "เช็กสภาพอากาศ", description: "ดูพยากรณ์เพื่อวางแผนงานและดูแลสวนได้เหมาะกับวัน", icon: "weather" as const, tab: "tasks" as const },
  { title: "คลังความรู้", description: "อ่านบทความเรื่องโรค ปุ๋ย ดอก ผล และการดูแลทุเรียน", icon: "articles" as const, tab: null },
]

const GUEST_RECOMMENDED_PRODUCTS: Product[] = [
  {
    id: "guest-product-moisture",
    name: "เครื่องวัดความชื้นดิน",
    category: "อุปกรณ์สวน",
    image: "/images/articles/article_watering_1778037948644.avif",
    priceLabel: "ดูรายละเอียด",
    description: "เช็กความชื้นก่อนวางแผนให้น้ำในแต่ละแปลง",
    affiliateUrl: "",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "guest-product-bag",
    name: "ถุงห่อผลทุเรียน",
    category: "อุปกรณ์สวน",
    image: "/images/articles/article_flowering_1778039300000_1778039688657.avif",
    priceLabel: "ดูรายละเอียด",
    description: "ช่วยดูแลผลผลิตและลดความเสี่ยงจากแมลงในสวน",
    affiliateUrl: "",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "guest-product-pruner",
    name: "กรรไกรตัดแต่งกิ่ง",
    category: "เครื่องมือ",
    image: "/images/articles/article_pruning_1778039300000_1778039722927.avif",
    priceLabel: "ดูรายละเอียด",
    description: "อุปกรณ์สำหรับจัดทรงพุ่มและดูแลกิ่งในสวน",
    affiliateUrl: "",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "guest-product-sprayer",
    name: "ชุดหัวพ่นละอองละเอียด",
    category: "อุปกรณ์สวน",
    image: "/images/articles/article_disease_1778037967060.avif",
    priceLabel: "ดูรายละเอียด",
    description: "ช่วยกระจายน้ำและสารดูแลสวนได้สม่ำเสมอ",
    affiliateUrl: "",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "guest-product-fertilizer",
    name: "ปุ๋ยบำรุงผลสูตรเข้มข้น",
    category: "ปุ๋ยและธาตุอาหาร",
    image: "/images/articles/article_fertilizer_1778039300000_1778039705364.avif",
    priceLabel: "ดูรายละเอียด",
    description: "ตัวช่วยเสริมการเติบโตในช่วงขยายผล",
    affiliateUrl: "",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "guest-product-trap",
    name: "กับดักแมลงในสวน",
    category: "ดูแลโรคและแมลง",
    image: "/images/articles/article_disease_1778037967060.avif",
    priceLabel: "ดูรายละเอียด",
    description: "ลดแมลงรบกวนโดยไม่ต้องพ่นสารบ่อยเกินไป",
    affiliateUrl: "",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "guest-product-gloves",
    name: "ถุงมือทำสวนกันหนาม",
    category: "อุปกรณ์ป้องกัน",
    image: "/images/articles/article_pruning_1778039300000_1778039722927.avif",
    priceLabel: "ดูรายละเอียด",
    description: "ปกป้องมือระหว่างตัดแต่งกิ่งและดูแลต้น",
    affiliateUrl: "",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

function GuestHomeSkeleton() {
  return (
    <div className="guest-loading-skeleton mx-auto w-full max-w-7xl space-y-5 px-3 pb-12 pt-2 sm:space-y-8 sm:px-5 sm:pb-16 sm:pt-3 lg:px-0" aria-hidden="true">
      <div className="min-h-[19rem] animate-pulse rounded-[1.25rem] bg-[#dfe9e2] p-5 sm:min-h-[27rem] sm:p-10">
        <div className="flex h-full max-w-xl flex-col justify-end gap-4">
          <div className="h-3 w-40 rounded-full bg-[#c5d6c9]" />
          <div className="h-10 w-4/5 rounded-xl bg-[#c5d6c9] sm:h-16" />
          <div className="h-4 w-full max-w-md rounded-full bg-[#c5d6c9]" />
          <div className="mt-2 h-10 w-28 rounded-lg bg-[#b4d56a]" />
        </div>
      </div>
      <div className="rounded-[1.25rem] bg-[#f1f5f2] p-4 sm:p-8">
        <div className="h-5 w-48 animate-pulse rounded-full bg-[#d7e4da]" />
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
          {Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-44 animate-pulse rounded-xl bg-white/75 sm:h-52" />)}
        </div>
      </div>
    </div>
  )
}

export default function MinimalGuestHome({ articles, products, onLogin, onReadArticles, onOpenProducts, onOpenSandbox, onInstall, isInstalled }: Props) {
  const featuredArticles = articles.filter(article => article.status === "published").slice(0, 6)
  const activeProducts = [...products.filter(product => product.status === "active"), ...GUEST_RECOMMENDED_PRODUCTS].slice(0, 10)
  const productRailRef = useRef<HTMLDivElement>(null)
  const isDraggingProducts = useRef(false)
  const dragStartX = useRef(0)
  const dragStartScroll = useRef(0)

  const scrollProducts = (direction: 1 | -1) => {
    const rail = productRailRef.current
    if (!rail) return
    const firstCard = rail.querySelector<HTMLElement>("[data-product-card]")
    const step = (firstCard?.offsetWidth ?? 208) + 16
    const target = Math.max(0, Math.min(rail.scrollLeft + direction * step, rail.scrollWidth - rail.clientWidth))
    rail.scrollTo({ left: target, behavior: "smooth" })
  }

  const handleProductPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !productRailRef.current) return
    isDraggingProducts.current = true
    dragStartX.current = event.clientX
    dragStartScroll.current = productRailRef.current.scrollLeft
    productRailRef.current.setPointerCapture(event.pointerId)
  }

  const handleProductPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingProducts.current || !productRailRef.current) return
    productRailRef.current.scrollLeft = dragStartScroll.current - (event.clientX - dragStartX.current)
  }

  const handleProductPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingProducts.current || !productRailRef.current) return
    isDraggingProducts.current = false
    productRailRef.current.releasePointerCapture(event.pointerId)
  }

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>(".home-minimal > section"))
    if (!sections.length) return

    sections[0].classList.add("guest-reveal-visible")
    if (!("IntersectionObserver" in window)) {
      sections.forEach(section => section.classList.add("guest-reveal-visible"))
      return
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add("guest-reveal-visible")
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.14, rootMargin: "0px 0px -8%" })

    sections.slice(1).forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return (
    <div data-page="home-minimal" className="home-minimal mx-auto w-full max-w-7xl space-y-5 px-3 pb-12 pt-2 sm:space-y-8 sm:px-5 sm:pb-16 sm:pt-3 lg:px-0">
      <section className="home-minimal-hero relative overflow-hidden rounded-[1.25rem] bg-[#123c2b] text-white">
        <Image src="/images/durian-hero-new.png" alt="สวนทุเรียน" fill priority sizes="(min-width: 1280px) 1280px, 100vw" className="object-cover object-center" />
        <div className="absolute inset-0 bg-linear-to-t from-[#062f24] via-[#062f24]/85 to-[#062f24]/10 sm:bg-linear-to-r sm:from-[#062f24] sm:via-[#062f24]/80 sm:to-transparent" />
        <article className="relative flex min-h-[27rem] flex-col justify-end px-5 py-8 sm:min-h-[30rem] sm:justify-center sm:px-10 lg:px-16">
          <p className="mb-5 flex items-center gap-2 text-sm font-bold text-emerald-100"><Sprout size={20} /> สมุดบันทึกสวนทุเรียน</p>
          <h1 className="text-4xl font-black leading-[1.25] sm:text-5xl lg:text-6xl">ดูแลทุกแปลง<br /><span className="text-[#c9f48b]">ง่ายขึ้นทุกวัน</span></h1>
          <p className="mt-4 max-w-md text-base leading-7 text-white/90 sm:text-lg">เช็กงานวันนี้ จดเวลารดน้ำและวันที่ฝนตก<br className="hidden sm:block" /> ติดตามการเติบโตและค่าใช้จ่ายของสวน</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ShinyButton onClick={onLogin} className="min-h-12 bg-[#c9f48b] px-4 text-sm text-[#113b2e] hover:bg-white">
              เริ่มใช้งาน <ArrowRight size={17} />
            </ShinyButton>
            <button onClick={() => onOpenSandbox("tasks")} className="min-h-12 border border-white/50 bg-black/20 px-4 text-sm font-bold text-white hover:bg-black/40">ลองใช้สวนตัวอย่าง</button>
          </div>
        </article>
      </section>

      <section className="py-3 sm:py-5">
        <h2 className="text-2xl font-black text-foreground sm:text-3xl">เครื่องมือดูแลสวน</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(feature => {
            return (
              <button
                key={feature.title}
                onClick={() => feature.tab ? onOpenSandbox(feature.tab) : onReadArticles()}
                className="group flex items-start gap-3 border border-border bg-card p-4 text-left shadow-sm transition hover:border-primary/60 hover:shadow-md sm:p-5"
              >
                <OrchardIcon name={feature.icon} size={44} />
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-foreground">{feature.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{feature.description}</p>
                </div>
                <ArrowRight size={17} className="mt-1 shrink-0 text-primary motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
              </button>
            )
          })}
        </div>
      </section>

      {featuredArticles.length > 0 && (
        <section className="knowledge-showcase w-full overflow-hidden rounded-[1.5rem] bg-[#edf5ef] p-4 sm:p-7 lg:p-8">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><h2 className="mt-2 text-xl font-black text-foreground sm:text-3xl">บทความแนะนำ</h2></div>
            <button onClick={() => onReadArticles()} className="hidden items-center gap-2 text-sm font-black text-primary sm:inline-flex">ดูทั้งหมด <ArrowRight size={16} /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {featuredArticles.map(article => (
              <button key={article.id} onClick={() => onReadArticles(article.id)} className="article-showcase-card group overflow-hidden rounded-[1.1rem] border border-border/80 bg-card text-left shadow-[0_8px_22px_rgba(24,67,44,0.06)] transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_14px_28px_rgba(24,67,44,0.1)]">
                <div className="relative aspect-[1.5/1] overflow-hidden"><Image src={article.image} alt={article.title} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" /></div>
                <div className="p-4"><p className="text-xs font-bold text-primary">{article.category}</p><h3 className="mt-2 line-clamp-2 text-base font-black leading-snug text-foreground">{article.title}</h3><p className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">อ่านต่อ <ArrowRight size={13} /></p></div>
              </button>
            ))}
          </div>
        </section>
      )}

      {activeProducts.length > 0 && (
        <section className="product-showcase w-full overflow-hidden rounded-[1.5rem] bg-[#edf5ef] p-4 sm:p-7 lg:p-8">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><h2 className="mt-2 text-xl font-black text-foreground sm:text-3xl">สินค้าแนะนำสำหรับสวน</h2></div>
            <button onClick={onOpenProducts} className="hidden items-center gap-2 text-sm font-black text-primary sm:inline-flex">ดูทั้งหมด <ArrowRight size={16} /></button>
          </div>
          <div className="mb-3 flex justify-end gap-2">
            <button onClick={() => scrollProducts(-1)} aria-label="เลื่อนสินค้าก่อนหน้า" className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-primary transition-transform hover:-translate-x-0.5 active:scale-95">
              <ArrowRight size={15} className="rotate-180" />
            </button>
            <button onClick={() => scrollProducts(1)} aria-label="เลื่อนสินค้าถัดไป" className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-primary transition-transform hover:translate-x-0.5 active:scale-95">
              <ArrowRight size={15} />
            </button>
          </div>
          <div
            ref={productRailRef}
            onPointerDown={handleProductPointerDown}
            onPointerMove={handleProductPointerMove}
            onPointerUp={handleProductPointerUp}
            onPointerCancel={handleProductPointerUp}
            className="product-rail flex cursor-grab snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2 active:cursor-grabbing"
          >
            {activeProducts.map(product => (
              <button key={product.id} data-product-card onClick={onOpenProducts} className="product-showcase-card group min-w-[10.5rem] snap-start overflow-hidden rounded-[1.1rem] border border-white/80 bg-white p-2.5 text-left shadow-[0_8px_22px_rgba(24,67,44,0.07)] sm:min-w-[13rem]">
                <div className="relative aspect-[1.08/1] overflow-hidden rounded-[0.85rem] bg-[#e5eee7]"><Image src={product.image} alt={product.name} fill sizes="(min-width: 640px) 16vw, 48vw" className="object-cover transition-transform duration-500 group-hover:scale-105" /></div>
                <div className="px-1 pb-1 pt-3"><p className="line-clamp-2 min-h-10 text-sm font-black leading-5 text-foreground">{product.name}</p><p className="mt-1 text-xs font-semibold text-muted-foreground">{product.category}</p></div>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="hidden flex flex-col items-start justify-between gap-5 rounded-xl bg-[#e8f0ea] p-5 sm:flex-row sm:items-center sm:p-8">
        <div><h2 className="mt-2 text-xl font-black text-foreground sm:text-2xl">พร้อมจัดการสวนให้เป็นระบบแล้วหรือยัง?</h2></div>
        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:gap-3">
          <button onClick={onLogin} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-black text-primary-foreground hover:bg-[#0f5938] sm:w-auto">เข้าสู่ระบบ <ArrowRight size={16} /></button>
          {!isInstalled && <button onClick={onInstall} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-primary/25 bg-card px-5 py-3 text-sm font-black text-primary sm:w-auto"><Download size={16} /> ติดตั้งแอป</button>}
        </div>
      </section>
    </div>
  )
}
