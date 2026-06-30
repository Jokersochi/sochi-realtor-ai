import React, { useState, useRef } from 'react';
import { flushSync } from 'react-dom';
import { 
  Building2, 
  Users, 
  MessageSquare, 
  LayoutDashboard, 
  Plus,
  Search,
  Bell,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Components (to be created)
import Dashboard from './components/Dashboard';
import AgentsList from './components/AgentsList';
import PropertiesList from './components/PropertiesList';
import ChatsList from './components/ChatsList';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type View = 'dashboard' | 'agents' | 'properties' | 'chats';

export default function App() {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const mainContentRef = useRef<HTMLDivElement>(null);

  const navigateToView = (view: View) => {
    const update = () => {
      flushSync(() => setActiveView(view));
    };

    const routeFocusToHeading = () => {
      const heading = mainContentRef.current?.querySelector('h1');
      if (heading instanceof HTMLElement) {
        heading.tabIndex = -1;
        heading.focus();
      }
    };

    if (!document.startViewTransition) {
      update();
      routeFocusToHeading();
      return;
    }

    const transition = document.startViewTransition(update);
    transition.finished.finally(routeFocusToHeading);
  };

  const navItems = [
    { id: 'dashboard', label: 'Панель управления', icon: LayoutDashboard },
    { id: 'agents', label: 'ИИ-Агенты', icon: Users },
    { id: 'properties', label: 'Объекты', icon: Building2 },
    { id: 'chats', label: 'Переговоры', icon: MessageSquare },
  ];

  return (
    <div className="flex h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans overflow-hidden">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-white border-r border-[#E5E7EB] flex flex-col z-50"
      >
        <div className="p-6 flex items-center gap-3 border-b border-[#F3F4F6]">
          <div className="w-10 h-10 bg-[#0052FF] rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <Building2 size={24} />
          </div>
          {isSidebarOpen && (
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-bold text-xl tracking-tight"
            >
              SochiAI
            </motion.span>
          )}
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigateToView(item.id as View)}
              className={cn(
                "w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-200 group",
                activeView === item.id 
                  ? "bg-[#0052FF] text-white shadow-md shadow-blue-100" 
                  : "text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#1A1A1A]"
              )}
            >
              <item.icon size={22} className={cn(activeView === item.id ? "text-white" : "text-[#9CA3AF] group-hover:text-[#1A1A1A]")} />
              {isSidebarOpen && <span className="font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-[#F3F4F6]">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center gap-4 p-3 text-[#6B7280] hover:bg-[#F3F4F6] rounded-xl transition-all"
          >
            {isSidebarOpen ? <X size={22} /> : <Menu size={22} />}
            {isSidebarOpen && <span className="font-medium">Свернуть</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4 bg-[#F3F4F6] px-4 py-2 rounded-xl w-96">
            <Search size={18} className="text-[#9CA3AF]" />
            <input 
              type="text" 
              placeholder="Поиск по объектам или агентам..." 
              className="bg-transparent border-none outline-none text-sm w-full"
            />
          </div>

          <div className="flex items-center gap-6">
            <button className="relative p-2 text-[#6B7280] hover:bg-[#F3F4F6] rounded-full transition-all">
              <Bell size={22} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center gap-3 pl-6 border-l border-[#E5E7EB]">
              <div className="text-right">
                <p className="text-sm font-semibold">Администратор</p>
                <p className="text-xs text-[#6B7280]">jokervladim@gmail.com</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-tr from-[#0052FF] to-[#4D8BFF] rounded-full flex items-center justify-center text-white font-bold">
                A
              </div>
            </div>
          </div>
        </header>

        {/* View Content */}
        <div ref={mainContentRef} className="app-scroller flex-1 overflow-y-auto p-8">
          {activeView === 'dashboard' && <Dashboard />}
          {activeView === 'agents' && <AgentsList />}
          {activeView === 'properties' && <PropertiesList />}
          {activeView === 'chats' && <ChatsList />}
        </div>
      </main>
    </div>
  );
}
