import { use, useEffect, useState } from "react";
import Card from "./components/Card"
import { TitleHeader } from "./components/TitleHeader"
import Dialog from "./components/Dialog";
import ToDoForm from "./components/ToDoForm";
import { MobileMenu, type View } from "./components/MobileMenu";
import { AccountSettings, CloudAccount, Preferences, TimeSettings } from "./components/Settings";
import { Stats } from "./components/Stats";
import { PetScreen } from "./components/PetScreen";
import { EvolutionDialog } from "./components/EvolutionDialog";
import { NotificationPrompt } from "./components/NotificationPrompt";
import { ProScreen } from "./components/ProScreen";
import { usePro } from "./hooks/usePro";
import { setThemePreview, useThemePreview } from "./lib/themePreview";
import { Privacy } from "./components/Privacy";
import { Onboarding } from "./components/Onboarding";
import { useSettings } from "./hooks/useSettings";
import { useAds } from "./hooks/useAds";
import { useKeepAwake } from "./hooks/useKeepAwake";
import { useBackButton } from "./hooks/useBackButton";
import { BottomNav } from "./components/BottomNav";
import { UpdateNotices } from "./components/UpdateNotices";
import { UndoToast } from "./components/UndoToast";
import { useTimer } from "./hooks/useTimer";
import TodoContext from "./components/TodoProvider/TodoContext";

function App() {
  const context = use(TodoContext);

  if (!context) {
    throw new Error("TodoContext deve ser usado dentro de um TodoProvider");
  }

  const [view, setView] = useState<View>("timer");
  const [menuOpen, setMenuOpen] = useState(false);
  // barra lateral do desktop: aberta por padrão, com opção de recolher (lembra a escolha)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem("tomatinho:sidebar") === "collapsed");
  const toggleSidebar = () => {
    setSidebarCollapsed((c) => {
      localStorage.setItem("tomatinho:sidebar", c ? "open" : "collapsed");
      return !c;
    });
  };
  const { durations, userName, petName, onboarded, ageGroup, theme, keepAwake, update } = useSettings();

  const timer = useTimer();
  const { isPro } = usePro();

  // sem Pro, volta ao tema clássico sem apagar a escolha; a prévia vale só enquanto se escolhe o tema
  const preview = useThemePreview();
  useEffect(() => {
    document.documentElement.dataset.theme = preview ?? (isPro ? theme : "classic");
  }, [isPro, theme, preview]);
  useEffect(() => {
    if (view !== "prefs") setThemePreview(null);
  }, [view]);
  useAds(onboarded && ageGroup !== "under13" && !isPro, ageGroup, view === "timer" && timer.isRunning);

  useEffect(() => {
    const label = timer.mode === "pomodoro" ? "Foco" : "Descanso";
    document.title = timer.isRunning ? `${timer.formattedTime} · ${label}` : "Tomatinho";
  }, [timer.isRunning, timer.formattedTime, timer.mode]);

  useKeepAwake(keepAwake && timer.isRunning);

  useBackButton({
    onboarded,
    menuOpen,
    closeMenu: () => setMenuOpen(false),
    atHome: view === "timer",
    goHome: () => setView("timer"),
  });

  const { addTodo, showDialog, openFormTodoDialog, closeFormTodoDialog, selectedTodo, editTodo } = context;

  const handleFormSubmit = (formData: FormData) => {
    if (selectedTodo) {
      editTodo(formData)
    } else {
      addTodo(formData)
    }
    closeFormTodoDialog()
  }

  return (
    <>
      <div className="floaties" aria-hidden="true">
        {[["8%", "12%"], ["88%", "20%"], ["14%", "64%"], ["82%", "72%"], ["50%", "88%"]].map(([left, top], i) => (
          <span key={i} style={{ left, top, animationDelay: `${i * 1.3}s` }}>🍅</span>
        ))}
      </div>
      <MobileMenu
        open={menuOpen}
        view={view}
        userName={userName}
        collapsed={sidebarCollapsed}
        onToggleCollapsed={toggleSidebar}
        onOpen={() => setMenuOpen(true)}
        onClose={() => setMenuOpen(false)}
        onSelect={(v) => {
          setView(v);
          setMenuOpen(false);
        }}
      />
      <main className="appContainer" data-sidebar={sidebarCollapsed ? "collapsed" : "open"}>
        <TitleHeader />

        <section className="principal-app" data-pane={view === "timer" || view === "todo" ? "main" : "settings"}>
          <div className={`view ${view === "timer" ? "viewActive" : ""}`}>
            <Card>
              <Card.Pomodoro />
            </Card>
          </div>

          <div className={`view ${view === "todo" ? "viewActive" : ""}`}>
          <Card>
            <Card.Add>
              <Dialog isOpen={showDialog} onClose={closeFormTodoDialog}>
                <ToDoForm key={selectedTodo?.id ?? "new"} onSubmit={handleFormSubmit} todo={selectedTodo}
                  defaultValue={selectedTodo?.description}
                />
              </Dialog>
              <button
                className="adicionarTarefa"
                type="button"
                onClick={() => openFormTodoDialog()}
              >
                +
              </button>
            </Card.Add>

            <Card.Todo/>
          </Card>
          </div>

          <div className={`view viewSettings ${view === "pet" ? "viewActive" : ""}`}>
            <Card>
              {/* a key descarta a prévia de visual ao sair da tela */}
              <PetScreen key={view === "pet" ? "open" : "closed"} />
            </Card>
          </div>

          <div className={`view viewSettings ${view === "stats" ? "viewActive" : ""}`}>
            <Card>
              <Stats active={view === "stats"} />
            </Card>
          </div>

          <div className={`view viewSettings ${view === "pro" ? "viewActive" : ""}`}>
            <Card>
              <ProScreen />
            </Card>
          </div>

          <div className={`view viewSettings ${view === "time" ? "viewActive" : ""}`}>
            <Card>
              <TimeSettings
                key={JSON.stringify(durations)}
                durations={durations}
                onSave={(d) => update({ durations: d })}
              />
            </Card>
          </div>

          <div className={`view viewSettings ${view === "prefs" ? "viewActive" : ""}`}>
            <Card>
              <Preferences />
            </Card>
          </div>

          <div className={`view viewSettings ${view === "account" ? "viewActive" : ""}`}>
            <Card>
              <AccountSettings userName={userName} petName={petName} onSave={(names) => update(names)} />
              <hr className="sectionDivider" />
              <CloudAccount />
            </Card>
          </div>

          <div className={`view viewSettings ${view === "privacy" ? "viewActive" : ""}`}>
            <Card>
              <Privacy />
            </Card>
          </div>
        </section>
      </main>
      <BottomNav view={view} onSelect={setView} />
      <UndoToast />
      <UpdateNotices onboarded={onboarded} busy={timer.isRunning} />
      <EvolutionDialog />
      <NotificationPrompt />
      {!onboarded && (
        <Onboarding
          blocked={ageGroup === "under13"}
          onUnderAge={() => update({ ageGroup: "under13" })}
          onFinish={(group, petName) =>
            update({ onboarded: true, ageGroup: group, petName, acceptedTermsAt: new Date().toISOString() })
          }
        />
      )}
    </>
  )

}

export default App

