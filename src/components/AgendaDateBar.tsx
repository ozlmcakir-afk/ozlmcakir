import { useEffect, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Clock, Sparkles } from 'lucide-react';
import {
  findAcademicWeekForDate,
  findHolidayForDate,
  formatLocalDateISO,
  formatTurkishFullDate,
} from '../data/curriculum2026';
import {
  getLiveSlotStatus,
  getWeekdayKeyFromDate,
  SCHOOL_INFO,
  WEEKLY_TIMETABLE,
} from '../data/timetable';

interface AgendaDateBarProps {
  selectedDate: string;
  onChangeDate: (dateStr: string) => void;
}

export function shiftIsoDate(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return formatLocalDateISO(dt);
}

export function findNearestSchoolDate(fromDateStr: string): string {
  for (let i = 1; i <= 14; i++) {
    const candidate = shiftIsoDate(fromDateStr, i);
    const wd = getWeekdayKeyFromDate(candidate);
    const hol = findHolidayForDate(candidate);
    if (wd && !hol) return candidate;
  }
  for (let i = 1; i <= 14; i++) {
    const candidate = shiftIsoDate(fromDateStr, -i);
    const wd = getWeekdayKeyFromDate(candidate);
    const hol = findHolidayForDate(candidate);
    if (wd && !hol) return candidate;
  }
  return fromDateStr;
}

export function AgendaDateBar({ selectedDate, onChangeDate }: AgendaDateBarProps) {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const todayStr = formatLocalDateISO(now);
  const isToday = selectedDate === todayStr;

  const clockStr = new Intl.DateTimeFormat('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);

  const fullTurkishDate = formatTurkishFullDate(selectedDate);
  const weekday = getWeekdayKeyFromDate(selectedDate);
  const holiday = findHolidayForDate(selectedDate);
  const academicWeek = findAcademicWeekForDate(selectedDate);
  const isNonSchoolDay = !weekday || Boolean(holiday);

  const liveStatus = isToday && !holiday ? getLiveSlotStatus(now, weekday) : null;
  let liveLessonLabel: string | null = null;
  if (liveStatus && weekday) {
    const slots = WEEKLY_TIMETABLE[weekday];
    if (liveStatus.activeSlotId) {
      const slot = slots.find((s) => s.id === liveStatus.activeSlotId);
      if (slot) {
        liveLessonLabel = `Şu an: ${slot.slotIndex}. Ders · ${slot.subject} (${slot.label})`;
      }
    } else if (liveStatus.activeBreakAfterSlotId) {
      const slot = slots.find((s) => s.id === liveStatus.activeBreakAfterSlotId);
      const nextText = liveStatus.nextSlot ? ` · Sıradaki: ${liveStatus.nextSlot.subject}` : '';
      liveLessonLabel = `Şu an: ${slot?.breakAfter?.label ?? 'Teneffüs'}${nextText}`;
    } else if (liveStatus.nextSlot) {
      liveLessonLabel = `Sıradaki ders: ${liveStatus.nextSlot.subject} (${liveStatus.nextSlot.label})`;
    }
  }

  return (
    <section className="border-b border-[#E5E0D5] bg-gradient-to-r from-[#FFFBEB] via-[#F0FDF4] to-[#EFF6FF]">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Date, Live Clock & School Identity */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          <div className="inline-flex w-fit items-center gap-2.5 rounded-xl bg-[#0D9488] px-4 py-2.5 text-white shadow-sm">
            <Clock className="h-5 w-5 text-[#CCFBF1]" />
            <span
              className="font-mono-tabular text-2xl font-bold tracking-tight sm:text-3xl"
              aria-label="Güncel saat"
            >
              {clockStr}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <h1 className="font-display text-xl font-bold text-[#1C1B18] sm:text-2xl">
                {fullTurkishDate}
              </h1>
              {isToday && (
                <span className="text-xs font-bold uppercase tracking-wider text-[#16A34A]">
                  Bugün
                </span>
              )}
            </div>

            <p className="mt-0.5 text-sm font-medium text-[#524E46]">
              {SCHOOL_INFO.schoolName} {SCHOOL_INFO.className} · {SCHOOL_INFO.teacherName}
              {holiday
                ? ` · ${holiday.title}`
                : academicWeek
                  ? ` · ${academicWeek.label} (${academicWeek.dateRange})`
                  : ''}
              {academicWeek && academicWeek.specialDays.length > 0 && !holiday
                ? ` · ${academicWeek.specialDays[0]}`
                : ''}
            </p>

            {liveLessonLabel && (
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#0F766E]">
                <Sparkles className="h-4 w-4 text-[#D97706]" />
                <span>{liveLessonLabel}</span>
              </p>
            )}
          </div>
        </div>

        {/* Date Navigation Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {isNonSchoolDay && (
            <button
              type="button"
              onClick={() => onChangeDate(findNearestSchoolDate(selectedDate))}
              className="rounded-lg border border-[#86EFAC] bg-[#DCFCE7] px-3 py-2 text-xs font-bold text-[#166534] transition-colors hover:bg-[#BBF7D0]"
            >
              Okul Gününe Geç
            </button>
          )}

          <div className="flex items-center rounded-lg border border-[#D8D3C6] bg-white shadow-xs">
            <button
              type="button"
              onClick={() => onChangeDate(shiftIsoDate(selectedDate, -1))}
              className="flex items-center gap-1 border-r border-[#E5E0D5] px-2.5 py-2 text-sm font-medium text-[#524E46] transition-colors hover:bg-[#FEF3C7] hover:text-[#1C1B18]"
              title="Önceki Gün"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Önceki</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeDate(todayStr)}
              className={`px-3 py-2 text-sm font-semibold transition-colors ${
                isToday
                  ? 'bg-[#DCFCE7] text-[#166534]'
                  : 'text-[#1C1B18] hover:bg-[#F3F0E8]'
              }`}
            >
              Bugün
            </button>

            <button
              type="button"
              onClick={() => onChangeDate(shiftIsoDate(selectedDate, 1))}
              className="flex items-center gap-1 border-l border-[#E5E0D5] px-2.5 py-2 text-sm font-medium text-[#524E46] transition-colors hover:bg-[#DBEAFE] hover:text-[#1C1B18]"
              title="Sonraki Gün"
            >
              <span className="hidden sm:inline">Sonraki</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <label className="relative flex items-center rounded-lg border border-[#D8D3C6] bg-white px-2.5 py-1.5 text-sm text-[#1C1B18] shadow-xs focus-within:border-[#2563EB]">
            <Calendar className="mr-2 h-4 w-4 shrink-0 text-[#2563EB]" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) onChangeDate(e.target.value);
              }}
              aria-label="Tarih seç"
              className="font-mono-tabular bg-transparent text-sm text-[#1C1B18] focus:outline-none"
            />
          </label>
        </div>
      </div>
    </section>
  );
}
