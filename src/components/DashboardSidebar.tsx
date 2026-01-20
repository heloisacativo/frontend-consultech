import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Award,
  User,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: BookOpen, label: 'Meus Cursos', path: '/courses' },
  { icon: Award, label: 'Certificados', path: '/certificates' },
];

export const DashboardSidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggle,
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  const userName = localStorage.getItem('userName') || 'Usuário';
  const userEmail = localStorage.getItem('userEmail') || 'email@exemplo.com';

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <aside
      className={cn(
        // 👉 Sidebar NÃO EXISTE no mobile
        'hidden lg:flex fixed left-0 top-0 h-screen bg-sidebar border-r border-sidebar-border flex-col z-50',
        'transition-all duration-300',
        collapsed ? 'w-[72px]' : 'w-64'
      )}
    >
      {/* Header */}
      <div
        className={cn(
          'flex items-center h-20 px-6 border-b border-sidebar-border',
          collapsed ? 'justify-center' : 'justify-between'
        )}
      >
        <img
          src={
            collapsed
              ? '/logo/collapsed-icon-azul.png'
              : '/logo/logo-azul.png'
          }
          alt="Logo"
          className={collapsed ? 'w-16 h-16' : 'w-60 h-20'}
          style={{ objectFit: 'contain' }}
        />
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-primary'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent/50',
                collapsed && 'justify-center px-2'
              )}
            >
              <item.icon
                size={20}
                className={isActive ? 'text-sidebar-primary' : ''}
              />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-sidebar-border space-y-1">
        <button
          onClick={() => navigate('/profile')}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent/50 transition-all duration-200',
            collapsed && 'justify-center px-2'
          )}
        >
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
            <User size={16} className="text-accent-foreground" />
          </div>

          {!collapsed && (
            <div className="flex-1 text-left">
              <p className="text-sm font-medium">{userName}</p>
              <p className="text-xs text-muted-foreground">{userEmail}</p>
            </div>
          )}
        </button>

        <button
          onClick={handleLogout}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-200',
            collapsed && 'justify-center px-2'
          )}
        >
          <LogOut size={18} />
          {!collapsed && <span>Sair</span>}
        </button>
      </div>

      {/* Toggle (DESKTOP ONLY) */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggle}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-background border border-border shadow-soft hover:shadow-medium"
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </Button>
    </aside>
  );
};
