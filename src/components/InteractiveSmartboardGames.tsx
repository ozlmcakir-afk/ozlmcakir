import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { SUBJECT_TONES } from '../data/timetable';
import { BuiltInGameId, TopicGame } from '../types/agenda';

interface InteractiveSmartboardGamesProps {
  builtInGameId: BuiltInGameId | null;
  libraryGame: TopicGame | null;
  onClose: () => void;
}

export const BUILT_IN_GAMES_META: {
  id: BuiltInGameId;
  title: string;
  subject: 'Matematik' | 'Fen Bilimleri' | 'Türkçe' | 'Hayat Bilgisi';
  topic: string;
  description: string;
}[] = [
  {
    id: 'math-place-value',
    title: 'Basamak Avcısı & Tek-Çift Yarışı',
    subject: 'Matematik',
    topic: '3 Basamaklı Sayıları Çözümleme · Tek/Çift',
    description: 'Verilen sayının yüzlük, onluk ve birlik değerini seçin; tek veya çift olduğunu belirleyin.',
  },
  {
    id: 'science-classify',
    title: 'Canlılar ve Madde Hâlleri İstasyonu',
    subject: 'Fen Bilimleri',
    topic: 'Canlıların Sınıflandırılması & Maddenin Hâlleri',
    description: 'Ekrana gelen varlığı doğru canlı grubu veya madde hâli ile eşleştirin.',
  },
  {
    id: 'turkish-synonyms',
    title: 'Eş ve Zıt Anlamlı Sözcük Köprüsü',
    subject: 'Türkçe',
    topic: 'Eş Anlamlı ve Zıt Anlamlı Sözcükler',
    description: '3. sınıf sözcük dağarcığından seçilen kelimelerin eş veya zıt anlamlısını bulun.',
  },
  {
    id: 'life-safety',
    title: 'Afet ve Trafik Güvenliği Karar Çarkı',
    subject: 'Hayat Bilgisi',
    topic: 'Güvenli Davranış · Afet ve Trafik Kuralları',
    description: 'Günlük yaşam senaryolarında güvenli veya riskli davranışı ayırt edin.',
  },
];

// --- Game 1: Math Place Value ---
interface MathRound {
  num: number;
  hundreds: number;
  tens: number;
  ones: number;
  isEven: boolean;
}

function generateMathRound(): MathRound {
  const num = Math.floor(Math.random() * 899) + 100;
  const hundreds = Math.floor(num / 100);
  const tens = Math.floor((num % 100) / 10);
  const ones = num % 10;
  return { num, hundreds, tens, ones, isEven: num % 2 === 0 };
}

function MathPlaceValueGame() {
  const [round, setRound] = useState<MathRound>(() => generateMathRound());
  const [pickedH, setPickedH] = useState<number>(round.hundreds);
  const [pickedT, setPickedT] = useState<number>(0);
  const [pickedO, setPickedO] = useState<number>(0);
  const [pickedParity, setPickedParity] = useState<'tek' | 'cift' | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  const nextRound = () => {
    const r = generateMathRound();
    setRound(r);
    setPickedH(1);
    setPickedT(0);
    setPickedO(0);
    setPickedParity(null);
    setFeedback(null);
  };

  const checkAnswer = () => {
    if (!pickedParity) {
      setFeedback({ ok: false, msg: 'Lütfen sayının Tek mi Çift mi olduğunu seçin.' });
      return;
    }
    const decompOk = pickedH === round.hundreds && pickedT === round.tens && pickedO === round.ones;
    const parityOk = (pickedParity === 'cift') === round.isEven;

    if (decompOk && parityOk) {
      setScore((s) => s + 10);
      setStreak((st) => st + 1);
      setFeedback({
        ok: true,
        msg: `Harika! ${round.num} = ${round.hundreds} Yüzlük + ${round.tens} Onluk + ${round.ones} Birlik (${round.isEven ? 'Çift' : 'Tek'}).`,
      });
    } else {
      setStreak(0);
      setFeedback({
        ok: false,
        msg: `Tekrar deneyelim! İpucu: Yüzler basamağı ${round.hundreds}, onlar ${round.tens}, birler ${round.ones}.`,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E2DA] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5C5850]">
            Hedef Sayı
          </p>
          <p className="font-mono-tabular text-5xl font-bold tracking-tight text-[#1E40AF]">
            {round.num}
          </p>
        </div>
        <div className="flex items-center gap-6 text-right">
          <div>
            <p className="text-xs text-[#5C5850]">Puan</p>
            <p className="font-mono-tabular text-2xl font-bold text-[#166534]">{score}</p>
          </div>
          <div>
            <p className="text-xs text-[#5C5850]">Seri</p>
            <p className="font-mono-tabular text-2xl font-bold text-[#B45309]">{streak}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E4E2DA] bg-[#FAF9F6] p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5C5850]">
            Yüzlük
          </p>
          <div className="mt-2 grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPickedH(n)}
                className={`font-mono-tabular rounded-md py-1.5 text-sm font-semibold transition-colors ${
                  pickedH === n
                    ? 'bg-[#1E40AF] text-white'
                    : 'border border-[#E4E2DA] bg-white text-[#1C1B18] hover:bg-[#F3F1EB]'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E2DA] bg-[#FAF9F6] p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5C5850]">
            Onluk
          </p>
          <div className="mt-2 grid grid-cols-5 gap-1.5">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPickedT(n)}
                className={`font-mono-tabular rounded-md py-1.5 text-sm font-semibold transition-colors ${
                  pickedT === n
                    ? 'bg-[#1E40AF] text-white'
                    : 'border border-[#E4E2DA] bg-white text-[#1C1B18] hover:bg-[#F3F1EB]'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E2DA] bg-[#FAF9F6] p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5C5850]">
            Birlik
          </p>
          <div className="mt-2 grid grid-cols-5 gap-1.5">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPickedO(n)}
                className={`font-mono-tabular rounded-md py-1.5 text-sm font-semibold transition-colors ${
                  pickedO === n
                    ? 'bg-[#1E40AF] text-white'
                    : 'border border-[#E4E2DA] bg-white text-[#1C1B18] hover:bg-[#F3F1EB]'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-[#5C5850]">Sayı türü:</span>
          {(['tek', 'cift'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPickedParity(p)}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                pickedParity === p
                  ? 'border-[#166534] bg-[#166534] text-white'
                  : 'border-[#E4E2DA] bg-white text-[#1C1B18] hover:bg-[#F3F1EB]'
              }`}
            >
              {p === 'tek' ? 'Tek Sayı' : 'Çift Sayı'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={checkAnswer}
            className="rounded-lg bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#14532D]"
          >
            Kontrol Et
          </button>
          <button
            type="button"
            onClick={nextRound}
            className="flex items-center gap-1.5 rounded-lg border border-[#E4E2DA] bg-white px-4 py-2.5 text-sm font-medium text-[#1C1B18] hover:bg-[#F3F1EB]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Yeni Sayı</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2.5 rounded-xl border p-3.5 text-sm font-medium ${
            feedback.ok
              ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
              : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}
    </div>
  );
}

// --- Game 2: Science Classify ---
const SCIENCE_ITEMS = [
  { item: 'Papatya', group: 'Bitki', mode: 'canli', hint: 'Toprağa bağlı yaşar ve kendi besinini üretir.' },
  { item: 'Şapkalı Kültür Mantarı', group: 'Mantar', mode: 'canli', hint: 'Bitki değildir; kendi besinini üretemez.' },
  { item: 'Kelebek', group: 'Hayvan', mode: 'canli', hint: 'Hareket edebilir ve dışarıdan beslenir.' },
  { item: 'Yoğurt Mayası Bakterisi', group: 'Mikroskobik Canlı', mode: 'canli', hint: 'Çıplak gözle görülmez, mikroskopla incelenir.' },
  { item: 'Çam Ağacı', group: 'Bitki', mode: 'canli', hint: 'Kök, gövde ve yaprakları olan canlıdır.' },
  { item: 'Taş', group: 'Katı', mode: 'madde', hint: 'Belirli bir şekli vardır, sıkıştırılamaz.' },
  { item: 'Zeytinyağı', group: 'Sıvı', mode: 'madde', hint: 'Akışkandır, bulunduğu kabın şeklini alır.' },
  { item: 'Su Buharı', group: 'Gaz', mode: 'madde', hint: 'Bulunduğu ortama yayılır, akışkandır.' },
  { item: 'Balonun İçindeki Hava', group: 'Gaz', mode: 'madde', hint: 'Bulunduğu kabı tamamen doldurur.' },
  { item: 'Süt', group: 'Sıvı', mode: 'madde', hint: 'Belirli şekli yoktur, akışkandır.' },
];

function ScienceClassifyGame() {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const current = SCIENCE_ITEMS[idx % SCIENCE_ITEMS.length];
  const options =
    current.mode === 'canli'
      ? ['Bitki', 'Hayvan', 'Mantar', 'Mikroskobik Canlı']
      : ['Katı', 'Sıvı', 'Gaz'];

  const handlePick = (choice: string) => {
    if (choice === current.group) {
      setScore((s) => s + 10);
      setFeedback({ ok: true, msg: `Doğru! ${current.item} → ${current.group}. ${current.hint}` });
    } else {
      setFeedback({ ok: false, msg: `Yanlış seçim. İpucu: ${current.hint}` });
    }
  };

  const handleNext = () => {
    setIdx((i) => i + 1);
    setFeedback(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#E4E2DA] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5C5850]">
            {current.mode === 'canli' ? 'Canlı Grubu Seçimi' : 'Maddenin Hâli Seçimi'}
          </p>
          <p className="mt-1 font-display text-3xl font-semibold text-[#0F766E]">
            {current.item}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#5C5850]">Sınıf Puanı</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#166534]">{score}</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => handlePick(opt)}
            className="rounded-xl border border-[#E4E2DA] bg-[#FAF9F6] px-4 py-4 text-left text-base font-semibold text-[#1C1B18] transition-colors hover:border-[#0F766E] hover:bg-[#F0FDFA]"
          >
            {opt}
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-sm font-medium ${
            feedback.ok
              ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
              : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
          }`}
        >
          <span>{feedback.msg}</span>
          <button
            type="button"
            onClick={handleNext}
            className="shrink-0 rounded-lg bg-[#1C1B18] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#333]"
          >
            Sonraki Kart
          </button>
        </div>
      )}
    </div>
  );
}

// --- Game 3: Turkish Synonyms & Antonyms ---
const TURKISH_CARDS = [
  { word: 'Öğrenci', type: 'Eş Anlamlı', answer: 'Talebe', choices: ['Talebe', 'Muallim', 'Kitap', 'Mektep'] },
  { word: 'Özgürlük', type: 'Eş Anlamlı', answer: 'Hürriyet', choices: ['Esaret', 'Hürriyet', 'Vatan', 'Görev'] },
  { word: 'Zengin', type: 'Zıt Anlamlı', answer: 'Fakir', choices: ['Varlıklı', 'Fakir', 'Cömert', 'Büyük'] },
  { word: 'Soru', type: 'Eş Anlamlı', answer: 'Sual', choices: ['Yanıt', 'Cevap', 'Sual', 'Ödev'] },
  { word: 'Cömert', type: 'Zıt Anlamlı', answer: 'Cimri', choices: ['İyi', 'Cimri', 'Yardımsever', 'Bonkör'] },
  { word: 'Konuk', type: 'Eş Anlamlı', answer: 'Misafir', choices: ['Ev Sahibi', 'Komşu', 'Misafir', 'Akraba'] },
  { word: 'Taze', type: 'Zıt Anlamlı', answer: 'Bayat', choices: ['Yeni', 'Sıcak', 'Bayat', 'Lezzetli'] },
  { word: 'Yurt', type: 'Eş Anlamlı', answer: 'Vatan', choices: ['Şehir', 'Vatan', 'Sınır', 'Doğa'] },
];

function TurkishSynonymsGame() {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const card = TURKISH_CARDS[idx % TURKISH_CARDS.length];

  const pick = (choice: string) => {
    if (choice === card.answer) {
      setScore((s) => s + 10);
      setFeedback({
        ok: true,
        msg: `Tebrikler! "${card.word}" sözcüğünün ${card.type.toLowerCase()} karşılığı "${card.answer}".`,
      });
    } else {
      setFeedback({
        ok: false,
        msg: `"${choice}" değil. İpucu: ${card.type} ilişkisini düşünerek tekrar seçin.`,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#E4E2DA] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
            {card.type}sını Bul
          </p>
          <p className="mt-1 font-display text-3xl font-semibold text-[#1C1B18]">
            {card.word}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#5C5850]">Puan</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#166534]">{score}</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {card.choices.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => pick(c)}
            className="rounded-xl border border-[#E4E2DA] bg-[#FAF9F6] px-4 py-4 text-left text-base font-semibold text-[#1C1B18] transition-colors hover:border-[#991B1B] hover:bg-[#FEF2F2]"
          >
            {c}
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-sm font-medium ${
            feedback.ok
              ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
              : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
          }`}
        >
          <span>{feedback.msg}</span>
          <button
            type="button"
            onClick={() => {
              setIdx((i) => i + 1);
              setFeedback(null);
            }}
            className="shrink-0 rounded-lg bg-[#1C1B18] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#333]"
          >
            Sonraki Kelime
          </button>
        </div>
      )}
    </div>
  );
}

// --- Game 4: Life Safety Scenarios ---
const SAFETY_SCENARIOS = [
  {
    scenario: 'Deprem sırasında sınıfta sarsıntı başladı. Ne yapmalıyız?',
    safe: true,
    label: 'Sıra yanında Çök-Kapan-Tutun uygulamak',
    explanation: 'Sarsıntı bitene kadar pencere ve dolaplardan uzak, sağlam bir sıranın yanında Çök-Kapan-Tutun yapılır.',
  },
  {
    scenario: 'Okul çıkışında kaldırım olmayan bir köy yolunda yürüyoruz.',
    safe: true,
    label: 'Yolun sol kenarından, gelen araçları görerek yürümek',
    explanation: 'Kaldırım yoksa karşıdan gelen araçları görebilmek için yolun solundan yürünür.',
  },
  {
    scenario: 'Kırmızı ışık yandığında yol boş görünüyor. Karşıya koşmalı mıyız?',
    safe: false,
    label: 'Evet, yol boşsa koşarak geçmek',
    explanation: 'Yol boş görünse bile yaya geçidinde mutlaka yeşil ışık beklenmelidir.',
  },
  {
    scenario: 'Islak elle prize dokunmak ya da yıpranmış kabloyu kullanmak.',
    safe: false,
    label: 'Kablo çalışıyorsa sorun olmaz',
    explanation: 'Su elektriği iletir; ıslak elle ve hasarlı kabloyla elektrikli araçlara asla dokunulmaz.',
  },
  {
    scenario: 'Acil bir durumda yardım çağırmamız gerektiğinde hangi numarayı ararız?',
    safe: true,
    label: '112 Acil Çağrı Merkezi',
    explanation: 'Türkiye’de tüm acil durumlar (sağlık, itfaiye, polis, AFAD) tek numara 112 üzerinden aranır.',
  },
];

function LifeSafetyGame() {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const item = SAFETY_SCENARIOS[idx % SAFETY_SCENARIOS.length];

  const handleDecision = (pickedSafe: boolean) => {
    if (pickedSafe === item.safe) {
      setScore((s) => s + 10);
      setFeedback({ ok: true, msg: `Doğru karar! ${item.explanation}` });
    } else {
      setFeedback({ ok: false, msg: `Dikkat! ${item.explanation}` });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 border-b border-[#E4E2DA] pb-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
            Durum Senaryosu
          </p>
          <p className="text-lg font-semibold text-[#1C1B18]">{item.scenario}</p>
          <p className="rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] px-3 py-2 text-sm text-[#5C5850]">
            Önerilen davranış: <strong className="text-[#1C1B18]">{item.label}</strong>
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-xs text-[#5C5850]">Puan</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#166534]">{score}</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => handleDecision(true)}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-4 text-base font-semibold text-[#166534] transition-colors hover:bg-[#DCFCE7]"
        >
          <CheckCircle2 className="h-5 w-5" />
          <span>Güvenli / Doğru Davranış</span>
        </button>

        <button
          type="button"
          onClick={() => handleDecision(false)}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-4 text-base font-semibold text-[#991B1B] transition-colors hover:bg-[#FEE2E2]"
        >
          <XCircle className="h-5 w-5" />
          <span>Riskli / Yanlış Davranış</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-sm font-medium ${
            feedback.ok
              ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
              : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
          }`}
        >
          <span>{feedback.msg}</span>
          <button
            type="button"
            onClick={() => {
              setIdx((i) => i + 1);
              setFeedback(null);
            }}
            className="shrink-0 rounded-lg bg-[#1C1B18] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#333]"
          >
            Sonraki Senaryo
          </button>
        </div>
      )}
    </div>
  );
}

// --- Classroom Scoreboard & Timer for any Teacher TopicGame ---
function ClassroomScoreboardSession({ game }: { game: TopicGame }) {
  const [teamAScore, setTeamAScore] = useState(0);
  const [teamBScore, setTeamBScore] = useState(0);
  const [durationSec, setDurationSec] = useState(() => Math.max(60, game.durationMinutes * 60));
  const [remainingSec, setRemainingSec] = useState(() => Math.max(60, game.durationMinutes * 60));
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [running]);

  const mins = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const secs = String(remainingSec % 60).padStart(2, '0');

  const presetMinutes = [2, 5, 10, 15, 20];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E4E2DA] bg-[#FAF9F6] p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#5C5850]">
          {game.subject} · {game.topic}
        </p>
        {game.materials && (
          <p className="mt-1.5 text-sm text-[#5C5850]">
            <strong className="text-[#1C1B18]">Gereçler:</strong> {game.materials}
          </p>
        )}
        {game.rules && (
          <p className="mt-1.5 text-sm text-[#1C1B18]">
            <strong>Uygulama:</strong> {game.rules}
          </p>
        )}
      </div>

      {/* Timer */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-[#E4E2DA] bg-white p-4 sm:flex-row">
        <div className="flex items-center gap-3">
          <Timer className="h-6 w-6 text-[#166534]" />
          <div>
            <p className="text-xs text-[#5C5850]">Sınıf Süresi</p>
            <p
              className={`font-mono-tabular text-3xl font-bold ${
                remainingSec === 0 ? 'text-[#991B1B]' : 'text-[#1C1B18]'
              }`}
            >
              {mins}:{secs}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {presetMinutes.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setRunning(false);
                setDurationSec(m * 60);
                setRemainingSec(m * 60);
              }}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                durationSec === m * 60
                  ? 'border-[#166534] bg-[#F0FDF4] text-[#166534]'
                  : 'border-[#E4E2DA] bg-white text-[#5C5850] hover:bg-[#F3F1EB]'
              }`}
            >
              {m} dk
            </button>
          ))}

          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="flex items-center gap-1.5 rounded-lg bg-[#166534] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#14532D]"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{running ? 'Duraklat' : 'Başlat'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setRemainingSec(durationSec);
            }}
            className="flex items-center gap-1 rounded-lg border border-[#E4E2DA] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1B18] hover:bg-[#F3F1EB]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Sıfırla</span>
          </button>
        </div>
      </div>

      {/* Team Scoreboard */}
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { label: 'A Takımı', score: teamAScore, setScore: setTeamAScore, accent: '#166534' },
          { label: 'B Takımı', score: teamBScore, setScore: setTeamBScore, accent: '#B45309' },
        ].map((team) => (
          <div
            key={team.label}
            className="flex flex-col items-center rounded-xl border border-[#E4E2DA] bg-[#FAF9F6] p-5"
          >
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4" style={{ color: team.accent }} />
              <span className="text-sm font-semibold text-[#1C1B18]">{team.label}</span>
            </div>
            <p
              className="font-mono-tabular my-3 text-5xl font-bold"
              style={{ color: team.accent }}
            >
              {team.score}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => team.setScore((s) => Math.max(0, s - 5))}
                className="rounded-lg border border-[#E4E2DA] bg-white px-3 py-1.5 text-sm font-semibold text-[#5C5850] hover:bg-[#F3F1EB]"
              >
                -5
              </button>
              <button
                type="button"
                onClick={() => team.setScore((s) => s + 5)}
                className="rounded-lg border border-[#E4E2DA] bg-white px-3 py-1.5 text-sm font-semibold text-[#1C1B18] hover:bg-[#F3F1EB]"
              >
                +5
              </button>
              <button
                type="button"
                onClick={() => team.setScore((s) => s + 10)}
                className="rounded-lg bg-[#166534] px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-[#14532D]"
              >
                +10
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function InteractiveSmartboardGames({
  builtInGameId,
  libraryGame,
  onClose,
}: InteractiveSmartboardGamesProps) {
  const meta = useMemo(
    () => BUILT_IN_GAMES_META.find((g) => g.id === builtInGameId) ?? null,
    [builtInGameId]
  );

  if (!builtInGameId && !libraryGame) return null;

  const title = libraryGame ? libraryGame.title : meta?.title ?? '';
  const subject = libraryGame ? libraryGame.subject : meta?.subject ?? 'Matematik';
  const tone = SUBJECT_TONES[subject];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E4E2DA] bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-[#E4E2DA] pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5C5850]">
              <Sparkles className="h-3.5 w-3.5" style={{ color: tone.accent }} />
              <span>Akıllı Tahta Etkinliği · {subject}</span>
            </div>
            <h2 className="mt-1 font-display text-xl font-semibold text-[#1C1B18] sm:text-2xl">
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="rounded-lg border border-[#E4E2DA] p-2 text-[#5C5850] transition-colors hover:bg-[#F3F1EB] hover:text-[#1C1B18]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {builtInGameId === 'math-place-value' && <MathPlaceValueGame />}
        {builtInGameId === 'science-classify' && <ScienceClassifyGame />}
        {builtInGameId === 'turkish-synonyms' && <TurkishSynonymsGame />}
        {builtInGameId === 'life-safety' && <LifeSafetyGame />}
        {libraryGame && !builtInGameId && <ClassroomScoreboardSession game={libraryGame} />}
      </div>
    </div>
  );
}
