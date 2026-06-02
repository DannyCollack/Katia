export type Priority = "High" | "Medium" | "Low";

export interface UserPreferences {
  name: string;
  diet: string;
  budget: number;
  homeLocation: string;
  offlineMode: boolean;
  activeSupermarket: string;
  googleMapsApiKey: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  category: "Fresh" | "Pantry" | "Household" | "Dairy" | "Other";
  supermarket: "Consum" | "Mercadona" | "Lidl" | "El Corte Inglés";
  exclusive: boolean;
  price: number;
  quantity: string;
  checked: boolean;
  icon: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  category: "General" | "Work" | "Personal" | "Shopping";
  date: string;
  smartContext?: string;
  isDrafted?: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  cipherContent: string;
  date: string;
  encrypted: boolean;
  summary?: string;
  transcribed?: boolean;
  hasAudio?: boolean;
  audioDuration?: string;
  tags?: string[];
}

export interface TripOption {
  title: string;
  slogan: string;
  flightPrice: string;
  hotelOption: string;
  locations: string[];
  thingsToSee: string[];
  placesToEat: string[];
  routeOverview: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  category: "Work" | "Personal" | "Medical" | "Holiday" | "Deep Work";
  managedByKatia: boolean;
  date: string; // YYYY-MM-DD
  description?: string;
}
