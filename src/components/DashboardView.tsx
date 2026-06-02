import React from "react";
import { 
  Sun,
  Activity,
  Heart,
  Moon,
  Zap,
  Mic,
  FileText,
  ScanFace,
  History,
  ShoppingCart,
  Phone,
  Clock,
  MapPin,
  Sparkles,
  CheckCircle,
  BellRing
} from "lucide-react";
import { Task, CalendarEvent, UserPreferences } from "../types";

interface DashboardViewProps {
  preferences: UserPreferences;
  tasks: Task[];
  events: CalendarEvent[];
  onToggleTask: (id: string) => void;
  onNavigateToTab: (tab: string) => void;
  onStartSpeech: () => void;
  cognitiveLoad: number;
}

export default function DashboardView({
  preferences,
  tasks,
  events,
  onToggleTask,
  onNavigateToTab,
  onStartSpeech,
  cognitiveLoad
}: DashboardViewProps) {
  // Find Doctor event
  const doctorEvent = events.find((e) => e.title.includes("Médica") || e.title.includes("Doctor"));
  
  // Outstanding critical reminders
  const listReminders = tasks.filter((t) => !t.completed).slice(0, 3);

  return (
    <div className="space-y-8 animate-fade-in font-sans" id="dashboard-wrapper">
      {/* Dynamic Greetings with Lavender Presence Pulse */}
      <section className="flex items-start gap-4" id="dashboard-header">
        <div className="mt-2 shrink-0">
          <div className="w-3.5 h-3.5 bg-secondary rounded-full pulse-active shadow-[0_0_12px_rgba(93,77,188,0.6)]"></div>
        </div>
        <div className="space-y-1">
          <h1 className="font-display text-3xl md:text-4xl font-extrabold text-dark-slate tracking-tight">
            ¡Buenos días, {preferences.name}! He preparado tu día...
          </h1>
          <p className="text-sm md:text-base text-muted-grey font-medium max-w-3xl leading-relaxed">
            Tu carga cognitiva se ha reducido un <span className="text-secondary font-bold font-display">{cognitiveLoad}%</span> hoy. 
            He organizado tu mañana, optimizado las rutas de entrega y automatizado tareas de fondo.
          </p>
        </div>
      </section>

      {/* Bento Grid Design */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="dashboard-bento-grid">
        
        {/* Left Section: Context Timing & Clima (8 columns) */}
        <div className="lg:col-span-8 space-y-6 flex flex-col justify-between">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Timeline Event Card */}
            <div 
              id="event-doctor-card"
              onClick={() => onNavigateToTab("calendar")}
              className="bg-white p-6 rounded-2xl border border-slate-200/50 hover:shadow-lg hover:border-primary/20 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                  <Clock className="w-6 h-6" />
                </div>
                <span className="font-sans text-xs font-semibold px-3 py-1 bg-primary-light text-primary rounded-full">
                  En 2 horas
                </span>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-dark-slate group-hover:text-primary transition-colors">
                  {doctorEvent ? doctorEvent.title : "Consulta médica"}
                </h3>
                <p className="text-sm text-muted-grey mt-1 mb-4 flex items-center gap-1.5 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-muted-grey shrink-0" />
                  {doctorEvent ? doctorEvent.description : "Clínica San Marcos - Sala 402"}
                </p>
              </div>
              <div className="flex items-center gap-2 text-primary font-bold text-xs">
                <Clock className="w-4 h-4 text-primary" />
                <span>{doctorEvent ? `${doctorEvent.startTime} - ${doctorEvent.endTime}` : "10:00 AM - 11:30 AM"}</span>
              </div>
            </div>

            {/* Weather Card */}
            <div 
              id="weather-card"
              className="bg-gradient-to-br from-[#141824] to-primary-light/40 p-6 rounded-2xl border border-slate-200/50 hover:shadow-lg transition-all relative overflow-hidden flex flex-col justify-between"
            >
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                  <div className="text-dark-slate">
                    <div className="font-display text-4xl font-black">24°C</div>
                    <div className="text-sm text-dark-slate/80 font-semibold mt-1">Soleado en {preferences.homeLocation.split(",")[0]}</div>
                  </div>
                  <Sun className="w-12 h-12 text-amber-500 fill-amber-300 animate-spin-slow animate-pulse" />
                </div>
                <div className="flex gap-4 mt-6">
                  <div>
                    <div className="text-[10px] text-muted-grey font-semibold uppercase tracking-wider">Máxima</div>
                    <div className="text-sm font-bold text-dark-slate font-display">27°C</div>
                  </div>
                  <div className="border-l border-slate-300/60 pl-4">
                    <div className="text-[10px] text-muted-grey font-semibold uppercase tracking-wider">Mínima</div>
                    <div className="text-sm font-bold text-dark-slate font-display">18°C</div>
                  </div>
                  <div className="border-l border-slate-300/60 pl-4 bg-primary/5 rounded-lg px-2 py-0.5">
                    <div className="text-[10px] text-primary font-semibold uppercase tracking-wider">UV Index</div>
                    <div className="text-sm font-bold text-primary font-display">6 Alto</div>
                  </div>
                </div>
              </div>
              {/* Ethereal background pattern */}
              <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-amber-400/10 blur-2xl rounded-full"></div>
            </div>

          </div>

          {/* Smart Reminders (Wide) */}
          <div 
            id="smart-reminders"
            className="bg-white p-6 rounded-2xl border border-slate-200/50 hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <BellRing className="w-5 h-5 text-secondary" />
                <h3 className="font-display text-xl font-bold text-dark-slate">Recordatorios Proactivos</h3>
              </div>
              <button 
                onClick={() => onNavigateToTab("memory")}
                className="text-primary hover:text-primary-hover font-bold text-xs"
              >
                Ver todos
              </button>
            </div>
            <div className="space-y-3">
              {listReminders.map((task) => (
                <div 
                  key={task.id}
                  id={`reminder-row-${task.id}`}
                  onClick={() => onToggleTask(task.id)}
                  className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-transparent hover:border-secondary/20 transition-all group cursor-pointer"
                >
                  <button className="focus:outline-none shrink-0 text-muted-grey group-hover:text-secondary hover:scale-110 transition-transform">
                    {task.completed ? (
                      <CheckCircle className="w-5 h-5 text-emerald-500 fill-emerald-100" />
                    ) : (
                      <div className="w-5 h-5 border-2 border-slate-300 rounded-md group-hover:border-secondary transition-colors"></div>
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold truncate ${task.completed ? "line-through text-muted-grey" : "text-dark-slate"}`}>
                      {task.title}
                    </p>
                    <p className="text-xs text-muted-grey font-medium truncate mt-0.5">
                      {task.smartContext || "Recordatorio inteligente"}
                    </p>
                  </div>
                  {task.category === "Shopping" ? (
                    <ShoppingCart className="w-4 h-4 text-primary shrink-0" />
                  ) : (
                    <Phone className="w-4 h-4 text-secondary shrink-0" />
                  )}
                </div>
              ))}
              {listReminders.length === 0 && (
                <p className="text-sm text-center py-6 text-muted-grey">¡No tienes tareas pendientes para hoy!</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Section: Katia Insights & Quick Actions (4 columns) */}
        <div className="lg:col-span-4 flex flex-col gap-6" id="dashboard-right-panel">
          
          {/* Katia AI Insight Card */}
          <div 
            id="katia-ai-insight"
            className="bg-primary text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all flex flex-col justify-between text-left h-full min-h-[300px]"
          >
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0">
                <Sparkles className="w-4 h-4 text-white animate-pulse" />
              </div>
              <span className="font-display text-lg font-bold">Katia Insights</span>
            </div>
            
            <p className="text-sm md:text-base font-normal opacity-90 leading-relaxed italic mb-6">
              &quot;He observado que no has salido a caminar en los últimos dos días. El clima en Valencia está perfecto para un paseo de 20 minutos con música. Además, tu ruta recomendada de entrega pasa cerca del supermercado {preferences.activeSupermarket}. ¿Arrancamos el GPS?&quot;
            </p>

            <div className="space-y-2 mt-auto">
              <button 
                onClick={() => onNavigateToTab("shopping")}
                className="w-full py-3 bg-white text-primary font-bold rounded-xl hover:bg-slate-50 active:scale-98 transition-all text-xs"
              >
                Sí, optimizar compras y ruta
              </button>
              <button 
                onClick={() => onNavigateToTab("leisure")}
                className="w-full py-3 bg-transparent border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 active:scale-98 transition-all text-xs"
              >
                Buscar una escapada
              </button>
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div 
            id="quick-actions-panel"
            className="bg-white p-6 rounded-2xl border border-slate-200/50"
          >
            <h3 className="text-xs font-bold text-muted-grey uppercase tracking-wider mb-4">Acciones Rápidas</h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => onNavigateToTab("memory")}
                className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-50 hover:bg-primary-light/50 hover:text-primary transition-all group border border-slate-100"
              >
                <FileText className="w-5 h-5 text-primary mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-semibold text-dark-slate">Nueva Nota</span>
              </button>
              
              <button 
                onClick={onStartSpeech}
                className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-50 hover:bg-primary-light/50 hover:text-primary transition-all group border border-slate-100"
              >
                <Mic className="w-5 h-5 text-primary mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-semibold text-dark-slate">Grabar Voz</span>
              </button>

              <button 
                onClick={() => onNavigateToTab("settings")}
                className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-50 hover:bg-primary-light/50 hover:text-primary transition-all group border border-slate-100"
              >
                <ScanFace className="w-5 h-5 text-primary mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-semibold text-dark-slate">Cifrado E2EE</span>
              </button>

              <button 
                onClick={() => onNavigateToTab("leisure")}
                className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-50 hover:bg-primary-light/50 hover:text-primary transition-all group border border-slate-100"
              >
                <History className="w-5 h-5 text-primary mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-semibold text-dark-slate">Itinerarios</span>
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Activity / Fitness and Well-being tracking Section */}
      <section className="space-y-4" id="dashboard-fitness-section">
        <h2 className="font-display text-2xl font-bold text-dark-slate">Monitoreo Psicológico y Actividad</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-white p-5 rounded-2xl border border-slate-200/50 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-600">
              <Heart className="w-6 h-6 fill-rose-500 text-rose-500" />
            </div>
            <div>
              <p className="text-[10px] text-muted-grey font-bold uppercase tracking-wider">Ritmo Cardíaco</p>
              <h4 className="text-lg font-black text-dark-slate font-display">72 lpm</h4>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/50 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-full bg-sky-50 flex items-center justify-center text-sky-600">
              <Activity className="w-6 h-6 text-sky-600" />
            </div>
            <div>
              <p className="text-[10px] text-muted-grey font-bold uppercase tracking-wider">Pasos Diarios</p>
              <h4 className="text-lg font-black text-dark-slate font-display">4,820 / 8k</h4>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/50 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-full bg-violet-50 flex items-center justify-center text-violet-600">
              <Moon className="w-6 h-6 fill-violet-500 text-violet-500" />
            </div>
            <div>
              <p className="text-[10px] text-muted-grey font-bold uppercase tracking-wider">Sueño Reparador</p>
              <h4 className="text-lg font-black text-dark-slate font-display">7h 40m</h4>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/50 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Zap className="w-6 h-6 fill-emerald-500 text-emerald-500" />
            </div>
            <div>
              <p className="text-[10px] text-muted-grey font-bold uppercase tracking-wider">Gasto Calórico</p>
              <h4 className="text-lg font-black text-dark-slate font-display">1,200 kcal</h4>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
