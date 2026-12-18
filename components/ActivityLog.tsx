"use client"
import OrchardIcon from "./OrchardIcon"
import { useEffect, useMemo, useRef, useState } from "react"
import { Activity, ActivityType, ACTIVITY_LABELS, useAppData } from "@/lib/store"
import { CloudRain } from "lucide-react"
import { FieldError } from "@/components/ui/field"
import { getLocalDateInputValue } from "@/lib/calendar"
import { validateDate, validateText } from "@/lib/form-validation"
import { Plus, Trash2, Sprout, Droplets, Scissors, PackageSearch, Zap, ClipboardList, MoreHorizontal, Clock, ListFilter, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Download } from "lucide-react"
import { exportOperationsToCSV } from "@/lib/report-utils"
import { PrintReportData } from "./PrintReportView"

type AppDataReturn = ReturnType<typeof useAppData>
interface Props {
  data: AppDataReturn["data"]
  addActivity: AppDataReturn["addActivity"]
  deleteActivity: AppDataReturn["deleteActivity"]
  updateActivity: AppDataReturn["updateActivity"]
  onPrint?: (reportData: Omit<PrintReportData, "farmName" | "userName" | "plots">) => void
}

const ACTIVITY_ICONS: Record<ActivityType, React.ElementType> = {
  rain: CloudRain,
  fertilize: Sprout, spray: Zap, water: Droplets, prune: Scissors,
  harvest: PackageSearch, inspect: ClipboardList, other: MoreHorizontal,
}
// Per-activity color theme: vivid icon chip + accent bar (light & dark)
const ACTIVITY_THEME: Record<ActivityType, { chip: string; accent: string; icon: string }> = {
  rain: { chip: "bg-indigo-600", accent: "bg-indigo-400", icon: "text-indigo-500" },
  fertilize: { chip: "bg-emerald-600", accent: "bg-emerald-400", icon: "text-emerald-500" },
  spray:     { chip: "bg-amber-600", accent: "bg-amber-400", icon: "text-amber-500" },
  water:     { chip: "bg-sky-600", accent: "bg-sky-400", icon: "text-sky-500" },
  prune:     { chip: "bg-orange-600", accent: "bg-orange-400", icon: "text-orange-500" },
  harvest:   { chip: "bg-rose-600", accent: "bg-rose-400", icon: "text-rose-500" },
  inspect:   { chip: "bg-violet-600", accent: "bg-violet-400", icon: "text-violet-500" },
  other:     { chip: "bg-slate-600", accent: "bg-slate-400", icon: "text-slate-500" },
}
const MONTHS_TH = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."]
const DAYS_TH = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"]

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "2-digit" })
}

function toInputDate(date: Date) {
  return getLocalDateInputValue(date)
}

function toSafeActivityDate(value: string) {
  if (!value) return new Date().toISOString()
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString()
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay()
}

export default function ActivityLog({ data, addActivity, deleteActivity, updateActivity, onPrint }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState<{ field: string; message: string } | null>(null)
  const [saved, setSaved] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (showForm) {
      setError(null)
      setSaved(false)
      formRef.current?.scrollIntoView({ block: "start" })
    }
  }, [showForm])
  const [showExportMenu, setShowExportMenu] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [filter, setFilter] = useState<ActivityType | "all">("all")
  const today = new Date()
  const [timeFilter, setTimeFilter] = useState<"month" | "year" | "all">("month")
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth())
  const [selectedYear, setSelectedYear] = useState(today.getFullYear())
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [isCalendarExpanded, setIsCalendarExpanded] = useState(false)
  const [form, setForm] = useState({
    date: getLocalDateInputValue(),
    plotId: data.plots[0]?.id ?? "",
    activityType: "fertilize" as ActivityType,
    description: "",
    cost: 0,
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState<number | "all">(20)

  useEffect(() => {
    setCurrentPage(1)
  }, [filter, timeFilter, selectedMonth, selectedYear, selectedDay])

  useEffect(() => {
    if (localStorage.getItem("open_activity_form") === "1") {
      setShowForm(true)
      localStorage.removeItem("open_activity_form")
    }
  }, [])

  const set = (k: string, v: unknown) => {
    setForm(f => ({ ...f, [k]: v }))
    if (error?.field === k) setError(null)
  }

  const handleSave = () => {
    const description = validateText("รายละเอียด", form.description, { maxLength: 500, allowMultiline: true })
    const date = validateDate("วันที่", form.date)
    for (const [field, result] of [["date", date], ["description", description]] as const) {
      if (!result.ok) {
        setError({ field, message: result.message })
        document.getElementById(`activity-${field}`)?.focus()
        return
      }
    }
    setError(null)
    const activityData = {
      ...form,
      plotId: form.plotId || "",
      description: description.value,
      cost: 0,
      date: toSafeActivityDate(form.date),
    }
    
    if (editingId) {
      updateActivity(editingId, activityData)
      setEditingId(null)
    } else {
      addActivity(activityData)
    }
    
    setForm({ date: getLocalDateInputValue(), plotId: data.plots[0]?.id ?? "", activityType: "fertilize", description: "", cost: 0 })
    setShowForm(false)
    const savedDate = new Date(activityData.date)
    setSelectedYear(savedDate.getFullYear())
    setSelectedMonth(savedDate.getMonth())
    if (selectedDay) setSelectedDay(form.date)
    if (filter !== "all") setFilter(form.activityType)
    setCurrentPage(1)
    setSaved(true)
  }

  const handleEdit = (act: Activity) => {
    setForm({
      date: getLocalDateInputValue(new Date(act.date)),
      plotId: act.plotId,
      activityType: act.activityType,
      description: act.description,
      cost: 0,
    })
    setError(null)
    setEditingId(act.id)
    setShowForm(true)
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingId(null)
    setForm({ date: getLocalDateInputValue(), plotId: data.plots[0]?.id ?? "", activityType: "fertilize", description: "", cost: 0 })
  }

  const plotName = (id: string) => id ? data.plots.find(p => p.id === id)?.name ?? id : "ไม่ระบุแปลง"

  const filtered = useMemo(() => {
    return data.activities
      .filter(a => filter === "all" || a.activityType === filter)
      .filter(a => {
        if (timeFilter === "all") return true
        const d = new Date(a.date)
        if (timeFilter === "month") {
          const inMonth = d.getMonth() === selectedMonth && d.getFullYear() === selectedYear
          return inMonth && (!selectedDay || getLocalDateInputValue(new Date(a.date)) === selectedDay)
        }
        return d.getFullYear() === selectedYear
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [data.activities, filter, timeFilter, selectedDay, selectedMonth, selectedYear])

  const totalItems = filtered.length
  const effectiveItemsPerPage = itemsPerPage === "all" ? totalItems : itemsPerPage
  const totalPages = effectiveItemsPerPage > 0 ? Math.ceil(totalItems / effectiveItemsPerPage) : 1
  const safeCurrentPage = Math.min(currentPage, totalPages || 1)
  const paginatedActivities = filtered.slice(
    (safeCurrentPage - 1) * effectiveItemsPerPage,
    safeCurrentPage * effectiveItemsPerPage
  )

  const activityCountByDate = useMemo(() => {
    const map: Record<string, number> = {}
    data.activities
      .filter(a => filter === "all" || a.activityType === filter)
      .forEach(a => {
        const d = new Date(a.date)
        if (d.getMonth() !== selectedMonth || d.getFullYear() !== selectedYear) return
        const date = getLocalDateInputValue(new Date(a.date))
        map[date] = (map[date] ?? 0) + 1
      })
    return map
  }, [data.activities, filter, selectedMonth, selectedYear])

  const daysInMonth = getDaysInMonth(selectedYear, selectedMonth)
  const firstDay = getFirstDayOfMonth(selectedYear, selectedMonth)
  const todayDate = toInputDate(today)

  const timeLabel = timeFilter === "month"
    ? `${MONTHS_TH[selectedMonth]} ${selectedYear + 543}`
    : timeFilter === "year"
      ? `${selectedYear + 543}`
      : "ทั้งหมด"

  const moveMonth = (delta: number) => {
    setSelectedDay(null)
    setSelectedMonth(m => {
      const next = m + delta
      if (next < 0) {
        setSelectedYear(y => y - 1)
        return 11
      }
      if (next > 11) {
        setSelectedYear(y => y + 1)
        return 0
      }
      return next
    })
  }

  const moveYear = (delta: number) => setSelectedYear(y => y + delta)
  const setTimeMode = (mode: typeof timeFilter) => {
    setTimeFilter(mode)
    if (mode !== "month") {
      setSelectedDay(null)
      setIsCalendarExpanded(false)
    }
  }

  const week = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(today)
    day.setDate(day.getDate() - 6 + i)
    return { key: toInputDate(day), label: DAYS_TH[day.getDay()], date: day.getDate() }
  })
  const waterDays = new Set<string>()
  const rainDays = new Set<string>()
  for (const activity of data.activities) {
    if (activity.activityType === "water") waterDays.add(toInputDate(new Date(activity.date)))
    if (activity.activityType === "rain") rainDays.add(toInputDate(new Date(activity.date)))
  }
  const suggestions = form.activityType === "water" ? ["15 นาที", "30 นาที", "45 นาที", "60 นาที"]
    : form.activityType === "rain" ? ["ฝนปรอย", "ฝนปานกลาง", "ฝนหนัก"] : []

  return (
    <div className="space-y-4">
      {!showForm && (
        <section className="rounded-3xl bg-gradient-to-br from-[#094836] to-[#10394b] p-4 text-white shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="orchard-title">น้ำและฝนในสวน</h2>
            <span className="text-sm text-emerald-100">7 วันล่าสุด · ทุกแปลง</span>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-1 sm:gap-2">
            {week.map(day => (
              <button key={day.key} aria-pressed={selectedDay === day.key}
                aria-label={`${day.key} ${waterDays.has(day.key) ? "รดน้ำ" : ""} ${rainDays.has(day.key) ? "ฝนตก" : ""}`}
                onClick={() => {
                  const date = new Date(day.key + "T12:00:00")
                  setTimeMode("month")
                  setSelectedYear(date.getFullYear())
                  setSelectedMonth(date.getMonth())
                  setSelectedDay(selectedDay === day.key ? null : day.key)
                  setFilter("all")
                }}
                className={`flex min-w-0 flex-col items-center rounded-xl py-2 hover:bg-white/20 ${selectedDay === day.key ? "bg-white/20 ring-2 ring-white" : day.key === todayDate ? "bg-white/15 ring-1 ring-emerald-300" : "bg-white/5"}`}>
                <span className="text-xs text-emerald-100">{day.key === todayDate ? "วันนี้" : day.label}</span>
                <strong className="text-lg">{day.date}</strong>
                <span className="flex h-4 items-center gap-0.5">
                  {waterDays.has(day.key) && <Droplets size={13} className="text-sky-300" />}
                  {rainDays.has(day.key) && <CloudRain size={13} className="text-indigo-200" />}
                </span>
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-4">
            {(["water", "rain"] as const).map(type => {
              const days = type === "water" ? waterDays : rainDays
              return (
                <button key={type} onClick={() => {
                  setForm({ date: selectedDay ?? todayDate, plotId: "", activityType: type, description: "", cost: 0 })
                  setShowForm(true)
                }} className="flex min-w-0 items-center justify-between gap-1 rounded-2xl bg-white p-3 text-left text-slate-900 transition hover:bg-emerald-50 sm:p-4">
                  <span>
                    <span className="flex flex-wrap items-center gap-1 font-bold"><OrchardIcon name={type} size={30} />{ACTIVITY_LABELS[type]}</span>
                    <span className="text-xs text-slate-600">{week.filter(day => days.has(day.key)).length} จาก 7 วัน</span>
                  </span>
                  <Plus size={20} className="shrink-0" />
                </button>
              )
            })}
          </div>
        </section>
      )}
      <div className="space-y-2 lg:flex lg:items-center lg:justify-between lg:space-y-0">
        <div className="flex items-center justify-between gap-2">
          <h2 className="orchard-section-title text-foreground">บันทึกสวน</h2>
          <button onClick={() => { if(showForm) handleCancel(); else setShowForm(true); }} className="flex min-h-12 items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-sm font-black text-primary-foreground shadow-[0_10px_24px_rgba(20,107,62,0.16)] transition-colors hover:bg-[#0F5A34] sm:hidden">
            <Plus size={16} />{showForm ? "ยกเลิก" : "บันทึก"}
          </button>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#B9DCC8] bg-white p-1.5 shadow-[0_10px_24px_rgba(20,107,62,0.08)] scrollbar-hide sm:gap-2 sm:p-2">
            <select
              aria-label="ช่วงเวลาบันทึกสวน"
              value={timeFilter}
              onChange={e => setTimeMode(e.target.value as typeof timeFilter)}
              className="h-10 shrink-0 rounded-xl border border-[#B9DCC8] bg-[#F7FAF8] px-3 text-sm font-black text-[#146B3E] outline-none sm:hidden"
            >
              <option value="month">เดือน</option>
              <option value="year">ปี</option>
              <option value="all">ทั้งหมด</option>
            </select>
            <div className="hidden shrink-0 rounded-xl border border-[#B9DCC8] bg-[#F7FAF8] p-1 sm:flex">
              <button onClick={() => setTimeMode("month")} className={`rounded-lg px-2.5 py-1.5 text-sm font-black transition-all sm:px-3 ${timeFilter === "month" ? "bg-primary text-primary-foreground shadow-[0_8px_18px_rgba(20,107,62,0.18)]" : "text-[#146B3E] hover:bg-white"}`}>
                เดือน
              </button>
              <button onClick={() => setTimeMode("year")} className={`rounded-lg px-2.5 py-1.5 text-sm font-black transition-all sm:px-3 ${timeFilter === "year" ? "bg-primary text-primary-foreground shadow-[0_8px_18px_rgba(20,107,62,0.18)]" : "text-[#146B3E] hover:bg-white"}`}>
                ปี
              </button>
              <button onClick={() => setTimeMode("all")} className={`rounded-lg px-2.5 py-1.5 text-sm font-black transition-all sm:px-3 ${timeFilter === "all" ? "bg-primary text-primary-foreground shadow-[0_8px_18px_rgba(20,107,62,0.18)]" : "text-[#146B3E] hover:bg-white"}`}>
                ทั้งหมด
              </button>
            </div>

            <div className="flex min-h-10 shrink-0 items-center justify-between gap-0.5 rounded-xl bg-[#E7F3EC] px-0.5 text-[#146B3E] sm:min-w-44 sm:gap-1 sm:px-1">
              {timeFilter === "all" ? (
                <div className="flex w-full min-w-40 items-center justify-center gap-1.5 px-3 py-2 text-sm font-extrabold text-foreground sm:min-w-44">
                  <ListFilter size={15} className="text-[#146B3E]" />
                  ทั้งหมด
                </div>
              ) : (
                <>
                <button
                  aria-label={timeFilter === "month" ? "เดือนก่อน" : "ปีก่อน"}
                  onClick={() => timeFilter === "month" ? moveMonth(-1) : moveYear(-1)}
                  className="rounded-xl p-2 transition-all hover:bg-white hover:text-primary"
                >
                  <ChevronLeft size={18} />
                </button>
                {timeFilter === "month" ? (
                  <button
                    aria-expanded={isCalendarExpanded}
                    onClick={() => setIsCalendarExpanded(v => !v)}
                    className="flex min-w-20 items-center justify-center gap-1 rounded-xl px-1 py-2 text-sm font-extrabold text-foreground transition-all hover:bg-white sm:min-w-24 sm:px-2"
                  >
                    {timeLabel}
                    {isCalendarExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                ) : (
                  <span className="min-w-16 text-center text-sm font-extrabold text-foreground sm:min-w-20">{timeLabel}</span>
                )}
                <button
                  aria-label={timeFilter === "month" ? "เดือนถัดไป" : "ปีถัดไป"}
                  onClick={() => timeFilter === "month" ? moveMonth(1) : moveYear(1)}
                  className="rounded-xl p-2 transition-all hover:bg-white hover:text-primary"
                >
                  <ChevronRight size={18} />
                </button>
                </>
              )}
            </div>

            <span className="shrink-0 rounded-xl bg-[#E7F3EC] px-2 py-2 text-center text-xs font-bold text-[#527060]">{filtered.length} รายการ</span>
          </div>

          <div className="relative">
            <button 
              onClick={() => setShowExportMenu(v => !v)}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#B9DCC8] bg-white hover:bg-[#E7F3EC] active:scale-95 transition-all px-3 text-sm font-black text-[#146B3E] shadow-sm"
              title="ส่งออกรายงาน"
            >
              <Download size={16} /> <span className="hidden sm:inline">ส่งออก</span>
            </button>
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl bg-white p-1.5 shadow-xl border border-[#B9DCC8] z-50 text-gray-800 animate-slide-up">
                <button
                  onClick={() => {
                    exportOperationsToCSV([], filtered, (id) => id ? (data.plots.find(p => p.id === id)?.name ?? id) : "ไม่ระบุ")
                    setShowExportMenu(false)
                  }}
                  className="w-full text-left rounded-lg px-3 py-2 text-xs font-black hover:bg-[#E7F3EC] hover:text-[#146B3E] transition-all flex items-center gap-2"
                >
                  📊 ส่งออก Excel (CSV)
                </button>
                <button
                  onClick={() => {
                    onPrint?.({
                      type: "operations",
                      title: `รายงานสรุปกิจกรรมสวน (${timeLabel})`,
                      dateRange: timeLabel,
                      activities: filtered,
                      tasks: []
                    })
                    setShowExportMenu(false)
                  }}
                  className="w-full text-left rounded-lg px-3 py-2 text-xs font-black hover:bg-[#E7F3EC] hover:text-[#146B3E] transition-all flex items-center gap-2"
                >
                  🖨️ พิมพ์รายงาน (PDF)
                </button>
              </div>
            )}
          </div>

          <button onClick={() => { if(showForm) handleCancel(); else setShowForm(true); }} className="hidden min-h-12 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-base font-black text-primary-foreground shadow-[0_10px_24px_rgba(20,107,62,0.16)] transition-colors hover:bg-[#0F5A34] sm:flex">
            <Plus size={16} />{showForm ? "ยกเลิก" : "บันทึก"}
          </button>
        </div>
      </div>

      {timeFilter === "month" && isCalendarExpanded && (
        <div className="rounded-2xl border border-[#B9DCC8] bg-white p-4 shadow-[0_10px_24px_rgba(20,107,62,0.08)]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-base font-extrabold text-foreground">{MONTHS_TH[selectedMonth]} {selectedYear + 543}</span>
            <button
              onClick={() => setSelectedDay(null)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-black transition-all ${selectedDay ? "border-[#B9DCC8] bg-[#F7FAF8] text-[#146B3E] hover:bg-[#E7F3EC]" : "border-primary bg-primary text-primary-foreground"}`}
            >
              ทั้งเดือน
            </button>
          </div>
          <div className="mb-1 grid grid-cols-7 gap-1">
            {DAYS_TH.map(d => <div key={d} className="py-1 text-center text-xs font-black text-[#527060]">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const date = `${selectedYear}-${String(selectedMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
              const activityCount = activityCountByDate[date] ?? 0
              const isSelected = selectedDay === date
              const isToday = todayDate === date
              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(isSelected ? null : date)}
                  className={`relative flex h-11 flex-col items-center justify-center rounded-xl text-sm font-semibold transition-all ${isSelected ? "bg-primary text-primary-foreground shadow-md" : isToday ? "bg-primary/10 font-bold text-primary ring-1 ring-primary" : activityCount ? "bg-[#E7F3EC] text-foreground hover:bg-[#D8EEE2]" : "text-[#527060] hover:bg-[#E7F3EC] hover:text-foreground"}`}
                >
                  {day}
                  {activityCount > 0 && (
                    <span className={`absolute bottom-1 min-w-3 rounded-full px-1 text-[9px] font-black leading-3 ${isSelected ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground"}`}>
                      {activityCount}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}

      <p role="status" className={saved ? "text-sm font-bold text-primary" : "sr-only"}>{saved ? "บันทึกกิจกรรมเรียบร้อยแล้ว" : ""}</p>
      {showForm && (
        <form ref={formRef} noValidate onSubmit={e => { e.preventDefault(); handleSave() }} className="orchard-form scroll-mt-24 rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4 shadow-sm">
          <div>
            <h3 className="font-bold text-foreground text-base">{editingId ? "แก้ไขบันทึกสวน" : "บันทึกสวนใหม่"}</h3>
            <p className="mt-1 text-sm text-muted-foreground">แตะเลือกกิจกรรม แล้วเลือกวันที่และแปลงที่ทำงาน</p>
          </div>
          <fieldset className="space-y-2">
            <legend className="font-bold">ประเภทกิจกรรม</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(Object.keys(ACTIVITY_LABELS) as ActivityType[]).map(t => {
                const Icon = ACTIVITY_ICONS[t]
                return <button key={t} type="button" aria-pressed={form.activityType === t} onClick={() => set("activityType", t)} className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-left text-sm font-bold ${form.activityType === t ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground"}`}><Icon size={20} aria-hidden="true" className="shrink-0" />{ACTIVITY_LABELS[t]}</button>
              })}
            </div>
          </fieldset>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="activity-date" className="block font-bold">วันที่ *</label>
              <input id="activity-date" required type="date" value={form.date} onChange={e => set("date", e.target.value)} onInput={e => set("date", e.currentTarget.value)} aria-invalid={error?.field === "date"} aria-describedby={error?.field === "date" ? "activity-date-error" : undefined} className="rounded-xl border px-4 py-3 font-bold" />
              {error?.field === "date" && <FieldError id="activity-date-error">{error.message}</FieldError>}
            </div>
            <div className="space-y-1.5">
              <label htmlFor="activity-plotId" className="block font-bold">แปลง (ไม่บังคับ)</label>
              <select id="activity-plotId" value={form.plotId} onChange={e => set("plotId", e.target.value)} className="rounded-xl border px-4 py-3 font-bold">
                <option value="">ไม่ระบุแปลง</option>
                {data.plots.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="activity-description" className="block font-bold">รายละเอียด (ไม่บังคับ)</label>
            {suggestions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {suggestions.map(value => (
                  <button type="button" key={value} className="rounded-xl border border-border bg-muted px-3 py-2 text-sm font-bold hover:border-primary"
                    onClick={() => set("description", suggestions.includes(form.description) || !form.description.trim() ? value : `${form.description.trim()} ${value}`.slice(0, 500))}>
                    {value}
                  </button>
                ))}
              </div>
            )}
            <textarea id="activity-description" maxLength={500} value={form.description} onChange={e => set("description", e.target.value)} rows={3} aria-invalid={error?.field === "description"} aria-describedby={error?.field === "description" ? "activity-description-error" : undefined} className="resize-y rounded-xl border px-4 py-3" placeholder={form.activityType === "rain" ? "เช่น ฝนตกช่วงบ่าย 12 มม." : form.activityType === "water" ? "เช่น เปิดสปริงเกลอร์ 30 นาที" : "เช่น ชื่อปุ๋ย ปริมาณที่ใช้ หรือสิ่งที่พบในสวน"} />
            {error?.field === "description" && <FieldError id="activity-description-error">{error.message}</FieldError>}
          </div>
          <div className="orchard-form-actions">
            <button type="button" onClick={handleCancel} className="rounded-xl border border-border bg-background px-3 font-bold text-foreground">ยกเลิก</button>
            <button type="submit" className="rounded-xl bg-primary px-3 font-bold text-primary-foreground active:scale-[0.98]">{editingId ? "บันทึกการแก้ไข" : "บันทึกกิจกรรม"}</button>
          </div>
        </form>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1 whitespace-nowrap [&>button]:shrink-0 [&>button]:min-h-10">
        <button onClick={() => setFilter("all")} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-black border transition-all ${filter === "all" ? "bg-primary text-primary-foreground border-primary shadow-[0_8px_18px_rgba(20,107,62,0.18)]" : "border-[#B9DCC8] bg-white text-[#146B3E] hover:border-primary/50"}`}>
          <ListFilter size={14} /> ทั้งหมด
        </button>
        {(Object.keys(ACTIVITY_LABELS) as ActivityType[]).map(t => {
          const Icon = ACTIVITY_ICONS[t]
          const isActive = filter === t
          return (
            <button key={t} onClick={() => setFilter(t)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-black border transition-all ${isActive ? "bg-primary text-primary-foreground border-primary shadow-[0_8px_18px_rgba(20,107,62,0.18)]" : "border-[#B9DCC8] dark:border-[#31533D] bg-white dark:bg-[#14291E] text-[#146B3E] dark:text-[#72C08A] hover:border-primary/50"}`}>
              <Icon size={14} className={isActive ? "" : ACTIVITY_THEME[t].icon} /> {ACTIVITY_LABELS[t]}
            </button>
          )
        })}
      </div>

      {/* Activity List */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="bg-white dark:bg-[#14291E] rounded-2xl p-8 text-center border border-dashed border-[#B9DCC8] dark:border-[#31533D]">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E7F3EC] dark:bg-[#1D3A29] text-primary dark:text-[#72C08A]">
              <ClipboardList size={32} />
            </div>
            <p className="text-foreground font-bold">ยังไม่มีบันทึกสวนในรายการนี้</p>
            <p className="text-sm text-[#527060] dark:text-[#9CC4AC] mt-1">เริ่มบันทึกกิจกรรม เช่น ใส่ปุ๋ย รดน้ำ พ่นยา เพื่อติดตามการดูแลสวน</p>
            {!showForm && (
              <button onClick={() => setShowForm(true)} className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-black text-primary-foreground shadow-[0_10px_24px_rgba(20,107,62,0.16)] transition-all hover:bg-[#0F5A34] active:scale-95">
                <Plus size={16} /> เพิ่มบันทึกแรก
              </button>
            )}
          </div>
        ) : paginatedActivities.map(a => {
          const Icon = ACTIVITY_ICONS[a.activityType]
          const theme = ACTIVITY_THEME[a.activityType]
          return (
            <div key={a.id} className="relative flex items-start gap-3.5 overflow-hidden rounded-2xl border border-[#B9DCC8] dark:border-[#31533D] bg-white dark:bg-[#14291E] p-4 pl-5 shadow-[0_10px_24px_rgba(20,107,62,0.08)] transition-all group hover:border-primary/50 hover:-translate-y-0.5 transform-gpu">
              {/* color accent bar */}
              <span className={`absolute left-0 top-0 h-full w-1.5 ${theme.accent}`} />
              <div className={`orchard-icon size-11 ${theme.chip}`}>
                <Icon size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-base font-bold text-foreground">{ACTIVITY_LABELS[a.activityType]}</span>
                  <span className="text-xs font-bold text-primary dark:text-[#72C08A] bg-[#E7F3EC] dark:bg-[#1D3A29] px-2 py-0.5 rounded-full">{plotName(a.plotId)}</span>
                </div>
                {a.description && <p className="text-sm text-[#527060] dark:text-[#9CC4AC] leading-relaxed mb-2 whitespace-pre-wrap break-words">{a.description}</p>}
                <span className="text-xs font-medium text-[#527060] dark:text-[#9CC4AC] flex items-center gap-1">
                  <Clock size={12} /> {formatDate(a.date)}
                </span>
              </div>
              <div className="flex flex-col gap-1 shrink-0">
                <button aria-label="แก้ไข" onClick={() => handleEdit(a)} className="p-2 text-[#527060] dark:text-[#9CC4AC] hover:text-primary hover:bg-primary/10 rounded-xl transition-all">
                  <ClipboardList size={18} />
                </button>
                <button aria-label="ลบ" onClick={() => deleteActivity(a.id)} className="p-2 text-[#527060] dark:text-[#9CC4AC] hover:text-destructive hover:bg-destructive/10 rounded-xl transition-all">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Pagination Controls ── */}
      {totalItems > 20 && (
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#E7F3EC]/20 dark:bg-[#1D3A29]/10 rounded-2xl p-4 border border-[#B9DCC8]/30 dark:border-[#31533D]/25">
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
            <span>แสดง</span>
            <span className="text-foreground font-black">
              {Math.min(totalItems, (safeCurrentPage - 1) * effectiveItemsPerPage + 1)}-{Math.min(totalItems, safeCurrentPage * effectiveItemsPerPage)}
            </span>
            <span>จาก</span>
            <span className="text-foreground font-black">{totalItems} รายการ</span>

            <span className="mx-2 text-muted-foreground/35">|</span>

            <span>ต่อหน้า:</span>
            <select
              value={itemsPerPage}
              onChange={e => {
                const val = e.target.value
                setItemsPerPage(val === "all" ? "all" : Number(val))
                setCurrentPage(1)
              }}
              className="bg-white dark:bg-[#0B140F] border border-[#B9DCC8]/40 dark:border-[#31533D]/30 rounded-lg px-2 py-1 text-xs font-bold text-foreground focus:outline-none focus:ring-1 focus:ring-[#146B3E]/30"
            >
              <option value={20}>20</option>
              <option value={40}>40</option>
              <option value={80}>80</option>
              <option value="all">ทั้งหมด</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={safeCurrentPage === 1}
              className="p-2 bg-white dark:bg-[#0B140F] border border-[#B9DCC8]/40 dark:border-[#31533D]/30 rounded-xl text-muted-foreground hover:text-foreground hover:bg-[#E7F3EC] dark:hover:bg-[#1D3A29] disabled:opacity-40 disabled:hover:bg-transparent transition-all"
            >
              <ChevronLeft size={14} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(p => p === 1 || p === totalPages || Math.abs(p - safeCurrentPage) <= 1)
              .map((p, idx, arr) => {
                const showEllipsisBefore = idx > 0 && p - arr[idx - 1] > 1
                return (
                  <div key={p} className="flex items-center gap-1">
                    {showEllipsisBefore && <span className="text-xs text-muted-foreground/50 px-1">...</span>}
                    <button
                      onClick={() => setCurrentPage(p)}
                      className={`w-8 h-8 rounded-xl text-xs font-black transition-all ${
                        p === safeCurrentPage
                          ? "bg-[#146B3E] text-white dark:bg-[#72C08A] dark:text-[#0B1B12]"
                          : "bg-white dark:bg-[#0B140F] border border-[#B9DCC8]/40 dark:border-[#31533D]/30 text-muted-foreground hover:bg-[#E7F3EC] dark:hover:bg-[#1D3A29]"
                      }`}
                    >
                      {p}
                    </button>
                  </div>
                )
              })}

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={safeCurrentPage === totalPages}
              className="p-2 bg-white dark:bg-[#0B140F] border border-[#B9DCC8]/40 dark:border-[#31533D]/30 rounded-xl text-muted-foreground hover:text-foreground hover:bg-[#E7F3EC] dark:hover:bg-[#1D3A29] disabled:opacity-40 disabled:hover:bg-transparent transition-all"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
