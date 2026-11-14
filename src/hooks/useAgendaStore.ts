import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  STARTER_GAMES,
  STARTER_STUDENTS,
} from '../data/curriculum2026';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  AttendanceStatus,
  DailyPlanData,
  DailyTask,
  GameType,
  HomeworkStatus,
  Student,
  StudentPerformance,
  SubjectName,
  TopicGame,
} from '../types/agenda';

const LS_KEYS = {
  plans: 'agenda_3a_daily_plans_v1',
  games: 'agenda_3a_topic_games_v1',
  students: 'agenda_3a_students_v1',
  performances: 'agenda_3a_performances_v1',
};

function safeReadLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteLS<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function slugifyAsciiId(input: string): string {
  const map: Record<string, string> = {
    ç: 'c',
    Ç: 'c',
    ğ: 'g',
    Ğ: 'g',
    ı: 'i',
    İ: 'i',
    I: 'i',
    ö: 'o',
    Ö: 'o',
    ş: 's',
    Ş: 's',
    ü: 'u',
    Ü: 'u',
  };
  const replaced = input
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9_\-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return replaced || 'item';
}

function truncate(str: string | undefined, max: number): string {
  const s = str ?? '';
  return s.length > max ? s.slice(0, max) : s;
}

function parseJsonSafe<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function buildEmptyDailyPlan(date: string, ownerId = 'local'): DailyPlanData {
  return {
    id: `plan_${date}`,
    ownerId,
    date,
    generalNote: '',
    homeworkNote: '',
    parentNote: '',
    lessonNotes: {},
    completedSlots: [],
    tasks: [],
  };
}

export function makePerformanceId(date: string, subject: string, studentId: string): string {
  const cleanSubj = slugifyAsciiId(subject).slice(0, 28);
  const cleanStu = slugifyAsciiId(studentId).slice(0, 40);
  return `perf_${date}_${cleanSubj}_${cleanStu}`.slice(0, 128);
}

export interface NewTopicGameInput {
  title: string;
  subject: SubjectName;
  topic: string;
  weekNumber?: number;
  gameType: GameType;
  durationMinutes: number;
  materials: string;
  rules: string;
  externalUrl: string;
  favorite?: boolean;
}

export function useAgendaStore() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [localPlans, setLocalPlans] = useState<Record<string, DailyPlanData>>(() =>
    safeReadLS<Record<string, DailyPlanData>>(LS_KEYS.plans, {})
  );
  const [localGames, setLocalGames] = useState<TopicGame[]>(() =>
    safeReadLS<TopicGame[]>(
      LS_KEYS.games,
      STARTER_GAMES.map((g) => ({ ...g, ownerId: 'local' }))
    )
  );
  const [localStudents, setLocalStudents] = useState<Student[]>(() =>
    safeReadLS<Student[]>(
      LS_KEYS.students,
      STARTER_STUDENTS.map((s) => ({ ...s, ownerId: 'local' }))
    )
  );
  const [localPerformances, setLocalPerformances] = useState<Record<string, StudentPerformance>>(() =>
    safeReadLS<Record<string, StudentPerformance>>(LS_KEYS.performances, {})
  );

  const [cloudPlans, setCloudPlans] = useState<Record<string, DailyPlanData>>({});
  const [cloudGames, setCloudGames] = useState<TopicGame[]>([]);
  const [cloudStudents, setCloudStudents] = useState<Student[]>([]);
  const [cloudPerformances, setCloudPerformances] = useState<Record<string, StudentPerformance>>({});

  const seededUsersRef = useRef<Set<string>>(new Set());
  const cloudStudentsLoadedRef = useRef(false);
  const cloudGamesLoadedRef = useRef(false);

  // Persist local state
  useEffect(() => {
    safeWriteLS(LS_KEYS.plans, localPlans);
  }, [localPlans]);

  useEffect(() => {
    safeWriteLS(LS_KEYS.games, localGames);
  }, [localGames]);

  useEffect(() => {
    safeWriteLS(LS_KEYS.students, localStudents);
  }, [localStudents]);

  useEffect(() => {
    safeWriteLS(LS_KEYS.performances, localPerformances);
  }, [localPerformances]);

  // Listen to auth
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      setSyncError(null);
      cloudStudentsLoadedRef.current = false;
      cloudGamesLoadedRef.current = false;
    });
    return () => unsub();
  }, []);

  // Seed starter data once on first cloud login if both collections are empty
  const maybeSeedCloudStarters = useCallback(
    async (uid: string, currentStudents: Student[], currentGames: TopicGame[]) => {
      if (seededUsersRef.current.has(uid)) return;
      if (!cloudStudentsLoadedRef.current || !cloudGamesLoadedRef.current) return;
      seededUsersRef.current.add(uid);

      if (currentStudents.length > 0 && currentGames.length > 0) return;

      try {
        const batch = writeBatch(db);
        let hasOps = false;

        if (currentStudents.length === 0) {
          const toSeedStudents = localStudents.length > 0 ? localStudents : STARTER_STUDENTS;
          for (const stu of toSeedStudents) {
            const cleanId = slugifyAsciiId(stu.id).slice(0, 120);
            const ref = doc(db, 'students', cleanId);
            batch.set(ref, {
              id: cleanId,
              ownerId: uid,
              studentNo: Math.max(1, Math.min(9999, Number(stu.studentNo) || 1)),
              fullName: truncate(stu.fullName.trim(), 120) || 'Öğrenci',
              active: Boolean(stu.active),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            hasOps = true;
          }
        }

        if (currentGames.length === 0) {
          const toSeedGames = localGames.length > 0 ? localGames : STARTER_GAMES;
          for (const game of toSeedGames) {
            const cleanId = slugifyAsciiId(game.id).slice(0, 120);
            const ref = doc(db, 'topicGames', cleanId);
            const payload: Record<string, unknown> = {
              id: cleanId,
              ownerId: uid,
              title: truncate(game.title.trim(), 160),
              subject: truncate(game.subject, 60),
              topic: truncate(game.topic.trim(), 200),
              gameType: game.gameType,
              durationMinutes: Math.max(1, Math.min(180, Number(game.durationMinutes) || 15)),
              materials: truncate(game.materials, 500),
              rules: truncate(game.rules, 3000),
              externalUrl: truncate(game.externalUrl, 500),
              favorite: Boolean(game.favorite),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            if (game.weekNumber && game.weekNumber >= 1 && game.weekNumber <= 37) {
              payload.weekNumber = game.weekNumber;
            }
            batch.set(ref, payload);
            hasOps = true;
          }
        }

        if (hasOps) {
          await batch.commit();
        }
      } catch (err) {
        setSyncError('Başlangıç verileri buluta aktarılırken bir hata oluştu.');
        try {
          handleFirestoreError(err, OperationType.WRITE, 'students_or_topicGames_seed');
        } catch {
          // Already logged by handleFirestoreError
        }
      }
    },
    [localGames, localStudents]
  );

  // Firestore real-time subscriptions when authenticated
  useEffect(() => {
    if (!user) {
      setCloudPlans({});
      setCloudGames([]);
      setCloudStudents([]);
      setCloudPerformances({});
      return;
    }

    const uid = user.uid;
    let latestStudents: Student[] = [];
    let latestGames: TopicGame[] = [];

    const qPlans = query(collection(db, 'dailyPlans'), where('ownerId', '==', uid));
    const qGames = query(collection(db, 'topicGames'), where('ownerId', '==', uid));
    const qStudents = query(collection(db, 'students'), where('ownerId', '==', uid));
    const qPerfs = query(collection(db, 'performances'), where('ownerId', '==', uid));

    const unsubPlans = onSnapshot(
      qPlans,
      (snap) => {
        const next: Record<string, DailyPlanData> = {};
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          if (typeof d.date === 'string') {
            next[d.date] = {
              id: docSnap.id,
              ownerId: String(d.ownerId ?? uid),
              date: d.date,
              generalNote: String(d.generalNote ?? ''),
              homeworkNote: String(d.homeworkNote ?? ''),
              parentNote: String(d.parentNote ?? ''),
              lessonNotes: parseJsonSafe<Record<string, string>>(d.lessonNotesJson, {}),
              completedSlots: parseJsonSafe<string[]>(d.completedSlotsJson, []),
              tasks: parseJsonSafe<DailyTask[]>(d.tasksJson, []),
            };
          }
        });
        setCloudPlans(next);
      },
      (err) => {
        setSyncError('Günlük plan verileri alınamadı. Oturumunuzu kontrol edin.');
        try {
          handleFirestoreError(err, OperationType.LIST, 'dailyPlans');
        } catch {
          // logged
        }
      }
    );

    const unsubGames = onSnapshot(
      qGames,
      (snap) => {
        const next: TopicGame[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            ownerId: String(d.ownerId ?? uid),
            title: String(d.title ?? ''),
            subject: d.subject as SubjectName,
            topic: String(d.topic ?? ''),
            weekNumber: typeof d.weekNumber === 'number' ? d.weekNumber : undefined,
            gameType: (d.gameType as GameType) ?? 'sinif_ici',
            durationMinutes: typeof d.durationMinutes === 'number' ? d.durationMinutes : 15,
            materials: String(d.materials ?? ''),
            rules: String(d.rules ?? ''),
            externalUrl: String(d.externalUrl ?? ''),
            favorite: Boolean(d.favorite),
          };
        });
        latestGames = next;
        cloudGamesLoadedRef.current = true;
        setCloudGames(next);
        void maybeSeedCloudStarters(uid, latestStudents, latestGames);
      },
      (err) => {
        setSyncError('Ders oyunları buluttan alınamadı.');
        try {
          handleFirestoreError(err, OperationType.LIST, 'topicGames');
        } catch {
          // logged
        }
      }
    );

    const unsubStudents = onSnapshot(
      qStudents,
      (snap) => {
        const next: Student[] = snap.docs
          .map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              ownerId: String(d.ownerId ?? uid),
              studentNo: Number(d.studentNo ?? 1),
              fullName: String(d.fullName ?? ''),
              active: d.active !== false,
            };
          })
          .sort((a, b) => a.studentNo - b.studentNo || a.fullName.localeCompare(b.fullName, 'tr'));
        latestStudents = next;
        cloudStudentsLoadedRef.current = true;
        setCloudStudents(next);
        void maybeSeedCloudStarters(uid, latestStudents, latestGames);
      },
      (err) => {
        setSyncError('Öğrenci listesi buluttan alınamadı.');
        try {
          handleFirestoreError(err, OperationType.LIST, 'students');
        } catch {
          // logged
        }
      }
    );

    const unsubPerfs = onSnapshot(
      qPerfs,
      (snap) => {
        const next: Record<string, StudentPerformance> = {};
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          next[docSnap.id] = {
            id: docSnap.id,
            ownerId: String(d.ownerId ?? uid),
            studentId: String(d.studentId ?? ''),
            date: String(d.date ?? ''),
            subject: String(d.subject ?? 'Genel Günlük'),
            attendance: (d.attendance as AttendanceStatus) ?? 'geldi',
            score: Number(d.score ?? 5),
            homework: (d.homework as HomeworkStatus) ?? 'tam',
            behaviorTag: String(d.behaviorTag ?? ''),
            note: String(d.note ?? ''),
          };
        });
        setCloudPerformances(next);
      },
      (err) => {
        setSyncError('Öğrenci performans kayıtları buluttan alınamadı.');
        try {
          handleFirestoreError(err, OperationType.LIST, 'performances');
        } catch {
          // logged
        }
      }
    );

    return () => {
      unsubPlans();
      unsubGames();
      unsubStudents();
      unsubPerfs();
    };
  }, [user, maybeSeedCloudStarters]);

  const isCloudMode = Boolean(user);
  const dailyPlans = isCloudMode ? cloudPlans : localPlans;
  const topicGames = isCloudMode ? cloudGames : localGames;
  const students = useMemo(() => {
    const src = isCloudMode ? cloudStudents : localStudents;
    return [...src].sort(
      (a, b) => a.studentNo - b.studentNo || a.fullName.localeCompare(b.fullName, 'tr')
    );
  }, [isCloudMode, cloudStudents, localStudents]);
  const performances = isCloudMode ? cloudPerformances : localPerformances;

  // 1. Daily Plans
  const getDailyPlan = useCallback(
    (date: string): DailyPlanData => {
      return dailyPlans[date] ?? buildEmptyDailyPlan(date, user?.uid ?? 'local');
    },
    [dailyPlans, user]
  );

  const saveDailyPlan = useCallback(
    async (
      date: string,
      updater: Partial<Omit<DailyPlanData, 'id' | 'ownerId' | 'date'>>
    ): Promise<void> => {
      const current = dailyPlans[date] ?? buildEmptyDailyPlan(date, user?.uid ?? 'local');
      const merged: DailyPlanData = {
        ...current,
        ...updater,
        id: `plan_${date}`,
        ownerId: user?.uid ?? 'local',
        date,
      };

      const generalNote = truncate(merged.generalNote, 4000);
      const homeworkNote = truncate(merged.homeworkNote, 2000);
      const parentNote = truncate(merged.parentNote, 2000);
      const lessonNotesJson = truncate(JSON.stringify(merged.lessonNotes ?? {}), 12000);
      const completedSlotsJson = truncate(JSON.stringify(merged.completedSlots ?? []), 1000);
      const tasksJson = truncate(JSON.stringify(merged.tasks ?? []), 8000);

      if (!user) {
        setLocalPlans((prev) => ({
          ...prev,
          [date]: {
            ...merged,
            generalNote,
            homeworkNote,
            parentNote,
          },
        }));
        return;
      }

      const planId = `plan_${date}`;
      const ref = doc(db, 'dailyPlans', planId);
      const existsInCloud = Boolean(cloudPlans[date]);

      try {
        if (existsInCloud) {
          await updateDoc(ref, {
            generalNote,
            homeworkNote,
            parentNote,
            lessonNotesJson,
            completedSlotsJson,
            tasksJson,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            id: planId,
            ownerId: user.uid,
            date,
            generalNote,
            homeworkNote,
            parentNote,
            lessonNotesJson,
            completedSlotsJson,
            tasksJson,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setSyncError(null);
      } catch (err) {
        setSyncError('Günlük plan kaydedilemedi.');
        handleFirestoreError(
          err,
          existsInCloud ? OperationType.UPDATE : OperationType.CREATE,
          `dailyPlans/${planId}`
        );
      }
    },
    [dailyPlans, cloudPlans, user]
  );

  // 2. Topic Games
  const addTopicGame = useCallback(
    async (input: NewTopicGameInput): Promise<TopicGame> => {
      const id = `game_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const game: TopicGame = {
        id,
        ownerId: user?.uid ?? 'local',
        title: truncate(input.title.trim(), 160),
        subject: input.subject,
        topic: truncate(input.topic.trim(), 200),
        weekNumber:
          input.weekNumber && input.weekNumber >= 1 && input.weekNumber <= 37
            ? input.weekNumber
            : undefined,
        gameType: input.gameType,
        durationMinutes: Math.max(1, Math.min(180, Number(input.durationMinutes) || 15)),
        materials: truncate(input.materials.trim(), 500),
        rules: truncate(input.rules.trim(), 3000),
        externalUrl: truncate(input.externalUrl.trim(), 500),
        favorite: Boolean(input.favorite),
      };

      if (!user) {
        setLocalGames((prev) => [game, ...prev]);
        return game;
      }

      const ref = doc(db, 'topicGames', id);
      const payload: Record<string, unknown> = {
        id,
        ownerId: user.uid,
        title: game.title,
        subject: truncate(game.subject, 60),
        topic: game.topic,
        gameType: game.gameType,
        durationMinutes: game.durationMinutes,
        materials: game.materials,
        rules: game.rules,
        externalUrl: game.externalUrl,
        favorite: game.favorite,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (game.weekNumber) {
        payload.weekNumber = game.weekNumber;
      }

      try {
        await setDoc(ref, payload);
        setSyncError(null);
        return game;
      } catch (err) {
        setSyncError('Oyun kaydedilemedi.');
        handleFirestoreError(err, OperationType.CREATE, `topicGames/${id}`);
      }
    },
    [user]
  );

  const updateTopicGame = useCallback(
    async (id: string, input: Partial<NewTopicGameInput>): Promise<void> => {
      if (!user) {
        setLocalGames((prev) =>
          prev.map((g) => (g.id === id ? { ...g, ...input } : g))
        );
        return;
      }

      const existing = cloudGames.find((g) => g.id === id);
      if (!existing) return;

      const merged = { ...existing, ...input };
      const ref = doc(db, 'topicGames', id);
      const payload: Record<string, unknown> = {
        title: truncate(merged.title.trim(), 160),
        subject: truncate(merged.subject, 60),
        topic: truncate(merged.topic.trim(), 200),
        gameType: merged.gameType,
        durationMinutes: Math.max(1, Math.min(180, Number(merged.durationMinutes) || 15)),
        materials: truncate(merged.materials.trim(), 500),
        rules: truncate(merged.rules.trim(), 3000),
        externalUrl: truncate(merged.externalUrl.trim(), 500),
        favorite: Boolean(merged.favorite),
        updatedAt: serverTimestamp(),
      };

      if (merged.weekNumber && merged.weekNumber >= 1 && merged.weekNumber <= 37) {
        payload.weekNumber = merged.weekNumber;
      } else if (existing.weekNumber !== undefined) {
        payload.weekNumber = deleteField();
      }

      try {
        await updateDoc(ref, payload);
        setSyncError(null);
      } catch (err) {
        setSyncError('Oyun güncellenemedi.');
        handleFirestoreError(err, OperationType.UPDATE, `topicGames/${id}`);
      }
    },
    [user, cloudGames]
  );

  const toggleFavoriteGame = useCallback(
    async (id: string): Promise<void> => {
      const target = topicGames.find((g) => g.id === id);
      if (!target) return;
      const nextFav = !target.favorite;

      if (!user) {
        setLocalGames((prev) =>
          prev.map((g) => (g.id === id ? { ...g, favorite: nextFav } : g))
        );
        return;
      }

      const ref = doc(db, 'topicGames', id);
      try {
        await updateDoc(ref, {
          favorite: nextFav,
          updatedAt: serverTimestamp(),
        });
        setSyncError(null);
      } catch (err) {
        setSyncError('Favori durumu güncellenemedi.');
        handleFirestoreError(err, OperationType.UPDATE, `topicGames/${id}`);
      }
    },
    [topicGames, user]
  );

  const deleteTopicGame = useCallback(
    async (id: string): Promise<void> => {
      if (!user) {
        setLocalGames((prev) => prev.filter((g) => g.id !== id));
        return;
      }

      const ref = doc(db, 'topicGames', id);
      try {
        await deleteDoc(ref);
        setSyncError(null);
      } catch (err) {
        setSyncError('Oyun silinemedi.');
        handleFirestoreError(err, OperationType.DELETE, `topicGames/${id}`);
      }
    },
    [user]
  );

  // 3. Students
  const addStudent = useCallback(
    async (fullName: string, studentNo?: number): Promise<Student | null> => {
      const cleanName = truncate(fullName.trim(), 120);
      if (!cleanName) return null;

      const maxNo = students.reduce((acc, s) => Math.max(acc, s.studentNo), 100);
      const nextNo = Math.max(1, Math.min(9999, Number(studentNo) || maxNo + 1));
      const id = `stu_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const student: Student = {
        id,
        ownerId: user?.uid ?? 'local',
        studentNo: nextNo,
        fullName: cleanName,
        active: true,
      };

      if (!user) {
        setLocalStudents((prev) => [...prev, student]);
        return student;
      }

      try {
        await setDoc(doc(db, 'students', id), {
          ...student,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setSyncError(null);
        return student;
      } catch (err) {
        setSyncError('Öğrenci eklenemedi.');
        handleFirestoreError(err, OperationType.CREATE, `students/${id}`);
      }
    },
    [students, user]
  );

  const bulkAddStudents = useCallback(
    async (rawLines: string): Promise<number> => {
      const lines = rawLines
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length === 0) return 0;

      let nextNo = students.reduce((acc, s) => Math.max(acc, s.studentNo), 100) + 1;
      const newItems: Student[] = lines.map((line, idx) => {
        // Support "105 Ahmet Yılmaz" or "105 - Ahmet Yılmaz" or just "Ahmet Yılmaz"
        const match = line.match(/^(\d{1,4})\s*[-–.)\t ]+\s*(.+)$/);
        const parsedNo = match ? Number(match[1]) : nextNo++;
        const parsedName = truncate((match ? match[2] : line).trim(), 120);
        return {
          id: `stu_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
          ownerId: user?.uid ?? 'local',
          studentNo: Math.max(1, Math.min(9999, parsedNo)),
          fullName: parsedName || `Öğrenci ${parsedNo}`,
          active: true,
        };
      });

      if (!user) {
        setLocalStudents((prev) => [...prev, ...newItems]);
        return newItems.length;
      }

      try {
        const batch = writeBatch(db);
        for (const item of newItems) {
          batch.set(doc(db, 'students', item.id), {
            ...item,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
        setSyncError(null);
        return newItems.length;
      } catch (err) {
        setSyncError('Toplu öğrenci eklenemedi.');
        handleFirestoreError(err, OperationType.WRITE, 'students_bulk');
      }
    },
    [students, user]
  );

  const updateStudent = useCallback(
    async (id: string, patch: Partial<Pick<Student, 'fullName' | 'studentNo' | 'active'>>): Promise<void> => {
      if (!user) {
        setLocalStudents((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
        return;
      }

      const existing = cloudStudents.find((s) => s.id === id);
      if (!existing) return;

      try {
        await updateDoc(doc(db, 'students', id), {
          studentNo: Math.max(1, Math.min(9999, Number(patch.studentNo ?? existing.studentNo) || 1)),
          fullName: truncate((patch.fullName ?? existing.fullName).trim(), 120),
          active: patch.active ?? existing.active,
          updatedAt: serverTimestamp(),
        });
        setSyncError(null);
      } catch (err) {
        setSyncError('Öğrenci güncellenemedi.');
        handleFirestoreError(err, OperationType.UPDATE, `students/${id}`);
      }
    },
    [user, cloudStudents]
  );

  const deleteStudent = useCallback(
    async (id: string): Promise<void> => {
      if (!user) {
        setLocalStudents((prev) => prev.filter((s) => s.id !== id));
        return;
      }
      try {
        await deleteDoc(doc(db, 'students', id));
        setSyncError(null);
      } catch (err) {
        setSyncError('Öğrenci silinemedi.');
        handleFirestoreError(err, OperationType.DELETE, `students/${id}`);
      }
    },
    [user]
  );

  // 4. Student Performances
  const upsertPerformance = useCallback(
    async (
      studentId: string,
      date: string,
      subject: string,
      patch: Partial<Omit<StudentPerformance, 'id' | 'ownerId' | 'studentId' | 'date' | 'subject'>>
    ): Promise<void> => {
      const perfId = makePerformanceId(date, subject, studentId);
      const current = performances[perfId];
      const merged: StudentPerformance = {
        id: perfId,
        ownerId: user?.uid ?? 'local',
        studentId,
        date,
        subject: truncate(subject, 60),
        attendance: patch.attendance ?? current?.attendance ?? 'geldi',
        score: Math.max(1, Math.min(5, Number(patch.score ?? current?.score ?? 5))),
        homework: patch.homework ?? current?.homework ?? 'tam',
        behaviorTag: truncate(patch.behaviorTag ?? current?.behaviorTag ?? '', 80),
        note: truncate(patch.note ?? current?.note ?? '', 500),
      };

      if (!user) {
        setLocalPerformances((prev) => ({ ...prev, [perfId]: merged }));
        return;
      }

      const existsInCloud = Boolean(cloudPerformances[perfId]);
      const perfRef = doc(db, 'performances', perfId);

      try {
        if (existsInCloud) {
          await updateDoc(perfRef, {
            subject: merged.subject,
            attendance: merged.attendance,
            score: merged.score,
            homework: merged.homework,
            behaviorTag: merged.behaviorTag,
            note: merged.note,
            updatedAt: serverTimestamp(),
          });
        } else {
          // Ensure student doc exists in Firestore (satisfies existsAfter rule)
          const studentExistsInCloud = cloudStudents.some((s) => s.id === studentId);
          if (studentExistsInCloud) {
            await setDoc(perfRef, {
              ...merged,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else {
            const localStudent = students.find((s) => s.id === studentId);
            if (!localStudent) return;
            const batch = writeBatch(db);
            batch.set(doc(db, 'students', studentId), {
              id: studentId,
              ownerId: user.uid,
              studentNo: localStudent.studentNo,
              fullName: truncate(localStudent.fullName, 120),
              active: localStudent.active,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            batch.set(perfRef, {
              ...merged,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            await batch.commit();
          }
        }
        setSyncError(null);
      } catch (err) {
        setSyncError('Öğrenci performansı kaydedilemedi.');
        handleFirestoreError(
          err,
          existsInCloud ? OperationType.UPDATE : OperationType.CREATE,
          `performances/${perfId}`
        );
      }
    },
    [performances, cloudPerformances, cloudStudents, students, user]
  );

  const markAllPresentForDate = useCallback(
    async (date: string, subject: string): Promise<void> => {
      const activeStudents = students.filter((s) => s.active);
      if (activeStudents.length === 0) return;

      if (!user) {
        setLocalPerformances((prev) => {
          const next = { ...prev };
          for (const stu of activeStudents) {
            const perfId = makePerformanceId(date, subject, stu.id);
            const cur = next[perfId];
            next[perfId] = {
              id: perfId,
              ownerId: 'local',
              studentId: stu.id,
              date,
              subject: truncate(subject, 60),
              attendance: 'geldi',
              score: cur?.score ?? 5,
              homework: cur?.homework ?? 'tam',
              behaviorTag: cur?.behaviorTag ?? '',
              note: cur?.note ?? '',
            };
          }
          return next;
        });
        return;
      }

      try {
        const batch = writeBatch(db);
        for (const stu of activeStudents) {
          const perfId = makePerformanceId(date, subject, stu.id);
          const existsInCloud = Boolean(cloudPerformances[perfId]);
          const cur = cloudPerformances[perfId];
          const perfRef = doc(db, 'performances', perfId);

          if (existsInCloud) {
            batch.update(perfRef, {
              subject: truncate(subject, 60),
              attendance: 'geldi',
              score: cur?.score ?? 5,
              homework: cur?.homework ?? 'tam',
              behaviorTag: cur?.behaviorTag ?? '',
              note: cur?.note ?? '',
              updatedAt: serverTimestamp(),
            });
          } else {
            batch.set(perfRef, {
              id: perfId,
              ownerId: user.uid,
              studentId: stu.id,
              date,
              subject: truncate(subject, 60),
              attendance: 'geldi',
              score: 5,
              homework: 'tam',
              behaviorTag: '',
              note: '',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        await batch.commit();
        setSyncError(null);
      } catch (err) {
        setSyncError('Toplu yoklama güncellenemedi.');
        handleFirestoreError(err, OperationType.WRITE, 'performances_bulk_present');
      }
    },
    [students, user, cloudPerformances]
  );

  return {
    user,
    authReady,
    isCloudMode,
    syncError,
    clearSyncError: () => setSyncError(null),
    dailyPlans,
    topicGames,
    students,
    performances,
    getDailyPlan,
    saveDailyPlan,
    addTopicGame,
    updateTopicGame,
    toggleFavoriteGame,
    deleteTopicGame,
    addStudent,
    bulkAddStudents,
    updateStudent,
    deleteStudent,
    upsertPerformance,
    markAllPresentForDate,
  };
}
