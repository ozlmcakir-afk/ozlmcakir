import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CalendarArrowUp,
  Check,
  CheckSquare,
  ClipboardCheck,
  Gamepad2,
  ListTodo,
  Play,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import {
  findAcademicWeekForDate,
  findHolidayForDate,
  formatLocalDateISO,
} from '../data/curriculum2026';
import {
  getLiveSlotStatus,
  getWeekdayKeyFromDate,
  SUBJECT_TONES,
  WEEKDAY_ORDER,
  WEEKLY_TIMETABLE,
} from '../data/timetable';
import {
  BuiltInGameId,
  DailyPlanData,
  DailyTask,
  SubjectName,
  TopicGame,
} from '../types/agenda';
import { findNearestSchoolDate } from './AgendaDateBar';

interface DailyPlannerViewProps {
  selectedDate: string;
  plan: DailyPlanData;
  games: TopicGame[];
  onChangeDate: (dateStr: string) => void;
  onSavePlan: (
    date: string,
    updater: Partial<Omit<DailyPlanData, 'id' | 'ownerId' | 'date'>>
  ) => Promise<void>;
  onOpenAddGameForTopic: (prefill: {
    subject: SubjectName;
    topic: string;
    weekNumber?: number;
  }) => void;
  onLaunchLibraryGame: (game: TopicGame) => void;
  onLaunchBuiltInGame: (id: BuiltInGameId) => void;
  onJumpToPerformance: (subject: string) => void;
}

const BUILTIN_BY_SUBJECT: Partial<Record<SubjectName, BuiltInGameId>> = {
  Matematik: 'math-place-value',
  'Fen Bilimleri': 'science-classify',
  Türkçe: 'turkish-synonyms',
  'Hayat Bilgisi': 'life-safety',
};

export function DailyPlannerView({
  selectedDate,
  plan,
  games,
  onChangeDate,
  onSavePlan,
  onOpenAddGameForTopic,
  onLaunchLibraryGame,
  onLaunchBuiltInGame,
  onJumpToPerformance,
}: DailyPlannerViewProps) {
  const [now, setNow] = useState(() => new Date());
  const [newTaskText, setNewTaskText] = useState('');
  const [draftGeneral, setDraftGeneral] = useState(plan.generalNote);
  const [draftHomework, setDraftHomework] = useState(plan.homeworkNote);
  const [draftParent, setDraftParent] = useState(plan.parentNote);
  const [draftLessonNotes, setDraftLessonNotes] = useState<Record<string, string>>(
    plan.lessonNotes
  );
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    setDraftGeneral(plan.generalNote);
    setDraftHomework(plan.homeworkNote);
    setDraftParent(plan.parentNote);
    setDraftLessonNotes(plan.lessonNotes);
  }, [plan.date, plan.generalNote, plan.homeworkNote, plan.parentNote, plan.lessonNotes]);

  const showSavedToast = (label = 'Değişiklikler kaydedildi') => {
    setSaveFeedback(label);
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => setSaveFeedback(null), 2200);
  };

  const weekday = getWeekdayKeyFromDate(selectedDate);
  const holiday = findHolidayForDate(selectedDate);
  const academicWeek = findAcademicWeekForDate(selectedDate);
  const todayStr = formatLocalDateISO(now);
  const isToday = selectedDate === todayStr;

  const liveStatus = useMemo(
    () => (isToday && !holiday ? getLiveSlotStatus(now, weekday) : null),
    [isToday, holiday, now, weekday]
  );

  const slots = weekday ? WEEKLY_TIMETABLE[weekday] : [];

  const handleToggleSlotComplete = async (slotId: string) => {
    const exists = plan.completedSlots.includes(slotId);
    const next = exists
      ? plan.completedSlots.filter((id) => id !== slotId)
      : [...plan.completedSlots, slotId];
    await onSavePlan(selectedDate, { completedSlots: next });
    showSavedToast();
  };

  const handleSaveLessonNote = async (slotId: string) => {
    const nextNotes = {
      ...draftLessonNotes,
      [slotId]: draftLessonNotes[slotId] ?? '',
    };
    await onSavePlan(selectedDate, { lessonNotes: nextNotes });
    showSavedToast('Ders notu kaydedildi');
  };

  const handleSaveNotesBundle = async () => {
    await onSavePlan(selectedDate, {
      generalNote: draftGeneral,
      homeworkNote: draftHomework,
      parentNote: draftParent,
    });
    showSavedToast('Ajanda notları kaydedildi');
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = newTaskText.trim();
    if (!text) return;
    const task: DailyTask = {
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      text,
      done: false,
    };
    setNewTaskText('');
    await onSavePlan(selectedDate, { tasks: [...plan.tasks, task] });
    showSavedToast('Görev eklendi');
  };

  const handleToggleTask = async (taskId: string) => {
    const next = plan.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t));
    await onSavePlan(selectedDate, { tasks: next });
  };

  const handleDeleteTask = async (taskId: string) => {
    const next = plan.tasks.filter((t) => t.id !== taskId);
    await onSavePlan(selectedDate, { tasks: next });
  };

  const completedCount = slots.filter((s) => plan.completedSlots.includes(s.id)).length;
  const doneTasksCount = plan.tasks.filter((t) => t.done).length;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.75fr_1fr]">
      {/* LEFT COLUMN: Chronological Daily Lesson Flow */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1C1B18]">
              Günün Ders Akışı
            </h2>
            <p className="text-sm text-[#524E46]">
              {weekday && !holiday
                ? `${WEEKDAY_ORDER.find((w) => w.key === weekday)?.label} · ${slots.length} ders saati · ${completedCount}/${slots.length} tamamlandı`
                : holiday
                  ? holiday.description
                  : 'Hafta sonu günü · Ders programı Pazartesi–Cuma günleri uygulanır'}
            </p>
          </div>

          {saveFeedback && (
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#16A34A]">
              <Check className="h-4 w-4" />
              {saveFeedback}
            </span>
          )}
        </div>

        {(!weekday || holiday) && (
          <div className="rounded-2xl border border-[#FDE68A] bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7]/60 p-6">
            <h3 className="font-display text-lg font-bold text-[#92400E]">
              {holiday ? holiday.title : 'Hafta Sonu Planlama Görünümü'}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#78350F]">
              {holiday
                ? `${holiday.description} döneminde ders işlenmemektedir. Dilerseniz sağdaki ajanda alanına tatil hazırlık notlarınızı kaydedebilir veya bir sonraki okul gününe geçebilirsiniz.`
                : 'Seçili tarih hafta sonuna denk geliyor. Hazırlık yapmak için en yakın okul gününe veya haftalık programdaki herhangi bir güne geçebilirsiniz.'}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeDate(findNearestSchoolDate(selectedDate))}
                className="flex items-center gap-2 rounded-lg bg-[#16A34A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
              >
                <CalendarArrowUp className="h-4 w-4" />
                <span>En Yakın Okul Gününe Geç</span>
              </button>
            </div>
          </div>
        )}

        {weekday && !holiday && (
          <div className="space-y-3">
            {slots.map((slot) => {
              const tone = SUBJECT_TONES[slot.subject];
              const isCompleted = plan.completedSlots.includes(slot.id);
              const isActiveNow = liveStatus?.activeSlotId === slot.id;
              const isBreakActiveNow = liveStatus?.activeBreakAfterSlotId === slot.id;
              const curr = academicWeek?.subjects[slot.subject];

              const matchingGames = games.filter((g) => {
                if (g.subject !== slot.subject) return false;
                if (g.weekNumber && academicWeek) {
                  return g.weekNumber === academicWeek.weekNumber;
                }
                return true;
              });

              const builtInId = BUILTIN_BY_SUBJECT[slot.subject];
              const noteVal = draftLessonNotes[slot.id] ?? '';

              return (
                <div key={slot.id} className="space-y-2">
                  <article
                    className="overflow-hidden rounded-2xl border bg-white transition-shadow"
                    style={{
                      borderColor: isActiveNow ? tone.accent : tone.border,
                      boxShadow: isActiveNow ? `0 0 0 2px ${tone.accent}33` : undefined,
                    }}
                  >
                    {/* Colorful Subject Header Strip */}
                    <div
                      className="flex flex-col gap-3 border-b px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5 sm:py-3.5"
                      style={{
                        backgroundColor: tone.headerBg,
                        borderColor: tone.border,
                      }}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#524E46]">
                          <span
                            className="font-mono-tabular font-bold"
                            style={{ color: tone.text }}
                          >
                            {slot.label}
                          </span>
                          <span>·</span>
                          <span>{slot.slotIndex}. Ders</span>
                          {slot.note && (
                            <>
                              <span>·</span>
                              <span className="font-bold text-[#9A3412]">{slot.note}</span>
                            </>
                          )}
                          {isActiveNow && (
                            <>
                              <span>·</span>
                              <span className="font-bold text-[#166534]">
                                Şu An İşleniyor
                              </span>
                            </>
                          )}
                        </div>

                        <h3
                          className="mt-1 font-display text-lg font-bold"
                          style={{ color: tone.text }}
                        >
                          {slot.subject}
                        </h3>
                      </div>

                      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                        <button
                          type="button"
                          onClick={() => onJumpToPerformance(slot.subject)}
                          className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-white/80 bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#1C1B18] transition-colors hover:bg-white"
                          title="Bu ders için öğrenci performansı gir"
                        >
                          <ClipboardCheck className="h-3.5 w-3.5 shrink-0" style={{ color: tone.accent }} />
                          <span>Performans</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleSlotComplete(slot.id)}
                          className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                            isCompleted
                              ? 'border-[#16A34A] bg-[#16A34A] text-white'
                              : 'border-white/80 bg-white/90 text-[#1C1B18] hover:bg-white'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckSquare className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <Square className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span>{isCompleted ? 'İşlendi' : 'İşaretle'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-4 sm:p-5">
                      {/* Annual Plan Context */}
                      {curr && (
                        <div
                          className="rounded-xl px-3.5 py-2.5 text-sm"
                          style={{ backgroundColor: tone.softBg }}
                        >
                          <p className="text-xs font-bold" style={{ color: tone.text }}>
                            {academicWeek?.label} Yıllık Plan · {curr.unit}
                          </p>
                          <p className="mt-0.5 font-semibold text-[#1C1B18]">{curr.topic}</p>
                          <p className="mt-1 text-xs leading-relaxed text-[#423F39]">
                            <strong className="text-[#1C1B18]">Kazanım:</strong> {curr.outcome}
                          </p>
                          {curr.assessment && (
                            <p className="mt-0.5 text-xs text-[#524E46]">
                              <strong className="text-[#1C1B18]">Değerlendirme:</strong>{' '}
                              {curr.assessment}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Teacher's Editable Lesson Note */}
                      <div className="mt-3">
                        <div className="flex items-center justify-between">
                          <label
                            htmlFor={`note-${slot.id}`}
                            className="text-xs font-semibold text-[#524E46]"
                          >
                            Ders İşleniş & Etkinlik Notum
                          </label>
                          {noteVal !== (plan.lessonNotes[slot.id] ?? '') && (
                            <button
                              type="button"
                              onClick={() => handleSaveLessonNote(slot.id)}
                              className="text-xs font-bold hover:underline"
                              style={{ color: tone.text }}
                            >
                              Notu Kaydet
                            </button>
                          )}
                        </div>
                        <textarea
                          id={`note-${slot.id}`}
                          rows={2}
                          value={noteVal}
                          onChange={(e) =>
                            setDraftLessonNotes((prev) => ({
                              ...prev,
                              [slot.id]: e.target.value,
                            }))
                          }
                          onBlur={() => {
                            if (noteVal !== (plan.lessonNotes[slot.id] ?? '')) {
                              void handleSaveLessonNote(slot.id);
                            }
                          }}
                          placeholder="Ders akışı, sayfa numarası, materyal veya hatırlatma yazın..."
                          className="mt-1 w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] placeholder-[#8A857B] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                        />
                      </div>

                      {/* Linked Topic Games Row */}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0ECE3] pt-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="flex items-center gap-1 text-xs font-semibold text-[#524E46]">
                            <Gamepad2 className="h-3.5 w-3.5" style={{ color: tone.accent }} />
                            <span>Konu Oyunları:</span>
                          </span>

                          {matchingGames.slice(0, 2).map((g) => (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => onLaunchLibraryGame(g)}
                              className="flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors hover:opacity-90"
                              style={{
                                borderColor: tone.border,
                                backgroundColor: tone.softBg,
                                color: tone.text,
                              }}
                            >
                              <Play className="h-3 w-3" />
                              <span>{g.title}</span>
                            </button>
                          ))}

                          {builtInId && (
                            <button
                              type="button"
                              onClick={() => onLaunchBuiltInGame(builtInId)}
                              className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                              style={{ backgroundColor: tone.accent }}
                            >
                              <Play className="h-3 w-3" />
                              <span>Akıllı Tahta Oyunu</span>
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onOpenAddGameForTopic({
                              subject: slot.subject,
                              topic: curr?.topic ?? `${slot.subject} Dersi`,
                              weekNumber: academicWeek?.weekNumber,
                            })
                          }
                          className="flex items-center gap-1 text-xs font-bold hover:underline"
                          style={{ color: tone.text }}
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Bu Konuya Oyun Ekle</span>
                        </button>
                      </div>
                    </div>
                  </article>

                  {/* Break / Lunch Divider */}
                  {slot.breakAfter && (
                    <div
                      className={`flex items-center justify-between rounded-xl border px-4 py-2 text-xs font-semibold ${
                        slot.breakAfter.isLunch
                          ? 'border-[#FDBA74] bg-[#FFEDD5] text-[#9A3412]'
                          : isBreakActiveNow
                            ? 'border-[#86EFAC] bg-[#DCFCE7] text-[#166534]'
                            : 'border-[#BAE6FD] bg-[#E0F2FE] text-[#075985]'
                      }`}
                    >
                      <span>
                        {slot.breakAfter.label}
                        {isBreakActiveNow ? ' · Şu an teneffüs' : ''}
                      </span>
                      <span className="font-mono-tabular">
                        {slot.breakAfter.startTime.replace(':', '.')}-
                        {slot.breakAfter.endTime.replace(':', '.')}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* RIGHT COLUMN: Daily Agenda Notes, Homework, Parent Notes & Tasks */}
      <aside className="space-y-4">
        {/* Tasks Checklist */}
        <div className="overflow-hidden rounded-2xl border border-[#C7D2FE] bg-white">
          <div className="flex items-center justify-between border-b border-[#C7D2FE] bg-[#E0E7FF] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <ListTodo className="h-4 w-4 text-[#3730A3]" />
              <h2 className="font-display text-lg font-bold text-[#3730A3]">
                Günlük Yapılacaklar
              </h2>
            </div>
            <span className="font-mono-tabular text-xs font-bold text-[#3730A3]">
              {doneTasksCount}/{plan.tasks.length}
            </span>
          </div>

          <div className="p-5">
            <form onSubmit={handleAddTask} className="flex gap-2">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                placeholder="Örn: Zümre tutanağı imzalanacak..."
                className="min-h-[42px] min-w-0 flex-1 rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] placeholder-[#8A857B] focus:border-[#4F46E5] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[42px] shrink-0 rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white hover:bg-[#4338CA]"
              >
                Ekle
              </button>
            </form>

            {plan.tasks.length === 0 ? (
              <p className="mt-3 text-xs text-[#8A857B]">
                Bu tarih için henüz yapılacak görev eklenmedi.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#F0ECE3]">
                {plan.tasks.map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-2 py-2">
                    <button
                      type="button"
                      onClick={() => handleToggleTask(t.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      {t.done ? (
                        <CheckSquare className="h-4 w-4 shrink-0 text-[#16A34A]" />
                      ) : (
                        <Square className="h-4 w-4 shrink-0 text-[#4F46E5]" />
                      )}
                      <span
                        className={`text-sm ${
                          t.done ? 'text-[#8A857B] line-through' : 'text-[#1C1B18]'
                        }`}
                      >
                        {t.text}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTask(t.id)}
                      aria-label="Görevi sil"
                      className="rounded p-1 text-[#8A857B] hover:bg-[#FFE4E6] hover:text-[#9F1239]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Teacher Agenda Notes Card */}
        <div className="overflow-hidden rounded-2xl border border-[#FDE68A] bg-white">
          <div className="flex items-center justify-between border-b border-[#FDE68A] bg-[#FEF3C7] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#92400E]" />
              <h2 className="font-display text-lg font-bold text-[#92400E]">
                Günün Ajanda Notları
              </h2>
            </div>
            <button
              type="button"
              onClick={handleSaveNotesBundle}
              className="rounded-lg bg-[#D97706] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#B45309]"
            >
              Kaydet
            </button>
          </div>

          <div className="space-y-4 p-5">
            <div>
              <label
                htmlFor="general-note"
                className="block text-xs font-bold text-[#524E46]"
              >
                Genel Günlük Not
              </label>
              <textarea
                id="general-note"
                rows={3}
                maxLength={4000}
                value={draftGeneral}
                onChange={(e) => setDraftGeneral(e.target.value)}
                onBlur={() => {
                  if (draftGeneral !== plan.generalNote) void handleSaveNotesBundle();
                }}
                placeholder="Nöbet, etkinlik, toplantı veya gün sonu değerlendirmesi..."
                className="mt-1 w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] placeholder-[#8A857B] focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="homework-note"
                className="block text-xs font-bold text-[#524E46]"
              >
                Bugün Verilen Ödevler
              </label>
              <textarea
                id="homework-note"
                rows={3}
                maxLength={2000}
                value={draftHomework}
                onChange={(e) => setDraftHomework(e.target.value)}
                onBlur={() => {
                  if (draftHomework !== plan.homeworkNote) void handleSaveNotesBundle();
                }}
                placeholder="Matematik s.42, Türkçe okuma metni..."
                className="mt-1 w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] placeholder-[#8A857B] focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="parent-note"
                className="block text-xs font-bold text-[#524E46]"
              >
                Veli / Zümre Bilgilendirme Notu
              </label>
              <textarea
                id="parent-note"
                rows={2}
                maxLength={2000}
                value={draftParent}
                onChange={(e) => setDraftParent(e.target.value)}
                onBlur={() => {
                  if (draftParent !== plan.parentNote) void handleSaveNotesBundle();
                }}
                placeholder="Velilere iletilecek duyuru veya malzeme hatırlatması..."
                className="mt-1 w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] placeholder-[#8A857B] focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
