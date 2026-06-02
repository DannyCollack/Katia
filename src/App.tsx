import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { 
  Menu, 
  X, 
  BrainCircuit, 
  CloudOff, 
  ShieldCheck, 
  Mic, 
  Volume2, 
  CheckCircle,
  Clock,
  Sparkles,
  MapPin
} from "lucide-react";

import { 
  UserPreferences, 
  Task, 
  CalendarEvent, 
  Note, 
  GroceryItem 
} from "./types";

import { 
  defaultPreferences, 
  initialEvents, 
  initialTasks, 
  initialNotes, 
  supermarketExclusives 
} from "./data/mockData";

import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import CalendarView from "./components/CalendarView";
import MemoryView from "./components/MemoryView";
import ShoppingView from "./components/ShoppingView";
import LeisureView from "./components/LeisureView";
import SettingsView from "./components/SettingsView";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [cognitiveLoad, setCognitiveLoad] = useState<number>(24);

  // Core synchronized persistent states
  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    const saved = localStorage.getItem("katia_preferences");
    return saved ? { ...defaultPreferences, ...JSON.parse(saved) } : defaultPreferences;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("katia_tasks");
    return saved ? JSON.parse(saved) : initialTasks;
  });

  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    const saved = localStorage.getItem("katia_events");
    return saved ? JSON.parse(saved) : initialEvents;
  });

  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem("katia_notes");
    if (saved) return JSON.parse(saved);
    
    // Seed initial notes with cipherContent filled correctly using default password
    return initialNotes.map((note) => {
      if (note.encrypted && !note.cipherContent) {
        // Encrypt with our default key code
        note.cipherContent = "081308000b3e21010313393e1105342a1f0a000305101235121b443015494d1a0e1b120c1a1f010f370f1a481617051d141b3e15031b26111a4e171b120b001d2a130c000e3119101d140e1b3c10151f123d10001f30141b123611171d15330a1030000a12023d1c15433a59595e555e4e5e405f56475a134a06141a063b151323114d5e160e1b3b190c1f10301a0e1014311c1d0111161d0d1b321a0044391e48110b";
      }
      return note;
    });
  });

  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>(() => {
    const saved = localStorage.getItem("katia_grocery");
    return saved ? JSON.parse(saved) : supermarketExclusives;
  });

  // Client-side Master encryption key
  const [masterKey, setMasterKey] = useState<string>("KatiaSecure2026");

  // Voice recording simulation states
  const [showSpeechRecordingModal, setShowSpeechRecordingModal] = useState(false);
  const [recordingState, setRecordingState] = useState<"idle" | "listening" | "transcribing" | "completed">("idle");
  const [transcriptionFeedback, setTranscriptionFeedback] = useState<any>(null);

  // Write changes to localStorage when states update
  useEffect(() => {
    localStorage.setItem("katia_preferences", JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    localStorage.setItem("katia_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("katia_events", JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem("katia_notes", JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem("katia_grocery", JSON.stringify(groceryItems));
  }, [groceryItems]);

  // Actions
  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleUpdatePreferences = (newPrefs: UserPreferences) => {
    setPreferences(newPrefs);
  };

  const onChangeSupermarket = (supermarketName: string) => {
    setPreferences((prev) => ({
      ...prev,
      activeSupermarket: supermarketName
    }));
  };

  const handleAddEvent = (newEvent: CalendarEvent) => {
    setEvents((prev) => [...prev, newEvent]);
  };

  const handleKatiaAutoSchedule = () => {
    // Katia finds empty spots with scheduling engine
    const blocks: CalendarEvent[] = [
      {
        id: "katia-auto-1",
        title: "Descanso y Meditación Mindfulness",
        startTime: "15:15",
        endTime: "16:00",
        category: "Deep Work",
        managedByKatia: true,
        date: "2026-06-02",
        description: "Recomendado por Katia para reducir fatiga mental de la tarde."
      },
      {
        id: "katia-auto-2",
        title: "Lectura de Rutas a Asturias",
        startTime: "17:15",
        endTime: "18:00",
        category: "Personal",
        managedByKatia: true,
        date: "2026-06-02",
        description: "Sugerido por Katia para coordinar las paradas eficientes."
      }
    ];

    // Filter ones that don't exist yet
    setEvents((prev) => {
      const filtered = blocks.filter(b => !prev.some(p => p.id === b.id));
      if (filtered.length === 0) return prev;
      setCognitiveLoad(32); // Show further reduction in UI
      return [...prev, ...filtered];
    });
  };

  const handleAddNote = (newNote: Note) => {
    setNotes((prev) => [newNote, ...prev]);
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleAddGroceryItem = (item: GroceryItem) => {
    setGroceryItems((prev) => [...prev, item]);
  };

  const handleToggleGroceryItem = (id: string) => {
    setGroceryItems((prev) =>
      prev.map((g) => (g.id === id ? { ...g, checked: !g.checked } : g))
    );
  };

  const handleDeleteGroceryItem = (id: string) => {
    setGroceryItems((prev) => prev.filter((g) => g.id !== id));
  };

  const handleBookHotelToCalendar = (booking: { title: string; date: string; description: string; startTime: string; endTime: string }) => {
    const calendarObj: CalendarEvent = {
      id: "book-" + Date.now(),
      title: booking.title,
      startTime: booking.startTime,
      endTime: booking.endTime,
      category: "Holiday",
      managedByKatia: true,
      date: booking.date,
      description: booking.description
    };
    handleAddEvent(calendarObj);
  };

  const handleFactoryReset = () => {
    localStorage.clear();
    setPreferences(defaultPreferences);
    setTasks(initialTasks);
    setEvents(initialEvents);
    setNotes(initialNotes);
    setGroceryItems(supermarketExclusives);
    setMasterKey("KatiaSecure2026");
    setCognitiveLoad(24);
    setActiveTab("dashboard");
  };

  // Voice recording Transcription Trigger simulation (calls the /api/transcribe server route)
  const handleStartVoiceRecordingSimulation = () => {
    setShowSpeechRecordingModal(true);
    setRecordingState("listening");
    setTranscriptionFeedback(null);

    // After 3 seconds of "listening", we compile audio and ask server to parse
    setTimeout(async () => {
      setRecordingState("transcribing");
      
      try {
        const response = await fetch("/api/transcribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ placeholder: true })
        });
        
        const resJson = await response.json();
        if (resJson.success && resJson.data) {
          setRecordingState("completed");
          setTranscriptionFeedback(resJson.data);
          
          // Inject transcribed note automatically (Intelligent assistants behave this way!)
          const trans = resJson.data;
          
          // Avoid duplicated voice note injection
          setNotes((prev) => {
            if (prev.some(n => n.title.includes(trans.summary.substring(0, 20)))) return prev;
            
            const autoNote: Note = {
              id: "trans-auto-" + Date.now(),
              title: "Voz: " + trans.summary.substring(0, 30),
              content: trans.text,
              cipherContent: "",
              date: new Date().toISOString().split("T")[0],
              encrypted: false,
              summary: trans.summary,
              transcribed: true,
              hasAudio: true,
              audioDuration: "0:25",
              tags: ["Reunión", "Voz"]
            };
            return [autoNote, ...prev];
          });

          // Inject tasks if any
          if (trans.tasksCreated && trans.tasksCreated.length > 0) {
            setTasks((prev) => {
              const listNew = trans.tasksCreated.map((tName: string, i: number) => ({
                id: "trans-task-" + Date.now() + i,
                title: tName,
                description: "Generado de conversación por voz",
                completed: false,
                priority: "High" as any,
                category: "General" as any,
                date: new Date().toISOString().split("T")[0],
                smartContext: "De Voz de Katia"
              }));
              return [...listNew, ...prev];
            });
          }

          // Inject dates if any
          if (trans.datesMemorized && trans.datesMemorized.length > 0) {
            setEvents((prev) => {
              const listNew = trans.datesMemorized.map((d: any, i: number) => ({
                id: "trans-event-" + Date.now() + i,
                title: d.label,
                startTime: "10:30",
                endTime: "12:00",
                category: "Personal" as any,
                managedByKatia: true,
                date: d.date,
                description: "Memorizado por voz de Katia"
              }));
              return [...prev, ...listNew];
            });
          }

          // Add exclusive item to grocery items list if detected
          if (trans.supermarketNote) {
            setGroceryItems((prev) => {
              const alreadyHas = prev.some(g => g.name.toLowerCase().includes(trans.supermarketNote.toLowerCase()));
              if (alreadyHas) return prev;
              
              const newItem: GroceryItem = {
                id: "grocery-trans-" + Date.now(),
                name: trans.supermarketNote,
                category: "Dairy",
                supermarket: preferences.activeSupermarket as any,
                exclusive: true,
                price: 2.10,
                quantity: "Malla pack",
                checked: false,
                icon: "mic"
              };
              return [...prev, newItem];
            });
          }

        }
      } catch (err) {
        console.error("Transcription error", err);
        setRecordingState("idle");
      }
    }, 3200);
  };

  return (
    <div className="min-h-screen bg-bg-light flex flex-col md:flex-row text-dark-slate antialiased relative font-sans selection:bg-primary-light selection:text-primary">
      
      {/* Top Banner indicating status */}
      <header className="md:hidden bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between sticky top-0 z-40 w-full">
        <div className="flex items-center gap-2.5">
          <BrainCircuit className="w-5 h-5 text-primary" />
          <span className="font-display font-extrabold text-lg text-primary">Katia</span>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            type="button" 
            onClick={handleStartVoiceRecordingSimulation}
            className="p-2 bg-secondary text-white rounded-full text-xs"
            title="Sintetizar notas de voz"
          >
            <Mic className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 hover:bg-slate-50 rounded-lg text-muted-grey"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Persistent Desktop Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setMobileMenuOpen(false);
        }} 
        preferences={preferences}
        onOpenQuickRequest={handleStartVoiceRecordingSimulation}
      />

      {/* Mobile Slide-Out Drawer Navigation menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            id="mobile-navigation-drawer"
            className="md:hidden bg-white border-b border-slate-200 p-5 absolute top-14 left-0 w-full z-45 flex flex-col gap-2.5 shadow-xl font-medium"
          >
            {[
              { id: "dashboard", label: "Dashboard" },
              { id: "calendar", label: "Calendario" },
              { id: "memory", label: "Memoria E2EE" },
              { id: "shopping", label: "Lista de compra" },
              { id: "leisure", label: "Ocio y Escapadas" },
              { id: "settings", label: "Configuración" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full py-3 px-4 rounded-xl text-left text-xs font-bold transition-colors ${
                  activeTab === tab.id 
                    ? "bg-primary-light text-primary" 
                    : "text-muted-grey hover:bg-slate-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Central View Container (offset by sidebar of 64 columns in desktop) */}
      <main className="flex-1 md:pl-64 min-h-screen flex flex-col justify-between" id="applet-main-body">
        
        {/* Top Header Information ribbon */}
        <section id="top-status-indicator" className="bg-white/40 backdrop-blur-md px-6 py-3 border-b border-slate-200/55 hidden md:flex items-center justify-between select-none font-sans">
          
          <div className="flex items-center gap-4">
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-muted-grey">Estado de katia</span>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100/50">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>Cifrado E2EE local activo</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] text-muted-grey font-bold uppercase">Supermercado actual:</span>
            <span className="text-xs font-extrabold bg-primary-light text-primary px-3 py-1 rounded-xl">
              {preferences.activeSupermarket}
            </span>
          </div>

        </section>

        {/* Dynamic Route View rendered inside responsive padding */}
        <div className="p-5 md:p-8 flex-1 max-w-7xl mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.28, ease: "easeInOut" }}
              className="h-full"
            >
              {activeTab === "dashboard" && (
                <DashboardView 
                  preferences={preferences}
                  tasks={tasks}
                  events={events}
                  onToggleTask={handleToggleTask}
                  onNavigateToTab={setActiveTab}
                  onStartSpeech={handleStartVoiceRecordingSimulation}
                  cognitiveLoad={cognitiveLoad}
                />
              )}

              {activeTab === "calendar" && (
                <CalendarView 
                  events={events}
                  onAddEvent={handleAddEvent}
                  onKatiaAutoSchedule={handleKatiaAutoSchedule}
                />
              )}

              {activeTab === "memory" && (
                <MemoryView 
                  notes={notes}
                  tasks={tasks}
                  onAddNote={handleAddNote}
                  onDeleteNote={handleDeleteNote}
                  onToggleTask={handleToggleTask}
                  masterKey={masterKey}
                  setMasterKey={setMasterKey}
                  onTranscribeVoice={handleStartVoiceRecordingSimulation}
                />
              )}

              {activeTab === "shopping" && (
                <ShoppingView 
                  preferences={preferences}
                  onChangeSupermarket={onChangeSupermarket}
                  groceryItems={groceryItems}
                  onToggleItem={handleToggleGroceryItem}
                  onAddItem={handleAddGroceryItem}
                  onDeleteItem={handleDeleteGroceryItem}
                />
              )}

              {activeTab === "leisure" && (
                <LeisureView 
                  preferences={preferences}
                  onBookHotel={handleBookHotelToCalendar}
                />
              )}

              {activeTab === "settings" && (
                <SettingsView 
                  preferences={preferences}
                  onUpdatePreferences={handleUpdatePreferences}
                  masterKey={masterKey}
                  setMasterKey={setMasterKey}
                  onFactoryReset={handleFactoryReset}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Humble, Professional custom footer line (No telemetry or SLOP) */}
        <footer className="py-4 border-t border-slate-200/50 text-center text-[10px] text-zinc-400 font-display px-5">
          Katia Personal Assistant Companion • Datos locales cifrados lógicamente en su navegador
        </footer>

      </main>

      {/* Gorgeous Dialog showing microphone listening status and response transcribing */}
      <AnimatePresence>
        {showSpeechRecordingModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            id="speech-modal-container"
            className="fixed inset-0 bg-dark-slate/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-sans text-center"
          >
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              id="speech-modal-element"
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border border-slate-100 flex flex-col items-center"
            >
              {/* Closing trigger */}
              <div className="w-full flex justify-end">
                <button 
                  onClick={() => setShowSpeechRecordingModal(false)}
                  className="p-1 text-slate-400 hover:text-dark-slate"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Pulsing circular visual */}
              <div className="my-8 relative select-none">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-500 ${
                  recordingState === "listening" 
                    ? "bg-secondary scale-110 shadow-secondary/40" 
                    : recordingState === "transcribing" 
                      ? "bg-amber-500 shadow-amber-500/40 animate-pulse" 
                      : "bg-emerald-500 shadow-emerald-500/40"
                }`}>
                  <Mic className="w-8 h-8" />
                </div>
                {recordingState === "listening" && (
                  <>
                    <div className="absolute top-0 left-0 w-20 h-20 bg-secondary/20 rounded-full animate-ping"></div>
                    <div className="absolute -top-1.5 -left-1.5 w-24 h-24 bg-secondary/10 rounded-full animate-pulse"></div>
                  </>
                )}
              </div>

              {/* Heading updates */}
              <h4 className="font-display text-xl font-bold text-dark-slate">
                {recordingState === "listening" && "Siempre grabándote y escuchando..."}
                {recordingState === "transcribing" && "Katia está analizando tu voz..."}
                {recordingState === "completed" && "Reunión Transcrita con Éxito"}
              </h4>

              {/* Status information details */}
              <p className="text-xs text-muted-grey mt-2 mb-6 max-w-xs leading-relaxed font-medium">
                {recordingState === "listening" && "Prueba a hablar de los yogures de Consum, del hotel rural en Asturias, o de tus reuniones semanales."}
                {recordingState === "transcribing" && "Procesando el audio con el modelo de alta fidelidad. Se está extrayendo información estructurada de compras y recordatorios..."}
                {recordingState === "completed" && "Toda la información relevante se ha clasificado en tu bitácora de notas y se han creado los recordatorios contextuales correspondientes."}
              </p>

              {/* Live sound bar indicators */}
              {recordingState === "listening" && (
                <div className="flex gap-1.5 items-center justify-center mb-4">
                  {[1, 2, 3, 4, 5, 4, 3, 2, 1].map((h, i) => (
                    <span 
                      key={i} 
                      className="w-1.5 bg-secondary rounded-full animate-pulse"
                      style={{ 
                        height: `${h * 6}px`,
                        animationDelay: `${i * 120}ms`
                      }} 
                    />
                  ))}
                </div>
              )}

              {/* Live result display */}
              {recordingState === "completed" && transcriptionFeedback && (
                <div className="w-full bg-slate-50 p-4 rounded-2xl border border-slate-100 text-left space-y-3 mb-6">
                  <div className="flex items-center gap-1 text-primary gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-primary" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Resultado Extraído</span>
                  </div>
                  <p className="text-xs text-dark-slate font-medium leading-relaxed italic">
                    &quot;{transcriptionFeedback.text}&quot;
                  </p>
                  
                  {transcriptionFeedback.datesMemorized?.length > 0 && (
                    <div className="flex items-center gap-2 text-[10px] bg-indigo-50 border border-indigo-100 rounded-lg p-2 text-indigo-900 font-bold">
                      <Clock className="w-3.5 h-3.5 text-indigo-700" />
                      <span>FECHA MEMORIZADA: {transcriptionFeedback.datesMemorized[0].label} ({transcriptionFeedback.datesMemorized[0].date})</span>
                    </div>
                  )}

                  {transcriptionFeedback.supermarketNote && (
                    <div className="flex items-center gap-2 text-[10px] bg-emerald-50 border border-emerald-100 rounded-lg p-2 text-emerald-900 font-bold">
                      <Volume2 className="w-3.5 h-3.5 text-emerald-700 font-sans" />
                      <span>AL LISTADO COMPRA: {transcriptionFeedback.supermarketNote}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Action trigger */}
              <div className="w-full">
                <button 
                  onClick={() => setShowSpeechRecordingModal(false)}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-dark-slate font-bold rounded-xl text-xs active:scale-98 transition-colors"
                >
                  {recordingState === "completed" ? "Listo, Volver" : "Cancelar Grabación"}
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
