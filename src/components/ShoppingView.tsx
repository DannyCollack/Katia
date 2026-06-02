import React, { useState, useEffect, useRef } from "react";
import { 
  ShoppingCart, 
  Map as MapIcon, 
  Truck, 
  Plus, 
  Check, 
  Trash2, 
  Sparkles, 
  MapPin, 
  AlertCircle,
  Clock,
  Milestone,
  Play,
  Square,
  Navigation,
  Volume2
} from "lucide-react";
import { GroceryItem, UserPreferences } from "../types";

interface ShoppingViewProps {
  preferences: UserPreferences;
  onChangeSupermarket: (supermarket: string) => void;
  groceryItems: GroceryItem[];
  onToggleItem: (id: string) => void;
  onAddItem: (item: GroceryItem) => void;
  onDeleteItem: (id: string) => void;
}

// Fixed GPS coordinates for Supermarkets in Valencia
const SUPERMARKETS_COORDS = {
  "Consum": { lat: 39.4795, lng: -0.3752, address: "Av. de las Jacarandas, 4" },
  "Mercadona": { lat: 39.4735, lng: -0.3801, address: "Calle de Colón, 22" },
  "Lidl": { lat: 39.4655, lng: -0.3890, address: "Calle de San Vicente Mártir, 108" },
  "El Corte Inglés": { lat: 39.4682, lng: -0.3741, address: "Calle de Pintor Sorolla, 26" }
};

// Home/Starting position (Valencia Center)
const HOME_COORDS = { lat: 39.4699, lng: -0.3763 };

export default function ShoppingView({
  preferences,
  onChangeSupermarket,
  groceryItems,
  onToggleItem,
  onAddItem,
  onDeleteItem
}: ShoppingViewProps) {
  const [activeTab, setActiveTab] = useState<string>(preferences.activeSupermarket);
  
  // Real GPS and simulation states
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number }>(HOME_COORDS);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationProgress, setSimulationProgress] = useState(0); // 0 to 100
  const [distanceToActive, setDistanceToActive] = useState<number>(350); // meters
  const [isProximityAlertActive, setIsProximityAlertActive] = useState(false);
  
  // New item form state
  const [newName, setNewName] = useState("");
  const [newCat, setNewCat] = useState<any>("Pantry");
  const [newPrice, setNewPrice] = useState("1.80");
  const [newQty, setNewQty] = useState("1 unidad");
  const [newExcl, setNewExcl] = useState(false);

  // Google Maps SDK load state
  const [gMapsLoaded, setGMapsLoaded] = useState(false);
  const [gMapsError, setGMapsError] = useState(false);

  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapInstanceRef = useRef<any>(null);
  const googleMapMarkerRef = useRef<any>(null);
  const googleMapSupermarketMarkerRef = useRef<any>(null);
  const simulationIntervalRef = useRef<any>(null);

  // Filter items based on active supermarket filter tab
  const filteredItems = groceryItems.filter((item) => item.supermarket === activeTab);
  
  // Calculate total price of current list
  const totalPrice = filteredItems.reduce((acc, item) => acc + (item.checked ? 0 : item.price), 0);

  // Pending items for active supermarket (to alert when near)
  const pendingItems = filteredItems.filter(item => !item.checked);

  // 1. Google Maps JS SDK Loader
  useEffect(() => {
    const key = preferences.googleMapsApiKey;
    if (!key || key.trim() === "") {
      setGMapsLoaded(false);
      return;
    }

    // Check if script is already present
    if ((window as any).google && (window as any).google.maps) {
      setGMapsLoaded(true);
      return;
    }

    const scriptId = "google-maps-script";
    const existingScript = document.getElementById(scriptId);
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => setGMapsLoaded(true);
    script.onerror = () => setGMapsError(true);
    document.head.appendChild(script);

    return () => {
      // Keep script cached globally to avoid reloading
    };
  }, [preferences.googleMapsApiKey]);

  // 2. Initialize and Update Google Map Instance
  useEffect(() => {
    if (!gMapsLoaded || !mapRef.current || !(window as any).google) return;

    const google = (window as any).google;
    const center = userCoords;

    // Create Map
    if (!googleMapInstanceRef.current) {
      googleMapInstanceRef.current = new google.maps.Map(mapRef.current, {
        center,
        zoom: 15,
        styles: [
          {
            "featureType": "all",
            "elementType": "geometry.fill",
            "stylers": [{ "weight": "2.00" }]
          },
          {
            "featureType": "all",
            "elementType": "geometry.stroke",
            "stylers": [{ "color": "#9c9c9c" }]
          },
          {
            "featureType": "all",
            "elementType": "labels.text",
            "stylers": [{ "visibility": "on" }]
          },
          {
            "featureType": "landscape",
            "elementType": "all",
            "stylers": [{ "color": "#f2f2f2" }]
          },
          {
            "featureType": "poi",
            "elementType": "all",
            "stylers": [{ "visibility": "off" }]
          },
          {
            "featureType": "road",
            "elementType": "all",
            "stylers": [{ "saturation": -100 }, { "lightness": 45 }]
          },
          {
            "featureType": "water",
            "elementType": "all",
            "stylers": [{ "color": "#cadcfc" }, { "visibility": "on" }]
          }
        ],
        disableDefaultUI: true,
        zoomControl: true
      });

      // User Position Marker (Blue dot)
      googleMapMarkerRef.current = new google.maps.Marker({
        position: center,
        map: googleMapInstanceRef.current,
        title: "Tú",
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: "#3b82f6",
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 2
        }
      });
    } else {
      googleMapInstanceRef.current.setCenter(center);
      googleMapMarkerRef.current.setPosition(center);
    }

    // Place active supermarket marker
    const activeCoords = SUPERMARKETS_COORDS[activeTab as keyof typeof SUPERMARKETS_COORDS] || HOME_COORDS;
    
    if (googleMapSupermarketMarkerRef.current) {
      googleMapSupermarketMarkerRef.current.setMap(null);
    }

    googleMapSupermarketMarkerRef.current = new google.maps.Marker({
      position: activeCoords,
      map: googleMapInstanceRef.current,
      title: activeTab,
      animation: google.maps.Animation.DROP,
      icon: {
        path: google.maps.SymbolPath.BACKWARD_CLOSED_ARROW,
        scale: 6,
        fillColor: "#5d4dbc",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 1.5
      }
    });

  }, [gMapsLoaded, userCoords, activeTab]);

  // 3. Real Geolocation Tracker (when not simulating)
  useEffect(() => {
    if (isSimulating) return;

    if ("geolocation" in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserCoords({ lat: latitude, lng: longitude });
        },
        (error) => {
          console.warn("Geolocation: error watching coordinates, using fallback", error);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );

      return () => {
        navigator.geolocation.clearWatch(watchId);
      };
    }
  }, [isSimulating]);

  // 4. Calculate Distance and Proximity Alert triggering
  useEffect(() => {
    const target = SUPERMARKETS_COORDS[activeTab as keyof typeof SUPERMARKETS_COORDS] || HOME_COORDS;
    const dist = getDistance(userCoords.lat, userCoords.lng, target.lat, target.lng);
    setDistanceToActive(dist);

    if (dist < 100 && pendingItems.length > 0) {
      if (!isProximityAlertActive) {
        setIsProximityAlertActive(true);
        playNotificationSound();
        if ("vibrate" in navigator) {
          navigator.vibrate([200, 100, 200]);
        }
      }
    } else {
      setIsProximityAlertActive(false);
    }
  }, [userCoords, activeTab, pendingItems.length]);

  // Haversine formula
  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; // metres
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // in metres
  };

  // Web Audio Synth Notification Chime (Premium feedback)
  const playNotificationSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      const osc1 = audioCtx.createOscillator();
      const gain1 = audioCtx.createGain();
      osc1.connect(gain1);
      gain1.connect(audioCtx.destination);
      osc1.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
      gain1.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      osc1.start(audioCtx.currentTime);
      osc1.stop(audioCtx.currentTime + 0.3);
      
      setTimeout(() => {
        const osc2 = audioCtx.createOscillator();
        const gain2 = audioCtx.createGain();
        osc2.connect(gain2);
        gain2.connect(audioCtx.destination);
        osc2.frequency.setValueAtTime(659.25, audioCtx.currentTime); // E5
        gain2.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
        osc2.start(audioCtx.currentTime);
        osc2.stop(audioCtx.currentTime + 0.4);
      }, 120);
    } catch (e) {
      console.warn("Audio Context blocked", e);
    }
  };

  // 5. Walk Simulation Engine (Moves marker smoothly towards supermarket)
  const handleStartSimulation = () => {
    if (isSimulating) {
      // Stop
      clearInterval(simulationIntervalRef.current);
      setIsSimulating(false);
      setSimulationProgress(0);
      setUserCoords(HOME_COORDS);
      return;
    }

    setIsSimulating(true);
    setSimulationProgress(0);
    const target = SUPERMARKETS_COORDS[activeTab as keyof typeof SUPERMARKETS_COORDS] || HOME_COORDS;
    const start = HOME_COORDS;
    
    let step = 0;
    const totalSteps = 40;

    simulationIntervalRef.current = setInterval(() => {
      step++;
      const ratio = step / totalSteps;
      setSimulationProgress(Math.floor(ratio * 100));

      // Linear interpolation between home and target
      const currentLat = start.lat + (target.lat - start.lat) * ratio;
      const currentLng = start.lng + (target.lng - start.lng) * ratio;
      setUserCoords({ lat: currentLat, lng: currentLng });

      if (step >= totalSteps) {
        clearInterval(simulationIntervalRef.current);
        setIsSimulating(false);
      }
    }, 250); // 10 seconds total walk
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newItem: GroceryItem = {
      id: "grocery-" + Date.now(),
      name: newName,
      category: newCat,
      supermarket: activeTab as any,
      exclusive: newExcl,
      price: parseFloat(newPrice) || 1.00,
      quantity: newQty || "1 unidad",
      checked: false,
      icon: "shopping_basket"
    };

    onAddItem(newItem);
    setNewName("");
    setNewQty("1 unidad");
    setNewExcl(false);
  };

  const handleSwitchTab = (tab: string) => {
    setActiveTab(tab);
    onChangeSupermarket(tab);
    
    // Reset simulation when switching target
    if (isSimulating) {
      clearInterval(simulationIntervalRef.current);
      setIsSimulating(false);
      setSimulationProgress(0);
      setUserCoords(HOME_COORDS);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in font-sans" id="shopping-wrapper">
      
      {/* Left section: Smart list of groceries (7 columns) */}
      <section className="lg:col-span-7 space-y-6 flex flex-col justify-between" id="shopping-lists-col">
        
        {/* Proximity / GPS detect alert banner */}
        {isProximityAlertActive ? (
          <div 
            id="location-proximity-banner"
            className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 p-5 rounded-2xl flex items-start gap-4 shadow-md animate-bounce"
          >
            <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0 shadow-inner">
              <MapPin className="w-6 h-6 animate-pulse" />
            </div>
            <div className="flex-1 text-left">
              <h4 className="text-sm font-extrabold text-amber-900 flex items-center gap-2">
                <span>⚠️ GPS: ¡Llegaste a tu Súper!</span>
                <span className="text-[10px] bg-red-500 text-white border border-red-600 rounded px-1.5 font-bold animate-pulse">Entrando</span>
              </h4>
              <p className="text-xs text-amber-800 leading-relaxed font-semibold mt-1">
                Katia ha detectado que estás a solo <span className="font-bold underline">{Math.round(distanceToActive)}m</span> de <span className="font-bold">{activeTab}</span>. No te olvides de adquirir los productos pendientes:
              </p>
              
              {/* Listed items for easy visualization */}
              <ul className="mt-2.5 space-y-1 pl-4 list-disc text-xs text-amber-900 font-bold">
                {pendingItems.slice(0, 3).map((item) => (
                  <li key={item.id}>
                    {item.name} {item.exclusive && <span className="text-[9px] bg-amber-200 px-1 rounded">Exclusivo</span>} ({item.quantity})
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div 
            id="location-proximity-banner"
            className="bg-slate-50 border border-slate-200/50 p-5 rounded-2xl flex items-start gap-4 shadow-sm"
          >
            <div className="w-10 h-10 rounded-full bg-primary-light/50 flex items-center justify-center text-primary shrink-0">
              <Navigation className="w-5 h-5" />
            </div>
            <div className="flex-1 text-left">
              <h4 className="text-sm font-extrabold text-dark-slate flex items-center gap-2">
                <span>GPS Satelital Activo</span>
                <span className="text-[10px] bg-primary-light text-primary border border-primary/20 rounded px-1.5 font-bold">Rastreo de fondo</span>
              </h4>
              <p className="text-xs text-muted-grey leading-relaxed mt-1 font-semibold">
                Actualmente estás a <span className="font-bold text-primary">{Math.round(distanceToActive)} metros</span> del supermercado <span className="font-bold">{activeTab}</span>. 
                {pendingItems.length > 0 ? (
                  <span> Tienes <span className="text-primary font-bold">{pendingItems.length} productos</span> por comprar.</span>
                ) : (
                  <span> ¡No tienes productos pendientes en esta lista!</span>
                )}
              </p>
            </div>
          </div>
        )}

        {/* Supermarket Tabs */}
        <div className="bg-white p-2.5 rounded-2xl border border-slate-200/50 flex flex-wrap gap-1 shadow-sm" id="supermarket-tabs">
          {["Consum", "Mercadona", "Lidl", "El Corte Inglés"].map((supermarket) => {
            const isCurrent = activeTab === supermarket;
            const sizeInSupermarket = groceryItems.filter(i => i.supermarket === supermarket && !i.checked).length;

            return (
              <button
                key={supermarket}
                onClick={() => handleSwitchTab(supermarket)}
                className={`flex-1 min-w-[100px] px-3.5 py-2.5 text-xs font-bold rounded-xl active:scale-98 transition-all flex items-center justify-center gap-1.5 ${
                  isCurrent 
                    ? "bg-primary text-white font-black shadow-md" 
                    : "bg-slate-50 text-muted-grey hover:bg-slate-100"
                }`}
              >
                <span>{supermarket}</span>
                {sizeInSupermarket > 0 && (
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${isCurrent ? "bg-white text-primary" : "bg-primary/10 text-primary"}`}>
                    {sizeInSupermarket}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Dynamic Items list */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="text-left">
                <h3 className="font-display text-xl font-bold text-dark-slate">Lista Inteligente en {activeTab}</h3>
                <p className="text-xs text-muted-grey">Presupuesto estimado: {totalPrice.toFixed(2)}€</p>
              </div>

              <span className="text-[10px] font-bold text-[#eff4ff] bg-secondary p-1.5 rounded-md">
                Preferencia: {preferences.diet}
              </span>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto scrollbar-thin">
              {filteredItems.map((item) => (
                <div 
                  key={item.id}
                  id={`grocery-item-${item.id}`}
                  onClick={() => onToggleItem(item.id)}
                  className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all cursor-pointer group select-none ${
                    item.checked 
                      ? "bg-slate-50 border-transparent opacity-65" 
                      : "bg-white border-slate-200/75 hover:border-primary/20 hover:shadow-sm"
                  }`}
                >
                  <button className="focus:outline-none shrink-0">
                    {item.checked ? (
                      <div className="w-5 h-5 bg-emerald-500 rounded-lg flex items-center justify-center text-white">
                        <Check className="w-3.5 h-3.5 text-white" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 border-2 border-slate-300 rounded-lg group-hover:border-primary transition-colors"></div>
                    )}
                  </button>

                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold ${item.checked ? "line-through text-slate-400" : "text-dark-slate"}`}>
                        {item.name}
                      </span>
                      {item.exclusive && (
                        <span className="text-[8px] bg-amber-100 text-amber-900 border border-amber-300/40 rounded px-1.5 font-bold">
                          Exclusivo
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[9px] text-muted-grey font-medium">{item.quantity}</span>
                      <span className="text-[9px] text-primary/70 font-semibold">{item.price.toFixed(2)}€</span>
                    </div>
                  </div>

                  <button 
                    id={`btn-delete-grocery-${item.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteItem(item.id);
                    }}
                    className="text-slate-300 hover:text-rose-500 p-1 bg-transparent border-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {filteredItems.length === 0 && (
                <div className="text-center py-12 text-slate-300">
                  <ShoppingCart className="w-10 h-10 mx-auto stroke-1 mb-2" />
                  <p className="text-xs">No tienes artículos guardados en {activeTab}.</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick inline add grocery form */}
          <div className="mt-6 pt-5 border-t border-slate-100" id="quick-add-grocery-form">
            <form onSubmit={handleAddItem} className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <input 
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="md:col-span-4 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary text-dark-slate font-semibold"
                placeholder="Nombre del yogurt, verdura..." 
                required
              />
              <input 
                type="text"
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
                className="md:col-span-2 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary text-dark-slate"
                placeholder="Cantidad" 
              />
              <input 
                type="text"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="md:col-span-2 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary text-dark-slate"
                placeholder="Precio €" 
              />
              <div className="md:col-span-2 flex items-center justify-center bg-slate-50/50 rounded-xl border border-slate-200 cursor-pointer">
                <label className="flex items-center gap-1 cursor-pointer select-none">
                  <input 
                    type="checkbox"
                    checked={newExcl}
                    onChange={(e) => setNewExcl(e.target.checked)}
                    className="rounded border-slate-300 text-primary"
                  />
                  <span className="text-[10px] font-bold text-dark-slate">Exclusivo</span>
                </label>
              </div>
              <button 
                type="submit"
                className="md:col-span-2 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl font-bold flex items-center justify-center gap-1 active:scale-95 transition-all text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </form>
          </div>

        </div>

      </section>

      {/* Right Section: Interactive Google Maps Route (5 columns) */}
      <aside className="lg:col-span-5 flex flex-col gap-6" id="shopping-route-col">
        
        {/* Transit Dashboard overview */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm space-y-4 text-left">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-secondary animate-bounce" />
              <h3 className="font-display text-lg font-bold text-dark-slate">GPS Inteligente</h3>
            </div>
            
            <button 
              onClick={handleStartSimulation}
              className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all flex items-center gap-1.5 ${
                isSimulating 
                  ? "bg-red-500 text-white border-transparent" 
                  : "bg-primary-light text-primary border-primary/20 hover:bg-primary/10"
              }`}
            >
              {isSimulating ? (
                <>
                  <Square className="w-3.5 h-3.5" />
                  <span>Detener</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Simular GPS</span>
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-muted-grey font-semibold leading-relaxed">
            Sincronización GPS en tiempo real. Activa el simulador para hacer &quot;caminar&quot; tu posición virtual por las calles de Valencia hacia el supermercado y activar el aviso.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-slate-50 rounded-xl text-center">
              <p className="text-[9px] uppercase font-bold text-muted-grey">Distancia al súper</p>
              <h4 className="text-sm font-black text-dark-slate mt-1 font-display">
                {Math.round(distanceToActive)} m
              </h4>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl text-center">
              <p className="text-[9px] uppercase font-bold text-muted-grey">Estado GPS</p>
              <h4 className={`text-sm font-black mt-1 font-display ${isSimulating ? "text-primary animate-pulse" : "text-emerald-700"}`}>
                {isSimulating ? `Caminando ${simulationProgress}%` : "Monitoreando"}
              </h4>
            </div>
          </div>

          {/* Interactive Google Map / Vector Map container */}
          <div className="relative border border-slate-200/70 rounded-2xl overflow-hidden min-h-[260px] flex flex-col justify-between shadow-inner">
            
            {gMapsLoaded ? (
              // Real Google Maps View
              <div ref={mapRef} className="absolute inset-0 w-full h-full z-10" />
            ) : (
              // Ultra High-Fidelity SVG Interactive Map of Valencia Streets
              <div className="absolute inset-0 w-full h-full bg-[#f4f3f0] flex flex-col justify-between p-4 select-none">
                
                {/* Street SVG background */}
                <div className="absolute inset-0 w-full h-full opacity-90 z-0">
                  <svg className="w-full h-full" viewBox="0 0 300 220" xmlns="http://www.w3.org/2000/svg">
                    {/* Background parks */}
                    <rect x="10" y="10" width="100" height="40" rx="8" fill="#e2ecd2" />
                    <rect x="210" y="140" width="80" height="60" rx="8" fill="#e2ecd2" />
                    
                    {/* Valencia Streets Network */}
                    <path d="M 0,50 L 300,50" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
                    <path d="M 0,50 L 300,50" stroke="#e6e6e6" strokeWidth="8" strokeLinecap="round" />
                    
                    <path d="M 0,160 L 300,160" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
                    <path d="M 0,160 L 300,160" stroke="#e6e6e6" strokeWidth="8" strokeLinecap="round" />
                    
                    <path d="M 70,0 L 70,220" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
                    <path d="M 70,0 L 70,220" stroke="#e6e6e6" strokeWidth="8" strokeLinecap="round" />
                    
                    <path d="M 220,0 L 220,220" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
                    <path d="M 220,0 L 220,220" stroke="#e6e6e6" strokeWidth="8" strokeLinecap="round" />

                    {/* Dotted path representing route optimization */}
                    <path d="M 70,160 L 220,160 L 220,50" fill="none" stroke="#5d4dbc" strokeWidth="3" strokeDasharray="6,4" strokeLinecap="round" className="opacity-40" />

                    {/* Valencia City text */}
                    <text x="145" y="115" fill="#c4c2ba" fontSize="10" fontWeight="bold" textAnchor="middle" letterSpacing="1">VALENCIA CENTRO</text>

                    {/* Nodes of Supermarkets */}
                    {Object.entries(SUPERMARKETS_COORDS).map(([name, coords]) => {
                      // Map GPS coords to local 300x220 container coords for rendering
                      // lat: 39.46 to 39.48, lng: -0.38 to -0.37
                      const mappedY = 220 - ((coords.lat - 39.46) / 0.02) * 220;
                      const mappedX = ((coords.lng - (-0.39)) / 0.02) * 300;
                      const isActive = activeTab === name;

                      return (
                        <g key={name} transform={`translate(${mappedX}, ${mappedY})`} className="cursor-pointer">
                          <circle cx="0" cy="0" r={isActive ? 11 : 7} fill={isActive ? "#5d4dbc" : "#7c3aed"} opacity={isActive ? 0.25 : 0.15} className={isActive ? "animate-ping" : ""} />
                          <circle cx="0" cy="0" r={isActive ? 7 : 5} fill={isActive ? "#5d4dbc" : "#9ca3af"} stroke="#ffffff" strokeWidth="1.5" />
                          <text x="0" y="-10" fill="#334155" fontSize="8" fontWeight="bold" textAnchor="middle" stroke="#ffffff" strokeWidth="2" paintOrder="stroke">{name}</text>
                        </g>
                      );
                    })}

                    {/* Pulsing simulated User location indicator */}
                    {(() => {
                      const start = HOME_COORDS;
                      const target = SUPERMARKETS_COORDS[activeTab as keyof typeof SUPERMARKETS_COORDS] || HOME_COORDS;
                      
                      // Calculate interpolated position in coords
                      const currentLat = start.lat + (target.lat - start.lat) * (simulationProgress / 100);
                      const currentLng = start.lng + (target.lng - start.lng) * (simulationProgress / 100);
                      
                      const mappedY = 220 - ((currentLat - 39.46) / 0.02) * 220;
                      const mappedX = ((currentLng - (-0.39)) / 0.02) * 300;

                      return (
                        <g transform={`translate(${mappedX}, ${mappedY})`}>
                          <circle cx="0" cy="0" r="14" fill="#3b82f6" opacity="0.3" className="animate-ping" />
                          <circle cx="0" cy="0" r="8" fill="#3b82f6" stroke="#ffffff" strokeWidth="2" className="shadow-md" />
                          <circle cx="0" cy="0" r="3" fill="#ffffff" />
                        </g>
                      );
                    })()}
                  </svg>
                </div>
              </div>
            )}

            {/* Static Overlay details */}
            <div className="absolute top-2 right-2 text-[8px] bg-white/90 border border-slate-200/50 backdrop-blur-sm px-2.5 py-1 rounded-lg font-mono font-bold tracking-wider text-dark-slate uppercase z-20 shadow-sm flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></div>
              <span>{gMapsLoaded ? "Google Maps SDK" : "Simulación local"}</span>
            </div>

            <div className="mt-auto w-full z-20 p-2.5">
              <div className="flex items-center gap-2 bg-white/90 backdrop-blur-md border border-slate-200/50 p-2.5 rounded-xl text-left shadow-sm">
                <Milestone className="w-5 h-5 text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <h5 className="text-[9px] font-black text-dark-slate uppercase">Dirección Súper Seleccionado</h5>
                  <p className="text-[10px] text-muted-grey truncate">
                    {activeTab}: {SUPERMARKETS_COORDS[activeTab as keyof typeof SUPERMARKETS_COORDS]?.address || "Valencia"}
                  </p>
                </div>
              </div>
            </div>
            
          </div>
        </div>

      </aside>

    </div>
  );
}
