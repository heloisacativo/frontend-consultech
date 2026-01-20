import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Play,
  Zap,
  HardHat,
  Mountain,
  Shield,
  TrendingUp,
  Award,
  BookOpen,
} from 'lucide-react';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { NavbarMobile } from '@/components/NavbarMobile';
import { FooterMobile } from '@/components/FooterMobile';
import { CourseCard } from '@/components/CourseCard';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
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
  const [stats, setStats] = useState<
    Array<{ label: string; value: string; icon: React.ComponentType<{ size?: number }> }>
  >([]);

  const loadDashboardData = async () => {
    try {
      const userId = Number(localStorage.getItem('userId'));
      const myCourses = await api.getMyCourses(userId);

      const mapped: CourseWithProgress[] = myCourses.map((course: any) => ({
        id: course.id,
        code: course.code,
        title: course.title,
        progress: course.progress || 0,
        status:
          course.enrollment_status === 'completed'
            ? 'completed'
            : course.enrollment_status === 'in_progress'
            ? 'in-progress'
            : 'not-started',
        enrollment_id: course.enrollment_id,
        image_url: course.image_url,
      }));

      setCourses(mapped);

      const inProgress = mapped.filter((c) => c.status === 'in-progress');
      setCurrentCourse(
        inProgress.length
          ? inProgress.sort((a, b) => b.progress - a.progress)[0]
          : null
      );

      const total = mapped.length;
      const avg = total
        ? Math.round(mapped.reduce((s, c) => s + c.progress, 0) / total)
        : 0;

      setStats([
        { label: 'Cursos Ativos', value: `${inProgress.length}`, icon: Play },
        { label: 'Concluídos', value: `${mapped.filter(c => c.status === 'completed').length}`, icon: Award },
        { label: 'Progresso Médio', value: `${avg}%`, icon: TrendingUp },
      ]);
    } catch {
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar o dashboard',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    if (location.pathname === '/dashboard') loadDashboardData();
  }, [location.pathname]);

  const getIcon = (code: string) => iconMap[code] || BookOpen;

  return (
    <div className="min-h-screen bg-background flex w-full">
      <NavbarMobile />

      <DashboardSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <main
        className={cn(
          'flex-1 min-h-screen transition-all duration-300',
          'pt-16 pb-20 lg:pt-0 lg:pb-0',
          sidebarCollapsed ? 'lg:ml-[72px]' : 'lg:ml-64'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Header */}
          <header className="mb-6">
            <h1 className="text-xl sm:text-2xl font-bold">Olá!</h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              {courses.length === 0
                ? 'Você ainda não iniciou nenhum curso.'
                : currentCourse
                ? 'Continue de onde parou.'
                : 'Escolha um curso para começar.'}
            </p>
          </header>

          {/* Stats */}
          {stats.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {stats.map((s) => (
                <div key={s.label} className="glass-card p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{s.label}</p>
                      <p className="text-2xl font-bold">{s.value}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center">
                      <s.icon size={22} className="text-primary" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Hero */}
          <div className="glass-card p-4 sm:p-6 lg:p-8 mb-8">
            {currentCourse ? (
              <div className="flex flex-col lg:flex-row gap-6">
                <div className="flex-1">
                  <h2 className="text-lg sm:text-xl font-bold mb-2">
                    {currentCourse.code} – {currentCourse.title}
                  </h2>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span>Progresso</span>
                      <span>{currentCourse.progress}%</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${currentCourse.progress}%` }}
                      />
                    </div>
                  </div>

                  <Button
                    className="w-full sm:w-auto"
                    onClick={() => navigate(`/courses/${currentCourse.id}`)}
                  >
                    <Play size={16} className="mr-2" />
                    Continuar Curso
                  </Button>
                </div>

                <div className="hidden lg:flex w-24 h-24 rounded-xl bg-accent items-center justify-center">
                  {React.createElement(getIcon(currentCourse.code), {
                    size: 32,
                    className: 'text-primary',
                  })}
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-lg font-bold mb-2">Nenhum curso ativo</h2>
                <Button
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => navigate('/courses')}
                >
                  Ver Cursos
                </Button>
              </div>
            )}
          </div>

          {/* Courses */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg sm:text-xl font-bold">Meus Cursos</h2>
              <Button variant="ghost" onClick={() => navigate('/courses')}>
                Ver todos
              </Button>
            </div>

            {loading ? (
              <p className="text-center text-muted-foreground py-12">
                Carregando cursos…
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {courses.slice(0, 4).map((course) => {
                  const Icon = getIcon(course.code);
                  return (
                    <CourseCard
                      key={course.id}
                      code={course.code}
                      title={course.title}
                      icon={<Icon size={22} />}
                      progress={course.progress}
                      status={course.status}
                      imageUrl={course.image_url}
                      onClick={() => navigate(`/courses/${course.id}`)}
                    />
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      <FooterMobile />
    </div>
  );
};

export default StudentDashboard;
