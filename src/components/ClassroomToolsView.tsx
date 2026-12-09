import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Timer,
  UserCheck,
  UserX,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { makePerformanceId } from '../hooks/useAgendaStore';
import { Student, StudentPerformance } from '../types/agenda';

interface ClassroomToolsViewProps {
  selectedDate: string;
  selectedSubject: string;
  students: Student[];
  performances: Record<string, StudentPerformance>;
}

const PRESET_MINUTES = [5, 10, 15, 20, 40] as const;

function formatTimerMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function playGentleBellChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Gentle two-phrase classroom bell chime (C6 -> E6 -> G6, soft sine + warm overtone)
    const notes = [
      { freq: 1046.5, start: 0, duration: 0.75, gain: 0.14 },
      { freq: 1318.5, start: 0.22, duration: 0.85, gain: 0.14 },
      { freq: 1567.98, start: 0.44, duration: 1.15, gain: 0.16 },
      { freq: 1046.5, start: 1.25, duration: 0.75, gain: 0.11 },
      { freq: 1567.98, start: 1.5, duration: 1.25, gain: 0.14 },
    ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const overtoneGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.start);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(n.freq * 2, now + n.start);

      gainNode.gain.setValueAtTime(0.0001, now + n.start);
      gainNode.gain.exponentialRampToValueAtTime(n.gain, now + n.start + 0.025);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.duration);

      overtoneGain.gain.setValueAtTime(0.0001, now + n.start);
      overtoneGain.gain.exponentialRampToValueAtTime(n.gain * 0.18, now + n.start + 0.02);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.duration * 0.6);

      osc.connect(gainNode);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now + n.start);
      overtone.start(now + n.start);
      osc.stop(now + n.start + n.duration + 0.05);
      overtone.stop(now + n.start + n.duration + 0.05);
    }

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 3400);
  } catch {
    // Audio playback blocked or unavailable in environment
  }
}

export function ClassroomToolsView({
  selectedDate,
  selectedSubject,
  students,
  performances,
}: ClassroomToolsViewProps) {
  // =========================================================
  // 1. GERİ SAYIM SAYACI STATE
  // =========================================================
  const [configuredSeconds, setConfiguredSeconds] = useState<number>(10 * 60);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(10 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [customMinInput, setCustomMinInput] = useState<string>('10');
  const [customSecInput, setCustomSecInput] = useState<string>('00');

  const endTimestampRef = useRef<number | null>(null);
  const remainingSecondsRef = useRef<number>(remainingSeconds);
  remainingSecondsRef.current = remainingSeconds;
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  // Drift-free timer interval
  useEffect(() => {
    if (!isRunning) {
      endTimestampRef.current = null;
      return;
    }

    if (endTimestampRef.current === null) {
      endTimestampRef.current = Date.now() + remainingSecondsRef.current * 1000;
    }

    const tick = () => {
      if (endTimestampRef.current === null) return;
      const msLeft = endTimestampRef.current - Date.now();
      if (msLeft <= 0) {
        setRemainingSeconds(0);
        setIsRunning(false);
        setIsFinished(true);
        endTimestampRef.current = null;
        if (soundEnabledRef.current) {
          playGentleBellChime();
        }
      } else {
        setRemainingSeconds(Math.ceil(msLeft / 1000));
      }
    };

    const id = window.setInterval(tick, 200);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const applyDuration = useCallback((totalSecs: number) => {
    const clamped = Math.max(1, Math.min(180 * 60 + 59, Math.floor(totalSecs)));
    setIsRunning(false);
    setIsFinished(false);
    endTimestampRef.current = null;
    setConfiguredSeconds(clamped);
    setRemainingSeconds(clamped);
    setCustomMinInput(String(Math.floor(clamped / 60)));
    setCustomSecInput(String(clamped % 60).padStart(2, '0'));
  }, []);

  const handlePresetClick = (minutes: number) => {
    applyDuration(minutes * 60);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(0, Math.min(180, parseInt(customMinInput || '0', 10) || 0));
    const secs = Math.max(0, Math.min(59, parseInt(customSecInput || '0', 10) || 0));
    const total = mins * 60 + secs;
    if (total <= 0) {
      applyDuration(60);
      return;
    }
    applyDuration(total);
  };

  const handleStartTimer = () => {
    if (remainingSeconds <= 0) {
      // Restart from configured duration if already at 00:00
      endTimestampRef.current = Date.now() + configuredSeconds * 1000;
      setRemainingSeconds(configuredSeconds);
      setIsFinished(false);
      setIsRunning(true);
      return;
    }
    setIsFinished(false);
    endTimestampRef.current = Date.now() + remainingSeconds * 1000;
    setIsRunning(true);
  };

  const handlePauseTimer = () => {
    if (!isRunning) return;
    if (endTimestampRef.current !== null) {
      const msLeft = Math.max(0, endTimestampRef.current - Date.now());
      setRemainingSeconds(Math.ceil(msLeft / 1000));
    }
    endTimestampRef.current = null;
    setIsRunning(false);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setIsFinished(false);
    endTimestampRef.current = null;
    setRemainingSeconds(configuredSeconds);
  };

  const progressRatio =
    configuredSeconds > 0
      ? Math.max(0, Math.min(1, remainingSeconds / configuredSeconds))
      : 0;
  const ringRadius = 92;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - progressRatio);
  const isWarningPhase =
    !isFinished && remainingSeconds > 0 && (remainingSeconds <= 60 || progressRatio <= 0.15);

  const timerAccentColor = isFinished
    ? '#E11D48'
    : isWarningPhase
      ? '#D97706'
      : '#0D9488';

  // =========================================================
  // 2. RASTGELE ÖĞRENCİ SEÇİCİ STATE & ATTENDANCE FILTERING
  // =========================================================
  const activeStudents = useMemo(
    () => students.filter((s) => s.active).sort((a, b) => a.studentNo - b.studentNo),
    [students]
  );

  // Check who is marked 'yok' (Gelmedi / Devamsız) on selectedDate
  const { presentStudents, absentStudents } = useMemo(() => {
    const allPerfsForDate = Object.values(performances).filter((p) => p.date === selectedDate);
    const present: Student[] = [];
    const absent: Student[] = [];

    for (const stu of activeStudents) {
      const subjPerf = performances[makePerformanceId(selectedDate, selectedSubject, stu.id)];
      const generalPerf = performances[makePerformanceId(selectedDate, 'Genel Günlük', stu.id)];
      const studentDayPerfs = allPerfsForDate.filter((p) => p.studentId === stu.id);

      let isMarkedAbsent = false;
      if (subjPerf) {
        isMarkedAbsent = subjPerf.attendance === 'yok';
      } else if (generalPerf) {
        isMarkedAbsent = generalPerf.attendance === 'yok';
      } else if (studentDayPerfs.length > 0) {
        const hasPresent = studentDayPerfs.some(
          (p) => p.attendance === 'geldi' || p.attendance === 'gec'
        );
        const hasAbsent = studentDayPerfs.some((p) => p.attendance === 'yok');
        isMarkedAbsent = hasAbsent && !hasPresent;
      }

      if (isMarkedAbsent) {
        absent.push(stu);
      } else {
        present.push(stu);
      }
    }

    return { presentStudents: present, absentStudents: absent };
  }, [activeStudents, performances, selectedDate, selectedSubject]);

  const [excludePicked, setExcludePicked] = useState<boolean>(true);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [reelIndex, setReelIndex] = useState<number>(0);

  const spinTimeoutRef = useRef<number | null>(null);

  // Clean up spin timeout on unmount
  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current !== null) {
        window.clearTimeout(spinTimeoutRef.current);
      }
    };
  }, []);

  // Keep pickedIds clean if a student becomes absent or deleted
  const presentIdSet = useMemo(
    () => new Set(presentStudents.map((s) => s.id)),
    [presentStudents]
  );

  const validPickedIds = useMemo(
    () => pickedIds.filter((id) => presentIdSet.has(id)),
    [pickedIds, presentIdSet]
  );

  const availablePool = useMemo(() => {
    if (!excludePicked) return presentStudents;
    const pickedSet = new Set(validPickedIds);
    return presentStudents.filter((s) => !pickedSet.has(s.id));
  }, [presentStudents, excludePicked, validPickedIds]);

  const displaySelectedStudent =
    selectedStudent && presentIdSet.has(selectedStudent.id) ? selectedStudent : null;

  const handlePickStudent = () => {
    if (isSpinning || availablePool.length === 0) return;

    // Pick winner uniformly at random; if excludePicked is off and pool > 1, avoid immediate back-to-back repeat
    let candidateList = availablePool;
    if (!excludePicked && availablePool.length > 1 && displaySelectedStudent) {
      candidateList = availablePool.filter((s) => s.id !== displaySelectedStudent.id);
    }
    const winner = candidateList[Math.floor(Math.random() * candidateList.length)];

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || presentStudents.length <= 1) {
      setSelectedStudent(winner);
      if (excludePicked) {
        setPickedIds((prev) => (prev.includes(winner.id) ? prev : [...prev, winner.id]));
      }
      return;
    }

    setIsSpinning(true);
    const totalSteps = 18;
    let step = 0;

    const runStep = () => {
      step += 1;
      if (step < totalSteps) {
        setReelIndex((prev) => (prev + 1 + Math.floor(Math.random() * 2)) % presentStudents.length);
        // Decelerating wheel cadence: starts fast (~55ms), slows smoothly (~240ms)
        const progress = step / totalSteps;
        const delay = Math.round(55 + progress * progress * 195);
        spinTimeoutRef.current = window.setTimeout(runStep, delay);
      } else {
        const winnerIdx = presentStudents.findIndex((s) => s.id === winner.id);
        if (winnerIdx >= 0) setReelIndex(winnerIdx);
        setSelectedStudent(winner);
        if (excludePicked) {
          setPickedIds((prev) => (prev.includes(winner.id) ? prev : [...prev, winner.id]));
        }
        setIsSpinning(false);
        spinTimeoutRef.current = null;
      }
    };

    runStep();
  };

  const handleResetPool = () => {
    if (spinTimeoutRef.current !== null) {
      window.clearTimeout(spinTimeoutRef.current);
      spinTimeoutRef.current = null;
    }
    setIsSpinning(false);
    setPickedIds([]);
    setSelectedStudent(null);
  };

  // Reel strip items around current reelIndex
  const reelWindow = useMemo(() => {
    if (presentStudents.length === 0) return { prev: null, current: null, next: null };
    const len = presentStudents.length;
    const idx = ((reelIndex % len) + len) % len;
    return {
      prev: len > 1 ? presentStudents[(idx - 1 + len) % len] : null,
      current: presentStudents[idx],
      next: len > 1 ? presentStudents[(idx + 1) % len] : null,
    };
  }, [presentStudents, reelIndex]);

  return (
    <div className="space-y-6">
      {/* Page Title Bar */}
      <section className="rounded-2xl border border-[#CCFBF1] bg-white px-5 py-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#1C1B18]">
              Sınıf Araçları
            </h1>
            <p className="mt-0.5 text-sm text-[#524E46]">
              {selectedDate} · Akıllı tahta ve sınıf içi etkinlikler için zamanlayıcı ve adil öğrenci seçici
            </p>
          </div>
          <div className="text-xs font-medium text-[#524E46]">
            Mevcut Öğrenci:{' '}
            <span className="font-mono-tabular font-bold text-[#0F766E]">
              {presentStudents.length}
            </span>{' '}
            / {activeStudents.length}
            {absentStudents.length > 0 && (
              <span className="text-[#BE123C]"> · {absentStudents.length} Gelmedi (Hariç)</span>
            )}
          </div>
        </div>
      </section>

      {/* Two-Column Tool Workspace */}
      <div className="grid items-stretch gap-6 lg:grid-cols-2">
        {/* =======================================================
            TOOL 1: GERİ SAYIM SAYACI
           ======================================================= */}
        <section
          aria-label="Geri Sayım Sayacı"
          className={`flex flex-col justify-between rounded-2xl border bg-white p-6 transition-colors ${
            isFinished ? 'border-[#E11D48] bg-[#FFF1F2]/30' : 'border-[#E5E0D5]'
          }`}
        >
          <div>
            {/* Tool Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[#F0ECE3] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDFA] text-[#0D9488]">
                  <Timer className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#1C1B18]">
                    Geri Sayım Sayacı
                  </h2>
                  <p className="text-xs text-[#524E46]">
                    Ders içi etkinlikler, grup çalışmaları ve sınavlar için
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSoundEnabled((v) => !v)}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  soundEnabled
                    ? 'border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E] hover:bg-[#CCFBF1]'
                    : 'border-[#E5E0D5] bg-[#FAF8F3] text-[#524E46] hover:bg-[#F3F0E8]'
                }`}
                title="Süre dolduğunda zil sesi çalsın mı?"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
                <span>{soundEnabled ? 'Zil Açık' : 'Sessiz'}</span>
              </button>
            </div>

            {/* Visual Alert Banner when Time is Up */}
            {isFinished && (
              <div
                role="alert"
                className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FDA4AF] bg-[#FFE4E6] px-4 py-3 text-[#9F1239]"
              >
                <div className="flex items-center gap-2.5">
                  <BellRing className="h-5 w-5 shrink-0 text-[#E11D48]" />
                  <div>
                    <p className="text-sm font-bold">Süre Doldu!</p>
                    <p className="text-xs font-medium text-[#BE123C]">
                      Belirlenen etkinlik / sınav süresi tamamlandı.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResetTimer}
                  className="shrink-0 whitespace-nowrap rounded-lg bg-[#E11D48] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#BE123C]"
                >
                  Tamam · Sıfırla
                </button>
              </div>
            )}

            {/* Circular Timer Display Stage */}
            <div className="my-6 flex flex-col items-center justify-center">
              <div className="relative flex h-56 w-56 items-center justify-center">
                <svg
                  viewBox="0 0 220 220"
                  className="h-full w-full -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="110"
                    cy="110"
                    r={ringRadius}
                    fill="none"
                    stroke="#F0ECE3"
                    strokeWidth="12"
                  />
                  <circle
                    cx="110"
                    cy="110"
                    r={ringRadius}
                    fill="none"
                    stroke={timerAccentColor}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringDashOffset}
                    style={{ transition: 'stroke-dashoffset 220ms linear, stroke 200ms ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span
                    className="font-mono-tabular text-5xl font-bold tracking-tight sm:text-6xl"
                    style={{ color: isFinished ? '#BE123C' : '#1C1B18' }}
                  >
                    {formatTimerMMSS(remainingSeconds)}
                  </span>
                  <span className="mt-1.5 text-xs font-semibold text-[#524E46]">
                    {isFinished
                      ? 'Süre tamamlandı'
                      : isRunning
                        ? 'Geri sayım sürüyor'
                        : remainingSeconds < configuredSeconds
                          ? 'Duraklatıldı'
                          : `Hedef: ${formatTimerMMSS(configuredSeconds)}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Primary Playback Controls: Başlat, Duraklat, Sıfırla */}
            <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-2.5">
              <button
                type="button"
                disabled={isRunning}
                onClick={handleStartTimer}
                className="flex min-h-[48px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0D9488] px-3 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-45 sm:min-w-[116px] sm:gap-2 sm:px-5"
              >
                <Play className="h-4 w-4 shrink-0" />
                <span>Başlat</span>
              </button>

              <button
                type="button"
                disabled={!isRunning}
                onClick={handlePauseTimer}
                className="flex min-h-[48px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#F59E0B] bg-[#FFFBEB] px-3 py-2.5 text-sm font-bold text-[#92400E] transition-colors hover:bg-[#FEF3C7] disabled:cursor-not-allowed disabled:opacity-45 sm:min-w-[116px] sm:gap-2 sm:px-5"
              >
                <Pause className="h-4 w-4 shrink-0" />
                <span>Duraklat</span>
              </button>

              <button
                type="button"
                onClick={handleResetTimer}
                className="flex min-h-[48px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D8D3C6] bg-[#FAF8F3] px-3 py-2.5 text-sm font-bold text-[#1C1B18] transition-colors hover:bg-[#F3F0E8] sm:min-w-[116px] sm:gap-2 sm:px-5"
              >
                <RotateCcw className="h-4 w-4 shrink-0 text-[#524E46]" />
                <span>Sıfırla</span>
              </button>
            </div>
          </div>

          {/* Preset Durations & Manual Minute/Second Input */}
          <div className="mt-6 space-y-4 border-t border-[#F0ECE3] pt-5">
            <div>
              <p className="mb-2 text-xs font-bold text-[#524E46]">Hızlı Süre Seçimi</p>
              <div className="grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                {PRESET_MINUTES.map((mins) => {
                  const isActivePreset = configuredSeconds === mins * 60;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => handlePresetClick(mins)}
                      className={`font-mono-tabular min-h-[44px] whitespace-nowrap rounded-lg border px-2 py-2 text-xs font-bold transition-colors sm:px-3.5 ${
                        isActivePreset
                          ? 'border-[#0D9488] bg-[#0D9488] text-white'
                          : 'border-[#E5E0D5] bg-[#FAF8F3] text-[#1C1B18] hover:border-[#99F6E4] hover:bg-[#F0FDFA]'
                      }`}
                    >
                      {mins} dk
                    </button>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={handleCustomSubmit}
              className="grid grid-cols-2 items-end gap-2.5 pt-1 sm:flex sm:flex-wrap"
            >
              <div>
                <label
                  htmlFor="timer-custom-min"
                  className="block text-xs font-bold text-[#524E46]"
                >
                  Dakika
                </label>
                <input
                  id="timer-custom-min"
                  type="number"
                  min={0}
                  max={180}
                  value={customMinInput}
                  onChange={(e) => setCustomMinInput(e.target.value)}
                  className="font-mono-tabular mt-1 min-h-[44px] w-full rounded-lg border border-[#D8D3C6] bg-[#FAF8F3] px-3 py-2 text-sm font-bold text-[#1C1B18] focus:border-[#0D9488] focus:bg-white focus:outline-none sm:w-24"
                />
              </div>

              <div>
                <label
                  htmlFor="timer-custom-sec"
                  className="block text-xs font-bold text-[#524E46]"
                >
                  Saniye
                </label>
                <input
                  id="timer-custom-sec"
                  type="number"
                  min={0}
                  max={59}
                  value={customSecInput}
                  onChange={(e) => setCustomSecInput(e.target.value)}
                  className="font-mono-tabular mt-1 min-h-[44px] w-full rounded-lg border border-[#D8D3C6] bg-[#FAF8F3] px-3 py-2 text-sm font-bold text-[#1C1B18] focus:border-[#0D9488] focus:bg-white focus:outline-none sm:w-24"
                />
              </div>

              <button
                type="submit"
                className="col-span-2 min-h-[44px] w-full whitespace-nowrap rounded-lg border border-[#0D9488] bg-[#F0FDFA] px-4 py-2 text-sm font-bold text-[#0F766E] transition-colors hover:bg-[#CCFBF1] sm:w-auto"
              >
                Süreyi Ayarla
              </button>
            </form>
          </div>
        </section>

        {/* =======================================================
            TOOL 2: RASTGELE ÖĞRENCİ SEÇİCİ
           ======================================================= */}
        <section
          aria-label="Rastgele Öğrenci Seçici"
          className="flex flex-col justify-between rounded-2xl border border-[#E5E0D5] bg-white p-6"
        >
          <div>
            {/* Tool Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0ECE3] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAF5FF] text-[#6B21A8]">
                  <Shuffle className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#1C1B18]">
                    Rastgele Öğrenci Seçici
                  </h2>
                  <p className="text-xs text-[#524E46]">
                    Bugün mevcut olan öğrenciler arasından adil seçim yapar
                  </p>
                </div>
              </div>

              <span className="font-mono-tabular text-xs font-bold text-[#6B21A8]">
                Havuz: {availablePool.length} / {presentStudents.length}
              </span>
            </div>

            {/* Absent Exclusion Notice (Critical Attendance Rule) */}
            {absentStudents.length > 0 && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-xs text-[#9F1239]">
                <UserX className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                <div>
                  <span className="font-bold">
                    Yoklamada gelmedi işaretlenen {absentStudents.length} öğrenci hariç tutuldu:
                  </span>{' '}
                  <span>{absentStudents.map((s) => s.fullName).join(', ')}</span>
                </div>
              </div>
            )}

            {/* Animated Wheel / Shuffle Stage */}
            <div className="my-6">
              {activeStudents.length === 0 ? (
                <div className="flex h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8D3C6] bg-[#FAF8F3] p-6 text-center">
                  <p className="text-sm font-bold text-[#1C1B18]">Sınıf listeniz boş</p>
                  <p className="mt-1 text-xs text-[#524E46]">
                    Öğrenci Performansı sekmesinden öğrenci ekleyerek seçim yapabilirsiniz.
                  </p>
                </div>
              ) : presentStudents.length === 0 ? (
                <div className="flex h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-[#FDA4AF] bg-[#FFF1F2]/50 p-6 text-center">
                  <p className="text-sm font-bold text-[#9F1239]">
                    Bugün için sınıfta mevcut öğrenci görünmüyor
                  </p>
                  <p className="mt-1 text-xs text-[#BE123C]">
                    Tüm öğrenciler yoklamada &ldquo;Yok / Gelmedi&rdquo; olarak işaretlenmiş.
                  </p>
                </div>
              ) : isSpinning ? (
                /* Spinning Slot / Wheel Animation */
                <div
                  aria-live="polite"
                  className="flex h-56 flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#D8B4FE] bg-[#FAF5FF] px-4 py-5 text-center"
                >
                  <p className="mb-2 text-xs font-bold text-[#7E22CE]">
                    Seçiliyor...
                  </p>
                  <div className="flex w-full max-w-md flex-col items-center gap-1.5">
                    <div className="h-6 truncate text-sm font-semibold text-[#A855F7]/55">
                      {reelWindow.prev
                        ? `${reelWindow.prev.studentNo} · ${reelWindow.prev.fullName}`
                        : ''}
                    </div>
                    <div className="w-full rounded-xl border border-[#C084FC] bg-white px-4 py-3 shadow-sm">
                      <span className="font-mono-tabular mr-2 text-lg font-bold text-[#7E22CE]">
                        {reelWindow.current?.studentNo}
                      </span>
                      <span className="font-display text-2xl font-bold text-[#1C1B18] sm:text-3xl">
                        {reelWindow.current?.fullName}
                      </span>
                    </div>
                    <div className="h-6 truncate text-sm font-semibold text-[#A855F7]/55">
                      {reelWindow.next
                        ? `${reelWindow.next.studentNo} · ${reelWindow.next.fullName}`
                        : ''}
                    </div>
                  </div>
                </div>
              ) : displaySelectedStudent ? (
                /* Selected Winner Big Display */
                <div
                  aria-live="polite"
                  className="flex h-56 flex-col items-center justify-center rounded-2xl border border-[#C084FC] bg-[#FAF5FF] px-6 py-5 text-center"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#6B21A8]">
                    <UserCheck className="h-4 w-4" />
                    <span>Seçilen Öğrenci</span>
                  </div>
                  <p className="font-mono-tabular mt-2 text-base font-bold text-[#7E22CE]">
                    Okul No: {displaySelectedStudent.studentNo}
                  </p>
                  <p className="font-display mt-1 text-4xl font-bold tracking-tight text-[#1C1B18] sm:text-5xl">
                    {displaySelectedStudent.fullName}
                  </p>
                  {excludePicked && availablePool.length === 0 && (
                    <p className="mt-3 text-xs font-bold text-[#15803D]">
                      Bu turda sınıftaki tüm mevcut öğrenciler seçildi!
                    </p>
                  )}
                </div>
              ) : (
                /* Ready / Idle Stage */
                <div className="flex h-56 flex-col items-center justify-center rounded-2xl border border-[#E5E0D5] bg-[#FAF8F3] px-6 py-5 text-center">
                  <p className="font-display text-2xl font-bold text-[#1C1B18]">
                    Sıradaki Öğrenciyi Seçin
                  </p>
                  <p className="mt-1.5 max-w-sm text-xs text-[#524E46]">
                    Seçim havuzunda şu an{' '}
                    <span className="font-mono-tabular font-bold text-[#6B21A8]">
                      {availablePool.length}
                    </span>{' '}
                    mevcut öğrenci bulunuyor. Başlamak için aşağıdaki düğmeye basın.
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons: Öğrenci Seç & Listeyi Sıfırla */}
            <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:justify-center">
              <button
                type="button"
                disabled={isSpinning || availablePool.length === 0}
                onClick={handlePickStudent}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#6B21A8] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#581C87] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto sm:min-w-[170px]"
              >
                <Shuffle className="h-4 w-4" />
                <span>
                  {isSpinning
                    ? 'Karıştırılıyor...'
                    : availablePool.length === 0 && presentStudents.length > 0
                      ? 'Tur Tamamlandı'
                      : 'Öğrenci Seç'}
                </span>
              </button>

              <button
                type="button"
                disabled={presentStudents.length === 0}
                onClick={handleResetPool}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#D8D3C6] bg-[#FAF8F3] px-4 py-2.5 text-sm font-bold text-[#1C1B18] transition-colors hover:bg-[#F3F0E8] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
              >
                <RotateCcw className="h-4 w-4 text-[#524E46]" />
                <span>Listeyi Sıfırla</span>
              </button>
            </div>
          </div>

          {/* Round Options & Live Pool Overview */}
          <div className="mt-6 space-y-4 border-t border-[#F0ECE3] pt-5">
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E5E0D5] bg-[#FAF8F3] px-3.5 py-2.5">
              <div>
                <span className="block text-xs font-bold text-[#1C1B18]">
                  Seçilenleri havuzdan çıkar (tur bitene kadar)
                </span>
                <span className="block text-[11px] text-[#524E46]">
                  Açıkken aynı öğrenci sınıftaki herkes seçilmeden tekrar gelmez.
                </span>
              </div>
              <input
                type="checkbox"
                checked={excludePicked}
                onChange={(e) => setExcludePicked(e.target.checked)}
                className="h-4 w-4 shrink-0 accent-[#6B21A8]"
              />
            </label>

            {/* Compact Pool Status List */}
            {presentStudents.length > 0 && (
              <div>
                <div className="mb-2 flex items-center justify-between text-xs text-[#524E46]">
                  <span className="font-bold">Katılımcı Havuzu</span>
                  <span className="font-mono-tabular">
                    Kalan: {availablePool.length} · Seçilen: {validPickedIds.length}
                  </span>
                </div>
                <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto pr-1">
                  {presentStudents.map((stu) => {
                    const alreadyPicked = excludePicked && validPickedIds.includes(stu.id);
                    const isCurrentWinner = displaySelectedStudent?.id === stu.id;
                    return (
                      <span
                        key={stu.id}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs ${
                          isCurrentWinner
                            ? 'border-[#9333EA] bg-[#F3E8FF] font-bold text-[#581C87]'
                            : alreadyPicked
                              ? 'border-[#E5E0D5] bg-[#F3F0E8] text-[#8A857B] line-through'
                              : 'border-[#BBF7D0] bg-[#F0FDF4] font-medium text-[#166534]'
                        }`}
                      >
                        <span className="font-mono-tabular text-[11px] opacity-75">
                          {stu.studentNo}
                        </span>
                        <span>{stu.fullName}</span>
                        {alreadyPicked && <CheckCircle2 className="h-3 w-3 shrink-0" />}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
