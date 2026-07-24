import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  CalendarDays, 
  Search, 
  FileSpreadsheet, 
  UserCog, 
  MapPin, 
  History,
  Shield,
  CheckCircle2,
  Lock
} from 'lucide-react';

export type TabType = 
  | 'dashboard' 
  | 'search' 
  | 'leaders' 
  | 'reports' 
  | 'users' 
  | 'barrios' 
  | 'audit';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { currentUser, appState, hasAdminRole } = useAuth();

  if (!currentUser) return null;

  const totalLeaders = appState.leaders.length;
  const totalMeetings = appState.meetings.length;
  const totalAttendees = appState.attendees.length;
  const totalUsers = appState.users.length;
  const totalBarrios = appState.barrios.filter(b => b.active).length;

  const navItems = [
    {
      id: 'dashboard' as TabType,
      label: 'Panel Principal',
      icon: LayoutDashboard,
      adminOnly: false,
      badge: null
    },
    {
      id: 'search' as TabType,
      label: 'Búsqueda Rápida',
      icon: Search,
      adminOnly: false,
      badge: null
    },
    {
      id: 'leaders' as TabType,
      label: 'Líderes y Reuniones',
      icon: Users,
      adminOnly: false,
      badge: totalLeaders
    },
    {
      id: 'reports' as TabType,
      label: 'Reportes (Excel/PDF)',
      icon: FileSpreadsheet,
      adminOnly: false,
      badge: null
    },
    {
      id: 'users' as TabType,
      label: 'Gestión de Usuarios',
      icon: UserCog,
      adminOnly: true,
      badge: totalUsers
    },
    {
      id: 'barrios' as TabType,
      label: 'Administrar Barrios',
      icon: MapPin,
      adminOnly: true,
      badge: totalBarrios
    },
    {
      id: 'audit' as TabType,
      label: 'Auditoría del Sistema',
      icon: History,
      adminOnly: true,
      badge: appState.auditLogs.length
    }
  ];

  return (
    <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex-shrink-0">
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center space-x-3 bg-slate-800/80 p-3 rounded-xl border border-slate-700/50">
          <div className="w-9 h-9 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold">
            {hasAdminRole ? <Shield className="w-5 h-5 text-amber-400" /> : <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-slate-100 truncate">{currentUser.fullName}</p>
            <p className="text-[11px] text-slate-400 flex items-center gap-1">
              <span>Módulo:</span>
              <span className="font-semibold text-slate-200">
                {hasAdminRole ? 'Administrador' : 'Digitador'}
              </span>
            </p>
          </div>
        </div>
      </div>

      <nav className="p-3 space-y-1">
        <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Navegación
        </p>

        {navItems.map(item => {
          if (item.adminOnly && !hasAdminRole) return null;

          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-semibold'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>

              {item.badge !== null && (
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Helper Footer Card */}
      <div className="p-4 border-t border-slate-800 text-xs text-slate-400">
        <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50 space-y-1">
          <p className="font-semibold text-slate-200 text-[11px] flex items-center gap-1">
            <Lock className="w-3.5 h-3.5 text-blue-400" />
            Acceso por Roles
          </p>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            {hasAdminRole
              ? 'Tiene control total para editar, eliminar, administrar barrios, usuarios y consultar auditoría.'
              : 'Puede buscar y registrar líderes, reuniones y asistentes. Edición restringida a registros propios.'}
          </p>
        </div>
      </div>
    </aside>
  );
};
