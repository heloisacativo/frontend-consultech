import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Play, 
  Zap, 
  HardHat, 
  Mountain, 
  Shield,
  Clock,
  TrendingUp,
  Award,
  BookOpen
} from 'lucide-react';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { ProgressRing } from '@/components/ProgressRing';
import { CourseCard } from '@/components/CourseCard';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

const iconMap: { [key: string]: React.ComponentType<{ size?: number }> } = {
  'NR 06': Shield,
  'NR 10': Zap,
  'NR 18': HardHat,
  'NR 35': Mountain,
};

interface CourseWithProgress {
  id: number;
  code: string;
  title: string;
  progress: number;
  status: 'in-progress' | 'not-started' | 'completed';
  enrollment_id?: number;
  image_url?: string | null;
}

export const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [courses, setCourses] = useState<CourseWithProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentCourse, setCurrentCourse] = useState<CourseWithProgress | null>(null);
  const [stats, setStats] = useState<Array<{
    label: string;
    value: string;
    icon: React.ComponentType<{ size?: number }>;
  }>>([]);

  const loadDashboardData = async () => {
    try {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        navigate('/');
        return;
      }

      const enrollmentsData = await api.getEnrollments({ userId: Number(userId) });
      const coursesData = await api.getCourses();
      
      // Filtrar apenas cursos atribuídos ao usuário
      const enrolledCourseIds = enrollmentsData.map((e: any) => e.course_id);
      const enrolledCourses = coursesData.filter((c: any) => enrolledCourseIds.includes(c.id));
      
      // Adicionar informações de progresso
      const coursesWithProgress: CourseWithProgress[] = enrolledCourses.map((course: any) => {
        const enrollment = enrollmentsData.find((e: any) => e.course_id === course.id);
        return {
          id: course.id,
          code: course.code,
          title: course.title,
          progress: enrollment?.progress || 0,
          status: enrollment?.status === 'completed' ? 'completed' : 
                  enrollment?.status === 'in-progress' ? 'in-progress' : 'not-started',
          enrollment_id: enrollment?.id,
          image_url: course.image_url,
        };
      });

      setCourses(coursesWithProgress);

      // Encontrar curso em andamento mais recente
      const inProgressCourses = coursesWithProgress.filter(c => c.status === 'in-progress');
      if (inProgressCourses.length > 0) {
        // Ordenar por progresso (maior primeiro) ou por data de atualização
        const sorted = inProgressCourses.sort((a, b) => b.progress - a.progress);
        setCurrentCourse(sorted[0]);
      } else {
        setCurrentCourse(null);
      }

      // Calcular estatísticas
      const totalCourses = coursesWithProgress.length;
      const inProgressCount = coursesWithProgress.filter(c => c.status === 'in-progress').length;
      const completedCount = coursesWithProgress.filter(c => c.status === 'completed').length;
      const avgProgress = totalCourses > 0 
        ? Math.round(coursesWithProgress.reduce((sum, c) => sum + c.progress, 0) / totalCourses)
        : 0;

      setStats([
        {
          label: 'Cursos Ativos',
          value: inProgressCount.toString(),
          icon: Play,
        },
        {
          label: 'Cursos Concluídos',
          value: completedCount.toString(),
          icon: Award,
        },
        {
          label: 'Progresso Médio',
          value: `${avgProgress}%`,
          icon: TrendingUp,
        },
      ]);
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os dados do dashboard',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Recarregar dados quando a rota muda (usuário volta de outra página)
  useEffect(() => {
    if (location.pathname === '/dashboard') {
      loadDashboardData();
    }
  }, [location.pathname]);

  const getIcon = (code: string) => {
    return iconMap[code] || BookOpen;
  };

  const handleCourseClick = (courseId: number) => {
    navigate(`/courses/${courseId}`);
  };

  return (
    <div className="min-h-screen bg-background flex w-full">
      <DashboardSidebar 
        collapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />

      <main className={cn(
        "transition-all duration-300 min-h-screen flex-1",
        "lg:ml-64",
        sidebarCollapsed ? "lg:ml-[72px]" : "lg:ml-64",
        "w-full"
      )}>
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {/* Header */}
          <header className="mb-6 sm:mb-8">
            <h1 className="text-xl sm:text-2xl font-bold text-foreground mb-1">
              Olá! 👋
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Continue de onde parou e avance no seu aprendizado.
            </p>
          </header>

          {/* Stats Row */}
          {stats.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {stats.map((stat, index) => (
                <div 
                  key={stat.label}
                  className={cn(
                    "glass-card p-5 animate-fade-in",
                    `stagger-${index + 1}`
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                      <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center">
                      <stat.icon size={24} className="text-primary" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Hero Card - Continue Studying */}
            <div className="lg:col-span-2 glass-card p-6 lg:p-8 relative overflow-hidden group animate-fade-in stagger-2">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/10 to-secondary/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              
              <div className="relative z-10">
                <span className="inline-block px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-medium mb-4">
                  Continuar Estudando
                </span>
                
                {currentCourse ? (
                  <div className="flex items-start justify-between gap-6">
                    <div className="flex-1">
                      <h2 className="text-xl font-bold text-foreground mb-2">
                        {currentCourse.code} - {currentCourse.title}
                      </h2>
                      <p className="text-muted-foreground mb-4 max-w-md">
                        Continue de onde parou e complete seu aprendizado.
                      </p>
                      <div className="space-y-2 mb-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Progresso</span>
                          <span className="font-medium text-foreground">{currentCourse.progress}%</span>
                        </div>
                        <div className="h-2 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all duration-500"
                            style={{ width: `${currentCourse.progress}%` }}
                          />
                        </div>
                      </div>
                      <Button 
                        onClick={() => handleCourseClick(currentCourse.id)}
                        className="mt-2"
                      >
                        <Play size={16} className="mr-2" />
                        Continuar Curso
                      </Button>
                    </div>
                    {currentCourse.image_url ? (
                      <div className="w-24 h-24 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                        <img 
                          src={currentCourse.image_url.startsWith('/') 
                            ? `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3001'}${currentCourse.image_url}` 
                            : currentCourse.image_url}
                          alt={currentCourse.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-accent flex items-center justify-center">
                        {React.createElement(getIcon(currentCourse.code), { size: 32, className: "text-primary" })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-6">
                    <div className="flex-1">
                      <h2 className="text-xl font-bold text-foreground mb-2">
                        Nenhum curso em andamento
                      </h2>
                      <p className="text-muted-foreground mb-6 max-w-md">
                        Comece um novo curso para continuar seus estudos.
                      </p>
                      <Button 
                        onClick={() => navigate('/courses')}
                        variant="outline"
                      >
                        Ver Cursos Disponíveis
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Stats Card */}
            <div className="glass-card p-6 animate-fade-in stagger-3">
              <h3 className="font-semibold text-foreground mb-4">Próximas Metas</h3>
              
              <div className="space-y-4">
                {courses.filter(c => c.status === 'in-progress' && c.progress < 100).length > 0 ? (
                  courses
                    .filter(c => c.status === 'in-progress' && c.progress < 100)
                    .sort((a, b) => b.progress - a.progress)
                    .slice(0, 3)
                    .map((course) => (
                      <div key={course.id} className="space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-foreground font-medium truncate">{course.code}</span>
                          <span className="text-muted-foreground">{course.progress}%</span>
                        </div>
                        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all duration-500"
                            style={{ width: `${course.progress}%` }}
                          />
                        </div>
                      </div>
                    ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Nenhuma meta definida
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Courses Grid */}
          <section className="mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-foreground">Meus Cursos</h2>
              <Button 
                variant="ghost" 
                className="text-primary"
                onClick={() => navigate('/courses')}
              >
                Ver todos
              </Button>
            </div>
            
            {loading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Carregando cursos...</p>
              </div>
            ) : courses.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Nenhum curso disponível</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => navigate('/courses')}
                >
                  Ver Cursos Disponíveis
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {courses.slice(0, 4).map((course, index) => {
                  const Icon = getIcon(course.code);
                  return (
                    <div 
                      key={course.id}
                      className={cn("animate-fade-in", `stagger-${index + 1}`)}
                    >
                      <CourseCard
                        code={course.code}
                        title={course.title}
                        icon={<Icon size={24} />}
                        progress={course.progress}
                        status={course.status}
                        imageUrl={course.image_url}
                        onClick={() => handleCourseClick(course.id)}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
