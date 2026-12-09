export type SubjectName =
  | 'Hayat Bilgisi'
  | 'Matematik'
  | 'Türkçe'
  | 'Fen Bilimleri'
  | 'Müzik'
  | 'Görsel Sanatlar'
  | 'Beden E. Oyun'
  | 'İngilizce'
  | 'İzcilik';

export type WeekdayKey = 'pazartesi' | 'sali' | 'carsamba' | 'persembe' | 'cuma';

export interface TimeSlot {
  id: string;
  slotIndex: number;
  startTime: string; // e.g. "08:50"
  endTime: string;   // e.g. "09:30"
  label: string;     // e.g. "08.50-09.30"
  subject: SubjectName;
  note?: string;     // e.g. "Halkoyunları" or "Voleybol"
  breakAfter?: {
    startTime: string;
    endTime: string;
    label: string;   // "Teneffüs" | "Öğle Arası"
    isLunch?: boolean;
  };
}

export interface CurriculumEntry {
  unit: string;
  topic: string;
  outcome: string;
  assessment?: string;
}

export interface AcademicWeek {
  weekNumber: number;
  label: string;       // e.g. "9. Hafta"
  dateRange: string;   // e.g. "09-13 Kasım 2026"
  startDate: string;   // YYYY-MM-DD
  endDate: string;     // YYYY-MM-DD
  monthLabel: string;
  specialDays: string[];
  subjects: Partial<Record<SubjectName, CurriculumEntry>>;
}

export interface HolidayPeriod {
  title: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface DailyTask {
  id: string;
  text: string;
  done: boolean;
}

export interface DailyPlanData {
  id: string;
  ownerId: string;
  date: string; // YYYY-MM-DD
  generalNote: string;
  homeworkNote: string;
  parentNote: string;
  lessonNotes: Record<string, string>; // key: slotId
  completedSlots: string[];            // slotIds
  tasks: DailyTask[];
}

export type GameType = 'sinif_ici' | 'akilli_tahta' | 'kart_eslestirme' | 'dijital_baglanti';

export interface TopicGame {
  id: string;
  ownerId: string;
  title: string;
  subject: SubjectName;
  topic: string;
  weekNumber?: number;
  gameType: GameType;
  durationMinutes: number;
  materials: string;
  rules: string;
  externalUrl: string;
  favorite: boolean;
}

export interface Student {
  id: string;
  ownerId: string;
  studentNo: number;
  fullName: string;
  active: boolean;
}

export type AttendanceStatus = 'geldi' | 'gec' | 'yok';
export type HomeworkStatus = 'tam' | 'eksik' | 'yok';

export interface StudentPerformance {
  id: string;
  ownerId: string;
  studentId: string;
  date: string;    // YYYY-MM-DD
  subject: string; // "Genel Günlük" or SubjectName
  attendance: AttendanceStatus;
  score: number;   // 1..5
  homework: HomeworkStatus;
  behaviorTag: string;
  note: string;
}

export type BuiltInGameId =
  | 'math-place-value'
  | 'science-classify'
  | 'turkish-synonyms'
  | 'life-safety';

export type ActiveTab = 'daily' | 'weekly' | 'games' | 'performance' | 'tools' | 'archive';
