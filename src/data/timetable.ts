import { SubjectName, TimeSlot, WeekdayKey } from '../types/agenda';

export const SCHOOL_INFO = {
  schoolName: 'Başiskele Kartonsan İlkokulu',
  className: '3-A Sınıfı',
  teacherName: 'Özlem Çakır',
  academicYear: '2026-2027 Eğitim-Öğretim Yılı',
};

export const WEEKDAY_ORDER: { key: WeekdayKey; label: string; shortLabel: string; jsDay: number }[] = [
  { key: 'pazartesi', label: 'Pazartesi', shortLabel: 'Pzt', jsDay: 1 },
  { key: 'sali', label: 'Salı', shortLabel: 'Sal', jsDay: 2 },
  { key: 'carsamba', label: 'Çarşamba', shortLabel: 'Çar', jsDay: 3 },
  { key: 'persembe', label: 'Perşembe', shortLabel: 'Per', jsDay: 4 },
  { key: 'cuma', label: 'Cuma', shortLabel: 'Cum', jsDay: 5 },
];

export const WEEKLY_TIMETABLE: Record<WeekdayKey, TimeSlot[]> = {
  pazartesi: [
    {
      id: 'pzt-1',
      slotIndex: 1,
      startTime: '08:50',
      endTime: '09:30',
      label: '08.50-09.30',
      subject: 'Hayat Bilgisi',
      breakAfter: { startTime: '09:30', endTime: '09:45', label: 'Teneffüs' },
    },
    {
      id: 'pzt-2',
      slotIndex: 2,
      startTime: '09:45',
      endTime: '10:25',
      label: '09.45-10.25',
      subject: 'Matematik',
      breakAfter: { startTime: '10:25', endTime: '10:40', label: 'Teneffüs' },
    },
    {
      id: 'pzt-3',
      slotIndex: 3,
      startTime: '10:40',
      endTime: '11:20',
      label: '10.40-11.20',
      subject: 'Türkçe',
      breakAfter: { startTime: '11:20', endTime: '11:30', label: 'Teneffüs' },
    },
    {
      id: 'pzt-4',
      slotIndex: 4,
      startTime: '11:30',
      endTime: '12:10',
      label: '11.30-12.10',
      subject: 'Türkçe',
      breakAfter: { startTime: '12:10', endTime: '12:50', label: 'Öğle Arası', isLunch: true },
    },
    {
      id: 'pzt-5',
      slotIndex: 5,
      startTime: '12:50',
      endTime: '13:30',
      label: '12.50-13.30',
      subject: 'Müzik',
      breakAfter: { startTime: '13:30', endTime: '13:40', label: 'Teneffüs' },
    },
    {
      id: 'pzt-6',
      slotIndex: 6,
      startTime: '13:40',
      endTime: '14:20',
      label: '13.40-14.20',
      subject: 'Beden E. Oyun',
      note: 'Halkoyunları',
    },
  ],
  sali: [
    {
      id: 'sal-1',
      slotIndex: 1,
      startTime: '08:50',
      endTime: '09:30',
      label: '08.50-09.30',
      subject: 'Fen Bilimleri',
      breakAfter: { startTime: '09:30', endTime: '09:45', label: 'Teneffüs' },
    },
    {
      id: 'sal-2',
      slotIndex: 2,
      startTime: '09:45',
      endTime: '10:25',
      label: '09.45-10.25',
      subject: 'Fen Bilimleri',
      breakAfter: { startTime: '10:25', endTime: '10:40', label: 'Teneffüs' },
    },
    {
      id: 'sal-3',
      slotIndex: 3,
      startTime: '10:40',
      endTime: '11:20',
      label: '10.40-11.20',
      subject: 'Matematik',
      breakAfter: { startTime: '11:20', endTime: '11:30', label: 'Teneffüs' },
    },
    {
      id: 'sal-4',
      slotIndex: 4,
      startTime: '11:30',
      endTime: '12:10',
      label: '11.30-12.10',
      subject: 'Türkçe',
      breakAfter: { startTime: '12:10', endTime: '12:50', label: 'Öğle Arası', isLunch: true },
    },
    {
      id: 'sal-5',
      slotIndex: 5,
      startTime: '12:50',
      endTime: '13:30',
      label: '12.50-13.30',
      subject: 'Türkçe',
      breakAfter: { startTime: '13:30', endTime: '13:40', label: 'Teneffüs' },
    },
    {
      id: 'sal-6',
      slotIndex: 6,
      startTime: '13:40',
      endTime: '14:20',
      label: '13.40-14.20',
      subject: 'Beden E. Oyun',
    },
  ],
  carsamba: [
    {
      id: 'car-1',
      slotIndex: 1,
      startTime: '08:50',
      endTime: '09:30',
      label: '08.50-09.30',
      subject: 'Hayat Bilgisi',
      breakAfter: { startTime: '09:30', endTime: '09:45', label: 'Teneffüs' },
    },
    {
      id: 'car-2',
      slotIndex: 2,
      startTime: '09:45',
      endTime: '10:25',
      label: '09.45-10.25',
      subject: 'Hayat Bilgisi',
      breakAfter: { startTime: '10:25', endTime: '10:40', label: 'Teneffüs' },
    },
    {
      id: 'car-3',
      slotIndex: 3,
      startTime: '10:40',
      endTime: '11:20',
      label: '10.40-11.20',
      subject: 'İzcilik',
      breakAfter: { startTime: '11:20', endTime: '11:30', label: 'Teneffüs' },
    },
    {
      id: 'car-4',
      slotIndex: 4,
      startTime: '11:30',
      endTime: '12:10',
      label: '11.30-12.10',
      subject: 'İzcilik',
      breakAfter: { startTime: '12:10', endTime: '12:50', label: 'Öğle Arası', isLunch: true },
    },
    {
      id: 'car-5',
      slotIndex: 5,
      startTime: '12:50',
      endTime: '13:30',
      label: '12.50-13.30',
      subject: 'Matematik',
      breakAfter: { startTime: '13:30', endTime: '13:40', label: 'Teneffüs' },
    },
    {
      id: 'car-6',
      slotIndex: 6,
      startTime: '13:40',
      endTime: '14:20',
      label: '13.40-14.20',
      subject: 'Beden E. Oyun',
    },
  ],
  persembe: [
    {
      id: 'per-1',
      slotIndex: 1,
      startTime: '08:50',
      endTime: '09:30',
      label: '08.50-09.30',
      subject: 'İngilizce',
      breakAfter: { startTime: '09:30', endTime: '09:45', label: 'Teneffüs' },
    },
    {
      id: 'per-2',
      slotIndex: 2,
      startTime: '09:45',
      endTime: '10:25',
      label: '09.45-10.25',
      subject: 'İngilizce',
      breakAfter: { startTime: '10:25', endTime: '10:40', label: 'Teneffüs' },
    },
    {
      id: 'per-3',
      slotIndex: 3,
      startTime: '10:40',
      endTime: '11:20',
      label: '10.40-11.20',
      subject: 'Beden E. Oyun',
      note: 'Voleybol',
      breakAfter: { startTime: '11:20', endTime: '11:30', label: 'Teneffüs' },
    },
    {
      id: 'per-4',
      slotIndex: 4,
      startTime: '11:30',
      endTime: '12:10',
      label: '11.30-12.10',
      subject: 'Matematik',
      breakAfter: { startTime: '12:10', endTime: '12:50', label: 'Öğle Arası', isLunch: true },
    },
    {
      id: 'per-5',
      slotIndex: 5,
      startTime: '12:50',
      endTime: '13:30',
      label: '12.50-13.30',
      subject: 'Türkçe',
      breakAfter: { startTime: '13:30', endTime: '13:40', label: 'Teneffüs' },
    },
    {
      id: 'per-6',
      slotIndex: 6,
      startTime: '13:40',
      endTime: '14:20',
      label: '13.40-14.20',
      subject: 'Türkçe',
    },
  ],
  cuma: [
    {
      id: 'cum-1',
      slotIndex: 1,
      startTime: '08:50',
      endTime: '09:30',
      label: '08.50-09.30',
      subject: 'Fen Bilimleri',
      breakAfter: { startTime: '09:30', endTime: '09:45', label: 'Teneffüs' },
    },
    {
      id: 'cum-2',
      slotIndex: 2,
      startTime: '09:45',
      endTime: '10:25',
      label: '09.45-10.25',
      subject: 'Matematik',
      breakAfter: { startTime: '10:25', endTime: '10:40', label: 'Teneffüs' },
    },
    {
      id: 'cum-3',
      slotIndex: 3,
      startTime: '10:40',
      endTime: '11:20',
      label: '10.40-11.20',
      subject: 'Türkçe',
      breakAfter: { startTime: '11:20', endTime: '11:30', label: 'Teneffüs' },
    },
    {
      id: 'cum-4',
      slotIndex: 4,
      startTime: '11:30',
      endTime: '12:10',
      label: '11.30-12.10',
      subject: 'Türkçe',
      breakAfter: { startTime: '12:10', endTime: '12:20', label: 'Teneffüs' },
    },
    {
      id: 'cum-5',
      slotIndex: 5,
      startTime: '12:20',
      endTime: '13:00',
      label: '12.20-13.00',
      subject: 'Görsel Sanatlar',
      breakAfter: { startTime: '13:00', endTime: '13:40', label: 'Öğle Arası', isLunch: true },
    },
    {
      id: 'cum-6',
      slotIndex: 6,
      startTime: '13:40',
      endTime: '14:20',
      label: '13.40-14.20',
      subject: 'Beden E. Oyun',
    },
  ],
};

export const ALL_SUBJECTS: SubjectName[] = [
  'Türkçe',
  'Matematik',
  'Hayat Bilgisi',
  'Fen Bilimleri',
  'Görsel Sanatlar',
  'Müzik',
  'Beden E. Oyun',
  'İngilizce',
  'İzcilik',
];

export const SUBJECT_TONES: Record<
  SubjectName,
  { accent: string; softBg: string; headerBg: string; border: string; text: string }
> = {
  'Türkçe': {
    accent: '#E11D48',
    softBg: '#FFF1F2',
    headerBg: '#FFE4E6',
    border: '#FECDD3',
    text: '#9F1239',
  },
  'Matematik': {
    accent: '#2563EB',
    softBg: '#EFF6FF',
    headerBg: '#DBEAFE',
    border: '#BFDBFE',
    text: '#1E40AF',
  },
  'Hayat Bilgisi': {
    accent: '#16A34A',
    softBg: '#F0FDF4',
    headerBg: '#DCFCE7',
    border: '#BBF7D0',
    text: '#166534',
  },
  'Fen Bilimleri': {
    accent: '#0D9488',
    softBg: '#F0FDFA',
    headerBg: '#CCFBF1',
    border: '#99F6E4',
    text: '#115E59',
  },
  'Görsel Sanatlar': {
    accent: '#EA580C',
    softBg: '#FFF7ED',
    headerBg: '#FFEDD5',
    border: '#FED7AA',
    text: '#9A3412',
  },
  'Müzik': {
    accent: '#9333EA',
    softBg: '#FAF5FF',
    headerBg: '#F3E8FF',
    border: '#E9D5FF',
    text: '#6B21A8',
  },
  'Beden E. Oyun': {
    accent: '#D97706',
    softBg: '#FFFBEB',
    headerBg: '#FEF3C7',
    border: '#FDE68A',
    text: '#92400E',
  },
  'İngilizce': {
    accent: '#4F46E5',
    softBg: '#EEF2FF',
    headerBg: '#E0E7FF',
    border: '#C7D2FE',
    text: '#3730A3',
  },
  'İzcilik': {
    accent: '#65A30D',
    softBg: '#F7FEE7',
    headerBg: '#ECFCCB',
    border: '#D9F99D',
    text: '#3F6212',
  },
};

export function getWeekdayKeyFromDate(dateStr: string): WeekdayKey | null {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return null;
  const dateObj = new Date(y, m - 1, d);
  const day = dateObj.getDay();
  const match = WEEKDAY_ORDER.find((w) => w.jsDay === day);
  return match ? match.key : null;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function getLiveSlotStatus(
  now: Date,
  weekday: WeekdayKey | null
): { activeSlotId: string | null; activeBreakAfterSlotId: string | null; nextSlot: TimeSlot | null } {
  if (!weekday) return { activeSlotId: null, activeBreakAfterSlotId: null, nextSlot: null };
  const slots = WEEKLY_TIMETABLE[weekday];
  const mins = now.getHours() * 60 + now.getMinutes();

  for (const slot of slots) {
    const start = timeToMinutes(slot.startTime);
    const end = timeToMinutes(slot.endTime);
    if (mins >= start && mins < end) {
      return { activeSlotId: slot.id, activeBreakAfterSlotId: null, nextSlot: null };
    }
    if (slot.breakAfter) {
      const bStart = timeToMinutes(slot.breakAfter.startTime);
      const bEnd = timeToMinutes(slot.breakAfter.endTime);
      if (mins >= bStart && mins < bEnd) {
        const next = slots.find((s) => s.slotIndex === slot.slotIndex + 1) ?? null;
        return { activeSlotId: null, activeBreakAfterSlotId: slot.id, nextSlot: next };
      }
    }
  }

  const upcoming = slots.find((s) => timeToMinutes(s.startTime) > mins) ?? null;
  return { activeSlotId: null, activeBreakAfterSlotId: null, nextSlot: upcoming };
}
