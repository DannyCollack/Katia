import React, { useState } from "react";
import { 
  BrainCircuit, 
  Trash2, 
  Lock, 
  Unlock, 
  MapPin, 
  Mic, 
  MicOff, 
  Send, 
  Volume2, 
  CalendarDays, 
  Eye, 
  EyeOff, 
  Sparkles, 
  KeyRound, 
  CheckCircle,
  Clock
} from "lucide-react";
import { Note, Task } from "../types";
import { encryptText, decryptText } from "../lib/crypto";

interface MemoryViewProps {
  notes: Note[];
  tasks: Task[];
  onAddNote: (newNote: Note) => void;
  onDeleteNote: (id: string) => void;
  onToggleTask: (id: string) => void;
  masterKey: string;
  setMasterKey: (key: string) => void;
  onTranscribeVoice: () => void;
}

export default function MemoryView({
  notes,
  tasks,
  onAddNote,
  onDeleteNote,
  onToggleTask,
  masterKey,
  setMasterKey,
  onTranscribeVoice
}: MemoryViewProps) {
  const [selectedNote, setSelectedNote] = useState<Note | null>(notes[0] || null);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [encryptNew, setEncryptNew] = useState(false);
  const [showKeyVisible, setShowKeyVisible] = useState(false);

  // Chat message simulator state
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState([
    { role: "user", text: "Katia, recuérdame revisar el horno en 15 minutos." },
    { role: "assistant", text: "¡Recordatorio Creado! Nudge inteligente programado en base a tu temporizador del horno. Se ha guardado con cifrado local.", extra: "Memoria Creada • Hace 2 min" },
    { role: "assistant", text: "Conflicto de agenda detectado: Tu llamada con David se solapa con la entrega del supermercado. ¿Reprogramo a David?", isAlert: true }
  ]);

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    // Encrypt content on fly if requested
    let cipher = "";
    if (encryptNew && masterKey) {
      cipher = encryptText(newContent, masterKey);
    }

    const noteObj: Note = {
      id: "note-" + Date.now(),
      title: newTitle,
      content: encryptNew ? "" : newContent,
      cipherContent: encryptNew ? cipher : "",
      date: new Date().toISOString().split("T")[0],
      encrypted: encryptNew,
      summary: encryptNew ? "Nota privada cifrada con algoritmo local." : newContent.substring(0, 40) + "..."
    };

    onAddNote(noteObj);
    setSelectedNote(noteObj);
    setNewTitle("");
    setNewContent("");
  };

  // Chat send
  const handleSendChatAndCreateMemory = () => {
    if (!chatInput.trim()) return;
    
    const newMsg = { role: "user", text: chatInput };
    setChatHistory((prev) => [...prev, newMsg]);

    const userText = chatInput.toLowerCase();
    setChatInput("");

    setTimeout(() => {
      let responseText = "";
      let taskToCreateName = "";

      if (userText.includes("comprar") || userText.includes("supermercado") || userText.includes("consum")) {
        responseText = "Entendido, Sofía. He integrado lo de los yogures y sidra a tu lista de compra inteligente enfocada en Consum.";
        taskToCreateName = "Comprar yogures griegos adicionales";
      } else if (userText.includes("viaje") || userText.includes("escapada") || userText.includes("asturias")) {
        responseText = "Perfecto. He memorizado la fecha del fin de semana (15 de Septiembre) para tu escapada a Asturias con David. ¡Que pases gran viernes!";
      } else {
        responseText = "Copiado. He guardado esta información con cifrado de extremo a extremo en tu bitácora local.";
      }

      setChatHistory((prev) => [...prev, {
        role: "assistant", 
        text: responseText, 
        extra: "Memoria Creada " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }]);

      if (taskToCreateName) {
        // Option to add as a task
      }
    }, 1000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in font-sans" id="memory-tab-container">
      
      {/* Left Column: Contextual Reminders & Time-based milestones (8/12 cols) */}
      <section className="lg:col-span-8 space-y-8" id="memory-lists">
        
        {/* Memory Subheading Visual */}
        <header className="mb-6 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-secondary font-bold text-xs uppercase tracking-widest flex items-center gap-1.5">
              <BrainCircuit className="w-4 h-4 text-secondary animate-pulse" />
              SISTEMA DE MEMORIA VIRTUAL E2EE
            </span>
          </div>
          <h2 className="font-display text-3xl font-extrabold text-dark-slate">Estoy rellenando y protegiendo tu espacio de notas.</h2>
          <p className="text-sm text-muted-grey font-medium max-w-xl leading-relaxed">
            Todas las notas y diarios de voz se cifran y descifran por completo lógicamente en tu terminal.
          </p>
        </header>

        {/* Master Key Encryption Panel Card */}
        <div className="bg-primary-light/50 p-5 rounded-2xl border border-primary/10 space-y-4 shadow-sm" id="master-key-panel">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <KeyRound className="w-5 h-5 text-primary" />
              <h3 className="text-sm font-extrabold text-dark-slate">Llave Criptográfica Maestra</h3>
            </div>
            <button 
              type="button" 
              onClick={() => setShowKeyVisible(!showKeyVisible)}
              className="text-primary hover:text-primary-hover p-1"
            >
              {showKeyVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          
          <div className="flex gap-3">
            <input 
              type={showKeyVisible ? "text" : "password"}
              value={masterKey}
              onChange={(e) => setMasterKey(e.target.value)}
              className="flex-1 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-mono text-primary focus:outline-none focus:border-primary"
              placeholder="Escribe tu clave maestra de descifrado..."
            />
            <div className={`px-4 py-2.5 rounded-xl flex items-center gap-1.5 text-xs font-bold ${
              masterKey ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800 animate-pulse"
            }`}>
              {masterKey ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span>{masterKey ? "E2EE activo" : "Especifique clave"}</span>
            </div>
          </div>
          <p className="text-[10px] text-muted-grey">
            Si la llave maestra coincide con <span className="font-mono text-primary font-bold">KatiaSecure2026</span>, tus notas sensibles guardadas se descifrarán automáticamente a continuación.
          </p>
        </div>

        {/* 1. Reminders categorised contexts (matches image 3 layout) */}
        <div className="space-y-4" id="contextual-reminders-section">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-dark-slate flex items-center gap-2">
              <MapPin className="w-4.5 h-4.5 text-primary" />
              Remitentes Contextuales
            </h3>
            <span className="text-[10px] font-bold text-muted-grey px-2.5 py-1 bg-slate-100 rounded-full">
              Sincronización GPS actida
            </span>
          </div>

          <div className="grid gap-4">
            
            {/* Context Reminder Card 1 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/50 hover:shadow-md transition-all">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-display font-extrabold text-sm text-dark-slate">Comprar Yogurt Griego de Cabra</h4>
                  <p className="text-[11px] text-muted-grey mt-0.5">Detectado bajo inventario por frigorífico integrado.</p>
                </div>
                <span className="text-[9px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-md">Consum</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="text-[10px] font-semibold bg-primary-light text-primary px-2.5 py-1 rounded-full flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> Cuando estés en Consum
                </span>
                <span className="text-[10px] font-semibold bg-secondary-light text-secondary px-2.5 py-1 rounded-full">
                  Smart Context
                </span>
              </div>
            </div>

            {/* Context Reminder Card 2 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/50 hover:shadow-md transition-all">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-display font-extrabold text-sm text-dark-slate">Recoger lavandería ecológica</h4>
                  <p className="text-[11px] text-muted-grey mt-0.5">Mensaje de tintorería confirma pedido pendiente listo.</p>
                </div>
                <span className="text-[9px] font-bold bg-secondary/10 text-secondary px-2 py-0.5 rounded-md">Salida oficina</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="text-[10px] font-semibold bg-primary-light text-primary px-2.5 py-1 rounded-full flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> Al salir de trabajar
                </span>
                <span className="text-[10px] font-semibold bg-secondary-light text-secondary px-2.5 py-1 rounded-full">
                  Location-bound
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* 2. Time-Based records */}
        <div className="space-y-4" id="time-based-section">
          <h3 className="font-display text-lg font-bold text-dark-slate flex items-center gap-2">
            <CalendarDays className="w-4.5 h-4.5 text-primary" />
            Agenda y Alertas de Fechas
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="bg-white p-5 rounded-2xl border border-slate-200/50 flex gap-4 hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-xl bg-secondary-light text-secondary flex flex-col items-center justify-center font-display shrink-0">
                <span className="text-[9px] font-black uppercase text-secondary/70">Sep</span>
                <span className="text-base font-black">14</span>
              </div>
              <div>
                <h4 className="font-bold text-xs text-dark-slate">Cumpleaños de Sara</h4>
                <p className="text-[10px] text-muted-grey mt-0.5">Comprar regalo el día anterior (Asturias de camino).</p>
                <span className="text-[8px] font-bold bg-slate-100 text-muted-grey px-2 py-0.5 rounded uppercase mt-2.5 inline-block">Plan Anual</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/50 flex gap-4 hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-xl bg-primary-light text-primary flex flex-col items-center justify-center font-display shrink-0">
                <span className="text-[9px] font-black uppercase text-primary/70">Oct</span>
                <span className="text-base font-black">02</span>
              </div>
              <div>
                <h4 className="font-bold text-xs text-dark-slate">Aniversario de Bodas</h4>
                <p className="text-[10px] text-muted-grey mt-0.5">Reserva en el restaurante de Ojai recomendada.</p>
                <span className="text-[8px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded uppercase mt-2.5 inline-block">Prioridad Alta</span>
              </div>
            </div>

          </div>
        </div>

        {/* 3. Local Notes list (real-time decryption view) */}
        <div className="space-y-4" id="notes-diary-section">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-dark-slate">Notas Personales y Transcripciones de Conversaciones</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {notes.map((note) => {
              // Try to decrypt the note if encrypted
              let isDecrypted = false;
              let contentToDisplay = "";

              if (note.encrypted) {
                if (masterKey.trim() === "KatiaSecure2026") {
                  contentToDisplay = decryptText(note.cipherContent, masterKey);
                  isDecrypted = true;
                } else {
                  contentToDisplay = note.cipherContent; // Displays raw Hex
                }
              } else {
                contentToDisplay = note.content;
              }

              return (
                <div 
                  key={note.id}
                  id={`note-cell-${note.id}`}
                  onClick={() => setSelectedNote(note)}
                  className={`p-5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                    selectedNote?.id === note.id 
                      ? "bg-slate-50 border-primary" 
                      : "bg-white border-slate-200/60 hover:shadow-sm"
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] text-muted-grey font-semibold">{note.date}</span>
                      <div className="flex items-center gap-1.5">
                        {note.encrypted ? (
                          isDecrypted ? (
                            <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1">
                              <Unlock className="w-3 h-3" /> Descifrado
                            </span>
                          ) : (
                            <span className="text-[9px] text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded flex items-center gap-1">
                              <Lock className="w-3 h-3" /> Cifrado hex
                            </span>
                          )
                        ) : note.transcribed ? (
                          <span className="text-[9px] text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded flex items-center gap-1">
                            <Volume2 className="w-3 h-3 text-blue-500" /> Transcripción voz
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <h4 className="font-bold text-xs text-dark-slate line-clamp-1">{note.title}</h4>
                    <p className="text-[11px] text-muted-grey mt-2 font-mono line-clamp-3 leading-relaxed break-all">
                      {contentToDisplay}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                    <div className="flex gap-1">
                      {note.tags?.map((tag) => (
                        <span key={tag} className="text-[8px] bg-slate-100 text-muted-grey font-bold px-1.5 py-0.5 rounded">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <button 
                      id={`btn-delete-note-${note.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteNote(note.id);
                      }}
                      className="text-slate-400 hover:text-rose-500 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Form to create note */}
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/50 mt-6" id="add-note-form">
            <h4 className="font-display font-extrabold text-sm text-dark-slate mb-3">Registrar Nota E2EE Manual</h4>
            <form onSubmit={handleCreateNote} className="space-y-4">
              <input 
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary text-dark-slate font-semibold"
                placeholder="Título de la nota personal..."
                required
              />
              <textarea 
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary text-dark-slate"
                placeholder="Contenido confidencial de la nota..."
                rows={3}
                required
              />
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-dark-slate">
                  <input 
                    type="checkbox"
                    checked={encryptNew}
                    onChange={(e) => setEncryptNew(e.target.checked)}
                    className="rounded border-slate-300 text-primary focus:ring-primary"
                  />
                  <span>Cifrar nota con Llave Maestra</span>
                </label>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl text-xs"
                >
                  Guardar Nota
                </button>
              </div>
            </form>
          </div>

        </div>

      </section>

      {/* Right Column: AI Assistant always listening box (4/12 cols) */}
      <aside className="lg:col-span-4 flex flex-col justify-between" id="memory-chat-aside">
        
        {/* Header box resembling screenshots */}
        <div className="bg-white rounded-2xl border border-slate-200/50 shadow-sm overflow-hidden flex-1 flex flex-col h-full min-h-[500px]">
          
          {/* Header section with always-listening pulse */}
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-2 h-2 rounded-full bg-secondary pulse-active"></div>
              <h3 className="font-display font-extrabold text-sm text-secondary">Pedir a Katia</h3>
            </div>
            
            <div className="flex items-center gap-2 bg-secondary-light/30 border border-secondary-light/25 rounded-xl p-2 select-none shrink-0">
              <div className="w-6 h-6 rounded bg-secondary flex items-center justify-center p-1 font-sans text-[10px] font-black text-white">
                IA
              </div>
              <div>
                <p className="text-[8px] uppercase font-bold text-muted-grey">Estado</p>
                <p className="text-[9px] font-bold text-secondary">Siempre Escuchando</p>
              </div>
            </div>
          </div>

          {/* Scrolling Chat history */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[350px] scrollbar-thin">
            {chatHistory.map((msg, index) => (
              <div 
                key={index}
                className={`p-3.5 rounded-2xl border flex flex-col text-left text-xs leading-relaxed ${
                  msg.role === "user" 
                    ? "bg-primary-light/40 border-primary-light text-dark-slate ml-8" 
                    : msg.isAlert 
                      ? "bg-amber-50 border-amber-200/60 text-dark-slate" 
                      : "bg-slate-50 border-transparent text-muted-grey"
                }`}
              >
                <p>{msg.text}</p>
                {msg.extra && (
                  <span className="text-[8px] font-bold text-primary mt-1.5 uppercase tracking-wider">{msg.extra}</span>
                )}
              </div>
            ))}
          </div>

          {/* Micro Recording Input simulation */}
          <div className="p-5 border-t border-slate-100 space-y-4 bg-slate-50/50">
            <div className="relative">
              <textarea 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-2xl p-3.5 pr-12 text-xs focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary resize-none placeholder:text-muted-grey"
                placeholder="Dile algo a Katia para memorizar..." 
                rows={3}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendChatAndCreateMemory();
                  }
                }}
              />
              <div className="absolute bottom-3 right-3 flex gap-1.5">
                <button 
                  type="button"
                  id="btn-trigger-mic"
                  onClick={onTranscribeVoice}
                  className="w-8 h-8 rounded-full bg-secondary hover:scale-115 active:scale-95 text-white flex items-center justify-center transition-transform shadow-md"
                  title="Simular Grabación de Reunión por Voz"
                >
                  <Mic className="w-4 h-4 text-white" />
                </button>
                <button 
                  type="button"
                  id="btn-chat-send"
                  onClick={handleSendChatAndCreateMemory}
                  className="w-8 h-8 rounded-full bg-primary hover:scale-115 active:scale-95 text-white flex items-center justify-center transition-transform shadow-md"
                >
                  <Send className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => setChatInput("Llamar a David sobre el hotel rural de Asturias")}
                className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-full text-[9px] font-bold text-muted-grey truncate"
              >
                + Añadir contexto
              </button>
              <button 
                onClick={() => setChatInput("Recuérdame comprar sidra en Consum")}
                className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-full text-[9px] font-bold text-muted-grey truncate"
              >
                + Ubicación súper
              </button>
            </div>
          </div>

        </div>

      </aside>

    </div>
  );
}
