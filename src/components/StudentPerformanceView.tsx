import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  History,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { MAARIF_BEHAVIOR_TAGS } from '../data/curriculum2026';
import { ALL_SUBJECTS } from '../data/timetable';
import { makePerformanceId } from '../hooks/useAgendaStore';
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
  onBulkAddStudents: (rawLines: string) => Promise<number>;
  onUpdateStudent: (
    id: string,
    patch: Partial<Pick<Student, 'fullName' | 'studentNo' | 'active'>>
  ) => Promise<void>;
  onDeleteStudent: (id: string) => Promise<void>;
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
  onUpdateStudent,
  onDeleteStudent,
}: StudentPerformanceViewProps) {
  const [search, setSearch] = useState('');
  const [rosterModalOpen, setRosterModalOpen] = useState(false);
  const [historyStudent, setHistoryStudent] = useState<Student | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [bulkSuccessMsg, setBulkSuccessMsg] = useState<string | null>(null);

  // Roster form state
  const [newName, setNewName] = useState('');
  const [newNo, setNewNo] = useState('');
  const [bulkText, setBulkText] = useState('');
  const [editingStuId, setEditingStuId] = useState<string | null>(null);
  const [editStuName, setEditStuName] = useState('');
  const [editStuNo, setEditStuNo] = useState('');
  const [confirmDeleteStuId, setConfirmDeleteStuId] = useState<string | null>(null);

  const activeStudents = useMemo(() => students.filter((s) => s.active), [students]);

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
    let fullHomeworkCount = 0;

    for (const s of activeStudents) {
      const perfId = makePerformanceId(selectedDate, selectedSubject, s.id);
      const perf = performances[perfId];
      if (perf) {
        loggedCount++;
        if (perf.attendance === 'geldi' || perf.attendance === 'gec') presentCount++;
        if (perf.attendance !== 'yok') totalScore += perf.score;
        if (perf.homework === 'tam') fullHomeworkCount++;
      }
    }

    const avgScore =
      loggedCount > 0 ? (totalScore / Math.max(1, presentCount || loggedCount)).toFixed(1) : '—';

    return {
      totalStudents: activeStudents.length,
      loggedCount,
      presentCount,
      avgScore,
      fullHomeworkCount,
    };
  }, [activeStudents, performances, selectedDate, selectedSubject]);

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
      'Günlük Puan (1-5)',
      'Ödev Durumu',
      'Maarif Davranış Etiketi',
      'Öğretmen Notu',
    ];
    const rows = activeStudents.map((s) => {
      const perf = performances[makePerformanceId(selectedDate, selectedSubject, s.id)];
      return [
        selectedDate,
        selectedSubject,
        String(s.studentNo),
        s.fullName,
        perf ? perf.attendance : 'kayit_yok',
        perf ? String(perf.score) : '',
        perf ? perf.homework : '',
        perf ? perf.behaviorTag : '',
        perf ? perf.note.replace(/[\r\n;]+/g, ' ') : '',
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

  const handleAddSingleStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await onAddStudent(newName.trim(), newNo ? Number(newNo) : undefined);
    setNewName('');
    setNewNo('');
  };

  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkText.trim()) return;
    const count = await onBulkAddStudents(bulkText);
    setBulkText('');
    setBulkSuccessMsg(`${count} öğrenci sınıf listesine eklendi.`);
    window.setTimeout(() => setBulkSuccessMsg(null), 3000);
  };

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <section className="rounded-xl border border-[#E4E2DA] bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1C1B18]">
              Günlük Öğrenci Performans Çizelgesi
            </h2>
            <p className="mt-0.5 text-sm text-[#5C5850]">
              {selectedDate} · {selectedSubject} · Kayıtlı {summary.totalStudents} öğrenci ·{' '}
              <span className="font-mono-tabular">
                {summary.loggedCount}/{summary.totalStudents}
              </span>{' '}
              değerlendirildi · Ortalama Puan:{' '}
              <span className="font-mono-tabular font-semibold text-[#166534]">
                {summary.avgScore}
              </span>{' '}
              · Ödev Tam:{' '}
              <span className="font-mono-tabular">{summary.fullHomeworkCount}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onMarkAllPresent(selectedDate, selectedSubject)}
              className="flex items-center gap-1.5 rounded-lg bg-[#166534] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#14532D]"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Tümünü Geldi İşaretle</span>
            </button>

            <button
              type="button"
              onClick={() => setRosterModalOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-[#1C1B18] transition-colors hover:bg-[#F3F1EB]"
            >
              <Users className="h-4 w-4 text-[#166534]" />
              <span>Sınıf Listesi ({students.length})</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 rounded-lg border border-[#E4E2DA] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1B18] transition-colors hover:bg-[#F3F1EB]"
            >
              <Download className="h-4 w-4 text-[#5C5850]" />
              <span>CSV İndir</span>
            </button>
          </div>
        </div>

        {/* Subject & Search Filter Row */}
        <div className="mt-4 flex flex-col gap-3 border-t border-[#F0EEE6] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="perf-subject" className="text-xs font-semibold text-[#5C5850]">
              Değerlendirme Alanı:
            </label>
            <select
              id="perf-subject"
              value={selectedSubject}
              onChange={(e) => onChangeSubject(e.target.value)}
              className="rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] px-3 py-1.5 text-sm font-medium text-[#1C1B18] focus:border-[#166534] focus:outline-none"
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
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#5C5850]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Öğrenci adı veya no ara..."
              className="w-full rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] py-1.5 pl-9 pr-3 text-sm text-[#1C1B18] placeholder-[#8A857B] focus:border-[#166534] focus:bg-white focus:outline-none"
            />
          </label>
        </div>
      </section>

      {/* High-Density Performance Ledger Table */}
      <section className="overflow-hidden rounded-xl border border-[#E4E2DA] bg-white">
        {filteredStudents.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#1C1B18]">Öğrenci bulunamadı.</p>
            <p className="mt-1 text-xs text-[#5C5850]">
              Sınıf Listesi penceresinden tek tek veya toplu olarak 3-A sınıfı öğrencilerinizi ekleyebilirsiniz.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E4E2DA] bg-[#FAF9F6] text-xs font-semibold uppercase tracking-wider text-[#5C5850]">
                  <th className="w-16 px-3 py-3">No</th>
                  <th className="w-48 px-3 py-3">Öğrenci</th>
                  <th className="w-44 px-3 py-3">Yoklama</th>
                  <th className="w-44 px-3 py-3">Günlük Puan</th>
                  <th className="w-44 px-3 py-3">Ödev</th>
                  <th className="w-44 px-3 py-3">Maarif Gözlemi</th>
                  <th className="px-3 py-3">Günlük Not</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EEE6]">
                {filteredStudents.map((stu) => {
                  const perfId = makePerformanceId(selectedDate, selectedSubject, stu.id);
                  const perf = performances[perfId];
                  const attendance: AttendanceStatus = perf?.attendance ?? 'geldi';
                  const score = perf?.score ?? 5;
                  const homework: HomeworkStatus = perf?.homework ?? 'tam';
                  const behaviorTag = perf?.behaviorTag ?? '';
                  const currentNote = noteDrafts[perfId] ?? perf?.note ?? '';
                  const isLogged = Boolean(perf);

                  return (
                    <tr
                      key={stu.id}
                      className={`transition-colors hover:bg-[#FAF9F6]/70 ${
                        isLogged ? '' : 'opacity-90'
                      }`}
                    >
                      <td className="font-mono-tabular px-3 py-2.5 text-xs font-semibold text-[#5C5850]">
                        {stu.studentNo}
                      </td>

                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => setHistoryStudent(stu)}
                          className="group flex items-center gap-1.5 text-left font-medium text-[#1C1B18] hover:text-[#166534]"
                          title="Öğrencinin geçmiş performansını gör"
                        >
                          <span>{stu.fullName}</span>
                          <History className="h-3.5 w-3.5 text-[#8A857B] opacity-0 transition-opacity group-hover:opacity-100" />
                        </button>
                      </td>

                      {/* Attendance */}
                      <td className="px-3 py-2.5">
                        <div className="inline-flex rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] p-0.5">
                          {(
                            [
                              { id: 'geldi', label: 'Geldi', activeCls: 'bg-[#166534] text-white' },
                              { id: 'gec', label: 'Geç', activeCls: 'bg-[#B45309] text-white' },
                              { id: 'yok', label: 'Yok', activeCls: 'bg-[#991B1B] text-white' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                onUpsertPerformance(stu.id, selectedDate, selectedSubject, {
                                  attendance: opt.id,
                                })
                              }
                              className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                                isLogged && attendance === opt.id
                                  ? opt.activeCls
                                  : 'text-[#5C5850] hover:text-[#1C1B18]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </td>

                      {/* 1-5 Score */}
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((n) => {
                            const active = isLogged ? n <= score : false;
                            return (
                              <button
                                key={n}
                                type="button"
                                onClick={() =>
                                  onUpsertPerformance(stu.id, selectedDate, selectedSubject, {
                                    score: n,
                                  })
                                }
                                title={`${n} Puan`}
                                className="rounded p-0.5 transition-colors hover:bg-[#F3F1EB]"
                              >
                                <Star
                                  className={`h-4 w-4 ${
                                    active
                                      ? 'fill-[#B45309] text-[#B45309]'
                                      : 'text-[#D6D3C9]'
                                  }`}
                                />
                              </button>
                            );
                          })}
                          <span className="font-mono-tabular ml-1.5 text-xs font-semibold text-[#5C5850]">
                            {isLogged ? `${score}/5` : '—'}
                          </span>
                        </div>
                      </td>

                      {/* Homework */}
                      <td className="px-3 py-2.5">
                        <div className="inline-flex rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] p-0.5">
                          {(
                            [
                              { id: 'tam', label: 'Tam', activeCls: 'bg-[#166534] text-white' },
                              { id: 'eksik', label: 'Eksik', activeCls: 'bg-[#B45309] text-white' },
                              { id: 'yok', label: 'Yok', activeCls: 'bg-[#991B1B] text-white' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                onUpsertPerformance(stu.id, selectedDate, selectedSubject, {
                                  homework: opt.id,
                                })
                              }
                              className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                                isLogged && homework === opt.id
                                  ? opt.activeCls
                                  : 'text-[#5C5850] hover:text-[#1C1B18]'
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
                          value={behaviorTag}
                          onChange={(e) =>
                            onUpsertPerformance(stu.id, selectedDate, selectedSubject, {
                              behaviorTag: e.target.value,
                            })
                          }
                          aria-label={`${stu.fullName} davranış gözlemi`}
                          className="w-full rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] px-2 py-1.5 text-xs text-[#1C1B18] focus:border-[#166534] focus:bg-white focus:outline-none"
                        >
                          <option value="">Seçilmedi</option>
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
                          className="w-full rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] px-2.5 py-1.5 text-xs text-[#1C1B18] placeholder-[#8A857B] focus:border-[#166534] focus:bg-white focus:outline-none"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Roster Management Modal */}
      {rosterModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="3-A Sınıfı Öğrenci Listesi"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4E2DA] bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E4E2DA] pb-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1C1B18]">
                  3-A Sınıfı Öğrenci Listesi Yönetimi
                </h2>
                <p className="text-xs text-[#5C5850]">
                  Toplam {students.length} öğrenci · Başlangıç listesini düzenleyebilir veya toplu liste yapıştırabilirsiniz.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRosterModalOpen(false)}
                className="rounded-lg p-1.5 text-[#5C5850] hover:bg-[#F3F1EB]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Single Add */}
            <form onSubmit={handleAddSingleStudent} className="flex flex-wrap gap-2">
              <input
                type="number"
                min={1}
                max={9999}
                value={newNo}
                onChange={(e) => setNewNo(e.target.value)}
                placeholder="No"
                className="font-mono-tabular w-24 rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1B18] focus:border-[#166534] focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                required
                maxLength={120}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Öğrenci Adı Soyadı"
                className="min-w-0 flex-1 rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1B18] focus:border-[#166534] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="flex items-center gap-1 rounded-lg bg-[#166534] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532D]"
              >
                <Plus className="h-4 w-4" />
                <span>Ekle</span>
              </button>
            </form>

            {/* Bulk Paste */}
            <form onSubmit={handleBulkSubmit} className="mt-4 rounded-xl border border-[#E4E2DA] bg-[#FAF9F6] p-3.5">
              <label className="block text-xs font-semibold text-[#1C1B18]">
                Toplu Öğrenci Ekle (Her satıra bir öğrenci; isteğe bağlı başında numara olabilir)
              </label>
              <textarea
                rows={3}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={'111 Ali Veli Yılmaz\n112 Zeynep Kaya'}
                className="mt-1.5 w-full rounded-lg border border-[#E4E2DA] bg-white px-3 py-2 text-xs text-[#1C1B18] focus:border-[#166534] focus:outline-none"
              />
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs font-medium text-[#166534]">
                  {bulkSuccessMsg ?? ''}
                </span>
                <button
                  type="submit"
                  className="rounded-lg border border-[#166534] bg-white px-3 py-1.5 text-xs font-semibold text-[#166534] hover:bg-[#F0FDF4]"
                >
                  Satırları Listeye Ekle
                </button>
              </div>
            </form>

            {/* Student Rows */}
            <div className="mt-4 divide-y divide-[#F0EEE6] border-t border-[#E4E2DA]">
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
                        className="font-mono-tabular w-20 rounded border border-[#E4E2DA] px-2 py-1 text-xs"
                      />
                      <input
                        type="text"
                        value={editStuName}
                        onChange={(e) => setEditStuName(e.target.value)}
                        className="flex-1 rounded border border-[#E4E2DA] px-2 py-1 text-sm"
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
                        className="rounded bg-[#166534] px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        Kaydet
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingStuId(null)}
                        className="rounded border border-[#E4E2DA] px-2.5 py-1 text-xs text-[#5C5850]"
                      >
                        İptal
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <span className="font-mono-tabular w-10 text-xs font-semibold text-[#5C5850]">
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
                          className="rounded p-1.5 text-[#5C5850] hover:bg-[#F3F1EB]"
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
                              className="rounded bg-[#991B1B] px-2 py-1 text-xs font-semibold text-white"
                            >
                              Sil
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteStuId(null)}
                              className="rounded border border-[#E4E2DA] px-2 py-1 text-xs text-[#5C5850]"
                            >
                              Vazgeç
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteStuId(stu.id)}
                            className="rounded p-1.5 text-[#5C5850] hover:bg-[#FEF2F2] hover:text-[#991B1B]"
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
          <div className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E4E2DA] bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E4E2DA] pb-3">
              <div>
                <p className="font-mono-tabular text-xs font-semibold text-[#5C5850]">
                  Öğrenci No: {historyStudent.studentNo}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#1C1B18]">
                  {historyStudent.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHistoryStudent(null)}
                className="rounded-lg p-1.5 text-[#5C5850] hover:bg-[#F3F1EB]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {studentHistoryRecords.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#5C5850]">
                Bu öğrenci için henüz günlük performans kaydı girilmemiş.
              </p>
            ) : (
              <div className="divide-y divide-[#F0EEE6]">
                {studentHistoryRecords.map((rec) => (
                  <div key={rec.id} className="py-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tabular font-semibold text-[#1C1B18]">
                        {rec.date} · {rec.subject}
                      </span>
                      <span className="font-mono-tabular font-semibold text-[#166534]">
                        Puan: {rec.score}/5 · Yoklama: {rec.attendance.toUpperCase()} · Ödev:{' '}
                        {rec.homework.toUpperCase()}
                      </span>
                    </div>
                    {rec.behaviorTag && (
                      <p className="mt-1 text-xs font-medium text-[#B45309]">
                        Gözlem: {rec.behaviorTag}
                      </p>
                    )}
                    {rec.note && <p className="mt-1 text-xs text-[#423F39]">{rec.note}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
