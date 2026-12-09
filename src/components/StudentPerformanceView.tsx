import { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  History,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  BEHAVIOR_EMOJI_LEVELS,
  BehaviorEmojiLevel,
  MAARIF_BEHAVIOR_TAGS,
} from '../data/curriculum2026';
import { ALL_SUBJECTS } from '../data/timetable';
import {
  makePerformanceId,
  parseStudentImportLines,
} from '../hooks/useAgendaStore';
import {
  AttendanceStatus,
  HomeworkStatus,
  Student,
  StudentPerformance,
} from '../types/agenda';

interface StudentPerformanceViewProps {
  selectedDate: string;
  selectedSubject: string;
  onChangeSubject: (subject: string) => void;
  students: Student[];
  performances: Record<string, StudentPerformance>;
  onUpsertPerformance: (
    studentId: string,
    date: string,
    subject: string,
    patch: Partial<Omit<StudentPerformance, 'id' | 'ownerId' | 'studentId' | 'date' | 'subject'>>
  ) => Promise<void>;
  onMarkAllPresent: (date: string, subject: string) => Promise<void>;
  onAddStudent: (fullName: string, studentNo?: number) => Promise<Student | null>;
  onBulkAddStudents: (
    rawLines: string,
    options?: { replaceExisting?: boolean }
  ) => Promise<number>;
  onClearStudents: () => Promise<void>;
  onRestoreOfficialRoster: () => Promise<void>;
  onUpdateStudent: (
    id: string,
    patch: Partial<Pick<Student, 'fullName' | 'studentNo' | 'active'>>
  ) => Promise<void>;
  onDeleteStudent: (id: string) => Promise<void>;
}

function getEmojiLevel(score: number): BehaviorEmojiLevel {
  const clamped = Math.max(1, Math.min(5, Math.round(score || 5)));
  return (
    BEHAVIOR_EMOJI_LEVELS.find((l) => l.score === clamped) ??
    BEHAVIOR_EMOJI_LEVELS[4]
  );
}

export function StudentPerformanceView({
  selectedDate,
  selectedSubject,
  onChangeSubject,
  students,
  performances,
  onUpsertPerformance,
  onMarkAllPresent,
  onAddStudent,
  onBulkAddStudents,
  onClearStudents,
  onRestoreOfficialRoster,
  onUpdateStudent,
  onDeleteStudent,
}: StudentPerformanceViewProps) {
  const [search, setSearch] = useState('');
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickName, setQuickName] = useState('');
  const [quickNo, setQuickNo] = useState('');
  const [quickToast, setQuickToast] = useState<string | null>(null);
  const quickNameRef = useRef<HTMLInputElement | null>(null);

  const [rosterModalOpen, setRosterModalOpen] = useState(false);
  const [rosterTab, setRosterTab] = useState<'import' | 'manage'>('import');
  const [historyStudent, setHistoryStudent] = useState<Student | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [bulkSuccessMsg, setBulkSuccessMsg] = useState<string | null>(null);

  // Roster form state
  const [newName, setNewName] = useState('');
  const [newNo, setNewNo] = useState('');
  const modalSingleNameRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [bulkText, setBulkText] = useState('');
  const [editingStuId, setEditingStuId] = useState<string | null>(null);
  const [editStuName, setEditStuName] = useState('');
  const [editStuNo, setEditStuNo] = useState('');
  const [confirmDeleteStuId, setConfirmDeleteStuId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const activeStudents = useMemo(() => students.filter((s) => s.active), [students]);

  const suggestedNextNo = useMemo(
    () => students.reduce((acc, s) => Math.max(acc, s.studentNo), 0) + 1,
    [students]
  );

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr');
    if (!q) return activeStudents;
    return activeStudents.filter(
      (s) =>
        s.fullName.toLocaleLowerCase('tr').includes(q) ||
        String(s.studentNo).includes(q)
    );
  }, [activeStudents, search]);

  const summary = useMemo(() => {
    let presentCount = 0;
    let loggedCount = 0;
    let totalScore = 0;
    let scoredCount = 0;
    let fullHomeworkCount = 0;
    const emojiCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    for (const s of activeStudents) {
      const perfId = makePerformanceId(selectedDate, selectedSubject, s.id);
      const perf = performances[perfId];
      if (perf) {
        loggedCount++;
        if (perf.attendance === 'geldi' || perf.attendance === 'gec') {
          presentCount++;
          totalScore += perf.score;
          scoredCount++;
          const rounded = Math.max(1, Math.min(5, Math.round(perf.score)));
          emojiCounts[rounded] = (emojiCounts[rounded] ?? 0) + 1;
          if (perf.homework === 'tam') fullHomeworkCount++;
        }
      }
    }

    const avgNumeric = scoredCount > 0 ? totalScore / scoredCount : null;
    const avgScore = avgNumeric !== null ? avgNumeric.toFixed(1) : '—';
    const avgEmoji = avgNumeric !== null ? getEmojiLevel(avgNumeric) : null;

    return {
      totalStudents: activeStudents.length,
      loggedCount,
      presentCount,
      avgScore,
      avgEmoji,
      fullHomeworkCount,
      emojiCounts,
    };
  }, [activeStudents, performances, selectedDate, selectedSubject]);

  const parsedBulkPreview = useMemo(
    () => parseStudentImportLines(bulkText, suggestedNextNo - 1),
    [bulkText, suggestedNextNo]
  );

  const studentHistoryRecords = useMemo(() => {
    if (!historyStudent) return [];
    return Object.values(performances)
      .filter((p) => p.studentId === historyStudent.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [historyStudent, performances]);

  const handleExportCsv = () => {
    const headers = [
      'Tarih',
      'Ders',
      'Okul No',
      'Öğrenci Adı Soyadı',
      'Yoklama',
      'Davranış Derecesi (1-5)',
      'Ödev Durumu',
      'Maarif Davranış Rozeti',
      'Öğretmen Notu',
    ];
    const rows = activeStudents.map((s) => {
      const perf = performances[makePerformanceId(selectedDate, selectedSubject, s.id)];
      const isAbsent = perf?.attendance === 'yok';
      const lvl = perf && !isAbsent ? getEmojiLevel(perf.score) : null;
      return [
        selectedDate,
        selectedSubject,
        String(s.studentNo),
        s.fullName,
        perf ? perf.attendance : 'kayit_yok',
        perf && !isAbsent && lvl ? `${perf.score}/5 - ${lvl.emoji} ${lvl.label}` : '',
        perf && !isAbsent ? perf.homework : '',
        perf && !isAbsent ? perf.behaviorTag : '',
        perf && !isAbsent ? perf.note.replace(/[\r\n;]+/g, ' ') : '',
      ];
    });
    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `3A_Performans_${selectedDate}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleQuickAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim()) return;
    const added = await onAddStudent(
      quickName.trim(),
      quickNo ? Number(quickNo) : suggestedNextNo
    );
    setQuickName('');
    setQuickNo('');
    if (added) {
      setQuickToast(`${added.studentNo} · ${added.fullName} eklendi`);
      window.setTimeout(() => setQuickToast(null), 2500);
    }
    quickNameRef.current?.focus();
  };

  const handleAddSingleStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const added = await onAddStudent(
      newName.trim(),
      newNo ? Number(newNo) : suggestedNextNo
    );
    setNewName('');
    setNewNo('');
    if (added) {
      setBulkSuccessMsg(`${added.studentNo} · ${added.fullName} listeye eklendi.`);
      window.setTimeout(() => setBulkSuccessMsg(null), 2500);
    }
    modalSingleNameRef.current?.focus();
  };

  const handleBulkImport = async (replaceExisting: boolean) => {
    if (!bulkText.trim()) return;
    const count = await onBulkAddStudents(bulkText, { replaceExisting });
    if (count > 0) {
      setBulkText('');
      setBulkSuccessMsg(
        replaceExisting
          ? `Liste yenilendi: ${count} öğrenci eklendi.`
          : `${count} öğrenci mevcut listeye eklendi.`
      );
      window.setTimeout(() => setBulkSuccessMsg(null), 3500);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const buf = reader.result as ArrayBuffer;
      let decoded = new TextDecoder('utf-8').decode(buf);
      // Fallback to Windows-1254 if Turkish CSV came from older Excel/e-Okul export
      if (decoded.includes('\uFFFD')) {
        try {
          decoded = new TextDecoder('windows-1254').decode(buf);
        } catch {
          // keep utf-8 fallback
        }
      }
      setBulkText(decoded);
      setRosterTab('import');
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Header & Colorful Summary Tiles */}
      <section className="rounded-2xl border border-[#E9D5FF] bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1C1B18]">
              Günlük Öğrenci Performans & Davranış Çizelgesi
            </h2>
            <p className="mt-0.5 text-sm text-[#524E46]">
              {selectedDate} · {selectedSubject} · Emojilerle yaşa uygun hızlı değerlendirme
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => onMarkAllPresent(selectedDate, selectedSubject)}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#16A34A] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#15803D] sm:px-3.5"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span className="truncate">Tümünü Geldi İşaretle</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setQuickAddOpen((v) => !v);
                window.setTimeout(() => quickNameRef.current?.focus(), 50);
              }}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#FDBA74] bg-[#FFEDD5] px-3 py-2 text-xs font-bold text-[#9A3412] transition-colors hover:bg-[#FED7AA] sm:px-3.5"
            >
              <UserPlus className="h-4 w-4 shrink-0" />
              <span className="truncate">Hızlı Öğrenci Ekle</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRosterModalOpen(true);
                setRosterTab('import');
              }}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#C4B5FD] bg-[#F3E8FF] px-3 py-2 text-xs font-bold text-[#6B21A8] transition-colors hover:bg-[#E9D5FF] sm:px-3.5"
            >
              <Users className="h-4 w-4 shrink-0" />
              <span className="truncate">Liste Yönet ({students.length})</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#D8D3C6] bg-[#FAF8F3] px-3 py-2 text-xs font-bold text-[#1C1B18] transition-colors hover:bg-[#F3F0E8] sm:px-3.5"
            >
              <Download className="h-4 w-4 shrink-0 text-[#524E46]" />
              <span className="truncate">CSV İndir</span>
            </button>
          </div>
        </div>

        {/* 4 Colorful Summary Tiles */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-3 sm:px-4">
            <p className="text-[11px] font-bold text-[#166534] sm:text-xs">Bugünkü Katılım</p>
            <p className="font-mono-tabular mt-1 text-lg font-bold text-[#14532D] sm:text-xl">
              {summary.presentCount} / {summary.totalStudents}
            </p>
          </div>

          <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-3 sm:px-4">
            <p className="text-[11px] font-bold text-[#92400E] sm:text-xs">Davranış Ortalaması</p>
            <p className="font-mono-tabular mt-1 flex items-center gap-1.5 text-lg font-bold text-[#78350F] sm:gap-2 sm:text-xl">
              <span>{summary.avgEmoji ? summary.avgEmoji.emoji : '🙂'}</span>
              <span>{summary.avgScore} / 5</span>
            </p>
          </div>

          <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-3 sm:px-4">
            <p className="text-[11px] font-bold text-[#1E40AF] sm:text-xs">Ödevi Tam Yapan</p>
            <p className="font-mono-tabular mt-1 text-lg font-bold text-[#1E3A8A] sm:text-xl">
              {summary.fullHomeworkCount} /{' '}
              {summary.loggedCount > 0 ? summary.presentCount : summary.totalStudents}
            </p>
          </div>

          <div className="rounded-xl border border-[#E9D5FF] bg-[#FAF5FF] px-3.5 py-3 sm:px-4">
            <p className="text-[11px] font-bold text-[#6B21A8] sm:text-xs">Emoji Dağılımı</p>
            <div className="font-mono-tabular mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-[#4C1D95] sm:text-sm">
              {[...BEHAVIOR_EMOJI_LEVELS].reverse().map((lvl) => (
                <span key={lvl.score} title={lvl.label}>
                  {lvl.emoji} {summary.emojiCounts[lvl.score] ?? 0}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Inline Quick Student Add Bar */}
        {quickAddOpen && (
          <form
            onSubmit={handleQuickAddSubmit}
            className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] p-3"
          >
            <span className="text-xs font-bold text-[#9A3412]">Hızlı Öğrenci Ekle:</span>
            <input
              type="number"
              min={1}
              max={9999}
              value={quickNo}
              onChange={(e) => setQuickNo(e.target.value)}
              placeholder={`No (${suggestedNextNo})`}
              className="font-mono-tabular w-24 rounded-lg border border-[#FED7AA] bg-white px-2.5 py-1.5 text-sm text-[#1C1B18] focus:border-[#EA580C] focus:outline-none"
            />
            <input
              ref={quickNameRef}
              type="text"
              required
              maxLength={120}
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
              placeholder="Öğrenci Adı Soyadı yazıp Enter'a basın..."
              className="min-h-[42px] min-w-0 w-full rounded-lg border border-[#FED7AA] bg-white px-3 py-1.5 text-sm text-[#1C1B18] focus:border-[#EA580C] focus:outline-none sm:w-auto sm:flex-1"
            />
            <button
              type="submit"
              className="flex items-center gap-1 rounded-lg bg-[#EA580C] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#C2410C]"
            >
              <Plus className="h-4 w-4" />
              <span>Ekle</span>
            </button>
            <button
              type="button"
              onClick={() => setQuickAddOpen(false)}
              className="rounded-lg px-2 py-1.5 text-xs font-semibold text-[#9A3412] hover:bg-[#FFEDD5]"
            >
              Kapat
            </button>
            {quickToast && (
              <span className="text-xs font-bold text-[#166534]">{quickToast}</span>
            )}
          </form>
        )}

        {/* Subject & Search Filter Row */}
        <div className="mt-4 flex flex-col gap-3 border-t border-[#F0ECE3] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
            <label htmlFor="perf-subject" className="text-xs font-bold text-[#524E46]">
              Değerlendirme Alanı:
            </label>
            <select
              id="perf-subject"
              value={selectedSubject}
              onChange={(e) => onChangeSubject(e.target.value)}
              className="min-h-[42px] w-full rounded-lg border border-[#D8D3C6] bg-[#FAF8F3] px-3 py-1.5 text-sm font-semibold text-[#1C1B18] focus:border-[#9333EA] focus:outline-none sm:w-auto"
            >
              <option value="Genel Günlük">Genel Günlük (Tüm Gün)</option>
              {ALL_SUBJECTS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>

          <label className="relative flex w-full items-center sm:w-64">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#524E46]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Öğrenci adı veya no ara..."
              className="min-h-[42px] w-full rounded-lg border border-[#D8D3C6] bg-[#FAF8F3] py-1.5 pl-9 pr-3 text-sm text-[#1C1B18] placeholder-[#8A857B] focus:border-[#9333EA] focus:bg-white focus:outline-none"
            />
          </label>
        </div>
      </section>

      {/* Performance Ledger: Touch Cards (< lg) & Desktop Table (>= lg) */}
      <section className="overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white">
        {filteredStudents.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-[#1C1B18]">
              {students.length === 0
                ? 'Sınıf listeniz şu an boş.'
                : 'Aramanıza uygun öğrenci bulunamadı.'}
            </p>
            <p className="mt-1 text-xs text-[#524E46]">
              &ldquo;Hızlı Öğrenci Ekle&rdquo; veya &ldquo;Liste Yönet&rdquo; düğmesinden Excel/e-Okul listenizi kolayca yapıştırabilirsiniz.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile & Tablet Touch-First Student Cards (< lg) */}
            <div className="divide-y divide-[#F0ECE3] lg:hidden">
              {filteredStudents.map((stu) => {
                const perfId = makePerformanceId(selectedDate, selectedSubject, stu.id);
                const perf = performances[perfId];
                const attendance: AttendanceStatus = perf?.attendance ?? 'geldi';
                const isLogged = Boolean(perf);
                const isAbsent = isLogged && attendance === 'yok';
                const score = perf?.score ?? 5;
                const homework: HomeworkStatus = perf?.homework ?? 'tam';
                const behaviorTag = perf?.behaviorTag ?? '';
                const currentNote = noteDrafts[perfId] ?? perf?.note ?? '';
                const activeEmojiLevel = isLogged && !isAbsent ? getEmojiLevel(score) : null;

                return (
                  <div
                    key={stu.id}
                    className={`space-y-3 p-4 ${isAbsent ? 'bg-[#FFF1F2]/55' : 'bg-white'}`}
                  >
                    {/* Card Header: Student Name + Attendance Segmented Toggle */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setHistoryStudent(stu)}
                        className="flex min-h-[40px] items-center gap-2 text-left"
                      >
                        <span
                          className={`font-mono-tabular text-xs font-bold ${
                            isAbsent ? 'text-[#9F1239]/60' : 'text-[#6B21A8]'
                          }`}
                        >
                          {stu.studentNo}
                        </span>
                        <span
                          className={`text-base font-bold ${
                            isAbsent ? 'text-[#8A857B]' : 'text-[#1C1B18]'
                          }`}
                        >
                          {stu.fullName}
                        </span>
                        {isAbsent && (
                          <span className="text-xs font-semibold text-[#BE123C]">· Gelmedi</span>
                        )}
                        <History className="h-3.5 w-3.5 text-[#8A857B]" />
                      </button>

                      <div className="grid w-full grid-cols-3 rounded-xl border border-[#E5E0D5] bg-[#FAF8F3] p-1 sm:w-auto">
                        {(
                          [
                            { id: 'geldi', label: 'Geldi', activeCls: 'bg-[#16A34A] text-white' },
                            { id: 'gec', label: 'Geç', activeCls: 'bg-[#D97706] text-white' },
                            { id: 'yok', label: 'Yok', activeCls: 'bg-[#E11D48] text-white' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              if (opt.id === 'yok') {
                                setNoteDrafts((prev) => {
                                  if (!(perfId in prev)) return prev;
                                  const next = { ...prev };
                                  delete next[perfId];
                                  return next;
                                });
                              }
                              void onUpsertPerformance(stu.id, selectedDate, selectedSubject, {
                                attendance: opt.id,
                              });
                            }}
                            className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                              isLogged && attendance === opt.id
                                ? opt.activeCls
                                : 'text-[#524E46]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {isAbsent ? (
                      <p className="rounded-lg border border-[#FECDD3] bg-white/80 px-3 py-2 text-xs font-medium text-[#9F1239]">
                        Öğrenci gelmediği için davranış, ödev ve not alanları pasif. Tekrar Geldi işaretleyerek açabilirsiniz.
                      </p>
                    ) : (
                      <>
                        {/* Emoji Rating Row */}
                        <div>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#524E46]">
                              Davranış & Katılım
                            </span>
                            <span
                              className="font-bold"
                              style={{
                                color: activeEmojiLevel ? activeEmojiLevel.text : '#8A857B',
                              }}
                            >
                              {activeEmojiLevel ? activeEmojiLevel.label : 'Seçin'}
                            </span>
                          </div>
                          <div className="grid grid-cols-5 gap-1.5">
                            {BEHAVIOR_EMOJI_LEVELS.map((lvl) => {
                              const selected = isLogged && score === lvl.score;
                              return (
                                <button
                                  key={lvl.score}
                                  type="button"
                                  onClick={() =>
                                    void onUpsertPerformance(stu.id, selectedDate, selectedSubject, {
                                      score: lvl.score,
                                    })
                                  }
                                  aria-label={`${stu.fullName}: ${lvl.label}`}
                                  className="flex min-h-[44px] items-center justify-center rounded-xl border text-xl leading-none"
                                  style={
                                    selected
                                      ? {
                                          backgroundColor: lvl.bg,
                                          borderColor: lvl.border,
                                        }
                                      : {
                                          backgroundColor: '#FAF8F3',
                                          borderColor: '#E5E0D5',
                                          opacity: isLogged ? 0.65 : 0.9,
                                        }
                                  }
                                >
                                  <span role="img" aria-hidden="true">
                                    {lvl.emoji}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Homework & Behavior Tag */}
                        <div className="grid gap-2 sm:grid-cols-2">
                          <div className="grid grid-cols-3 rounded-xl border border-[#E5E0D5] bg-[#FAF8F3] p-1">
                            {(
                              [
                                { id: 'tam', label: 'Ödev Tam', activeCls: 'bg-[#2563EB] text-white' },
                                { id: 'eksik', label: 'Eksik', activeCls: 'bg-[#D97706] text-white' },
                                { id: 'yok', label: 'Yok', activeCls: 'bg-[#E11D48] text-white' },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  void onUpsertPerformance(stu.id, selectedDate, selectedSubject, {
                                    homework: opt.id,
                                  })
                                }
                                className={`min-h-[40px] rounded-lg px-2 py-1 text-xs font-bold transition-colors ${
                                  isLogged && homework === opt.id
                                    ? opt.activeCls
                                    : 'text-[#524E46]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>

                          <select
                            value={behaviorTag}
                            onChange={(e) =>
                              void onUpsertPerformance(stu.id, selectedDate, selectedSubject, {
                                behaviorTag: e.target.value,
                              })
                            }
                            aria-label={`${stu.fullName} davranış rozeti`}
                            className="min-h-[42px] w-full rounded-xl border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-xs font-medium text-[#1C1B18] focus:border-[#9333EA] focus:bg-white focus:outline-none"
                          >
                            <option value="">Davranış Rozeti Seç...</option>
                            {behaviorTag && !MAARIF_BEHAVIOR_TAGS.includes(behaviorTag) && (
                              <option value={behaviorTag}>{behaviorTag}</option>
                            )}
                            {MAARIF_BEHAVIOR_TAGS.map((tag) => (
                              <option key={tag} value={tag}>
                                {tag}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Note Input */}
                        <input
                          type="text"
                          maxLength={500}
                          value={currentNote}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({
                              ...prev,
                              [perfId]: e.target.value,
                            }))
                          }
                          onBlur={() => {
                            if (currentNote !== (perf?.note ?? '')) {
                              void onUpsertPerformance(stu.id, selectedDate, selectedSubject, {
                                note: currentNote,
                              });
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              (e.currentTarget as HTMLInputElement).blur();
                            }
                          }}
                          placeholder="Kısa gözlem notu..."
                          className="min-h-[42px] w-full rounded-xl border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-xs text-[#1C1B18] placeholder-[#8A857B] focus:border-[#9333EA] focus:bg-white focus:outline-none"
                        />
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Ledger Table (>= lg) */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[1040px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E9D5FF] bg-[#FAF5FF] text-xs font-bold uppercase tracking-wider text-[#6B21A8]">
                  <th className="w-16 px-3 py-3">No</th>
                  <th className="w-44 px-3 py-3">Öğrenci</th>
                  <th className="w-40 px-3 py-3">Yoklama</th>
                  <th className="w-64 px-3 py-3">Davranış & Katılım (Emoji)</th>
                  <th className="w-40 px-3 py-3">Ödev</th>
                  <th className="w-44 px-3 py-3">Davranış Rozeti</th>
                  <th className="px-3 py-3">Günlük Not</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE3]">
                {filteredStudents.map((stu) => {
                  const perfId = makePerformanceId(selectedDate, selectedSubject, stu.id);
                  const perf = performances[perfId];
                  const attendance: AttendanceStatus = perf?.attendance ?? 'geldi';
                  const isLogged = Boolean(perf);
                  const isAbsent = isLogged && attendance === 'yok';
                  const score = perf?.score ?? 5;
                  const homework: HomeworkStatus = perf?.homework ?? 'tam';
                  const behaviorTag = perf?.behaviorTag ?? '';
                  const currentNote = noteDrafts[perfId] ?? perf?.note ?? '';
                  const activeEmojiLevel = isLogged && !isAbsent ? getEmojiLevel(score) : null;

                  return (
                    <tr
                      key={stu.id}
                      className={
                        isAbsent
                          ? 'bg-[#FFF1F2]/55 transition-colors'
                          : 'transition-colors hover:bg-[#FAF8F3]/80'
                      }
                    >
                      <td
                        className={`font-mono-tabular px-3 py-2.5 text-xs font-bold ${
                          isAbsent ? 'text-[#9F1239]/60' : 'text-[#6B21A8]'
                        }`}
                      >
                        {stu.studentNo}
                      </td>

                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => setHistoryStudent(stu)}
                          className={`group flex items-center gap-1.5 text-left font-semibold ${
                            isAbsent
                              ? 'text-[#8A857B] hover:text-[#6B21A8]'
                              : 'text-[#1C1B18] hover:text-[#6B21A8]'
                          }`}
                          title="Öğrencinin geçmiş performansını gör"
                        >
                          <span>{stu.fullName}</span>
                          {isAbsent && (
                            <span className="text-xs font-medium text-[#BE123C]">
                              · Gelmedi
                            </span>
                          )}
                          <History className="h-3.5 w-3.5 text-[#8A857B] opacity-0 transition-opacity group-hover:opacity-100" />
                        </button>
                      </td>

                      {/* Attendance */}
                      <td className="px-3 py-2.5">
                        <div className="inline-flex rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] p-0.5">
                          {(
                            [
                              { id: 'geldi', label: 'Geldi', activeCls: 'bg-[#16A34A] text-white' },
                              { id: 'gec', label: 'Geç', activeCls: 'bg-[#D97706] text-white' },
                              { id: 'yok', label: 'Yok', activeCls: 'bg-[#E11D48] text-white' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                if (opt.id === 'yok') {
                                  setNoteDrafts((prev) => {
                                    if (!(perfId in prev)) return prev;
                                    const next = { ...prev };
                                    delete next[perfId];
                                    return next;
                                  });
                                }
                                void onUpsertPerformance(stu.id, selectedDate, selectedSubject, {
                                  attendance: opt.id,
                                });
                              }}
                              className={`rounded-md px-2 py-1 text-xs font-bold transition-colors ${
                                isLogged && attendance === opt.id
                                  ? opt.activeCls
                                  : 'text-[#524E46] hover:text-[#1C1B18]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </td>

                      {/* Age-Appropriate Emoji Rating (1-5) */}
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1">
                          {BEHAVIOR_EMOJI_LEVELS.map((lvl) => {
                            const selected = !isAbsent && isLogged && score === lvl.score;
                            return (
                              <button
                                key={lvl.score}
                                type="button"
                                disabled={isAbsent}
                                onClick={() => {
                                  if (isAbsent) return;
                                  void onUpsertPerformance(stu.id, selectedDate, selectedSubject, {
                                    score: lvl.score,
                                  });
                                }}
                                title={
                                  isAbsent
                                    ? 'Öğrenci gelmediği için pasif'
                                    : `${lvl.score}/5 · ${lvl.label}`
                                }
                                aria-label={`${stu.fullName}: ${lvl.label}`}
                                className={`flex h-8 w-8 items-center justify-center rounded-lg border text-lg leading-none transition-transform ${
                                  isAbsent
                                    ? 'cursor-not-allowed'
                                    : 'hover:scale-110'
                                }`}
                                style={
                                  selected
                                    ? {
                                        backgroundColor: lvl.bg,
                                        borderColor: lvl.border,
                                        transform: 'scale(1.08)',
                                      }
                                    : {
                                        backgroundColor: '#FAF8F3',
                                        borderColor: 'transparent',
                                        opacity: isAbsent ? 0.28 : isLogged ? 0.55 : 0.85,
                                      }
                                }
                              >
                                <span role="img" aria-hidden="true">
                                  {lvl.emoji}
                                </span>
                              </button>
                            );
                          })}
                          <span
                            className="ml-1.5 text-xs font-bold whitespace-nowrap"
                            style={{
                              color: isAbsent
                                ? '#9F1239'
                                : activeEmojiLevel
                                  ? activeEmojiLevel.text
                                  : '#8A857B',
                            }}
                          >
                            {isAbsent
                              ? 'Pasif'
                              : activeEmojiLevel
                                ? activeEmojiLevel.shortLabel
                                : 'Seçin'}
                          </span>
                        </div>
                      </td>

                      {/* Homework */}
                      <td className="px-3 py-2.5">
                        <div
                          className={`inline-flex rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] p-0.5 ${
                            isAbsent ? 'opacity-45' : ''
                          }`}
                        >
                          {(
                            [
                              { id: 'tam', label: 'Tam', activeCls: 'bg-[#2563EB] text-white' },
                              { id: 'eksik', label: 'Eksik', activeCls: 'bg-[#D97706] text-white' },
                              { id: 'yok', label: 'Yok', activeCls: 'bg-[#E11D48] text-white' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={isAbsent}
                              onClick={() => {
                                if (isAbsent) return;
                                void onUpsertPerformance(stu.id, selectedDate, selectedSubject, {
                                  homework: opt.id,
                                });
                              }}
                              className={`rounded-md px-2 py-1 text-xs font-bold transition-colors ${
                                isAbsent
                                  ? 'cursor-not-allowed text-[#8A857B]'
                                  : isLogged && homework === opt.id
                                    ? opt.activeCls
                                    : 'text-[#524E46] hover:text-[#1C1B18]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </td>

                      {/* Maarif Behavior Tag */}
                      <td className="px-3 py-2.5">
                        <select
                          disabled={isAbsent}
                          value={isAbsent ? '' : behaviorTag}
                          onChange={(e) => {
                            if (isAbsent) return;
                            void onUpsertPerformance(stu.id, selectedDate, selectedSubject, {
                              behaviorTag: e.target.value,
                            });
                          }}
                          aria-label={`${stu.fullName} davranış rozeti`}
                          className="w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-2 py-1.5 text-xs font-medium text-[#1C1B18] focus:border-[#9333EA] focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <option value="">{isAbsent ? 'Gelmedi (Pasif)' : 'Rozet Seç...'}</option>
                          {!isAbsent &&
                            behaviorTag &&
                            !MAARIF_BEHAVIOR_TAGS.includes(behaviorTag) && (
                              <option value={behaviorTag}>{behaviorTag}</option>
                            )}
                          {MAARIF_BEHAVIOR_TAGS.map((tag) => (
                            <option key={tag} value={tag}>
                              {tag}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Note */}
                      <td className="px-3 py-2.5">
                        <input
                          type="text"
                          disabled={isAbsent}
                          maxLength={500}
                          value={isAbsent ? '' : currentNote}
                          onChange={(e) => {
                            if (isAbsent) return;
                            setNoteDrafts((prev) => ({
                              ...prev,
                              [perfId]: e.target.value,
                            }));
                          }}
                          onBlur={() => {
                            if (isAbsent) return;
                            if (currentNote !== (perf?.note ?? '')) {
                              void onUpsertPerformance(stu.id, selectedDate, selectedSubject, {
                                note: currentNote,
                              });
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              (e.currentTarget as HTMLInputElement).blur();
                            }
                          }}
                          placeholder={
                            isAbsent ? 'Gelmediği için işlem kapalı' : 'Kısa gözlem notu...'
                          }
                          className="w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-2.5 py-1.5 text-xs text-[#1C1B18] placeholder-[#8A857B] focus:border-[#9333EA] focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-45"
                        />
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

      {/* Roster Management & Smart Import Modal */}
      {rosterModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="3-A Sınıfı Öğrenci Listesi"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E5E0D5] pb-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#1C1B18]">
                  3-A Sınıfı Öğrenci Listesi Kolay Ekleme & Yönetim
                </h2>
                <p className="text-xs text-[#524E46]">
                  Şu an {students.length} öğrenci kayıtlı · Excel, Word, e-Okul veya CSV listenizi doğrudan aktarabilirsiniz.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRosterModalOpen(false)}
                className="rounded-lg p-1.5 text-[#524E46] hover:bg-[#F3F0E8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="mb-4 flex gap-2 border-b border-[#F0ECE3] pb-3">
              <button
                type="button"
                onClick={() => setRosterTab('import')}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                  rosterTab === 'import'
                    ? 'bg-[#6B21A8] text-white'
                    : 'bg-[#FAF8F3] text-[#524E46] hover:bg-[#F3F0E8]'
                }`}
              >
                Toplu Yapıştır / Dosyadan Yükle
              </button>
              <button
                type="button"
                onClick={() => setRosterTab('manage')}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                  rosterTab === 'manage'
                    ? 'bg-[#6B21A8] text-white'
                    : 'bg-[#FAF8F3] text-[#524E46] hover:bg-[#F3F0E8]'
                }`}
              >
                Tek Tek Ekle & Listeyi Düzenle ({students.length})
              </button>
            </div>

            {bulkSuccessMsg && (
              <div className="mb-4 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-3.5 py-2.5 text-xs font-bold text-[#166534]">
                {bulkSuccessMsg}
              </div>
            )}

            {rosterTab === 'import' && (
              <div className="space-y-4">
                {/* File Upload Dropzone */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1E40AF]">
                      Excel / e-Okul CSV veya Metin Dosyası Yükle
                    </p>
                    <p className="mt-0.5 text-xs text-[#3B82F6]">
                      .csv, .tsv veya .txt dosyalarını Türkçe karakter desteğiyle otomatik okur.
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.txt,.tsv"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8]"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    <span>Dosya Seç</span>
                  </button>
                </div>

                {/* Smart Paste Box */}
                <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF8F3] p-4">
                  <label className="block text-xs font-bold text-[#1C1B18]">
                    Veya Liste Yapıştırın (Excel sütunları, numaralı liste veya sadece isimler)
                  </label>
                  <p className="mt-0.5 text-[11px] text-[#524E46]">
                    Örnek: &ldquo;105 Ahmet Yılmaz&rdquo;, &ldquo;105;Ahmet;Yılmaz&rdquo; veya alt alta sadece isimler.
                  </p>
                  <textarea
                    rows={5}
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                    placeholder={'101 Ali Yılmaz\n102 Ayşe Demir\n103 Mehmet Kaya'}
                    className="mt-2 w-full rounded-lg border border-[#D8D3C6] bg-white px-3 py-2 text-xs text-[#1C1B18] focus:border-[#6B21A8] focus:outline-none"
                  />

                  {/* Live Parsed Preview */}
                  {parsedBulkPreview.length > 0 && (
                    <div className="mt-3 rounded-lg border border-[#E9D5FF] bg-white p-3">
                      <p className="text-xs font-bold text-[#6B21A8]">
                        Algılanan Öğrenciler ({parsedBulkPreview.length} kişi):
                      </p>
                      <div className="mt-1.5 max-h-28 overflow-y-auto text-xs text-[#423F39]">
                        {parsedBulkPreview.map((p, idx) => (
                          <div key={idx} className="flex items-center gap-2 py-0.5">
                            <span className="font-mono-tabular w-10 font-bold text-[#6B21A8]">
                              {p.studentNo}
                            </span>
                            <span>{p.fullName}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={parsedBulkPreview.length === 0}
                      onClick={() => handleBulkImport(false)}
                      className="rounded-lg bg-[#16A34A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#15803D] disabled:opacity-50"
                    >
                      Mevcut Listeye Ekle ({parsedBulkPreview.length})
                    </button>
                    <button
                      type="button"
                      disabled={parsedBulkPreview.length === 0}
                      onClick={() => handleBulkImport(true)}
                      className="rounded-lg border border-[#6B21A8] bg-[#F3E8FF] px-3.5 py-2 text-xs font-bold text-[#6B21A8] hover:bg-[#E9D5FF] disabled:opacity-50"
                    >
                      Eski Listeyi Sil & Bunları Yükle
                    </button>
                  </div>
                </div>
              </div>
            )}

            {rosterTab === 'manage' && (
              <div>
                {/* Rapid Single Add */}
                <form onSubmit={handleAddSingleStudent} className="flex flex-wrap gap-2">
                  <input
                    type="number"
                    min={1}
                    max={9999}
                    value={newNo}
                    onChange={(e) => setNewNo(e.target.value)}
                    placeholder={`No (${suggestedNextNo})`}
                    className="font-mono-tabular w-24 rounded-lg border border-[#D8D3C6] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] focus:border-[#6B21A8] focus:bg-white focus:outline-none"
                  />
                  <input
                    ref={modalSingleNameRef}
                    type="text"
                    required
                    maxLength={120}
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Öğrenci Adı Soyadı (Enter ile ekle)"
                    className="min-w-0 flex-1 rounded-lg border border-[#D8D3C6] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] focus:border-[#6B21A8] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="flex items-center gap-1 rounded-lg bg-[#6B21A8] px-4 py-2 text-sm font-bold text-white hover:bg-[#581C87]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Ekle</span>
                  </button>
                </form>

                {/* Official 3-A Roster 1-Click Restore */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E9D5FF] bg-[#FAF5FF] px-3 py-2 text-xs">
                  <span className="font-medium text-[#581C87]">
                    Güncel 3-A sınıf listenizi (1. Nil – 32. Hatice) tek tıkla geri yükleyebilirsiniz:
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await onRestoreOfficialRoster();
                      setBulkSuccessMsg('32 kişilik 3-A sınıf listesi yüklendi.');
                      window.setTimeout(() => setBulkSuccessMsg(null), 3000);
                    }}
                    className="flex items-center gap-1.5 rounded-md bg-[#6B21A8] px-3 py-1.5 font-bold text-white transition-colors hover:bg-[#581C87]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>3-A Resmi Listeyi Yükle (32 Öğrenci)</span>
                  </button>
                </div>

                {/* Clear All Roster Utility */}
                {students.length > 0 && (
                  <div className="mt-2.5 flex items-center justify-between rounded-lg border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-xs">
                    <span className="font-medium text-[#9F1239]">
                      Kendi sınıf listenizi sıfırdan yüklemek için listeyi boşaltabilirsiniz:
                    </span>
                    {confirmClearAll ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await onClearStudents();
                            setConfirmClearAll(false);
                          }}
                          className="rounded bg-[#E11D48] px-2.5 py-1 font-bold text-white"
                        >
                          Evet, Temizle
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClearAll(false)}
                          className="rounded border border-[#FECDD3] bg-white px-2.5 py-1 text-[#524E46]"
                        >
                          Vazgeç
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmClearAll(true)}
                        className="font-bold text-[#9F1239] hover:underline"
                      >
                        Tüm Listeyi Temizle
                      </button>
                    )}
                  </div>
                )}

                {/* Student Rows */}
                <div className="mt-4 divide-y divide-[#F0ECE3] border-t border-[#E5E0D5]">
                  {students.map((stu) => (
                    <div key={stu.id} className="flex items-center justify-between gap-2 py-2.5">
                      {editingStuId === stu.id ? (
                        <div className="flex flex-1 items-center gap-2">
                          <input
                            type="number"
                            min={1}
                            max={9999}
                            value={editStuNo}
                            onChange={(e) => setEditStuNo(e.target.value)}
                            className="font-mono-tabular w-20 rounded border border-[#D8D3C6] px-2 py-1 text-xs"
                          />
                          <input
                            type="text"
                            value={editStuName}
                            onChange={(e) => setEditStuName(e.target.value)}
                            className="flex-1 rounded border border-[#D8D3C6] px-2 py-1 text-sm"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              await onUpdateStudent(stu.id, {
                                studentNo: Number(editStuNo) || stu.studentNo,
                                fullName: editStuName,
                              });
                              setEditingStuId(null);
                            }}
                            className="rounded bg-[#16A34A] px-2.5 py-1 text-xs font-bold text-white"
                          >
                            Kaydet
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingStuId(null)}
                            className="rounded border border-[#D8D3C6] px-2.5 py-1 text-xs text-[#524E46]"
                          >
                            İptal
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-3">
                            <span className="font-mono-tabular w-10 text-xs font-bold text-[#6B21A8]">
                              {stu.studentNo}
                            </span>
                            <span className="text-sm font-medium text-[#1C1B18]">{stu.fullName}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingStuId(stu.id);
                                setEditStuName(stu.fullName);
                                setEditStuNo(String(stu.studentNo));
                              }}
                              className="rounded p-1.5 text-[#524E46] hover:bg-[#F3F0E8]"
                              title="Düzenle"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            {confirmDeleteStuId === stu.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteStudent(stu.id);
                                    setConfirmDeleteStuId(null);
                                  }}
                                  className="rounded bg-[#E11D48] px-2 py-1 text-xs font-bold text-white"
                                >
                                  Sil
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteStuId(null)}
                                  className="rounded border border-[#D8D3C6] px-2 py-1 text-xs text-[#524E46]"
                                >
                                  Vazgeç
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteStuId(stu.id)}
                                className="rounded p-1.5 text-[#524E46] hover:bg-[#FFE4E6] hover:text-[#9F1239]"
                                title="Sil"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Student History Modal */}
      {historyStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`${historyStudent.fullName} Performans Geçmişi`}
        >
          <div className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E5E0D5] pb-3">
              <div>
                <p className="font-mono-tabular text-xs font-bold text-[#6B21A8]">
                  Öğrenci No: {historyStudent.studentNo}
                </p>
                <h3 className="font-display text-xl font-bold text-[#1C1B18]">
                  {historyStudent.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHistoryStudent(null)}
                className="rounded-lg p-1.5 text-[#524E46] hover:bg-[#F3F0E8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {studentHistoryRecords.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#524E46]">
                Bu öğrenci için henüz günlük performans kaydı girilmemiş.
              </p>
            ) : (
              <div className="divide-y divide-[#F0ECE3]">
                {studentHistoryRecords.map((rec) => {
                  const isRecAbsent = rec.attendance === 'yok';
                  const lvl = getEmojiLevel(rec.score);
                  return (
                    <div key={rec.id} className="py-3 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-tabular font-bold text-[#1C1B18]">
                          {rec.date} · {rec.subject}
                        </span>
                        {isRecAbsent ? (
                          <span className="font-mono-tabular font-bold text-[#9F1239]">
                            Yoklama: GELMEDİ · İşlem eklenmedi (Pasif)
                          </span>
                        ) : (
                          <span
                            className="font-mono-tabular font-bold"
                            style={{ color: lvl.text }}
                          >
                            {lvl.emoji} {lvl.label} ({rec.score}/5) · Yoklama:{' '}
                            {rec.attendance.toUpperCase()} · Ödev: {rec.homework.toUpperCase()}
                          </span>
                        )}
                      </div>
                      {!isRecAbsent && rec.behaviorTag && (
                        <p className="mt-1 text-xs font-semibold text-[#6B21A8]">
                          Rozet: {rec.behaviorTag}
                        </p>
                      )}
                      {!isRecAbsent && rec.note && (
                        <p className="mt-1 text-xs text-[#423F39]">{rec.note}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
