import React from 'react';
import { Menu, User, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Logo } from './Logo';
import { cn } from '@/lib/utils';

interface NavbarMobileProps {
  onMenuClick: () => void;
  isAdmin?: boolean;
}

export const NavbarMobile: React.FC<NavbarMobileProps> = ({ onMenuClick, isAdmin = false }) => {
  const navigate = useNavigate();
  const userName = localStorage.getItem('userName') || 'Usuário';

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <nav className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-sidebar border-b border-sidebar-border z-50 flex items-center justify-between px-4 shadow-md">
      {/* Left: Menu Button */}


      {/* Center: Logo */}
      <div className="flex-1 flex justify-center">
        <Logo size="sm" />
      </div>

      {/* Right: User Menu */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(isAdmin ? '/admin' : '/profile')}
          className="h-10 w-10 rounded-lg hover:bg-sidebar-accent"
          aria-label="Perfil"
        >
          <User size={18} className="text-sidebar-foreground" />
        </Button>
      </div>
    </nav>
  );
};
