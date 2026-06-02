import React, { useState, useEffect } from "react";
import { 
  Settings, 
  User, 
  ShieldAlert, 
  ShieldCheck, 
  TrendingUp, 
  Volume2, 
  Info, 
  RefreshCw, 
  CloudOff,
  Sliders,
  UtensilsCrossed,
  KeyRound,
  Map,
  Smartphone,
  Check,
  Download
} from "lucide-react";
import { UserPreferences } from "../types";

interface SettingsViewProps {
  preferences: UserPreferences;
  onUpdatePreferences: (newPreferences: UserPreferences) => void;
  masterKey: string;
  setMasterKey: (key: string) => void;
  onFactoryReset: () => void;
}

export default function SettingsView({
  preferences,
  onUpdatePreferences,
  masterKey,
  setMasterKey,
  onFactoryReset
}: SettingsViewProps) {
  const [name, setName] = useState(preferences.name);
  const [diet, setDiet] = useState(preferences.diet);
  const [budget, setBudget] = useState(preferences.budget);
  const [homeLocation, setHomeLocation] = useState(preferences.homeLocation);
  const [offline, setOffline] = useState(preferences.offlineMode);
  const [googleMapsApiKey, setGoogleMapsApiKey] = useState(preferences.googleMapsApiKey || "");
  
  const [saveSuccess, setSaveSuccess] = useState(false);

  // PWA Installation Trigger State
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Detect if app is already running in standalone mode (installed PWA)
    if (window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone) {
      setIsInstalled(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setIsInstallable(false);
      setDeferredPrompt(null);
      setIsInstalled(true);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePreferences({
      name,
      diet,
      budget: Number(budget) || 300,
      homeLocation,
      offlineMode: offline,
      activeSupermarket: preferences.activeSupermarket,
      googleMapsApiKey
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in font-sans" id="settings-wrapper">
      
      {/* Title */}
      <header className="text-left space-y-1">
        <h2 className="font-display text-3xl font-extrabold text-dark-slate">Configuración General de Katia</h2>
        <p className="text-sm text-muted-grey">Personaliza las directivas cognitivas de tu asistente personal inteligente.</p>
      </header>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl text-xs font-bold text-center">
          ✓ Configuración guardada correctamente en la memoria persistente del navegador.
        </div>
      )}

      {/* Offline Status Alert */}
      {offline && (
        <div className="p-4 bg-amber-50 text-amber-800 border border-amber-200/50 rounded-xl flex items-start gap-3 text-left">
          <CloudOff className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-extrabold text-amber-900">Modo Sin Conexión Activado</h4>
            <p className="text-[10px] text-amber-700 leading-normal mt-0.5">
              Katia está priorizando las redes de procesamiento local y de baja latencia. El cifrado de extremo a extremo (E2EE) se conserva y todas las tareas operan directamente sobre el almacenamiento seguro WebStorage.
            </p>
          </div>
        </div>
      )}

      {/* Form Settings */}
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200/50 shadow-sm overflow-hidden p-6 space-y-6 text-left">
        
        {/* User identification */}
        <section className="space-y-4">
          <h3 className="text-xs font-extrabold text-muted-grey uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-100">
            <User className="w-4 h-4 text-primary" />
            Perfil y Preferencias de Identificación
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-dark-slate uppercase mb-1">Nombre Preferido</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary text-dark-slate font-semibold"
                placeholder="Nombre del usuario"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-dark-slate uppercase mb-1">Ubicación de Referencia</label>
              <input 
                type="text" 
                value={homeLocation}
                onChange={(e) => setHomeLocation(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary text-dark-slate font-semibold"
                placeholder="Ciudad, País"
                required
              />
            </div>
          </div>
        </section>

        {/* Nutritional settings */}
        <section className="space-y-4">
          <h3 className="text-xs font-extrabold text-muted-grey uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-100">
            <UtensilsCrossed className="w-4 h-4 text-primary" />
            Gastronomía y Dieta (Filtrado Inteligente)
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-dark-slate uppercase mb-1">Preferencia Alimentaria</label>
              <select 
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary text-dark-slate font-semibold"
              >
                <option value="Celíaca (Sin Gluten)">Celíaca (Sin Gluten)</option>
                <option value="Vegetariana">Vegetariana</option>
                <option value="Vegana">Vegana</option>
                <option value="Sin restricciones">Sin restricciones (Mediterránea estándar)</option>
              </select>
              <p className="text-[9px] text-muted-grey mt-1">Sincroniza y adecúa tus viajes y listas de compras automáticamente.</p>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-dark-slate uppercase mb-1">Presupuesto por Viaje Sugerido (€)</label>
              <input 
                type="number" 
                value={budget}
                onChange={(e) => setBudget(parseInt(e.target.value) || 200)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary text-dark-slate font-semibold"
                placeholder="Presupuesto"
                required
              />
            </div>
          </div>
        </section>

        {/* Google Maps Configuration */}
        <section className="space-y-4">
          <h3 className="text-xs font-extrabold text-muted-grey uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-100">
            <Map className="w-4 h-4 text-primary" />
            Integración de Google Maps Platform
          </h3>
          
          <div>
            <label className="block text-[10px] font-bold text-dark-slate uppercase mb-1">Clave de API de Google Maps</label>
            <input 
              type="password" 
              value={googleMapsApiKey}
              onChange={(e) => setGoogleMapsApiKey(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-dark-slate focus:outline-none focus:border-primary"
              placeholder="AIzaSy..."
            />
            <p className="text-[9px] text-muted-grey mt-1">
              Introduce tu clave de API de Google Cloud para ver mapas interactivos reales con rutas reales de conducción, marcadores de hoteles y geolocalización real. 
              Si la dejas en blanco, Katia cargará un <strong>Modo de Simulación de Alta Fidelidad</strong> bellamente interactivo.
            </p>
          </div>
        </section>

        {/* Security & Cryptography settings */}
        <section className="space-y-4">
          <h3 className="text-xs font-extrabold text-muted-grey uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-100">
            <KeyRound className="w-4 h-4 text-primary" />
            Seguridad local y Cifrado Simétrico
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-dark-slate uppercase mb-1">Contraseña de Cifrado E2EE</label>
              <input 
                type="text" 
                value={masterKey}
                onChange={(e) => setMasterKey(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-primary focus:outline-none focus:border-primary"
                placeholder="Contraseña local"
              />
              <p className="text-[9px] text-muted-grey mt-1">Se requiere la contraseña exacta <span className="font-mono text-primary font-bold">KatiaSecure2026</span> para descifrar el diario personal.</p>
            </div>

            <div className="flex flex-col justify-end">
              <label className="flex items-center gap-2 cursor-pointer p-2.5 bg-slate-50 border border-slate-200/60 rounded-xl">
                <input 
                  type="checkbox"
                  checked={offline}
                  onChange={(e) => setOffline(e.target.checked)}
                  className="rounded border-slate-300 text-primary"
                />
                <div className="text-left font-sans">
                  <p className="text-xs font-bold text-dark-slate">Habilitar Modo Offline Permanente</p>
                  <p className="text-[8px] text-muted-grey">Optimiza autonomía reduciendo tráfico.</p>
                </div>
              </label>
            </div>
          </div>
        </section>

        {/* Save button */}
        <div className="flex justify-end pt-3">
          <button 
            type="submit"
            className="px-6 py-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-bold text-xs shadow hover:shadow-md transition-all active:scale-97"
          >
            Guardar Ajustes
          </button>
        </div>

      </form>

      {/* PWA Mobile Installation Guide */}
      <section className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm text-left space-y-4" id="pwa-install-card">
        <h3 className="text-xs font-extrabold text-muted-grey uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-100">
          <Smartphone className="w-4 h-4 text-primary" />
          Instalar Katia en tu Teléfono Móvil
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3.5">
            <p className="text-xs text-muted-grey leading-relaxed">
              Katia está programada como una <strong>Progressive Web App (PWA)</strong> de última generación. Puedes instalarla en tu smartphone en menos de 10 segundos, sin tiendas de aplicaciones y conservando el cifrado local E2EE.
            </p>

            {isInstalled ? (
              <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>¡Katia ya está instalada y ejecutándose en modo nativo!</span>
              </div>
            ) : isInstallable ? (
              <button
                onClick={handleInstallApp}
                className="w-full py-3 bg-secondary hover:bg-secondary-hover text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md active:scale-98"
              >
                <Download className="w-4 h-4" />
                <span>Instalar Katia en este dispositivo</span>
              </button>
            ) : (
              <div className="p-3 bg-slate-50 border border-slate-200/50 rounded-xl text-muted-grey text-[11px] leading-relaxed">
                ℹ️ Abre este navegador en tu móvil y verás el botón de instalación instantánea aquí mismo.
              </div>
            )}
          </div>

          <div className="space-y-3 border-l border-slate-100 pl-0 md:pl-6">
            <h4 className="text-xs font-bold text-dark-slate uppercase tracking-wider">Instrucciones Manuales</h4>
            
            <div className="space-y-2.5">
              <div className="flex gap-2.5 text-left items-start">
                <span className="text-xs font-black bg-primary-light text-primary w-5 h-5 rounded-full flex items-center justify-center shrink-0">1</span>
                <div>
                  <h5 className="text-xs font-bold text-dark-slate">En iOS (Safari)</h5>
                  <p className="text-[10px] text-muted-grey mt-0.5">Pulsa el botón de <strong>Compartir</strong> en la barra inferior y selecciona <strong>&quot;Añadir a la pantalla de inicio&quot;</strong>.</p>
                </div>
              </div>

              <div className="flex gap-2.5 text-left items-start">
                <span className="text-xs font-black bg-primary-light text-primary w-5 h-5 rounded-full flex items-center justify-center shrink-0">2</span>
                <div>
                  <h5 className="text-xs font-bold text-dark-slate">En Android (Chrome / Edge)</h5>
                  <p className="text-[10px] text-muted-grey mt-0.5">Pulsa el menú de 3 puntos superior y elige <strong>&quot;Instalar Aplicación&quot;</strong> o <strong>&quot;Añadir a pantalla de inicio&quot;</strong>.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* System info Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm text-left">
        <h3 className="text-xs font-extrabold text-muted-grey uppercase tracking-wider mb-3">Mantenimiento de Datos</h3>
        
        <div className="flex items-center justify-between">
          <div className="max-w-md">
            <p className="text-xs font-bold text-dark-slate">Restablecer valores de fábrica</p>
            <p className="text-[10px] text-muted-grey mt-0.5">Eliminará los cambios y re-sembrará las tareas de David, el supermercado Consum, y tus notas de prueba.</p>
          </div>
          
          <button 
            onClick={() => {
              if (window.confirm("¿Estás seguro de que quieres reinstaurar Katia con sus presets?")) {
                onFactoryReset();
                setSaveSuccess(true);
                setTimeout(() => setSaveSuccess(false), 2000);
              }
            }}
            className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors border border-rose-100"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Restaurar Katia</span>
          </button>
        </div>
      </div>

    </div>
  );
}
