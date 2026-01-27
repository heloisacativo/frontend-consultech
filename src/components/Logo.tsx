import React from 'react';
import { Cog } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

const sizeConfig = {
  sm: { icon: 20, text: 'text-lg' },
  md: { icon: 28, text: 'text-xl' },
  lg: { icon: 36, text: 'text-2xl' },
};

export const Logo: React.FC<LogoProps> = ({ size = 'md', showText = true }) => {
  const config = sizeConfig[size];
  
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative">
        <div className="absolute inset-0 bg-primary/20 rounded-xl blur-lg" />
        <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-glow">
          <Cog size={config.icon} className="text-primary-foreground" />
        </div>
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className={`font-bold tracking-tight text-foreground ${config.text}`}>
            ConsulTech
          </span>
          <span className="text-xs font-medium text-muted-foreground -mt-0.5">
            Consultoria Inteligente
          </span>
        </div>
      )}
    </div>
  );
};
