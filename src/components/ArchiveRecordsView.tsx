import { useMemo, useState } from 'react';
import {
  Archive,
  BookOpen,
  Calendar,
  CheckSquare,
  Download,
  FileSpreadsheet,
  Square,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  BEHAVIOR_EMOJI_LEVELS,
  findAcademicWeekForDate,
  findHolidayForDate,
  formatLocalDateISO,
  formatTurkishFullDate,
} from '../data/curriculum2026';
import { getWeekdayKeyFromDate, WEEKLY_TIMETABLE } from '../data/timetable';
import { DailyPlanData, Student, StudentPerformance } from '../types/agenda';

interface ArchiveRecordsViewProps {
  initialDate: string;
  dailyPlans: Record<string, DailyPlanData>;
  students: Student[];
  performances: Record<string, StudentPerformance>;
  onOpenInDailyPlanner: (dateStr: string) => void;
}

function getEmojiLevel(score: number) {
  const clamped = Math.max(1, Math.min(5, Math.round(score || 5)));
  return (
    BEHAVIOR_EMOJI_LEVELS.find((l) => l.score === clamped) ??
    BEHAVIOR_EMOJI_LEVELS[4]
  );
}

function formatAttendanceLabel(att: StudentPerformance['attendance']): string {
  if (att === 'geldi') return 'Geldi';
  if (att === 'gec') return 'Geç Geldi';
  return 'Gelmedi (Yok)';
}

function formatHomeworkLabel(hw: StudentPerformance['homework']): string {
  if (hw === 'tam') return 'Tam';
  if (hw === 'eksik') return 'Eksik';
  return 'Yapmadı (Yok)';
}

function downloadCsvFile(filename: string, headers: string[], rows: string[][]) {
  const csvContent =
    '\uFEFF' +
    [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(';'))
      .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function ArchiveRecordsView({
  initialDate,
  dailyPlans,
  students,
  performances,
  onOpenInDailyPlanner,
}: ArchiveRecordsViewProps) {
  const [archiveDate, setArchiveDate] = useState<string>(initialDate);
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'absent' | 'homework_issue' | 'noted'>(
    'all'
  );

  const studentMap = useMemo(() => {
    const map = new Map<string, Student>();
    for (const s of students) {
      map.set(s.id, s);
    }
    return map;
  }, [students]);

  const allPerformanceList = useMemo(() => Object.values(performances), [performances]);

  // Build chronological summary list of all dates that have recorded data
  const recordedDates = useMemo(() => {
    const dateSet = new Set<string>();
    const perfsByDate = new Map<string, StudentPerformance[]>();

    for (const p of allPerformanceList) {
      if (!p.date) continue;
      dateSet.add(p.date);
      const arr = perfsByDate.get(p.date) ?? [];
      arr.push(p);
      perfsByDate.set(p.date, arr);
    }

    for (const [date, plan] of Object.entries(dailyPlans)) {
      const hasContent =
        Boolean(plan.generalNote.trim()) ||
        Boolean(plan.homeworkNote.trim()) ||
        Boolean(plan.parentNote.trim()) ||
        plan.completedSlots.length > 0 ||
        plan.tasks.length > 0 ||
        Object.values(plan.lessonNotes ?? {}).some((n) => n.trim().length > 0);
      if (hasContent) {
        dateSet.add(date);
      }
    }

    return Array.from(dateSet)
      .sort((a, b) => b.localeCompare(a))
      .map((date) => {
        const dayPerfs = perfsByDate.get(date) ?? [];
        const plan = dailyPlans[date];
        const present = dayPerfs.filter(
          (p) => p.attendance === 'geldi' || p.attendance === 'gec'
        ).length;
        const absent = dayPerfs.filter((p) => p.attendance === 'yok').length;
        const completedLessons = plan?.completedSlots.length ?? 0;
        const hasNotes = Boolean(
          plan &&
            (plan.generalNote.trim() ||
              plan.homeworkNote.trim() ||
              plan.parentNote.trim() ||
              plan.tasks.length > 0 ||
              Object.values(plan.lessonNotes ?? {}).some((n) => n.trim().length > 0))
        );
        return {
          date,
          label: formatTurkishFullDate(date),
          totalRecords: dayPerfs.length,
          present,
          absent,
          completedLessons,
          hasNotes,
        };
      });
  }, [allPerformanceList, dailyPlans]);

  // Performances for selected archiveDate
  const dayPerformances = useMemo(() => {
    return allPerformanceList
      .filter((p) => p.date === archiveDate)
      .sort((a, b) => {
        const sa = studentMap.get(a.studentId)?.studentNo ?? 9999;
        const sb = studentMap.get(b.studentId)?.studentNo ?? 9999;
        if (sa !== sb) return sa - sb;
        return a.subject.localeCompare(b.subject, 'tr');
      });
  }, [allPerformanceList, archiveDate, studentMap]);

  const daySubjects = useMemo(() => {
    const set = new Set<string>();
    for (const p of dayPerformances) {
      set.add(p.subject);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'tr'));
  }, [dayPerformances]);

  const effectiveSubjectFilter =
    subjectFilter !== 'all' && !daySubjects.includes(subjectFilter) ? 'all' : subjectFilter;

  const filteredDayPerformances = useMemo(() => {
    return dayPerformances.filter((p) => {
      if (effectiveSubjectFilter !== 'all' && p.subject !== effectiveSubjectFilter) return false;
      if (statusFilter === 'absent' && p.attendance !== 'yok') return false;
      if (
        statusFilter === 'homework_issue' &&
        (p.attendance === 'yok' || p.homework === 'tam')
      ) {
        return false;
      }
      if (
        statusFilter === 'noted' &&
        (p.attendance === 'yok' || (!p.note.trim() && !p.behaviorTag.trim()))
      ) {
        return false;
      }
      return true;
    });
  }, [dayPerformances, effectiveSubjectFilter, statusFilter]);

  const dayPlan = dailyPlans[archiveDate];
  const dayWeekday = getWeekdayKeyFromDate(archiveDate);
  const dayHoliday = findHolidayForDate(archiveDate);
  const dayAcademicWeek = findAcademicWeekForDate(archiveDate);
  const daySlots = dayWeekday ? WEEKLY_TIMETABLE[dayWeekday] : [];

  // Summary metrics for selected archiveDate
  const daySummary = useMemo(() => {
    const scope =
      effectiveSubjectFilter === 'all'
        ? dayPerformances
        : dayPerformances.filter((p) => p.subject === effectiveSubjectFilter);

    let presentCount = 0;
    let lateCount = 0;
    let absentCount = 0;
    let fullHw = 0;
    let missingHw = 0;
    let scoreSum = 0;
    let scoredCount = 0;

    for (const p of scope) {
      if (p.attendance === 'geldi') presentCount++;
      else if (p.attendance === 'gec') lateCount++;
      else if (p.attendance === 'yok') absentCount++;

      if (p.attendance !== 'yok') {
        scoreSum += p.score;
        scoredCount++;
        if (p.homework === 'tam') fullHw++;
        else missingHw++;
      }
    }

    const avgNumeric = scoredCount > 0 ? scoreSum / scoredCount : null;
    return {
      total: scope.length,
      presentCount,
      lateCount,
      absentCount,
      fullHw,
      missingHw,
      avgScore: avgNumeric !== null ? avgNumeric.toFixed(1) : '—',
      avgEmoji: avgNumeric !== null ? getEmojiLevel(avgNumeric) : null,
      completedLessons: dayPlan?.completedSlots.length ?? 0,
      totalLessons: daySlots.length,
    };
  }, [dayPerformances, effectiveSubjectFilter, dayPlan, daySlots.length]);

  // 1-Click Export: Selected Day CSV
  const handleExportDayCsv = () => {
    const headers = [
      'Tarih',
      'Gün',
      'Ders / Alan',
      'Okul No',
      'Öğrenci Adı Soyadı',
      'Yoklama',
      'Davranış Puanı',
      'Davranış Derecesi',
      'Ödev Durumu',
      'Maarif Davranış Rozeti',
      'Öğretmen Notu',
      'Günün Genel Notu',
      'Verilen Ödev Notu',
      'Veli / Zümre Notu',
    ];

    const fullDate = formatTurkishFullDate(archiveDate);
    const gNote = (dayPlan?.generalNote ?? '').replace(/[\r\n;]+/g, ' ');
    const hwNote = (dayPlan?.homeworkNote ?? '').replace(/[\r\n;]+/g, ' ');
    const pNote = (dayPlan?.parentNote ?? '').replace(/[\r\n;]+/g, ' ');

    const rows: string[][] =
      filteredDayPerformances.length > 0
        ? filteredDayPerformances.map((p) => {
            const stu = studentMap.get(p.studentId);
            const isAbsent = p.attendance === 'yok';
            const lvl = isAbsent ? null : getEmojiLevel(p.score);
            return [
              archiveDate,
              fullDate,
              p.subject,
              String(stu?.studentNo ?? ''),
              stu?.fullName ?? p.studentId,
              formatAttendanceLabel(p.attendance),
              isAbsent ? '' : String(p.score),
              lvl ? `${lvl.emoji} ${lvl.label}` : 'Pasif (Gelmedi)',
              isAbsent ? '' : formatHomeworkLabel(p.homework),
              isAbsent ? '' : p.behaviorTag,
              isAbsent ? '' : p.note.replace(/[\r\n;]+/g, ' '),
              gNote,
              hwNote,
              pNote,
            ];
          })
        : [
            [
              archiveDate,
              fullDate,
              'Günlük Ajanda Özeti',
              '',
              '',
              '',
              '',
              '',
              '',
              '',
              '',
              gNote,
              hwNote,
              pNote,
            ],
          ];

    downloadCsvFile(`3A_Kayit_${archiveDate}.csv`, headers, rows);
  };

  // 1-Click Export: Full Period Archive CSV (All recorded dates)
  const handleExportAllArchiveCsv = () => {
    const headers = [
      'Tarih',
      'Gün',
      'Ders / Alan',
      'Okul No',
      'Öğrenci Adı Soyadı',
      'Yoklama',
      'Davranış Puanı',
      'Davranış Derecesi',
      'Ödev Durumu',
      'Maarif Davranış Rozeti',
      'Öğretmen Gözlem Notu',
      'Günün Genel Notu',
      'Verilen Ödev Notu',
      'Veli / Zümre Notu',
    ];

    const perfsByDate = new Map<string, StudentPerformance[]>();
    for (const p of allPerformanceList) {
      if (!p.date) continue;
      const list = perfsByDate.get(p.date) ?? [];
      list.push(p);
      perfsByDate.set(p.date, list);
    }

    const allDatesAsc = Array.from(
      new Set([...perfsByDate.keys(), ...Object.keys(dailyPlans)])
    ).sort((a, b) => a.localeCompare(b));

    const rows: string[][] = [];

    for (const date of allDatesAsc) {
      const plan = dailyPlans[date];
      const fullDate = formatTurkishFullDate(date);
      const gNote = (plan?.generalNote ?? '').replace(/[\r\n;]+/g, ' ');
      const hwNote = (plan?.homeworkNote ?? '').replace(/[\r\n;]+/g, ' ');
      const pNote = (plan?.parentNote ?? '').replace(/[\r\n;]+/g, ' ');

      const list = (perfsByDate.get(date) ?? []).sort((a, b) => {
        const sa = studentMap.get(a.studentId)?.studentNo ?? 9999;
        const sb = studentMap.get(b.studentId)?.studentNo ?? 9999;
        if (sa !== sb) return sa - sb;
        return a.subject.localeCompare(b.subject, 'tr');
      });

      if (list.length > 0) {
        for (const p of list) {
          const stu = studentMap.get(p.studentId);
          const isAbsent = p.attendance === 'yok';
          const lvl = isAbsent ? null : getEmojiLevel(p.score);
          rows.push([
            date,
            fullDate,
            p.subject,
            String(stu?.studentNo ?? ''),
            stu?.fullName ?? p.studentId,
            formatAttendanceLabel(p.attendance),
            isAbsent ? '' : String(p.score),
            lvl ? `${lvl.emoji} ${lvl.label}` : 'Pasif (Gelmedi)',
            isAbsent ? '' : formatHomeworkLabel(p.homework),
            isAbsent ? '' : p.behaviorTag,
            isAbsent ? '' : p.note.replace(/[\r\n;]+/g, ' '),
            gNote,
            hwNote,
            pNote,
          ]);
        }
      } else if (gNote || hwNote || pNote || (plan?.tasks.length ?? 0) > 0) {
        rows.push([
          date,
          fullDate,
          'Günlük Ajanda Özeti',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          gNote,
          hwNote,
          pNote,
        ]);
      }
    }

    const todayStr = formatLocalDateISO(new Date());
    downloadCsvFile(`3A_Tum_Kayitlar_Arsiv_${todayStr}.csv`, headers, rows);
  };

  const hasPlanDetails = Boolean(
    dayPlan &&
      (dayPlan.generalNote.trim() ||
        dayPlan.homeworkNote.trim() ||
        dayPlan.parentNote.trim() ||
        dayPlan.tasks.length > 0 ||
        dayPlan.completedSlots.length > 0 ||
        Object.values(dayPlan.lessonNotes ?? {}).some((n) => n.trim().length > 0))
  );

  return (
    <div className="space-y-5">
      {/* Archive Header & 1-Click Excel/CSV Export Controls */}
      <section className="rounded-2xl border border-[#BAE6FD] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Archive className="h-5 w-5 text-[#0284C7]" />
              <h1 className="font-display text-xl font-bold text-[#1C1B18] sm:text-2xl">
                Geçmiş Kayıtlar & Arşiv
              </h1>
            </div>
            <p className="mt-1 text-sm text-[#524E46]">
              Geçmiş günlere ait yoklama, ödev, davranış değerlendirmeleri ve günlük ajanda notlarını inceleyin veya Excel (CSV) olarak indirin.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={handleExportAllArchiveCsv}
              className="flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0369A1] sm:text-sm"
            >
              <FileSpreadsheet className="h-4 w-4 shrink-0" />
              <span>Tüm Kayıtları Excel (CSV) İndir</span>
            </button>

            <button
              type="button"
              onClick={handleExportDayCsv}
              className="flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-4 py-2.5 text-xs font-bold text-[#0369A1] transition-colors hover:bg-[#E0F2FE] sm:text-sm"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>Seçili Günü CSV İndir</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Layout: Date Selector Sidebar + Day Detail Archive */}
      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        {/* LEFT SIDEBAR: Calendar Picker + Recorded Dates List */}
        <aside className="space-y-4">
          <section className="rounded-2xl border border-[#E5E0D5] bg-white p-4">
            <label
              htmlFor="archive-date-picker"
              className="block text-xs font-bold text-[#524E46]"
            >
              Takvimden Tarih Seçin
            </label>
            <div className="mt-2 flex items-center rounded-xl border border-[#D8D3C6] bg-[#FAF8F3] px-3 py-2 focus-within:border-[#0284C7] focus-within:bg-white">
              <Calendar className="mr-2.5 h-4 w-4 shrink-0 text-[#0284C7]" />
              <input
                id="archive-date-picker"
                type="date"
                value={archiveDate}
                onChange={(e) => {
                  if (e.target.value) setArchiveDate(e.target.value);
                }}
                className="font-mono-tabular min-h-[30px] w-full bg-transparent text-sm font-semibold text-[#1C1B18] focus:outline-none"
              />
            </div>

            <div className="mt-4 border-t border-[#F0ECE3] pt-4">
              <div className="mb-2.5 flex items-center justify-between text-xs">
                <span className="font-bold text-[#1C1B18]">Kayıt Bulunan Günler</span>
                <span className="font-mono-tabular font-semibold text-[#524E46]">
                  {recordedDates.length} gün
                </span>
              </div>

              {recordedDates.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#D8D3C6] bg-[#FAF8F3] p-4 text-center text-xs text-[#524E46]">
                  Henüz arşivlenmiş yoklama veya günlük plan kaydı bulunmuyor.
                </p>
              ) : (
                <div className="max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
                  {recordedDates.map((item) => {
                    const isSelected = item.date === archiveDate;
                    return (
                      <button
                        key={item.date}
                        type="button"
                        onClick={() => setArchiveDate(item.date)}
                        className={`flex min-h-[48px] w-full flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-colors ${
                          isSelected
                            ? 'border-[#0284C7] bg-[#F0F9FF]'
                            : 'border-[#E5E0D5] bg-[#FAF8F3]/70 hover:bg-[#FAF8F3]'
                        }`}
                      >
                        <span
                          className={`text-xs font-bold ${
                            isSelected ? 'text-[#0369A1]' : 'text-[#1C1B18]'
                          }`}
                        >
                          {item.label}
                        </span>
                        <span className="font-mono-tabular mt-0.5 text-[11px] text-[#524E46]">
                          {item.totalRecords > 0
                            ? `${item.present} Geldi · ${item.absent} Yok`
                            : 'Yoklama kaydı yok'}
                          {item.completedLessons > 0 ? ` · ${item.completedLessons} Ders` : ''}
                          {item.hasNotes ? ' · Notlu' : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </aside>

        {/* RIGHT PANEL: Selected Date Full Inspection */}
        <div className="min-w-0 space-y-5">
          {/* Selected Date Banner & KPI Tiles */}
          <section className="rounded-2xl border border-[#E5E0D5] bg-white p-4 sm:p-5">
            <div className="flex flex-col gap-3 border-b border-[#F0ECE3] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[#1C1B18] sm:text-xl">
                  {formatTurkishFullDate(archiveDate)}
                </h2>
                <p className="mt-0.5 text-xs text-[#524E46]">
                  {dayHoliday
                    ? dayHoliday.title
                    : dayAcademicWeek
                      ? `${dayAcademicWeek.label} (${dayAcademicWeek.dateRange})`
                      : 'Okul takvimi dışı gün'}
                  {daySubjects.length > 0 ? ` · ${daySubjects.length} ders alanında kayıt` : ''}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenInDailyPlanner(archiveDate)}
                className="flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#D8D3C6] bg-[#FAF8F3] px-3.5 py-2 text-xs font-bold text-[#1C1B18] transition-colors hover:bg-[#F3F0E8]"
              >
                <BookOpen className="h-4 w-4 text-[#16A34A]" />
                <span>Günlük Planda Aç</span>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3">
                <p className="text-[11px] font-bold text-[#166534]">Katılım</p>
                <p className="font-mono-tabular mt-1 text-lg font-bold text-[#14532D]">
                  {daySummary.presentCount + daySummary.lateCount} Geldi
                </p>
                <p className="font-mono-tabular text-[11px] text-[#9F1239]">
                  {daySummary.absentCount} Gelmedi
                </p>
              </div>

              <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3">
                <p className="text-[11px] font-bold text-[#92400E]">Davranış Ort.</p>
                <p className="font-mono-tabular mt-1 flex items-center gap-1.5 text-lg font-bold text-[#78350F]">
                  <span>{daySummary.avgEmoji ? daySummary.avgEmoji.emoji : '🙂'}</span>
                  <span>{daySummary.avgScore} / 5</span>
                </p>
                <p className="text-[11px] text-[#92400E]">Mevcut öğrenciler</p>
              </div>

              <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3">
                <p className="text-[11px] font-bold text-[#1E40AF]">Ödev Durumu</p>
                <p className="font-mono-tabular mt-1 text-lg font-bold text-[#1E3A8A]">
                  {daySummary.fullHw} Tam
                </p>
                <p className="font-mono-tabular text-[11px] text-[#1E40AF]">
                  {daySummary.missingHw} Eksik / Yok
                </p>
              </div>

              <div className="rounded-xl border border-[#E9D5FF] bg-[#FAF5FF] p-3">
                <p className="text-[11px] font-bold text-[#6B21A8]">Ders & Görev</p>
                <p className="font-mono-tabular mt-1 text-lg font-bold text-[#581C87]">
                  {daySummary.completedLessons} / {daySummary.totalLessons || '—'}
                </p>
                <p className="text-[11px] text-[#6B21A8]">
                  {dayPlan?.tasks.length ?? 0} günlük görev
                </p>
              </div>
            </div>
          </section>

          {/* Student Attendance & Performance Records */}
          <section className="rounded-2xl border border-[#E5E0D5] bg-white p-4 sm:p-5">
            <div className="flex flex-col gap-3 border-b border-[#F0ECE3] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-display text-lg font-bold text-[#1C1B18]">
                Yoklama, Ödev ve Davranış Kayıtları
              </h3>

              <div className="flex flex-wrap items-center gap-2">
                {daySubjects.length > 1 && (
                  <select
                    value={effectiveSubjectFilter}
                    onChange={(e) => setSubjectFilter(e.target.value)}
                    aria-label="Derse göre filtrele"
                    className="min-h-[40px] rounded-lg border border-[#D8D3C6] bg-[#FAF8F3] px-3 py-1.5 text-xs font-semibold text-[#1C1B18] focus:border-[#0284C7] focus:outline-none"
                  >
                    <option value="all">Tüm Dersler ({dayPerformances.length})</option>
                    {daySubjects.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(
                      e.target.value as 'all' | 'absent' | 'homework_issue' | 'noted'
                    )
                  }
                  aria-label="Duruma göre filtrele"
                  className="min-h-[40px] rounded-lg border border-[#D8D3C6] bg-[#FAF8F3] px-3 py-1.5 text-xs font-semibold text-[#1C1B18] focus:border-[#0284C7] focus:outline-none"
                >
                  <option value="all">Tüm Kayıtlar</option>
                  <option value="absent">Sadece Gelmeyenler</option>
                  <option value="homework_issue">Ödevi Eksik / Yok Olanlar</option>
                  <option value="noted">Not veya Rozet Girilenler</option>
                </select>
              </div>
            </div>

            {filteredDayPerformances.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-semibold text-[#1C1B18]">
                  {dayPerformances.length === 0
                    ? 'Bu tarih için yoklama veya performans kaydı girilmemiş.'
                    : 'Seçilen filtreye uygun kayıt bulunamadı.'}
                </p>
                <p className="mt-1 text-xs text-[#524E46]">
                  Soldaki listeden kayıtlı başka bir günü seçebilir veya takvimden tarih değiştirebilirsiniz.
                </p>
              </div>
            ) : (
              <>
                {/* Mobile Card List (< lg) */}
                <div className="mt-4 space-y-3 lg:hidden">
                  {filteredDayPerformances.map((rec) => {
                    const stu = studentMap.get(rec.studentId);
                    const isAbsent = rec.attendance === 'yok';
                    const lvl = isAbsent ? null : getEmojiLevel(rec.score);
                    return (
                      <div
                        key={rec.id}
                        className={`rounded-xl border p-3.5 ${
                          isAbsent
                            ? 'border-[#FECDD3] bg-[#FFF1F2]/60'
                            : 'border-[#E5E0D5] bg-[#FAF8F3]/60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-[#1C1B18]">
                              <span className="font-mono-tabular mr-1.5 text-xs text-[#6B21A8]">
                                {stu?.studentNo ?? '—'}
                              </span>
                              {stu?.fullName ?? rec.studentId}
                            </p>
                            <p className="text-xs text-[#524E46]">{rec.subject}</p>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 text-xs font-bold ${
                              isAbsent
                                ? 'text-[#BE123C]'
                                : rec.attendance === 'gec'
                                  ? 'text-[#B45309]'
                                  : 'text-[#15803D]'
                            }`}
                          >
                            {isAbsent ? (
                              <UserX className="h-3.5 w-3.5" />
                            ) : (
                              <UserCheck className="h-3.5 w-3.5" />
                            )}
                            {formatAttendanceLabel(rec.attendance)}
                          </span>
                        </div>

                        {isAbsent ? (
                          <p className="mt-2 text-xs font-medium text-[#9F1239]">
                            Öğrenci gelmediği için ödev ve davranış işlemi uygulanmadı.
                          </p>
                        ) : (
                          <div className="mt-2.5 space-y-1 text-xs text-[#423F39]">
                            <p>
                              <strong className="text-[#1C1B18]">Davranış:</strong>{' '}
                              <span style={{ color: lvl?.text }}>
                                {lvl?.emoji} {lvl?.label} ({rec.score}/5)
                              </span>
                              {' · '}
                              <strong className="text-[#1C1B18]">Ödev:</strong>{' '}
                              {formatHomeworkLabel(rec.homework)}
                            </p>
                            {rec.behaviorTag && (
                              <p className="font-semibold text-[#6B21A8]">
                                Rozet: {rec.behaviorTag}
                              </p>
                            )}
                            {rec.note && <p className="text-[#1C1B18]">Not: {rec.note}</p>}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table (>= lg) */}
                <div className="mt-4 hidden overflow-x-auto lg:block">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E0D5] bg-[#FAF8F3] text-xs font-bold text-[#524E46]">
                        <th className="w-16 px-3 py-2.5">No</th>
                        <th className="px-3 py-2.5">Öğrenci</th>
                        <th className="px-3 py-2.5">Ders</th>
                        <th className="px-3 py-2.5">Yoklama</th>
                        <th className="px-3 py-2.5">Davranış</th>
                        <th className="px-3 py-2.5">Ödev</th>
                        <th className="px-3 py-2.5">Rozet & Not</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0ECE3]">
                      {filteredDayPerformances.map((rec) => {
                        const stu = studentMap.get(rec.studentId);
                        const isAbsent = rec.attendance === 'yok';
                        const lvl = isAbsent ? null : getEmojiLevel(rec.score);
                        return (
                          <tr
                            key={rec.id}
                            className={isAbsent ? 'bg-[#FFF1F2]/45' : 'hover:bg-[#FAF8F3]/60'}
                          >
                            <td className="font-mono-tabular px-3 py-2.5 text-xs font-bold text-[#6B21A8]">
                              {stu?.studentNo ?? '—'}
                            </td>
                            <td className="px-3 py-2.5 font-semibold text-[#1C1B18]">
                              {stu?.fullName ?? rec.studentId}
                            </td>
                            <td className="px-3 py-2.5 text-xs text-[#524E46]">{rec.subject}</td>
                            <td
                              className={`px-3 py-2.5 text-xs font-bold ${
                                isAbsent
                                  ? 'text-[#BE123C]'
                                  : rec.attendance === 'gec'
                                    ? 'text-[#B45309]'
                                    : 'text-[#15803D]'
                              }`}
                            >
                              {formatAttendanceLabel(rec.attendance)}
                            </td>
                            <td className="px-3 py-2.5 text-xs font-bold">
                              {isAbsent ? (
                                <span className="text-[#9F1239]">Pasif</span>
                              ) : (
                                <span style={{ color: lvl?.text }}>
                                  {lvl?.emoji} {lvl?.shortLabel} ({rec.score}/5)
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-xs font-semibold text-[#1C1B18]">
                              {isAbsent ? '—' : formatHomeworkLabel(rec.homework)}
                            </td>
                            <td className="px-3 py-2.5 text-xs text-[#423F39]">
                              {isAbsent ? (
                                <span className="text-[#8A857B]">—</span>
                              ) : (
                                <div className="space-y-0.5">
                                  {rec.behaviorTag && (
                                    <p className="font-semibold text-[#6B21A8]">
                                      {rec.behaviorTag}
                                    </p>
                                  )}
                                  {rec.note && <p>{rec.note}</p>}
                                  {!rec.behaviorTag && !rec.note && (
                                    <span className="text-[#8A857B]">—</span>
                                  )}
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          {/* Daily Agenda Notes, Tasks & Lesson Notes for Selected Date */}
          <section className="rounded-2xl border border-[#E5E0D5] bg-white p-4 sm:p-5">
            <h3 className="font-display text-lg font-bold text-[#1C1B18]">
              Günün Ajanda Notları, Ders İşlenişi ve Görevler
            </h3>

            {!hasPlanDetails ? (
              <p className="mt-2 text-xs text-[#524E46]">
                Bu tarihe ait kayıtlı günlük not, ders işleniş notu veya yapılacak görev bulunmuyor.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  {dayPlan?.generalNote.trim() && (
                    <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5">
                      <p className="text-xs font-bold text-[#92400E]">Genel Günlük Not</p>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-[#1C1B18]">
                        {dayPlan.generalNote}
                      </p>
                    </div>
                  )}

                  {dayPlan?.homeworkNote.trim() && (
                    <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3.5">
                      <p className="text-xs font-bold text-[#1E40AF]">Verilen Ödevler</p>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-[#1C1B18]">
                        {dayPlan.homeworkNote}
                      </p>
                    </div>
                  )}

                  {dayPlan?.parentNote.trim() && (
                    <div className="rounded-xl border border-[#E9D5FF] bg-[#FAF5FF] p-3.5">
                      <p className="text-xs font-bold text-[#6B21A8]">
                        Veli / Zümre Bilgilendirme Notu
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-[#1C1B18]">
                        {dayPlan.parentNote}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {dayPlan && dayPlan.tasks.length > 0 && (
                    <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF]/60 p-3.5">
                      <p className="text-xs font-bold text-[#3730A3]">Günlük Görevler</p>
                      <ul className="mt-2 space-y-1.5">
                        {dayPlan.tasks.map((t) => (
                          <li key={t.id} className="flex items-center gap-2 text-xs">
                            {t.done ? (
                              <CheckSquare className="h-4 w-4 shrink-0 text-[#16A34A]" />
                            ) : (
                              <Square className="h-4 w-4 shrink-0 text-[#4F46E5]" />
                            )}
                            <span className={t.done ? 'text-[#8A857B] line-through' : 'text-[#1C1B18]'}>
                              {t.text}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {dayPlan &&
                    Object.entries(dayPlan.lessonNotes ?? {}).some(([, txt]) => txt.trim()) && (
                      <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF8F3] p-3.5">
                        <p className="text-xs font-bold text-[#1C1B18]">Ders İşleniş Notları</p>
                        <div className="mt-2 space-y-2">
                          {Object.entries(dayPlan.lessonNotes)
                            .filter(([, txt]) => txt.trim())
                            .map(([slotId, txt]) => {
                              const slot = daySlots.find((s) => s.id === slotId);
                              return (
                                <div key={slotId} className="text-xs">
                                  <span className="font-bold text-[#0F766E]">
                                    {slot
                                      ? `${slot.slotIndex}. Ders · ${slot.subject} (${slot.label})`
                                      : slotId}
                                    :
                                  </span>{' '}
                                  <span className="text-[#1C1B18]">{txt}</span>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    )}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
