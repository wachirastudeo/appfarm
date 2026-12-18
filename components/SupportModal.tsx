"use client"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { Coffee, Download, X } from "lucide-react"
import { useEscapeToClose } from "@/hooks/useEscapeToClose"

interface Props {
  isOpen: boolean
  onClose: () => void
  onOpenContact: () => void
}

const SUPPORT_EMAIL = "wachirastudeo@gmail.com"
const SUPPORT_PHONE = "092-4151449"
const PROMPTPAY_QR_SRC = "/images/promptpay-qr.jpeg"

export default function SupportModal({ isOpen, onClose, onOpenContact }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [qrLoadError, setQrLoadError] = useState(false)

  useEscapeToClose({ enabled: isOpen, onEscape: onClose, containerRef })

  useEffect(() => {
    if (!isOpen) return

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleOpenContact = () => {
    onClose()
    onOpenContact()
  }

  return (
    <div ref={containerRef} data-escapable-layer="true" className="fixed inset-0 z-[100] grid place-items-center p-3">
      <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={onClose} />
      <section role="dialog" aria-modal="true" aria-labelledby="coffee-title"
        className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-sm overflow-y-auto overscroll-contain rounded-3xl bg-card p-4 text-center text-foreground shadow-2xl">
        <button type="button" onClick={onClose} aria-label="ปิดหน้าต่าง"
          className="absolute right-2 top-2 grid size-11 place-items-center rounded-full text-muted-foreground hover:bg-muted">
          <X size={20} />
        </button>
        <h2 id="coffee-title" className="orchard-section-title flex min-h-9 items-center justify-center gap-2 px-9">
          <Coffee size={24} className="text-amber-700 dark:text-amber-300" aria-hidden="true" />
          เลี้ยงกาแฟ
        </h2>
        {qrLoadError ? (
          <p role="alert" className="my-8 text-sm">โหลด QR ไม่สำเร็จ กรุณาลองอีกครั้ง</p>
        ) : (
          <>
            <Image src={PROMPTPAY_QR_SRC} alt="สแกน QR พร้อมเพย์เพื่อเลี้ยงกาแฟ"
              width={1007} height={1561} unoptimized loading="eager"
              className="mx-auto my-3 h-auto max-h-[max(18rem,calc(100dvh-13rem))] w-full rounded-xl bg-white object-contain"
              onError={() => setQrLoadError(true)} />
            <a href={PROMPTPAY_QR_SRC} download="durian-flow-promptpay.jpeg"
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-primary-foreground hover:brightness-105">
              <Download size={18} aria-hidden="true" /> บันทึกรูป QR
            </a>
          </>
        )}
        <details className="mt-1 text-sm">
          <summary className="py-3 text-muted-foreground">ติดต่อผู้พัฒนา</summary>
          <div className="grid gap-1 border-t border-border pt-2 text-primary">
            <a className="py-3" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
            <a className="py-3" href={`tel:${SUPPORT_PHONE.replaceAll("-", "")}`}>{SUPPORT_PHONE}</a>
            <button type="button" onClick={handleOpenContact} className="py-3 font-bold">ส่งข้อความ</button>
          </div>
        </details>
      </section>
    </div>
  )
}
