import { ReactNode } from 'react';
import { LayoutDashboard, Rocket, BookOpen, Settings, LogOut, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { auth } from '../lib/firebase';

interface SidebarItemProps {
  icon: any;
  label: string;
  active?: boolean;
  onClick?: () => void;
}

function SidebarItem({ icon: Icon, label, active, onClick }: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
        active 
          ? "bg-primary/20 text-white border border-primary/30" 
          : "text-slate-400 hover:bg-white/5 hover:text-white"
      )}
    >
      <Icon size={20} className={cn("transition-transform group-hover:scale-110", active && "text-primary")} />
      <span className="font-medium">{label}</span>
      {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
    </button>
  );
}

interface LayoutProps {
  children: ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: any;
}

export function Layout({ children, activeTab, setActiveTab, user }: LayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-950">
      {/* Sidebar */}
      <aside className="w-64 glass border-r border-white/5 flex flex-col p-6 h-full">
        <div className="flex items-center gap-3 px-2 mb-10">
          <div className="p-2 bg-primary/20 rounded-lg border border-primary/30">
            <Rocket className="text-primary" size={24} />
          </div>
          <span className="text-xl font-display font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            MeDo Muse
          </span>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem 
            icon={LayoutDashboard} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <SidebarItem 
            icon={Rocket} 
            label="Architect" 
            active={activeTab === 'architect'} 
            onClick={() => setActiveTab('architect')} 
          />
          <SidebarItem 
            icon={BookOpen} 
            label="Research" 
            active={activeTab === 'research'} 
            onClick={() => setActiveTab('research')} 
          />
        </nav>

        <div className="mt-auto pt-6 border-t border-white/5 space-y-4">
          <div className="flex items-center gap-3 px-2">
            <img 
              src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName || 'User'}`} 
              alt="Avatar" 
              className="w-10 h-10 rounded-full border border-white/10"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-medium text-white truncate">{user?.displayName}</span>
              <span className="text-xs text-slate-500 truncate">{user?.email}</span>
            </div>
          </div>
          
          <button 
            onClick={() => auth.signOut()}
            className="w-full flex items-center gap-3 px-4 py-2 text-slate-400 hover:text-red-400 transition-colors"
          >
            <LogOut size={18} />
            <span className="text-sm font-medium">Log out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative custom-scrollbar">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="p-8 max-w-7xl mx-auto w-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
