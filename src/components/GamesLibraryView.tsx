import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  ExternalLink,
  Pencil,
  Play,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { ACADEMIC_WEEKS } from '../data/curriculum2026';
import { ALL_SUBJECTS, SUBJECT_TONES } from '../data/timetable';
import { NewTopicGameInput } from '../hooks/useAgendaStore';
import { BuiltInGameId, GameType, SubjectName, TopicGame } from '../types/agenda';
import { BUILT_IN_GAMES_META } from './InteractiveSmartboardGames';

interface GamesLibraryViewProps {
  games: TopicGame[];
  prefillNewGame: { subject: SubjectName; topic: string; weekNumber?: number } | null;
  onClearPrefill: () => void;
  onAddGame: (input: NewTopicGameInput) => Promise<TopicGame>;
  onUpdateGame: (id: string, input: Partial<NewTopicGameInput>) => Promise<void>;
  onToggleFavorite: (id: string) => Promise<void>;
  onDeleteGame: (id: string) => Promise<void>;
  onLaunchBuiltIn: (id: BuiltInGameId) => void;
  onLaunchLibraryGame: (game: TopicGame) => void;
}

const GAME_TYPE_LABELS: Record<GameType, string> = {
  sinif_ici: 'Sınıf İçi Fiziksel Oyun',
  akilli_tahta: 'Akıllı Tahta Etkinliği',
  kart_eslestirme: 'Kart / Eşleştirme Oyunu',
  dijital_baglanti: 'Dijital Bağlantı / Etkileşimli',
};

export function GamesLibraryView({
  games,
  prefillNewGame,
  onClearPrefill,
  onAddGame,
  onUpdateGame,
  onToggleFavorite,
  onDeleteGame,
  onLaunchBuiltIn,
  onLaunchLibraryGame,
}: GamesLibraryViewProps) {
  const [subjectFilter, setSubjectFilter] = useState<'all' | 'favorites' | SubjectName>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectName>('Matematik');
  const [topic, setTopic] = useState('');
  const [weekNumber, setWeekNumber] = useState<string>('');
  const [gameType, setGameType] = useState<GameType>('sinif_ici');
  const [durationMinutes, setDurationMinutes] = useState<number>(15);
  const [materials, setMaterials] = useState('');
  const [rules, setRules] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [favorite, setFavorite] = useState(false);

  const openNewModal = (defaults?: {
    subject?: SubjectName;
    topic?: string;
    weekNumber?: number;
  }) => {
    setEditingId(null);
    setTitle('');
    setSubject(defaults?.subject ?? 'Matematik');
    setTopic(defaults?.topic ?? '');
    setWeekNumber(defaults?.weekNumber ? String(defaults.weekNumber) : '');
    setGameType('sinif_ici');
    setDurationMinutes(15);
    setMaterials('');
    setRules('');
    setExternalUrl('');
    setFavorite(false);
    setModalOpen(true);
  };

  useEffect(() => {
    if (prefillNewGame) {
      openNewModal(prefillNewGame);
      onClearPrefill();
    }
  }, [prefillNewGame, onClearPrefill]);

  const openEditModal = (g: TopicGame) => {
    setEditingId(g.id);
    setTitle(g.title);
    setSubject(g.subject);
    setTopic(g.topic);
    setWeekNumber(g.weekNumber ? String(g.weekNumber) : '');
    setGameType(g.gameType);
    setDurationMinutes(g.durationMinutes);
    setMaterials(g.materials);
    setRules(g.rules);
    setExternalUrl(g.externalUrl);
    setFavorite(g.favorite);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !topic.trim()) return;
    setSaving(true);
    try {
      const wk = weekNumber ? Number(weekNumber) : undefined;
      const payload: NewTopicGameInput = {
        title: title.trim(),
        subject,
        topic: topic.trim(),
        weekNumber: wk && wk >= 1 && wk <= 37 ? wk : undefined,
        gameType,
        durationMinutes: Math.max(1, Math.min(180, Number(durationMinutes) || 15)),
        materials: materials.trim(),
        rules: rules.trim(),
        externalUrl: externalUrl.trim(),
        favorite,
      };
      if (editingId) {
        await onUpdateGame(editingId, payload);
      } else {
        await onAddGame(payload);
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr');
    return games.filter((g) => {
      if (subjectFilter === 'favorites' && !g.favorite) return false;
      if (
        subjectFilter !== 'all' &&
        subjectFilter !== 'favorites' &&
        g.subject !== subjectFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        g.title.toLocaleLowerCase('tr').includes(q) ||
        g.topic.toLocaleLowerCase('tr').includes(q) ||
        g.subject.toLocaleLowerCase('tr').includes(q) ||
        g.rules.toLocaleLowerCase('tr').includes(q)
      );
    });
  }, [games, subjectFilter, searchQuery]);

  const selectedWeekTopicSuggestion = useMemo(() => {
    const wk = Number(weekNumber);
    if (!wk) return null;
    const found = ACADEMIC_WEEKS.find((w) => w.weekNumber === wk);
    return found?.subjects[subject]?.topic ?? null;
  }, [weekNumber, subject]);

  return (
    <div className="space-y-8">
      {/* Ready-to-play Smartboard Mini-Games */}
      <section className="rounded-2xl border border-[#FED7AA] bg-gradient-to-br from-[#FFF7ED] via-white to-[#FEF3C7]/40 p-5">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1C1B18]">
              Hazır Akıllı Tahta Oyunları
            </h2>
            <p className="text-sm text-[#524E46]">
              3-A yıllık plan kazanımlarına göre hazırlanmış, sınıfta doğrudan açılabilen etkileşimli etkinlikler.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BUILT_IN_GAMES_META.map((item) => {
            const tone = SUBJECT_TONES[item.subject];
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border bg-white p-4"
                style={{
                  borderColor: tone.border,
                  backgroundColor: tone.softBg,
                }}
              >
                <div>
                  <p className="text-xs font-bold" style={{ color: tone.text }}>
                    {item.subject}
                  </p>
                  <h3 className="mt-1.5 text-sm font-bold text-[#1C1B18]">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#524E46]">
                    {item.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onLaunchBuiltIn(item.id)}
                  className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: tone.accent }}
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Tahtada Başlat</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Teacher's Custom Topic Games Library */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1C1B18]">
              Konulara Göre Ders Oyunlarım
            </h2>
            <p className="text-sm text-[#524E46]">
              {games.length} kayıtlı oyun · Konu ve haftaya bağlayarak günlük planda doğrudan görüntüleyin.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openNewModal()}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#EA580C] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#C2410C] sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Yeni Oyun Ekle</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[#E5E0D5] bg-white p-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSubjectFilter('all')}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                subjectFilter === 'all'
                  ? 'bg-[#1C1B18] text-white'
                  : 'bg-[#FAF8F3] text-[#524E46] hover:bg-[#F3F0E8]'
              }`}
            >
              Tümü ({games.length})
            </button>
            <button
              type="button"
              onClick={() => setSubjectFilter('favorites')}
              className={`flex min-h-[38px] items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                subjectFilter === 'favorites'
                  ? 'bg-[#D97706] text-white'
                  : 'bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A]'
              }`}
            >
              <Star className="h-3.5 w-3.5" />
              <span>Favoriler</span>
            </button>

            {ALL_SUBJECTS.map((subj) => {
              const tone = SUBJECT_TONES[subj];
              const isSelected = subjectFilter === subj;
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSubjectFilter(subj)}
                  className="min-h-[38px] rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors"
                  style={
                    isSelected
                      ? {
                          backgroundColor: tone.accent,
                          borderColor: tone.accent,
                          color: '#FFFFFF',
                        }
                      : {
                          backgroundColor: tone.softBg,
                          borderColor: tone.border,
                          color: tone.text,
                        }
                  }
                >
                  {subj}
                </button>
              );
            })}
          </div>

          <label className="relative flex w-full items-center lg:w-64">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#524E46]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Oyun veya konu ara..."
              className="min-h-[42px] w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] py-2 pl-9 pr-3 text-sm text-[#1C1B18] placeholder-[#8A857B] focus:border-[#EA580C] focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        {/* Games Grid */}
        {filteredGames.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8D3C6] bg-white p-10 text-center">
            <p className="text-sm font-semibold text-[#1C1B18]">
              Seçili filtreye uygun oyun bulunamadı.
            </p>
            <p className="mt-1 text-xs text-[#524E46]">
              Yukarıdaki &ldquo;Yeni Oyun Ekle&rdquo; düğmesiyle konuya özel yeni bir sınıf içi veya dijital oyun ekleyebilirsiniz.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredGames.map((g) => {
              const tone = SUBJECT_TONES[g.subject];
              return (
                <article
                  key={g.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border bg-white"
                  style={{ borderColor: tone.border }}
                >
                  <div>
                    <div
                      className="flex items-start justify-between gap-3 border-b px-5 py-3.5"
                      style={{
                        backgroundColor: tone.headerBg,
                        borderColor: tone.border,
                      }}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#524E46]">
                          <span style={{ color: tone.text }}>{g.subject}</span>
                          <span>·</span>
                          <span>{GAME_TYPE_LABELS[g.gameType]}</span>
                          {g.weekNumber && (
                            <>
                              <span>·</span>
                              <span>{g.weekNumber}. Hafta</span>
                            </>
                          )}
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 font-mono-tabular">
                            <Clock className="h-3 w-3" />
                            {g.durationMinutes} dk
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-lg font-bold text-[#1C1B18]">
                          {g.title}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleFavorite(g.id)}
                        title={g.favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                        className="rounded-lg bg-white/80 p-1.5 text-[#524E46] transition-colors hover:bg-white"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            g.favorite ? 'fill-[#D97706] text-[#D97706]' : 'text-[#8A857B]'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="p-5">
                      <p className="text-sm font-bold" style={{ color: tone.text }}>
                        {g.topic}
                      </p>
                      {g.materials && (
                        <p className="mt-2.5 text-xs text-[#524E46]">
                          <strong className="text-[#1C1B18]">Araç-Gereç:</strong> {g.materials}
                        </p>
                      )}
                      {g.rules && (
                        <p className="mt-1.5 text-sm leading-relaxed text-[#423F39]">{g.rules}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0ECE3] bg-[#FAF8F3]/60 px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onLaunchLibraryGame(g)}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
                        style={{ backgroundColor: tone.accent }}
                      >
                        <Play className="h-3.5 w-3.5" />
                        <span>Sınıfta Başlat</span>
                      </button>

                      {g.externalUrl && (
                        <a
                          href={g.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 rounded-lg border border-[#D8D3C6] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1C1B18] hover:bg-[#FAF8F3]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Bağlantıyı Aç</span>
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(g)}
                        title="Düzenle"
                        className="rounded-lg p-1.5 text-[#524E46] hover:bg-white hover:text-[#1C1B18]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>

                      {confirmDeleteId === g.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteGame(g.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-md bg-[#E11D48] px-2 py-1 text-xs font-bold text-white"
                          >
                            Sil
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-md border border-[#D8D3C6] bg-white px-2 py-1 text-xs text-[#524E46]"
                          >
                            Vazgeç
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(g.id)}
                          title="Sil"
                          className="rounded-lg p-1.5 text-[#524E46] hover:bg-[#FFE4E6] hover:text-[#9F1239]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Add / Edit Game Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Oyunu Düzenle' : 'Yeni Ders Oyunu Ekle'}
        >
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E5E0D5] pb-3">
              <h2 className="font-display text-xl font-bold text-[#1C1B18]">
                {editingId ? 'Oyunu Düzenle' : 'Konuya İlişkin Yeni Oyun Ekle'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#524E46] hover:bg-[#F3F0E8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1C1B18]">
                  Oyun Adı *
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Örn: Çarpım Tablosu Tombalası"
                  className="mt-1 w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] focus:border-[#EA580C] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#1C1B18]">
                    Ders *
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value as SubjectName)}
                    className="mt-1 w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] focus:border-[#EA580C] focus:bg-white focus:outline-none"
                  >
                    {ALL_SUBJECTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1B18]">
                    Yıllık Plan Haftası (İsteğe Bağlı)
                  </label>
                  <select
                    value={weekNumber}
                    onChange={(e) => setWeekNumber(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] focus:border-[#EA580C] focus:bg-white focus:outline-none"
                  >
                    <option value="">Tüm Haftalar / Genel</option>
                    {ACADEMIC_WEEKS.map((w) => (
                      <option key={w.weekNumber} value={w.weekNumber}>
                        {w.label} ({w.dateRange})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-[#1C1B18]">
                    Konu / Kazanım *
                  </label>
                  {selectedWeekTopicSuggestion && (
                    <button
                      type="button"
                      onClick={() => setTopic(selectedWeekTopicSuggestion)}
                      className="text-xs font-bold text-[#EA580C] hover:underline"
                    >
                      Haftanın konusunu doldur
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Örn: Eş ve Zıt Anlamlı Sözcükler"
                  className="mt-1 w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] focus:border-[#EA580C] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#1C1B18]">
                    Oyun Türü
                  </label>
                  <select
                    value={gameType}
                    onChange={(e) => setGameType(e.target.value as GameType)}
                    className="mt-1 w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] focus:border-[#EA580C] focus:bg-white focus:outline-none"
                  >
                    <option value="sinif_ici">Sınıf İçi Fiziksel Oyun</option>
                    <option value="akilli_tahta">Akıllı Tahta Etkinliği</option>
                    <option value="kart_eslestirme">Kart / Eşleştirme Oyunu</option>
                    <option value="dijital_baglanti">Dijital Bağlantı / Etkileşimli</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1C1B18]">
                    Süre (Dakika)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="font-mono-tabular mt-1 w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] focus:border-[#EA580C] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1C1B18]">
                  Gerekli Araç-Gereç
                </label>
                <input
                  type="text"
                  maxLength={500}
                  value={materials}
                  onChange={(e) => setMaterials(e.target.value)}
                  placeholder="Örn: Karton kartlar, renkli kalemler"
                  className="mt-1 w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] focus:border-[#EA580C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1C1B18]">
                  Oyun Kuralları ve Uygulama Adımları
                </label>
                <textarea
                  rows={3}
                  maxLength={3000}
                  value={rules}
                  onChange={(e) => setRules(e.target.value)}
                  placeholder="Sınıf içi uygulama aşamalarını kısaca yazın..."
                  className="mt-1 w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] focus:border-[#EA580C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1C1B18]">
                  Harici Oyun / Wordwall / EBA Bağlantısı (İsteğe Bağlı)
                </label>
                <input
                  type="url"
                  maxLength={500}
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C1B18] focus:border-[#EA580C] focus:bg-white focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-[#1C1B18]">
                <input
                  type="checkbox"
                  checked={favorite}
                  onChange={(e) => setFavorite(e.target.checked)}
                  className="h-4 w-4 rounded border-[#E5E0D5] text-[#EA580C] focus:ring-[#EA580C]"
                />
                <span>Favori oyunlarıma ekle</span>
              </label>

              <div className="flex items-center justify-end gap-2 border-t border-[#E5E0D5] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#E5E0D5] px-4 py-2 text-sm font-medium text-[#524E46] hover:bg-[#FAF8F3]"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#EA580C] px-5 py-2 text-sm font-bold text-white hover:bg-[#C2410C] disabled:opacity-60"
                >
                  {saving ? 'Kaydediliyor...' : editingId ? 'Değişiklikleri Kaydet' : 'Oyunu Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
