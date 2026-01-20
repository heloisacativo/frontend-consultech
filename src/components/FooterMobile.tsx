import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Award, BarChart3, Settings, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FooterMobileProps {
  isAdmin?: boolean;
}

const studentMenuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: BookOpen, label: 'Cursos', path: '/courses' },
  { icon: Award, label: 'Certificados', path: '/certificates' },
];

const adminMenuItems = [
  { icon: LayoutDashboard, label: 'Visão Geral', path: '/admin' },
  { icon: BookOpen, label: 'Cursos', path: '/admin/courses' },
  { icon: Users, label: 'Alunos', path: '/admin/students' },
  { icon: BarChart3, label: 'Analytics', path: '/admin/analytics' },
  { icon: Settings, label: 'Configurações', path: '/admin/settings' },
];

export const FooterMobile: React.FC<FooterMobileProps> = ({ isAdmin = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const menuItems = isAdmin ? adminMenuItems : studentMenuItems;

  return (
    <footer className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-sidebar border-t border-sidebar-border z-50 shadow-lg">
      <nav className="flex items-center justify-around h-full px-2">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path || 
            (item.path === '/admin' && location.pathname.startsWith('/admin') && location.pathname === '/admin');
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-all duration-200 flex-1 max-w-[80px]",
                isActive
                  ? "text-sidebar-primary bg-sidebar-accent"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50"
              )}
              aria-label={item.label}
            >
              <item.icon size={20} className={isActive ? "text-sidebar-primary" : ""} />
              <span className={cn(
                "text-xs font-medium truncate w-full text-center",
                isActive ? "text-sidebar-primary" : ""
              )}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </footer>
  );
};
