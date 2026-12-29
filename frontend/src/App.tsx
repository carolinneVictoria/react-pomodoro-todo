import { PetContext, usePetController } from "./hooks/usePetActions";
import { PomyoIcon } from "./components/Icons/PomyoIcon";
import { use, useEffect, useState } from "react";
import Card from "./components/Card"
import { HomeScreen } from "./components/HomeScreen";
import Dialog from "./components/Dialog";
import ToDoForm from "./components/ToDoForm";
import { TopBar, SettingsTabs } from "./components/TopBar";
import { isSettings, type View } from "./components/TopBar/items";
import { AccountSettings, CloudAccount, Preferences, TimeSettings } from "./components/Settings";
import { Stats } from "./components/Stats";
import { PetScreen } from "./components/PetScreen";
import { EvolutionDialog } from "./components/EvolutionDialog";
import { ReturnDialog } from "./components/ReturnDialog";
import { NotificationPrompt } from "./components/NotificationPrompt";
import { ProScreen } from "./components/ProScreen";
import { usePro } from "./hooks/usePro";
import { setThemePreview, useThemePreview } from "./lib/themePreview";
import { Privacy } from "./components/Privacy";
import { Credits } from "./components/Credits";
import { Onboarding } from "./components/Onboarding";
import { useSettings } from "./hooks/useSettings";
import { useAds } from "./hooks/useAds";
import { useReminders } from "./hooks/useReminders";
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
  const { durations, userName, petName, onboarded, ageGroup, theme, keepAwake, update } = useSettings();

  const petController = usePetController();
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
    document.title = timer.isRunning ? `${timer.formattedTime} · ${label}` : "Pomyo";
  }, [timer.isRunning, timer.formattedTime, timer.mode]);

  useReminders();
  useKeepAwake(keepAwake && timer.isRunning);

  useBackButton({
    onboarded,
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
    <PetContext.Provider value={petController}>
      <TopBar view={view} onSelect={setView} />
      <main className="appContainer">
        {isSettings(view) && <SettingsTabs view={view} onSelect={setView} />}

        <section className="principal-app" data-pane={view === "timer" || view === "todo" ? "main" : "settings"}>
          <div className={`view ${view === "todo" ? "viewActive" : ""}`}>
          <Card>
            <Card.Add>
              <button
                className="adicionarTarefa" aria-label="Adicionar tarefa"
                type="button"
                onClick={() => openFormTodoDialog()}
              >
                <PomyoIcon name="plus" />
              </button>
            </Card.Add>

            <Card.Todo/>
          </Card>
          </div>

          <div className={`view viewSettings viewPet ${view === "pet" ? "viewActive" : ""}`}>
            <Card>
              {/* desmontar descarta a prévia de visual ao sair da tela */}
              {view === "pet" && <PetScreen />}
            </Card>
          </div>

          <div className={`view viewSettings viewStats ${view === "stats" ? "viewActive" : ""}`}>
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
              <hr className="sectionDivider" />
              <Privacy />
              <hr className="sectionDivider" />
              <Credits />
            </Card>
          </div>
        </section>
      </main>
      <HomeScreen active={view === "timer"} />
      <BottomNav view={view} onSelect={setView} />
      {/* fora das abas: a tela de Foco também abre o formulário, e um modal dentro de uma aba oculta trava a página */}
      <Dialog isOpen={showDialog} onClose={closeFormTodoDialog}>
        <ToDoForm key={selectedTodo?.id ?? "new"} onSubmit={handleFormSubmit} todo={selectedTodo}
          defaultValue={selectedTodo?.description}
        />
      </Dialog>
      <UndoToast />
      <UpdateNotices onboarded={onboarded} busy={timer.isRunning} />
      <EvolutionDialog />
      <ReturnDialog />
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
    </PetContext.Provider>
  )

}

export default App

