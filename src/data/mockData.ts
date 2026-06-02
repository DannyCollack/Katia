import { CalendarEvent, GroceryItem, Task, Note, TripOption, UserPreferences } from "../types";

export const defaultPreferences: UserPreferences = {
  name: "Sofía",
  diet: "Celíaca (Sin Gluten)",
  budget: 350,
  homeLocation: "Valencia, España",
  offlineMode: false,
  activeSupermarket: "Consum",
  googleMapsApiKey: ""
};

export const initialEvents: CalendarEvent[] = [
  {
    id: "1",
    title: "Reunión de Diseño con David",
    startTime: "09:00",
    endTime: "10:00",
    category: "Work",
    managedByKatia: false,
    date: "2026-06-02",
    description: "Revisar los specs del Digital Companion 'Katia UI' y pulido de estilos."
  },
  {
    id: "2",
    title: "Consulta Médica",
    startTime: "10:00",
    endTime: "11:30",
    category: "Medical",
    managedByKatia: false,
    date: "2026-06-02",
    description: "Clínica San Marcos - Doctor Ortiz. Habitación 402."
  },
  {
    id: "3",
    title: "Sesión Enfoque: UI Polish",
    startTime: "11:30",
    endTime: "13:30",
    category: "Deep Work",
    managedByKatia: true,
    date: "2026-06-02",
    description: "Bloque de tiempo coordinado automáticamente por Katia para pulir tipografía Geist e Inter."
  },
  {
    id: "4",
    title: "Presentación de Cliente",
    startTime: "14:00",
    endTime: "15:00",
    category: "Work",
    managedByKatia: false,
    date: "2026-06-02",
    description: "Revisión técnica de la arquitectura de la app con el equipo de control."
  }
];

export const initialTasks: Task[] = [
  {
    id: "t1",
    title: "Llamar a David sobre el fin de semana",
    description: "Coordinar hora de salida del tren de alta velocidad del viaje del viernes.",
    completed: false,
    priority: "Medium",
    category: "Personal",
    date: "2026-06-02",
    smartContext: "Enlace telefónico rápido"
  },
  {
    id: "t2",
    title: "Comprar yogures griegos naturales en Consum",
    description: "Exclusivo de Consum: Yogures estilo búlgaro con base de frutas nativas. Katia recordará al entrar.",
    completed: false,
    priority: "High",
    category: "Shopping",
    date: "2026-06-02",
    smartContext: "Ubicación: En Consum"
  },
  {
    id: "t3",
    title: "Plan de Rutas de Entrega Optimizado",
    description: "Sincronizar el GPS de la ruta para recoger la compra y optimizar el consumo de batería del coche.",
    completed: true,
    priority: "Low",
    category: "Work",
    date: "2026-06-02",
    smartContext: "Katia GPS System"
  },
  {
    id: "t4",
    title: "Revisar borrador de viaje en Asturias",
    description: "Acoplar los restaurantes aptos para celíacos que recomendó Katia.",
    completed: false,
    priority: "High",
    category: "Work",
    date: "2026-06-03",
    smartContext: "Planificador de Ocio"
  }
];

export const initialNotes: Note[] = [
  {
    id: "n1",
    title: "Minuta de Reunión: Katia E2EE",
    content: "Hemos implementado cifrado de extremo a extremo (E2EE) real del lado de la interfaz. La contraseña maestra para descifrar notas sensibles de la compra o viajes es 'KatiaSecure2026'. Todo se almacena localmente y viaja en formato hexadecimal.",
    cipherContent: "", // Will be encrypted on mount
    date: "2026-06-02",
    encrypted: true,
    summary: "Configuración local de criptografía maestra en frontend.",
    tags: ["Privacidad", "Seguridad"]
  },
  {
    id: "n2",
    title: "Transcripción de Voz: Plan de Compra",
    content: "Transcripción automática: Acuérdate de comprar las galletas de chocolate sin gluten exclusivas de Mercadona y el queso maduro de cabra. Además, optimizar la ruta de entrega pasando por la calle colindante para esquivar las obras a partir de las 5 de la tarde.",
    cipherContent: "",
    date: "2026-06-01",
    encrypted: false,
    summary: "Notas extraídas de conversación de voz espontánea en camino.",
    transcribed: true,
    hasAudio: true,
    audioDuration: "0:42",
    tags: ["Voz", "Supermercado"]
  },
  {
    id: "n3",
    title: "Idea para Ruta Ciclista Valencia",
    content: "Ruta desde el Parque de Cabecera, pasando por la Albufera, llegando hasta el Saler. El mejor restaurante para parar es Casa Carmela (tienen paella apta sin gluten a leña si se encarga antes). Presupuesto aproximado: 35€ por persona.",
    cipherContent: "",
    date: "2026-05-30",
    encrypted: false,
    summary: "Excursionismo cicloturista de fin de semana.",
    tags: ["Ocio", "Deporte"]
  }
];

export const supermarketExclusives: GroceryItem[] = [
  // Consum Exclusivos
  {
    id: "g1",
    name: "Yogures Griegos Cremosos de la Casa",
    category: "Dairy",
    supermarket: "Consum",
    exclusive: true,
    price: 2.10,
    quantity: "Paquete de 4",
    checked: false,
    icon: "shopping_cart"
  },
  {
    id: "g2",
    name: "Sidra Dulce Artesanal Asturiana",
    category: "Pantry",
    supermarket: "Consum",
    exclusive: true,
    price: 1.90,
    quantity: "Botella 750ml",
    checked: false,
    icon: "liquor"
  },
  // Mercadona Exclusivos
  {
    id: "g3",
    name: "Hummus de Garbanzos con Receta Especial Casera",
    category: "Fresh",
    supermarket: "Mercadona",
    exclusive: true,
    price: 1.45,
    quantity: "Tarrina 240g",
    checked: false,
    icon: "nutrition"
  },
  {
    id: "g4",
    name: "Mochi Helado de Pistacho Tradicional",
    category: "Dairy",
    supermarket: "Mercadona",
    exclusive: true,
    price: 2.80,
    quantity: "Caja de 6 unidades",
    checked: false,
    icon: "icecream"
  },
  // Lidl Exclusivos
  {
    id: "g5",
    name: "Queso Curado de oveja premiado internacionalmente",
    category: "Dairy",
    supermarket: "Lidl",
    exclusive: true,
    price: 3.40,
    quantity: "Cuña 250g",
    checked: false,
    icon: "restaurant"
  },
  {
    id: "g6",
    name: "Pan Alemán integral de Centeno Puro",
    category: "Pantry",
    supermarket: "Lidl",
    exclusive: true,
    price: 1.65,
    quantity: "Hogaza 500g",
    checked: false,
    icon: "bakery_dining"
  },
  // El Corte Inglés Exclusivos
  {
    id: "g7",
    name: "Café de Especialidad Gourmet Kanya",
    category: "Pantry",
    supermarket: "El Corte Inglés",
    exclusive: true,
    price: 6.90,
    quantity: "Paquete 250g molido",
    checked: false,
    icon: "coffee"
  },
  // Non-exclusive standard staples
  {
    id: "g8",
    name: "Pasta de Trigo Sarraceno (Sin Gluten)",
    category: "Pantry",
    supermarket: "Consum",
    exclusive: false,
    price: 1.85,
    quantity: "Paquete 500g",
    checked: false,
    icon: "soup_kitchen"
  },
  {
    id: "g9",
    name: "Aguacates Orgánicos de la Huerta de Gandía",
    category: "Fresh",
    supermarket: "Consum",
    exclusive: false,
    price: 3.45,
    quantity: "Malla de 3 unidades",
    checked: false,
    icon: "eco"
  }
];

export const travelPresets: TripOption[] = [
  {
    title: "Retiro Silencioso en los Lagos de Covadonga",
    slogan: "Un escape hacia las nubes y el aire puro asturiano.",
    flightPrice: "Tren directo AVE + Alvia: €85 ida y vuelta",
    hotelOption: "Apartahotel rústico 'Verde Pradera' - €75/noche",
    locations: ["Llanes", "Cangas de Onís", "Lagos de Covadonga"],
    thingsToSee: ["Santuario de Covadonga", "Playa de Torimbia", "Ruta del Desfiladero de las Xanas"],
    placesToEat: ["Sidrería El Requexu (Carta Celíaca certificada)", "Casa Marcial (Doble estrella, menús especiales bajo petición)"],
    routeOverview: "Recogida de víveres en el Consum de camino (Sidras y quesos recomendados). El GPS calculará la ruta más eficiente de entrega si sincronizas la recogida con Google Calendar, ahorrando un 18% de tiempo de conducción."
  },
  {
    title: "Ojai Highlands Minimalist Getaway",
    slogan: "A serene retreat into silence, soft mist, and nature's geometry.",
    flightPrice: "Vuelo directo regional: €120 ida y vuelta",
    hotelOption: "Secluded Minimalist Villa - €130/noche",
    locations: ["Ojai Highlands", "Carmel-by-the-Sea", "Lake Arrowhead"],
    thingsToSee: ["Meditation Gardens", "Coastal Art Walk", "Local Farmer's Market"],
    placesToEat: ["The Hearth (100% Organic & GF options)", "Little Bakery Cafe (Gluten Free pastries available)"],
    routeOverview: "Perfect Sunday morning route to avoid peak hours. We sync EV chargers schedule flawlessly."
  },
  {
    title: "Ruta del Pirineo en Val d'Aran",
    slogan: "Valles alpinos e iglesias románicas de ensueño.",
    flightPrice: "Coche híbrido Valencia-Pirineos: ~45€ combustible",
    hotelOption: "Hotel Boutique Val de Neu - €95/noche",
    locations: ["Vielha", "Baqueira", "Artíes"],
    thingsToSee: ["Iglésia de Sant Climent de Taüll", "Cascada de Saut deth Pish", "Banhs de Tredòs"],
    placesToEat: ["Eth Restill (Opciones típicas montañesas sin gluten)", "Borda Lobato (Brasas tradicionales)"],
    routeOverview: "Planificación de fin de semana con excelente pronóstico de clima. Ruta por carreteras de puerto optimizada para conducción eléctrica."
  }
];
