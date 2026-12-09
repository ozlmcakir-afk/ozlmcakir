import { useMemo, useState } from 'react';
import { CalendarDays, Image as ImageIcon, X } from 'lucide-react';
import {
  ACADEMIC_WEEKS,
  findAcademicWeekForDate,
} from '../data/curriculum2026';
import {
  SCHOOL_INFO,
  SUBJECT_TONES,
  WEEKDAY_ORDER,
  WEEKLY_TIMETABLE,
} from '../data/timetable';
import { SubjectName, WeekdayKey } from '../types/agenda';

interface WeeklyTimetableViewProps {
  selectedDate: string;
  onJumpToDate: (dateStr: string) => void;
}

const CORE_CURRICULUM_SUBJECTS: SubjectName[] = [
  'Türkçe',
  'Matematik',
  'Hayat Bilgisi',
  'Fen Bilimleri',
  'Görsel Sanatlar',
  'Müzik',
];

const WEEKDAY_HEADER_COLORS = [
  { bg: '#FFE4E6', text: '#9F1239' },
  { bg: '#DBEAFE', text: '#1E40AF' },
  { bg: '#DCFCE7', text: '#166534' },
  { bg: '#FEF3C7', text: '#92400E' },
  { bg: '#F3E8FF', text: '#6B21A8' },
];

function getDateForWeekdayInWeek(weekStartDate: string, weekdayIndex: number): string {
  const [y, m, d] = weekStartDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d + weekdayIndex);
  const yr = dt.getFullYear();
  const mo = String(dt.getMonth() + 1).padStart(2, '0');
  const dy = String(dt.getDate()).padStart(2, '0');
  return `${yr}-${mo}-${dy}`;
}

export function WeeklyTimetableView({
  selectedDate,
  onJumpToDate,
}: WeeklyTimetableViewProps) {
  const initialWeek = findAcademicWeekForDate(selectedDate)?.weekNumber ?? 9;
  const [selectedWeekNo, setSelectedWeekNo] = useState<number>(initialWeek);
  const [mobileDayIdx, setMobileDayIdx] = useState<number>(0);
  const [showOriginalImage, setShowOriginalImage] = useState(false);
  const [imgError, setImgError] = useState(false);

  const selectedWeek = useMemo(
    () =>
      ACADEMIC_WEEKS.find((w) => w.weekNumber === selectedWeekNo) ??
      ACADEMIC_WEEKS[0],
    [selectedWeekNo]
  );

  const handleSelectWeekday = (weekdayIndex: number) => {
    const targetDate = getDateForWeekdayInWeek(selectedWeek.startDate, weekdayIndex);
    onJumpToDate(targetDate);
  };

  return (
    <div className="space-y-8">
      {/* Weekly Timetable Grid */}
      <section className="rounded-2xl border border-[#BFDBFE] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1C1B18]">
              {SCHOOL_INFO.schoolName} {SCHOOL_INFO.className} Haftalık Ders Programı
            </h2>
            <p className="text-sm text-[#524E46]">
              {SCHOOL_INFO.teacherName} · Herhangi bir güne veya derse tıklayarak o günün günlük planına geçebilirsiniz.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setImgError(false);
              setShowOriginalImage(true);
            }}
            className="flex items-center gap-2 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-2 text-xs font-bold text-[#1E40AF] transition-colors hover:bg-[#DBEAFE]"
          >
            <ImageIcon className="h-4 w-4" />
            <span>Orijinal Program Görseli</span>
          </button>
        </div>

        {/* Mobile Day-by-Day Vertical Schedule (< md) */}
        <div className="md:hidden">
          <div className="grid grid-cols-5 gap-1 rounded-xl border border-[#E5E0D5] bg-[#FAF8F3] p-1">
            {WEEKDAY_ORDER.map((wd, idx) => {
              const hdr = WEEKDAY_HEADER_COLORS[idx % WEEKDAY_HEADER_COLORS.length];
              const isSelected = mobileDayIdx === idx;
              return (
                <button
                  key={wd.key}
                  type="button"
                  onClick={() => setMobileDayIdx(idx)}
                  className="min-h-[42px] rounded-lg px-1 py-2 text-xs font-bold transition-colors"
                  style={
                    isSelected
                      ? { backgroundColor: hdr.bg, color: hdr.text }
                      : { color: '#524E46' }
                  }
                >
                  {wd.shortLabel}
                </button>
              );
            })}
          </div>

          <div className="mt-3 space-y-2.5">
            {WEEKLY_TIMETABLE[WEEKDAY_ORDER[mobileDayIdx].key].map((slot) => {
              const tone = SUBJECT_TONES[slot.subject];
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => handleSelectWeekday(mobileDayIdx)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left"
                  style={{
                    backgroundColor: tone.softBg,
                    borderColor: tone.border,
                  }}
                >
                  <div className="min-w-0">
                    <p className="font-mono-tabular text-xs font-bold" style={{ color: tone.text }}>
                      {slot.slotIndex}. Ders · {slot.label}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#1C1B18]">{slot.subject}</p>
                    {slot.note && (
                      <p className="text-xs font-semibold text-[#92400E]">{slot.note}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs font-bold" style={{ color: tone.text }}>
                    Plana Git →
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop & Tablet Weekly Matrix (>= md) */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E5E0D5]">
                <th className="w-32 bg-[#FAF8F3] px-3 py-3 text-xs font-bold uppercase tracking-wider text-[#524E46]">
                  Ders Saati
                </th>
                {WEEKDAY_ORDER.map((wd, idx) => {
                  const hdr = WEEKDAY_HEADER_COLORS[idx % WEEKDAY_HEADER_COLORS.length];
                  return (
                    <th key={wd.key} className="px-2 py-2.5" style={{ backgroundColor: hdr.bg }}>
                      <button
                        type="button"
                        onClick={() => handleSelectWeekday(idx)}
                        className="w-full text-left text-xs font-bold uppercase tracking-wider hover:underline"
                        style={{ color: hdr.text }}
                      >
                        {wd.label}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE3]">
              {[0, 1, 2, 3, 4, 5].map((slotIdx) => {
                const refSlot = WEEKLY_TIMETABLE.pazartesi[slotIdx];
                return (
                  <tr key={slotIdx} className="align-top">
                    <td className="bg-[#FAF8F3]/60 px-3 py-3">
                      <p className="font-mono-tabular text-xs font-bold text-[#1C1B18]">
                        {slotIdx === 4 ? '12.50-13.30*' : refSlot.label}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#524E46]">
                        {slotIdx + 1}. Ders
                      </p>
                      {slotIdx === 4 && (
                        <p className="mt-0.5 text-[10px] font-semibold text-[#9A3412]">
                          *Cuma: 12.20-13.00
                        </p>
                      )}
                    </td>

                    {WEEKDAY_ORDER.map((wd, wdIdx) => {
                      const slot = WEEKLY_TIMETABLE[wd.key as WeekdayKey][slotIdx];
                      const tone = SUBJECT_TONES[slot.subject];
                      return (
                        <td key={wd.key} className="p-1.5">
                          <button
                            type="button"
                            onClick={() => handleSelectWeekday(wdIdx)}
                            className="flex w-full flex-col rounded-xl border p-2.5 text-left transition-transform hover:-translate-y-0.5"
                            style={{
                              backgroundColor: tone.softBg,
                              borderColor: tone.border,
                            }}
                          >
                            <span
                              className="text-xs font-bold"
                              style={{ color: tone.text }}
                            >
                              {slot.subject}
                            </span>
                            {slot.note && (
                              <span className="mt-0.5 text-[11px] font-semibold text-[#92400E]">
                                {slot.note}
                              </span>
                            )}
                            {wd.key === 'cuma' && slotIdx === 4 && (
                              <span className="mt-0.5 font-mono-tabular text-[10px] font-medium text-[#524E46]">
                                12.20-13.00 · Öğle 13.00-13.40
                              </span>
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 37-Week Annual Curriculum Explorer */}
      <section className="rounded-2xl border border-[#E5E0D5] bg-white p-5">
        <div className="mb-5 flex flex-col gap-3 border-b border-[#E5E0D5] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1C1B18]">
              2026–2027 Yıllık Plan Gezgini (37 Hafta)
            </h2>
            <p className="text-sm font-medium text-[#524E46]">
              {selectedWeek.label} · {selectedWeek.dateRange}
              {selectedWeek.specialDays.length > 0
                ? ` · ${selectedWeek.specialDays.join(' · ')}`
                : ''}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <select
              value={selectedWeekNo}
              onChange={(e) => setSelectedWeekNo(Number(e.target.value))}
              aria-label="Hafta seç"
              className="min-h-[44px] w-full rounded-lg border border-[#D8D3C6] bg-[#FAF8F3] px-3 py-2 text-sm font-semibold text-[#1C1B18] focus:border-[#2563EB] focus:outline-none sm:w-auto"
            >
              {ACADEMIC_WEEKS.map((w) => (
                <option key={w.weekNumber} value={w.weekNumber}>
                  {w.label} ({w.dateRange})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onJumpToDate(selectedWeek.startDate)}
              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8] sm:w-auto"
            >
              <CalendarDays className="h-4 w-4" />
              <span>Bu Haftanın Planına Git</span>
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CORE_CURRICULUM_SUBJECTS.map((subj) => {
            const entry = selectedWeek.subjects[subj];
            const tone = SUBJECT_TONES[subj];
            return (
              <div
                key={subj}
                className="overflow-hidden rounded-2xl border bg-white"
                style={{ borderColor: tone.border }}
              >
                <div
                  className="border-b px-4 py-2.5"
                  style={{ backgroundColor: tone.headerBg, borderColor: tone.border }}
                >
                  <h3 className="text-sm font-bold" style={{ color: tone.text }}>
                    {subj}
                  </h3>
                </div>

                <div className="p-4" style={{ backgroundColor: `${tone.softBg}66` }}>
                  {entry ? (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-[#524E46]">{entry.unit}</p>
                      <p className="text-sm font-bold" style={{ color: tone.text }}>
                        {entry.topic}
                      </p>
                      <p className="text-xs leading-relaxed text-[#423F39]">{entry.outcome}</p>
                      {entry.assessment && (
                        <p className="text-[11px] text-[#524E46]">
                          <strong>Ölçme:</strong> {entry.assessment}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-[#8A857B]">Bu hafta için kayıt yok.</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Original Timetable Image Modal */}
      {showOriginalImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Orijinal Haftalık Ders Programı"
        >
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#E5E0D5] pb-3">
              <h3 className="font-display text-lg font-bold text-[#1C1B18]">
                Başiskele Kartonsan İlkokulu 3-A Orijinal Haftalık Ders Programı
              </h3>
              <button
                type="button"
                onClick={() => setShowOriginalImage(false)}
                className="rounded-lg p-1.5 text-[#524E46] hover:bg-[#F3F0E8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {imgError ? (
              <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF8F3] p-8 text-center text-sm text-[#524E46]">
                Görsel yüklenemedi. Yukarıdaki etkileşimli haftalık program tablosu orijinal programdaki tüm saat ve derslerle birebir aynıdır.
              </div>
            ) : (
              <img
                src="/assets/aistudio/Timetable_Weekly_Teacher_Planner__1__a30bd104.png"
                alt="Başiskele Kartonsan İlkokulu 3-A Sınıfı Haftalık Ders Programı"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="mx-auto max-h-[75vh] w-auto rounded-lg border border-[#E5E0D5] object-contain"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
