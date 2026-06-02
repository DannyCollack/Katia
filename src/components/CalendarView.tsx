import React, { useState } from "react";
import { 
  Plus, 
  Sparkles, 
  CheckCircle, 
  ChevronLeft, 
  ChevronRight, 
  Calendar,
  AlertCircle
} from "lucide-react";
import { CalendarEvent } from "../types";

interface CalendarViewProps {
  events: CalendarEvent[];
  onAddEvent: (newEvent: CalendarEvent) => void;
  onKatiaAutoSchedule: () => void;
}

export default function CalendarView({ events, onAddEvent, onKatiaAutoSchedule }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 5, 2)); // June 2026
  const [selectedDay, setSelectedDay] = useState<number>(2); // 2nd of June
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Form fields for new event
  const [newTitle, setNewTitle] = useState("");
  const [newStartTime, setNewStartTime] = useState("16:00");
  const [newEndTime, setNewEndTime] = useState("17:00");
  const [newCategory, setNewCategory] = useState<"Work" | "Personal" | "Medical" | "Holiday" | "Deep Work">("Work");
  const [newDesc, setNewDesc] = useState("");

  const monthNames = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];
  const daysInMonth = 30; // June has 30 days
  const startOffset = 0; // Starts on Monday for simplified grid in June 2026

  // Submmit event
  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const eventObj: CalendarEvent = {
      id: "ev-" + Date.now(),
      title: newTitle,
      startTime: newStartTime,
      endTime: newEndTime,
      category: newCategory,
      managedByKatia: false,
      date: `2026-06-${selectedDay.toString().padStart(2, "0")}`,
      description: newDesc
    };

    onAddEvent(eventObj);
    setNewTitle("");
    setNewDesc("");
    setShowAddModal(false);
  };

  // Filter events of the selected day
  const dailyEvents = events.filter((e) => {
    const dayStr = `2026-06-${selectedDay.toString().padStart(2, "0")}`;
    return e.date === dayStr;
  }).sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in font-sans" id="calendar-wrapper">
      
      {/* Left Column: Interactive Grid (8/12 cols) */}
      <section className="lg:col-span-8 space-y-6 flex flex-col justify-between" id="calendar-left-section">
        
        {/* Navigation & Controls */}
        <div className="bg-white p-4 rounded-2xl flex items-center justify-between border border-slate-200/50 shadow-sm">
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-slate-50 rounded-full text-muted-grey">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="font-display font-bold text-lg text-dark-slate">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </span>
            <button className="p-2 hover:bg-slate-50 rounded-full text-muted-grey">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 bg-slate-50 rounded-lg">
            <span className="w-2.5 h-2.5 rounded-full bg-primary block"></span>
            <span className="text-dark-slate">Vista Mensual</span>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/50 overflow-hidden">
          <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/50 text-center py-3 text-xs font-bold text-muted-grey uppercase tracking-wider">
            <div>Lu</div>
            <div>Ma</div>
            <div>Mi</div>
            <div>Ju</div>
            <div>Vi</div>
            <div>Sá</div>
            <div>Do</div>
          </div>

          <div className="grid grid-cols-7 grid-rows-5 divide-x divide-y divide-slate-100 border-t border-slate-100">
            {Array.from({ length: 35 }).map((_, index) => {
              const dayNum = index + 1;
              const isValidDay = dayNum <= daysInMonth;
              const isSelected = selectedDay === dayNum && isValidDay;
              
              // Verify events on this day
              const dayStr = `2026-06-${dayNum.toString().padStart(2, "0")}`;
              const dayEvents = events.filter((e) => e.date === dayStr);
              const hasEvents = dayEvents.length > 0;
              const hasKatiaEvent = dayEvents.some((e) => e.managedByKatia);

              return (
                <div 
                  key={index}
                  onClick={() => isValidDay && setSelectedDay(dayNum)}
                  className={`min-h-[105px] p-2.5 transition-all text-left flex flex-col justify-between group relative cursor-pointer ${
                    isValidDay 
                      ? isSelected 
                        ? "bg-primary-light/40" 
                        : "hover:bg-slate-50 bg-white" 
                      : "bg-slate-50/30 text-slate-300"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className={`w-7 h-7 flex items-center justify-center rounded-xl font-bold text-xs ${
                      isSelected 
                        ? "bg-primary text-white" 
                        : isValidDay 
                          ? "text-dark-slate" 
                          : "text-slate-300"
                    }`}>
                      {isValidDay ? dayNum : ""}
                    </span>
                    {hasEvents && isValidDay && (
                      <span className={`w-2 h-2 rounded-full ${hasKatiaEvent ? "bg-secondary" : "bg-primary"}`}></span>
                    )}
                  </div>

                  {/* Micro list of events inside grid cell */}
                  {isValidDay && dayEvents.length > 0 && (
                    <div className="mt-1.5 space-y-1 block max-h-[60px] overflow-hidden">
                      {dayEvents.slice(0, 2).map((e) => (
                        <div 
                          key={e.id}
                          className={`text-[9px] px-1.5 py-0.5 rounded truncate font-semibold border ${
                            e.managedByKatia 
                              ? "bg-secondary-light/30 border-secondary-light text-secondary" 
                              : "bg-primary-light border-primary-light text-primary"
                          }`}
                        >
                          {e.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-[8px] text-muted-grey font-semibold pl-1">
                          +{dayEvents.length - 2} más
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </section>

      {/* Right Column: Day Agenda Timeline & Sync Status (4/12 cols) */}
      <aside className="lg:col-span-4 space-y-6 flex flex-col justify-between" id="calendar-right-aside">
        
        {/* Actions panel */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/50 space-y-3 shadow-sm">
          <button 
            id="btn-add-event"
            onClick={() => setShowAddModal(true)}
            className="w-full flex items-center justify-between p-4 bg-primary hover:bg-primary-hover text-white rounded-xl active:scale-98 transition-all font-bold text-sm"
          >
            <div className="flex items-center gap-2.5">
              <Plus className="w-5 h-5" />
              <span>Añadir Evento</span>
            </div>
          </button>

          <button 
            id="btn-katia-schedule"
            onClick={onKatiaAutoSchedule}
            className="w-full flex items-center justify-between p-4 bg-secondary-light/60 hover:bg-secondary-light/95 text-secondary rounded-xl active:scale-98 transition-all font-bold text-sm group"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-secondary pulse-active shrink-0" />
              <span className="text-left">Programar Huecos Libres</span>
            </div>
          </button>
        </div>

        {/* Google Calendar Link Status */}
        <div className="bg-emerald-50/50 p-4 rounded-xl flex items-center justify-between border border-emerald-200/40">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm p-1.5 text-xs font-black text-rose-500 font-display border border-emerald-100">
              G
            </div>
            <div>
              <p className="text-xs font-bold text-dark-slate">Google Calendar Vinculado</p>
              <p className="text-[10px] text-emerald-600 font-semibold">Sincronización automatizada activa</p>
            </div>
          </div>
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
        </div>

        {/* Agenda Timeline List */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-xl font-bold text-dark-slate">Agenda del Día</h3>
              <span className="text-[10px] font-bold tracking-wider uppercase text-muted-grey px-2 py-1 bg-slate-100 rounded-md">
                MAÑANA, JUN 0{selectedDay}
              </span>
            </div>

            <div className="space-y-5 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
              
              {dailyEvents.map((event) => (
                <div key={event.id} className="relative pl-9 group">
                  <div className={`absolute left-0 top-1 w-6 h-6 rounded-full z-10 flex items-center justify-center p-0.5 border-2 ${
                    event.managedByKatia 
                      ? "bg-secondary text-white border-white scale-110" 
                      : "bg-white border-primary text-primary"
                  }`}>
                    {event.managedByKatia ? (
                      <Sparkles className="w-3 h-3 text-white" />
                    ) : (
                      <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                    )}
                  </div>
                  
                  <div className={`p-3.5 rounded-2xl border ${
                    event.managedByKatia 
                      ? "bg-secondary-light/10 border-secondary/20" 
                      : "bg-slate-50 hover:bg-slate-100/50 border-transparent transition-colors"
                  }`}>
                    <div className="flex justify-between items-start">
                      <span className={`text-[10px] font-bold ${event.managedByKatia ? "text-secondary" : "text-primary"}`}>
                        {event.startTime} — {event.endTime}
                      </span>
                      {event.managedByKatia && (
                        <span className="text-[8px] bg-secondary text-white font-black px-1.5 py-0.5 rounded-full">
                          KATIA OPTIMIZADO
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-xs text-dark-slate mt-1">{event.title}</h4>
                    {event.description && (
                      <p className="text-[10px] text-muted-grey mt-0.5 line-clamp-2 leading-relaxed">{event.description}</p>
                    )}
                  </div>
                </div>
              ))}

              {dailyEvents.length === 0 && (
                <div className="text-center py-8 text-neutral-400">
                  <Calendar className="w-8 h-8 mx-auto stroke-1" />
                  <p className="text-xs mt-2 font-medium">No hay eventos para este día.</p>
                </div>
              )}

            </div>
          </div>

          {/* Assistant's contextual advice */}
          <div className="mt-6 pt-4 border-t border-slate-100">
            <div className="p-4 bg-primary-light/50 rounded-xl border border-primary/10">
              <div className="flex items-center gap-1.5 mb-1 text-primary">
                <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Katia AI Calendar Sprints</span>
              </div>
              <p className="text-xs text-dark-slate/80 leading-relaxed italic">
                &quot;He detectado un bloque libre de 2 horas tras las llamadas con David. ¿Programo tu plan de excursiones o compras para aprovechar el transporte eficiente?&quot;
              </p>
            </div>
          </div>

        </div>

      </aside>

      {/* Simple Clean Modal for Adding Event */}
      {showAddModal && (
        <div className="fixed inset-0 bg-dark-slate/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md border border-slate-100 animate-scale-up">
            <h3 className="font-display text-xl font-bold text-dark-slate mb-4">Añadir Evento Calendario</h3>
            
            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-muted-grey uppercase mb-1">Título del Evento</label>
                <input 
                  type="text" 
                  value={newTitle} 
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-primary text-dark-slate"
                  placeholder="Ej: Reunión semanal de equipo" 
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-muted-grey uppercase mb-1">Hora Inicio</label>
                  <input 
                    type="text" 
                    value={newStartTime} 
                    onChange={(e) => setNewStartTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-primary text-dark-slate"
                    placeholder="HH:MM"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted-grey uppercase mb-1">Hora Fin</label>
                  <input 
                    type="text" 
                    value={newEndTime} 
                    onChange={(e) => setNewEndTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-primary text-dark-slate"
                    placeholder="HH:MM"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-muted-grey uppercase mb-1">Categoría</label>
                <select 
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-primary text-dark-slate"
                >
                  <option value="Work">Trabajo (Work)</option>
                  <option value="Personal">Personal</option>
                  <option value="Medical">Consulta Médica</option>
                  <option value="Deep Work">Trabajo Foco (Deep Work)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-muted-grey uppercase mb-1">Descripción / Ubicación</label>
                <textarea 
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-primary text-dark-slate"
                  placeholder="Detalles adicionales o sala"
                  rows={2}
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-dark-slate rounded-lg text-xs font-bold"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-xs font-bold"
                >
                  Crear Evento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
