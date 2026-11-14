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

function getDateForWeekdayInWeek(weekStartDate: string, weekdayIndex: number): string {
  // weekStartDate is Monday YYYY-MM-DD, weekdayIndex 0..4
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
      <section className="rounded-xl border border-[#E4E2DA] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1C1B18]">
              {SCHOOL_INFO.schoolName} {SCHOOL_INFO.className} Haftalık Ders Programı
            </h2>
            <p className="text-sm text-[#5C5850]">
              {SCHOOL_INFO.teacherName} · Herhangi bir güne veya derse tıklayarak o günün günlük planına geçebilirsiniz.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setImgError(false);
              setShowOriginalImage(true);
            }}
            className="flex items-center gap-2 rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-[#1C1B18] transition-colors hover:bg-[#F3F1EB]"
          >
            <ImageIcon className="h-4 w-4 text-[#166534]" />
            <span>Orijinal Program Görseli</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E4E2DA] bg-[#FAF9F6]">
                <th className="w-32 px-3 py-3 text-xs font-semibold uppercase tracking-wider text-[#5C5850]">
                  Ders Saati
                </th>
                {WEEKDAY_ORDER.map((wd, idx) => (
                  <th key={wd.key} className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => handleSelectWeekday(idx)}
                      className="text-left text-xs font-semibold uppercase tracking-wider text-[#166534] hover:underline"
                    >
                      {wd.label}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EEE6]">
              {[0, 1, 2, 3, 4, 5].map((slotIdx) => {
                const refSlot = WEEKLY_TIMETABLE.pazartesi[slotIdx];
                return (
                  <tr key={slotIdx} className="align-top">
                    <td className="px-3 py-3">
                      <p className="font-mono-tabular text-xs font-semibold text-[#1C1B18]">
                        {slotIdx === 4 ? '12.50-13.30*' : refSlot.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#5C5850]">
                        {slotIdx + 1}. Ders
                      </p>
                      {slotIdx === 4 && (
                        <p className="mt-0.5 text-[10px] text-[#9A3412]">
                          *Cuma: 12.20-13.00
                        </p>
                      )}
                    </td>

                    {WEEKDAY_ORDER.map((wd, wdIdx) => {
                      const slot = WEEKLY_TIMETABLE[wd.key as WeekdayKey][slotIdx];
                      const tone = SUBJECT_TONES[slot.subject];
                      return (
                        <td key={wd.key} className="p-2">
                          <button
                            type="button"
                            onClick={() => handleSelectWeekday(wdIdx)}
                            className="flex w-full flex-col rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] p-2.5 text-left transition-colors hover:border-[#166534] hover:bg-white"
                          >
                            <div className="flex items-center gap-1.5">
                              <span
                                className="h-2 w-2 shrink-0 rounded-full"
                                style={{ backgroundColor: tone.accent }}
                              />
                              <span className="text-xs font-semibold text-[#1C1B18]">
                                {slot.subject}
                              </span>
                            </div>
                            {slot.note && (
                              <span className="mt-0.5 text-[11px] font-medium text-[#B45309]">
                                {slot.note}
                              </span>
                            )}
                            {wd.key === 'cuma' && slotIdx === 4 && (
                              <span className="mt-0.5 font-mono-tabular text-[10px] text-[#5C5850]">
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
      <section className="rounded-xl border border-[#E4E2DA] bg-white p-5">
        <div className="mb-5 flex flex-col gap-3 border-b border-[#E4E2DA] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1C1B18]">
              2026–2027 Yıllık Plan Gezgini (37 Hafta)
            </h2>
            <p className="text-sm text-[#5C5850]">
              {selectedWeek.label} · {selectedWeek.dateRange}
              {selectedWeek.specialDays.length > 0
                ? ` · ${selectedWeek.specialDays.join(' · ')}`
                : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedWeekNo}
              onChange={(e) => setSelectedWeekNo(Number(e.target.value))}
              aria-label="Hafta seç"
              className="rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] px-3 py-2 text-sm font-medium text-[#1C1B18] focus:border-[#166534] focus:outline-none"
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
              className="flex items-center gap-1.5 rounded-lg bg-[#166534] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#14532D]"
            >
              <CalendarDays className="h-3.5 w-3.5" />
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
                className="rounded-xl border border-[#E4E2DA] bg-[#FAF9F6] p-4"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: tone.accent }}
                  />
                  <h3 className="text-sm font-semibold text-[#1C1B18]">{subj}</h3>
                </div>

                {entry ? (
                  <div className="mt-2 space-y-1.5">
                    <p className="text-xs font-medium text-[#5C5850]">{entry.unit}</p>
                    <p className="text-sm font-semibold text-[#166534]">{entry.topic}</p>
                    <p className="text-xs leading-relaxed text-[#423F39]">{entry.outcome}</p>
                    {entry.assessment && (
                      <p className="text-[11px] text-[#5C5850]">
                        <strong>Ölçme:</strong> {entry.assessment}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[#8A857B]">Bu hafta için kayıt yok.</p>
                )}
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
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#E4E2DA] bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#E4E2DA] pb-3">
              <h3 className="font-display text-lg font-semibold text-[#1C1B18]">
                Başiskele Kartonsan İlkokulu 3-A Orijinal Haftalık Ders Programı
              </h3>
              <button
                type="button"
                onClick={() => setShowOriginalImage(false)}
                className="rounded-lg p-1.5 text-[#5C5850] hover:bg-[#F3F1EB]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {imgError ? (
              <div className="rounded-xl border border-[#E4E2DA] bg-[#FAF9F6] p-8 text-center text-sm text-[#5C5850]">
                Görsel yüklenemedi. Yukarıdaki etkileşimli haftalık program tablosu orijinal programdaki tüm saat ve derslerle birebir aynıdır.
              </div>
            ) : (
              <img
                src="/assets/aistudio/Timetable_Weekly_Teacher_Planner__1__a30bd104.png"
                alt="Başiskele Kartonsan İlkokulu 3-A Sınıfı Haftalık Ders Programı"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="mx-auto max-h-[75vh] w-auto rounded-lg border border-[#E4E2DA] object-contain"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
