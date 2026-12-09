import { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { AgendaDateBar } from './components/AgendaDateBar';
import { ArchiveRecordsView } from './components/ArchiveRecordsView';
import { ClassroomToolsView } from './components/ClassroomToolsView';
import { DailyPlannerView } from './components/DailyPlannerView';
import { GamesLibraryView } from './components/GamesLibraryView';
import { InteractiveSmartboardGames } from './components/InteractiveSmartboardGames';
import { StudentPerformanceView } from './components/StudentPerformanceView';
import { TopBar } from './components/TopBar';
import { WeeklyTimetableView } from './components/WeeklyTimetableView';
import { formatLocalDateISO } from './data/curriculum2026';
import { useAgendaStore } from './hooks/useAgendaStore';
import { formatAuthErrorMessage, signInWithGoogle, signOutTeacher } from './lib/firebase';
import { ActiveTab, BuiltInGameId, SubjectName, TopicGame } from './types/agenda';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('daily');
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    formatLocalDateISO(new Date())
  );
  const [perfSubject, setPerfSubject] = useState<string>('Genel Günlük');
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  // Smartboard modal state
  const [activeBuiltInGame, setActiveBuiltInGame] = useState<BuiltInGameId | null>(null);
  const [activeLibraryGame, setActiveLibraryGame] = useState<TopicGame | null>(null);

  // Prefill new game when triggered from a specific daily lesson slot
  const [prefillNewGame, setPrefillNewGame] = useState<{
    subject: SubjectName;
    topic: string;
    weekNumber?: number;
  } | null>(null);

  const store = useAgendaStore();
  const currentPlan = store.getDailyPlan(selectedDate);

  const handleSignIn = async () => {
    setAuthMessage(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthMessage(formatAuthErrorMessage(err));
    }
  };

  const handleSignOut = async () => {
    setAuthMessage(null);
    try {
      await signOutTeacher();
    } catch {
      setAuthMessage('Çıkış yapılırken bir sorun oluştu.');
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAF9F6] text-[#1C1B18]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        user={store.user}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <AgendaDateBar selectedDate={selectedDate} onChangeDate={setSelectedDate} />

      <main className="mx-auto max-w-[1400px] px-4 pt-5 pb-24 sm:px-6 sm:py-6 md:pb-8">
        {(store.syncError || authMessage) && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#FED7AA] bg-[#FFF7ED] px-4 py-3 text-sm text-[#9A3412]">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{store.syncError ?? authMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                store.clearSyncError();
                setAuthMessage(null);
              }}
              aria-label="Uyarıyı kapat"
              className="rounded p-1 hover:bg-[#FFEDD5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {activeTab === 'daily' && (
          <DailyPlannerView
            selectedDate={selectedDate}
            plan={currentPlan}
            games={store.topicGames}
            onChangeDate={setSelectedDate}
            onSavePlan={store.saveDailyPlan}
            onOpenAddGameForTopic={(prefill) => {
              setPrefillNewGame(prefill);
              setActiveTab('games');
            }}
            onLaunchLibraryGame={(g) => {
              setActiveBuiltInGame(null);
              setActiveLibraryGame(g);
            }}
            onLaunchBuiltInGame={(id) => {
              setActiveLibraryGame(null);
              setActiveBuiltInGame(id);
            }}
            onJumpToPerformance={(subject) => {
              setPerfSubject(subject);
              setActiveTab('performance');
            }}
          />
        )}

        {activeTab === 'weekly' && (
          <WeeklyTimetableView
            selectedDate={selectedDate}
            onJumpToDate={(dateStr) => {
              setSelectedDate(dateStr);
              setActiveTab('daily');
            }}
          />
        )}

        {activeTab === 'games' && (
          <GamesLibraryView
            games={store.topicGames}
            prefillNewGame={prefillNewGame}
            onClearPrefill={() => setPrefillNewGame(null)}
            onAddGame={store.addTopicGame}
            onUpdateGame={store.updateTopicGame}
            onToggleFavorite={store.toggleFavoriteGame}
            onDeleteGame={store.deleteTopicGame}
            onLaunchBuiltIn={(id) => {
              setActiveLibraryGame(null);
              setActiveBuiltInGame(id);
            }}
            onLaunchLibraryGame={(g) => {
              setActiveBuiltInGame(null);
              setActiveLibraryGame(g);
            }}
          />
        )}

        {activeTab === 'performance' && (
          <StudentPerformanceView
            selectedDate={selectedDate}
            selectedSubject={perfSubject}
            onChangeSubject={setPerfSubject}
            students={store.students}
            performances={store.performances}
            onUpsertPerformance={store.upsertPerformance}
            onMarkAllPresent={store.markAllPresentForDate}
            onAddStudent={store.addStudent}
            onBulkAddStudents={store.bulkAddStudents}
            onClearStudents={store.clearStudents}
            onRestoreOfficialRoster={store.restoreOfficialRoster}
            onUpdateStudent={store.updateStudent}
            onDeleteStudent={store.deleteStudent}
          />
        )}

        <div className={activeTab === 'tools' ? 'block' : 'hidden'}>
          <ClassroomToolsView
            selectedDate={selectedDate}
            selectedSubject={perfSubject}
            students={store.students}
            performances={store.performances}
          />
        </div>

        {activeTab === 'archive' && (
          <ArchiveRecordsView
            initialDate={selectedDate}
            dailyPlans={store.dailyPlans}
            students={store.students}
            performances={store.performances}
            onOpenInDailyPlanner={(dateStr) => {
              setSelectedDate(dateStr);
              setActiveTab('daily');
            }}
          />
        )}
      </main>

      <InteractiveSmartboardGames
        builtInGameId={activeBuiltInGame}
        libraryGame={activeLibraryGame}
        onClose={() => {
          setActiveBuiltInGame(null);
          setActiveLibraryGame(null);
        }}
      />
    </div>
  );
}
