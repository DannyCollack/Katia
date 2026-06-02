import React from "react";
import { 
  LayoutDashboard, 
  Calendar, 
  BrainCircuit, 
  ShoppingCart, 
  Compass, 
  Settings, 
  Plus, 
  Lightbulb, 
  Mic
} from "lucide-react";
import { UserPreferences } from "../types";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  preferences: UserPreferences;
  onOpenQuickRequest?: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, preferences, onOpenQuickRequest }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "calendar", label: "Calendario", icon: Calendar },
    { id: "memory", label: "Memoria E2EE", icon: BrainCircuit },
    { id: "shopping", label: "Lista de compra", icon: ShoppingCart },
    { id: "leisure", label: "Ocio y Escapadas", icon: Compass },
    { id: "settings", label: "Configuración", icon: Settings },
  ];

  return (
    <aside 
      id="side-bar"
      className="w-64 bg-[#0f121d] border-r border-slate-800 flex flex-col p-6 h-screen fixed left-0 top-0 z-30 transition-all duration-300 hidden md:flex font-sans"
    >
      {/* Brand Header */}
      <div className="flex items-center gap-3 mb-8 px-1">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
          <span className="text-white font-bold text-lg font-display">K</span>
        </div>
        <div className="flex flex-col">
          <h1 className="font-display text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 leading-none">Katia</h1>
          <span className="text-[10px] text-indigo-400 font-semibold tracking-wider uppercase mt-1">Compañera IA</span>
        </div>
      </div>

      {/* Navigation Options */}
      <nav className="flex-1 space-y-1.5" id="sidebar-navigation">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm active:scale-98 ${
                isActive 
                  ? "bg-primary/10 text-primary font-semibold" 
                  : "text-muted-grey hover:bg-slate-50 hover:text-dark-slate"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-primary" : "text-muted-grey"}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Pro Tip Card */}
      <div className="mt-auto bg-indigo-950/20 border border-indigo-500/20 p-4 rounded-2xl shadow-inner" id="sidebar-pro-tip">
        <div className="flex items-center gap-2 mb-1.5 text-indigo-400">
          <Lightbulb className="w-4 h-4 shrink-0 text-indigo-400" />
          <span className="font-bold text-xs uppercase tracking-wider text-indigo-300">Katia Tip</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed font-normal">
          Como estás en <span className="font-semibold text-indigo-400">{preferences.activeSupermarket}</span>, añadiré los artículos exclusivos a tu lista para que no los olvides hoy.
        </p>
      </div>

      {/* Quick Request Button */}
      <button 
        id="btn-sidebar-request"
        onClick={onOpenQuickRequest}
        className="mt-4 w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-600/20 active:scale-95 transition-all text-sm flex items-center justify-center gap-2"
      >
        <Mic className="w-4 h-4 text-white" />
        <span>Iniciar Petición</span>
      </button>
    </aside>
  );
}
