import React, { useState, useEffect, useRef } from "react";
import { 
  Compass, 
  Search, 
  MapPin, 
  Calendar, 
  TrendingUp, 
  UtensilsCrossed, 
  Sparkles, 
  Euro, 
  Train, 
  Hotel,
  CloudSun,
  Activity,
  Navigation,
  Map as MapIcon
} from "lucide-react";
import { TripOption, UserPreferences } from "../types";

interface LeisureViewProps {
  preferences: UserPreferences;
  onBookHotel: (booking: { title: string; date: string; description: string; startTime: string; endTime: string }) => void;
}

// Getaways GPS coordinates configuration for Interactive Maps
const GETAWAYS_COORDS = {
  "asturias": {
    center: { lat: 43.3614, lng: -5.8593 },
    zoom: 9,
    markers: [
      { name: "Cudillero (Puerto)", lat: 43.5627, lng: -6.1508, type: "sight" },
      { name: "Cangas de Onís (Puente)", lat: 43.3512, lng: -5.1278, type: "sight" },
      { name: "Lagos de Covadonga", lat: 43.2721, lng: -4.9744, type: "sight" },
      { name: "Casona de la Montaña (Hotel)", lat: 43.5350, lng: -5.6615, type: "hotel" },
      { name: "Sidrería El Requexu", lat: 43.5372, lng: -5.6582, type: "food" }
    ],
    route: [
      { lat: 43.5627, lng: -6.1508 }, // Cudillero
      { lat: 43.5350, lng: -5.6615 }, // Gijon Hotel
      { lat: 43.3512, lng: -5.1278 }, // Cangas
      { lat: 43.2721, lng: -4.9744 }  // Lagos
    ]
  },
  "valencia": {
    center: { lat: 39.4699, lng: -0.3763 },
    zoom: 11,
    markers: [
      { name: "La Albufera (Atardecer)", lat: 39.3800, lng: -0.3400, type: "sight" },
      { name: "Barrio del Carmen", lat: 39.4790, lng: -0.3810, type: "sight" },
      { name: "Playa de la Patacona", lat: 39.4890, lng: -0.3200, type: "sight" },
      { name: "Apartahotel Ruzafa Boutique", lat: 39.4625, lng: -0.3755, type: "hotel" },
      { name: "Restaurante Casa Carmela", lat: 39.4812, lng: -0.3228, type: "food" }
    ],
    route: [
      { lat: 39.4790, lng: -0.3810 }, // El Carmen
      { lat: 39.4625, lng: -0.3755 }, // Ruzafa Hotel
      { lat: 39.3800, lng: -0.3400 }, // Albufera
      { lat: 39.4812, lng: -0.3228 }  // Casa Carmela
    ]
  },
  "vielha": {
    center: { lat: 42.7011, lng: 0.7891 },
    zoom: 11,
    markers: [
      { name: "Cascada Saut deth Pish", lat: 42.7844, lng: 0.8123, type: "sight" },
      { name: "Baqueira (Estación)", lat: 42.6983, lng: 0.9328, type: "sight" },
      { name: "Artíes (Románico)", lat: 42.6984, lng: 0.8711, type: "sight" },
      { name: "Hotel Boutique Val de Neu", lat: 42.6990, lng: 0.9300, type: "hotel" },
      { name: "Eth Restill (Restaurante)", lat: 42.7015, lng: 0.7885, type: "food" }
    ],
    route: [
      { lat: 42.7844, lng: 0.8123 }, // Saut deth Pish
      { lat: 42.7015, lng: 0.7885 }, // Vielha Eth Restill
      { lat: 42.6984, lng: 0.8711 }, // Artíes
      { lat: 42.6990, lng: 0.9300 }  // Val de Neu
    ]
  }
};

export default function LeisureView({ preferences, onBookHotel }: LeisureViewProps) {
  const [destination, setDestination] = useState("Asturias");
  const [budget, setBudget] = useState(preferences.budget);
  const [loading, setLoading] = useState(false);
  const [activePresetKey, setActivePresetKey] = useState<string>("asturias");
  
  const [tripResult, setTripResult] = useState<TripOption | null>({
    title: "Escapada Natural a Asturias",
    slogan: "Bosques brumosos y delicias tradicionales sin gluten",
    flightPrice: "Tren de alta velocidad Alvia (Ida y Vuelta): ~85€",
    hotelOption: "Casona de la Montaña (Gijón) - 75€/noche",
    locations: ["Llanes", "Lagos de Covadonga", "Cudillero"],
    thingsToSee: ["Santuario de Covadonga", "Playa de Torimbia", "Ruta de los Lagos"],
    placesToEat: ["Sidrería El Requexu (Menú " + preferences.diet + " certificado)", "Restaurante La Huertona (Sidras y pescados gourmet)"],
    routeOverview: "Mañana: Salida temprana en Alvia. Tarde: Cudillero. Día 2: Lagos de Covadonga evitando horas punta, comiendo sidrería tradicional."
  });

  const [dateOfTrip, setDateOfTrip] = useState("2026-06-15");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Google Maps state variables
  const [gMapsLoaded, setGMapsLoaded] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapInstanceRef = useRef<any>(null);
  const markersArrayRef = useRef<any[]>([]);
  const polylineRef = useRef<any>(null);

  // Dynamic Google Maps Script loader
  useEffect(() => {
    const key = preferences.googleMapsApiKey;
    if (!key || key.trim() === "") {
      setGMapsLoaded(false);
      return;
    }

    if ((window as any).google && (window as any).google.maps) {
      setGMapsLoaded(true);
      return;
    }

    const scriptId = "google-maps-script";
    const existingScript = document.getElementById(scriptId);
    if (!existingScript) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => setGMapsLoaded(true);
      document.head.appendChild(script);
    } else {
      setGMapsLoaded(true);
    }
  }, [preferences.googleMapsApiKey]);

  // Google Maps Instance initialization and updates
  useEffect(() => {
    if (!gMapsLoaded || !mapRef.current || !(window as any).google) return;

    const google = (window as any).google;
    const getawayData = GETAWAYS_COORDS[activePresetKey as keyof typeof GETAWAYS_COORDS] || GETAWAYS_COORDS.asturias;

    // Create Map
    if (!googleMapInstanceRef.current) {
      googleMapInstanceRef.current = new google.maps.Map(mapRef.current, {
        center: getawayData.center,
        zoom: getawayData.zoom,
        styles: [
          { "featureType": "water", "stylers": [{ "color": "#e3f2fd" }] },
          { "featureType": "landscape", "stylers": [{ "color": "#f5f5f5" }] },
          { "featureType": "road", "stylers": [{ "color": "#ffffff" }, { "weight": 1.5 }] },
          { "featureType": "poi", "stylers": [{ "visibility": "off" }] }
        ],
        disableDefaultUI: true,
        zoomControl: true
      });
    } else {
      googleMapInstanceRef.current.setCenter(getawayData.center);
      googleMapInstanceRef.current.setZoom(getawayData.zoom);
    }

    // Clean previous markers
    markersArrayRef.current.forEach(m => m.setMap(null));
    markersArrayRef.current = [];

    // Clean previous polyline
    if (polylineRef.current) {
      polylineRef.current.setMap(null);
    }

    // Drop new markers
    getawayData.markers.forEach((marker) => {
      let color = "#3b82f6"; // sight (blue)
      if (marker.type === "hotel") color = "#ec4899"; // pink
      if (marker.type === "food") color = "#f59e0b"; // yellow

      const gMarker = new google.maps.Marker({
        position: { lat: marker.lat, lng: marker.lng },
        map: googleMapInstanceRef.current,
        title: marker.name,
        animation: google.maps.Animation.DROP,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 7,
          fillColor: color,
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 2
        }
      });

      // Info window
      const infowindow = new google.maps.InfoWindow({
        content: `<div style="font-family: sans-serif; padding: 6px; text-align: left;">
          <h4 style="margin: 0; font-size: 11px; font-weight: 800; color: #1e293b; text-transform: uppercase;">${marker.name}</h4>
          <span style="font-size: 9px; color: #64748b; font-weight: 600;">Categoria: ${marker.type.toUpperCase()}</span>
        </div>`
      });

      gMarker.addListener("click", () => {
        infowindow.open(googleMapInstanceRef.current, gMarker);
      });

      markersArrayRef.current.push(gMarker);
    });

    // Draw route path connection polyline
    polylineRef.current = new google.maps.Polyline({
      path: getawayData.route,
      geodesic: true,
      strokeColor: "#5d4dbc",
      strokeOpacity: 0.8,
      strokeWeight: 4,
      map: googleMapInstanceRef.current
    });

  }, [gMapsLoaded, activePresetKey]);

  const handleSearchTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setBookingSuccess(false);

    // Adapt preset key based on search query
    const query = destination.toLowerCase();
    let key = "asturias";
    if (query.includes("valencia")) key = "valencia";
    else if (query.includes("vielha") || query.includes("aran") || query.includes("pirineo")) key = "vielha";
    
    setActivePresetKey(key);

    try {
      const response = await fetch("/api/travel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination,
          budget,
          prefDiet: preferences.diet
        })
      });

      const resJson = await response.json();
      if (resJson.success && resJson.data) {
        setTripResult(resJson.data);
      }
    } catch (err) {
      console.error("Katia: error planning vacation offline. Using rules.", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddHotelToCalendar = () => {
    if (!tripResult) return;
    onBookHotel({
      title: `Escapada: ${tripResult.title}`,
      date: dateOfTrip,
      startTime: "12:00",
      endTime: "14:00",
      description: `Estancia en: ${tripResult.hotelOption}. Lugares a ver: ${tripResult.thingsToSee[0] || "Lagos"}.`
    });
    setBookingSuccess(true);
    setTimeout(() => setBookingSuccess(false), 4000);
  };

  const selectPreset = (key: string, destName: string, maxBudget: number) => {
    setActivePresetKey(key);
    setDestination(destName);
    setBudget(maxBudget);
    
    // Simulate dynamic search loading for presets
    setLoading(true);
    setTimeout(async () => {
      try {
        const response = await fetch("/api/travel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            destination: destName,
            budget: maxBudget,
            prefDiet: preferences.diet
          })
        });
        const resJson = await response.json();
        if (resJson.success && resJson.data) {
          setTripResult(resJson.data);
        }
      } catch (err) {
        console.error("Preset load fail", err);
      } finally {
        setLoading(false);
      }
    }, 400);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in font-sans" id="leisure-tab-container">
      
      {/* Left Column: Form and Active trip suggestions (7 columns) */}
      <section className="lg:col-span-7 space-y-6 flex flex-col justify-between" id="leisure-search-panel">
        
        {/* Search header Form */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm text-left">
          <h3 className="font-display text-xl font-bold text-dark-slate mb-1">Planificador de Ocio y Viajes</h3>
          <p className="text-xs text-muted-grey mb-4">Pregúntame adónde te apetece ir y compararé precios adaptados a tu bolsillo.</p>

          <form onSubmit={handleSearchTrip} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-muted-grey uppercase mb-1">¿A dónde te apetece ir?</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary text-dark-slate font-semibold pl-8"
                    placeholder="Asturias, Valencia, Vielha..."
                    required
                  />
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-2.5 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-muted-grey uppercase mb-1">Presupuesto Máximo (€)</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={budget}
                    onChange={(e) => setBudget(parseInt(e.target.value) || 200)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary text-dark-slate font-semibold pl-8"
                    placeholder="Presupuesto"
                    required
                  />
                  <span className="text-slate-400 absolute left-3 top-3 font-bold text-xs">€</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="text-[10px] font-semibold text-secondary flex items-center gap-1 bg-secondary-light/20 px-2.5 py-1 rounded">
                <UtensilsCrossed className="w-3 h-3" /> Filtro Alimentario: {preferences.diet}
              </span>
              <button 
                type="submit"
                id="btn-search-leisure"
                disabled={loading}
                className="px-5 py-2.5 bg-primary hover:bg-primary-hover disabled:bg-slate-300 text-white font-bold rounded-xl active:scale-95 transition-all text-xs flex items-center gap-1.5"
              >
                {loading ? (
                  <span>Comparando Precios...</span>
                ) : (
                  <>
                    <Search className="w-3.5 h-3.5" />
                    <span>Planificar Escapada</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Dynamic Results block */}
        {tripResult && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm flex-1 flex flex-col justify-between" id="travel-result-card">
            <div>
              <div className="flex justify-between items-start border-b border-slate-100 pb-4 mb-4">
                <div className="text-left">
                  <h4 className="font-display text-2xl font-black text-dark-slate flex items-center gap-2">
                    {tripResult.title}
                    <Sparkles className="w-5 h-5 text-secondary animate-pulse" />
                  </h4>
                  <p className="text-xs text-muted-grey italic mt-0.5">{tripResult.slogan}</p>
                </div>
                <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 font-display">
                  Precio Óptimo
                </span>
              </div>

              {/* Transit pricing details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                
                <div className="p-4 bg-slate-50 rounded-xl flex gap-3 text-left">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <Train className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-[10px] uppercase font-bold text-muted-grey">Transporte Comparado</h5>
                    <p className="text-xs font-bold text-dark-slate mt-0.5 leading-relaxed">{tripResult.flightPrice}</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl flex gap-3 text-left">
                  <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary shrink-0">
                    <Hotel className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-[10px] uppercase font-bold text-muted-grey">Alojamiento Recomendado</h5>
                    <p className="text-xs font-bold text-dark-slate mt-0.5 leading-relaxed">{tripResult.hotelOption}</p>
                  </div>
                </div>

              </div>

              {/* Itinerary details */}
              <div className="space-y-4 text-left">
                <div>
                  <h5 className="text-xs font-bold text-dark-slate flex items-center gap-1.5 uppercase tracking-wider mb-2">
                    <MapPin className="w-4 h-4 text-red-500" />
                    Puntos de Interés / Rutas Excursión
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {tripResult.locations.map((loc, idx) => (
                      <span key={idx} className="text-xs font-medium px-3 py-1 bg-primary-light text-primary rounded-full">
                        {loc}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="text-xs font-bold text-dark-slate flex items-center gap-1.5 uppercase tracking-wider mb-2">
                    <UtensilsCrossed className="w-4 h-4 text-amber-600" />
                    Restaurantes Recomendados ({preferences.diet})
                  </h5>
                  <ul className="space-y-1.5 list-disc pl-5">
                    {tripResult.placesToEat.map((rest, idx) => (
                      <li key={idx} className="text-xs text-muted-grey font-semibold">
                        {rest}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-slate-50/70 border border-slate-100 rounded-xl">
                  <h5 className="text-xs font-bold text-dark-slate uppercase tracking-wider mb-1">Itinerario y Logística Optimizado</h5>
                  <p className="text-xs text-muted-grey leading-relaxed">{tripResult.routeOverview}</p>
                </div>
              </div>
            </div>

            {/* In-app action to sync booking to calendar */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap gap-4 items-center justify-between">
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-dark-slate">Fecha de Salida:</label>
                <input 
                  type="date"
                  value={dateOfTrip}
                  onChange={(e) => setDateOfTrip(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold font-mono text-dark-slate"
                />
              </div>

              <button 
                id="btn-add-hotel-calendar"
                onClick={handleAddHotelToCalendar}
                className="px-5 py-2 bg-secondary hover:bg-secondary/90 text-white rounded-xl text-xs font-bold active:scale-95 transition-all shadow-md"
              >
                Inyectar Viaje en Calendario Katia
              </button>
            </div>
            {bookingSuccess && (
              <div className="mt-3 p-3 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl text-xs font-extrabold text-center">
                ✓ ¡Itinerario inyectado con éxito! Revisa tu pestaña de Calendario.
              </div>
            )}
          </div>
        )}

      </section>

      {/* Right Column: Beautiful Interactive Map & Presets (5 columns) */}
      <aside className="lg:col-span-5 space-y-6" id="leisure-static-cards">
        
        {/* Interactive Google Map roadtrip view */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm text-left space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-display font-extrabold text-sm text-dark-slate flex items-center gap-1.5">
              <Navigation className="w-4 h-4 text-primary animate-pulse" />
              <span>Mapa de Ruta Katia</span>
            </h4>
            <div className="text-[8px] bg-slate-100 border border-slate-200 px-2 py-0.5 rounded font-mono font-bold tracking-wider text-muted-grey">
              {gMapsLoaded ? "Real Google Map" : "Simulado local"}
            </div>
          </div>
          
          <div className="relative border border-slate-200 rounded-2xl overflow-hidden min-h-[220px] bg-[#e3f2fd]">
            {gMapsLoaded ? (
              <div ref={mapRef} className="absolute inset-0 w-full h-full z-10" />
            ) : (
              // Premium vector-designed fallback roadmap representation
              <div className="absolute inset-0 w-full h-full bg-[#f4f3f0] flex flex-col justify-between p-4 z-0">
                <svg className="w-full h-full min-h-[140px]" viewBox="0 0 300 160">
                  {/* Water bodies */}
                  <rect x="0" y="0" width="300" height="20" fill="#bae6fd" opacity="0.6" rx="4" />
                  <text x="10" y="12" fill="#0369a1" fontSize="6" fontWeight="bold">Mar Cantábrico / Bahía de Valencia</text>

                  {/* Curvy Scenic Road Paths connecting points */}
                  {activePresetKey === "asturias" && (
                    <>
                      <path d="M 40,110 Q 110,80 150,90 T 260,110" fill="none" stroke="#e2e8f0" strokeWidth="12" strokeLinecap="round" />
                      <path d="M 40,110 Q 110,80 150,90 T 260,110" fill="none" stroke="#cbd5e1" strokeWidth="8" strokeLinecap="round" />
                      <path d="M 40,110 Q 110,80 150,90 T 260,110" fill="none" stroke="#5d4dbc" strokeWidth="3.5" strokeDasharray="5,4" strokeLinecap="round" />
                      
                      {/* Place tags */}
                      <g transform="translate(40,110)">
                        <circle cx="0" cy="0" r="4" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
                        <text x="0" y="-8" fill="#334155" fontSize="7" fontWeight="black" textAnchor="middle">Cudillero</text>
                      </g>
                      <g transform="translate(150,90)">
                        <circle cx="0" cy="0" r="4" fill="#ec4899" stroke="#fff" strokeWidth="1.5" />
                        <text x="0" y="-8" fill="#334155" fontSize="7" fontWeight="black" textAnchor="middle">Gijón Alojamiento</text>
                      </g>
                      <g transform="translate(260,110)">
                        <circle cx="0" cy="0" r="4" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
                        <text x="0" y="-8" fill="#334155" fontSize="7" fontWeight="black" textAnchor="middle">Covadonga</text>
                      </g>
                    </>
                  )}

                  {activePresetKey === "valencia" && (
                    <>
                      <path d="M 60,60 L 150,110 L 240,60" fill="none" stroke="#e2e8f0" strokeWidth="12" strokeLinecap="round" />
                      <path d="M 60,60 L 150,110 L 240,60" fill="none" stroke="#cbd5e1" strokeWidth="8" strokeLinecap="round" />
                      <path d="M 60,60 L 150,110 L 240,60" fill="none" stroke="#5d4dbc" strokeWidth="3.5" strokeDasharray="5,4" strokeLinecap="round" />

                      <g transform="translate(60,60)">
                        <circle cx="0" cy="0" r="4" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
                        <text x="0" y="-8" fill="#334155" fontSize="7" fontWeight="black" textAnchor="middle">El Carmen</text>
                      </g>
                      <g transform="translate(150,110)">
                        <circle cx="0" cy="0" r="4" fill="#ec4899" stroke="#fff" strokeWidth="1.5" />
                        <text x="0" y="14" fill="#334155" fontSize="7" fontWeight="black" textAnchor="middle">Ruzafa Hotel</text>
                      </g>
                      <g transform="translate(240,60)">
                        <circle cx="0" cy="0" r="4" fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />
                        <text x="0" y="-8" fill="#334155" fontSize="7" fontWeight="black" textAnchor="middle">La Albufera</text>
                      </g>
                    </>
                  )}

                  {activePresetKey === "vielha" && (
                    <>
                      <path d="M 50,70 Q 150,130 250,70" fill="none" stroke="#e2e8f0" strokeWidth="12" strokeLinecap="round" />
                      <path d="M 50,70 Q 150,130 250,70" fill="none" stroke="#cbd5e1" strokeWidth="8" strokeLinecap="round" />
                      <path d="M 50,70 Q 150,130 250,70" fill="none" stroke="#5d4dbc" strokeWidth="3.5" strokeDasharray="5,4" strokeLinecap="round" />

                      <g transform="translate(50,70)">
                        <circle cx="0" cy="0" r="4" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
                        <text x="0" y="-8" fill="#334155" fontSize="7" fontWeight="black" textAnchor="middle">Saut deth Pish</text>
                      </g>
                      <g transform="translate(150,97)">
                        <circle cx="0" cy="0" r="4" fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />
                        <text x="0" y="14" fill="#334155" fontSize="7" fontWeight="black" textAnchor="middle">Artíes</text>
                      </g>
                      <g transform="translate(250,70)">
                        <circle cx="0" cy="0" r="4" fill="#ec4899" stroke="#fff" strokeWidth="1.5" />
                        <text x="0" y="-8" fill="#334155" fontSize="7" fontWeight="black" textAnchor="middle">Baqueira Hotel</text>
                      </g>
                    </>
                  )}

                </svg>
                
                <div className="z-10 bg-white/80 backdrop-blur-sm border border-slate-200/50 p-2 rounded-xl text-left shadow-sm flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                  <p className="text-[9px] text-dark-slate font-bold uppercase tracking-wider">
                    {activePresetKey === "asturias" && "Ruta costera y de alta montaña de Covadonga"}
                    {activePresetKey === "valencia" && "Paseo por el Turia, Ruzafa y El Saler"}
                    {activePresetKey === "vielha" && "Valle de Aran: Vielha y iglesias medievales"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Weather Forecast Card for Asturias / Trip */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm space-y-4">
          <div className="flex justify-between items-start">
            <div className="text-left">
              <h4 className="font-display font-extrabold text-sm text-dark-slate">Pronóstico Climático Escapada</h4>
              <p className="text-xs text-muted-grey mt-0.5">Basado en tu salida programada</p>
            </div>
            <CloudSun className="w-10 h-10 text-sky-500" />
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div className="p-2 bg-slate-50 rounded-lg text-center">
              <p className="text-[8px] font-bold text-muted-grey uppercase">Vie</p>
              <h4 className="text-xs font-extrabold mt-1">21°C</h4>
              <span className="text-[8px] text-amber-600 font-semibold uppercase">Parc.</span>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg text-center">
              <p className="text-[8px] font-bold text-muted-grey uppercase">Sáb</p>
              <h4 className="text-xs font-extrabold mt-1">24°C</h4>
              <span className="text-[8px] text-emerald-600 font-semibold uppercase">Sol</span>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg text-center">
              <p className="text-[8px] font-bold text-muted-grey uppercase">Dom</p>
              <h4 className="text-xs font-extrabold mt-1">23°C</h4>
              <span className="text-[8px] text-emerald-600 font-semibold uppercase">Sol</span>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg text-center animate-pulse">
              <p className="text-[8px] font-bold text-muted-grey uppercase">Lun</p>
              <h4 className="text-xs font-extrabold mt-1">19°C</h4>
              <span className="text-[8px] text-blue-600 font-semibold uppercase">Lluvia</span>
            </div>
          </div>
          <p className="text-[10px] text-muted-grey italic text-left">
            *Katia aconseja realizar las excursiones de senderismo el **Sábado por la mañana** para aprovechar el pico de sol sin nubosidad.
          </p>
        </div>

        {/* Travel presets shortcut layout */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/50 shadow-sm text-left">
          <h4 className="font-display font-extrabold text-sm mb-4">Mis Destinos Guardados</h4>
          
          <div className="space-y-3">
            <div 
              onClick={() => selectPreset("asturias", "Asturias", 250)}
              className={`p-3.5 rounded-xl border cursor-pointer flex items-center justify-between transition-all ${
                activePresetKey === "asturias" 
                  ? "bg-primary-light/30 border-primary" 
                  : "bg-slate-50 border-slate-100 hover:border-primary/20"
              }`}
            >
              <div>
                <h5 className="text-xs font-bold text-dark-slate">Lagos de Covadonga / Asturias</h5>
                <p className="text-[10px] text-muted-grey mt-0.5">Vacaciones de aire libre y montaña</p>
              </div>
              <Compass className={`w-4 h-4 ${activePresetKey === "asturias" ? "text-primary animate-spin" : "text-slate-400"}`} />
            </div>

            <div 
              onClick={() => selectPreset("vielha", "Vielha", 400)}
              className={`p-3.5 rounded-xl border cursor-pointer flex items-center justify-between transition-all ${
                activePresetKey === "vielha" 
                  ? "bg-primary-light/30 border-primary" 
                  : "bg-slate-50 border-slate-100 hover:border-primary/20"
              }`}
            >
              <div>
                <h5 className="text-xs font-bold text-dark-slate">Val d'Aran / Pirineos</h5>
                <p className="text-[10px] text-muted-grey mt-0.5">Ruta de iglesias románicas y nieve</p>
              </div>
              <Compass className={`w-4 h-4 ${activePresetKey === "vielha" ? "text-primary animate-spin" : "text-slate-400"}`} />
            </div>

            <div 
              onClick={() => selectPreset("valencia", "Valencia", 150)}
              className={`p-3.5 rounded-xl border cursor-pointer flex items-center justify-between transition-all ${
                activePresetKey === "valencia" 
                  ? "bg-primary-light/30 border-primary" 
                  : "bg-slate-50 border-slate-100 hover:border-primary/20"
              }`}
            >
              <div>
                <h5 className="text-xs font-bold text-dark-slate">Albufera y El Saler / Valencia</h5>
                <p className="text-[10px] text-muted-grey mt-0.5">Paseos en bici y arroces a leña</p>
              </div>
              <Compass className={`w-4 h-4 ${activePresetKey === "valencia" ? "text-primary animate-spin" : "text-slate-400"}`} />
            </div>
          </div>
        </div>

      </aside>

    </div>
  );
}
