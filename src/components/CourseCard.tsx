import React from 'react';
import { cn } from '@/lib/utils';

interface CourseCardProps {
  title: string;
  code: string;
  icon: React.ReactNode;
  progress: number;
  status: 'in-progress' | 'completed' | 'not-started';
  imageUrl?: string | null;
  className?: string;
  onClick?: () => void;
}

const statusConfig = {
  'in-progress': {
    label: 'Em andamento',
    className: 'bg-accent text-accent-foreground',
  },
  'completed': {
    label: 'Concluído',
    className: 'bg-success/10 text-success',
  },
  'not-started': {
    label: 'Não iniciado',
    className: 'bg-muted text-muted-foreground',
  },
};

export const CourseCard: React.FC<CourseCardProps> = ({
  title,
  code,
  icon,
  progress,
  status,
  imageUrl,
  className,
  onClick,
}) => {
  const statusInfo = statusConfig[status];
  const API_BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3001';
  const imageSrc = imageUrl 
    ? (imageUrl.startsWith('/') ? `${API_BASE_URL}${imageUrl}` : imageUrl)
    : null;

  return (
    <div
      onClick={onClick}
      className={cn(
        "glass-card p-5 cursor-pointer hover-lift group overflow-hidden",
        className
      )}
    >
      {/* Imagem do curso ou ícone padrão */}
      {imageSrc ? (
        <div className="w-full h-32 mb-4 rounded-lg overflow-hidden bg-muted">
          <img 
            src={imageSrc} 
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      ) : (
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
            {icon}
          </div>
          <span className={cn(
            "px-2.5 py-1 rounded-full text-xs font-medium",
            statusInfo.className
          )}>
            {statusInfo.label}
          </span>
        </div>
      )}
      
      {imageSrc && (
        <div className="flex items-center justify-end mb-2">
          <span className={cn(
            "px-2.5 py-1 rounded-full text-xs font-medium",
            statusInfo.className
          )}>
            {statusInfo.label}
          </span>
        </div>
      )}
      
      <h3 className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
        {code}
      </h3>
      <p className="text-sm text-muted-foreground mb-4">
        {title}
      </p>
      
      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Progresso</span>
          <span className="font-medium text-foreground">{progress}%</span>
        </div>
        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
