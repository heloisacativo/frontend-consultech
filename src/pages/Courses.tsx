import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Filter,
  BookOpen,
  Shield,
  Zap,
  HardHat,
  Mountain,
  Clock,
  Play,
  CheckCircle2
} from 'lucide-react';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { NavbarMobile } from '@/components/NavbarMobile';
import { FooterMobile } from '@/components/FooterMobile';
import { CourseCard } from '@/components/CourseCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

type CourseStatus = 'all' | 'in-progress' | 'completed' | 'not-started';

const iconMap: { [key: string]: React.ComponentType<{ size?: number }> } = {
  'NR 06': Shield,
  'NR 10': Zap,
  'NR 18': HardHat,
  'NR 35': Mountain,
};

export const Courses: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<CourseStatus>('all');
  const [courses, setCourses] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        navigate('/');
        return;
      }

      const enrollmentsData = await api.getEnrollments({ userId: Number(userId) });
      setEnrollments(enrollmentsData);

      const coursesData = await api.getCourses();
      // Filtrar apenas cursos atribuídos ao usuário
      const enrolledCourseIds = enrollmentsData.map((e: any) => e.course_id);
      const enrolledCourses = coursesData.filter((c: any) => enrolledCourseIds.includes(c.id));
      
      // Adicionar informações de progresso
      const coursesWithProgress = enrolledCourses.map((course: any) => {
        const enrollment = enrollmentsData.find((e: any) => e.course_id === course.id);
        return {
          ...course,
          progress: enrollment?.progress || 0,
          status: enrollment?.status === 'completed' ? 'completed' : 
                  enrollment?.status === 'in-progress' ? 'in-progress' : 'not-started',
          enrollment_id: enrollment?.id,
        };
      });

      setCourses(coursesWithProgress);
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os cursos',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = 
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.code.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || course.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleCourseClick = (courseId: number) => {
    navigate(`/courses/${courseId}`);
  };

  const handleStartCourse = async (enrollmentId: number, courseId: number) => {
    try {
      await api.updateProgress(enrollmentId, { status: 'in_progress' });
      toast({
        title: 'Sucesso',
        description: 'Curso iniciado! Você pode começar a assistir os vídeos.',
      });
      loadCourses(); 
      navigate(`/courses/${courseId}`);
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.message || 'Não foi possível iniciar o curso',
        variant: 'destructive',
      });
    }
  };

  const getIcon = (code: string) => {
    return iconMap[code] || BookOpen;
  };

  return (
    <div className="min-h-screen bg-background flex w-full">
      <NavbarMobile onMenuClick={() => setSidebarCollapsed(!sidebarCollapsed)} />
      <DashboardSidebar 
        collapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />

      <main className={cn(
        "transition-all duration-300 min-h-screen flex-1",
        "lg:ml-64",
        sidebarCollapsed ? "lg:ml-[72px]" : "lg:ml-64",
        "w-full pt-14 lg:pt-0 pb-16 lg:pb-0"
      )}>
        <div className="px-4 sm:px-6 lg:px-8 xl:px-12 pt-4 sm:pt-5 pb-4 sm:pb-5 max-w-7xl mx-auto">
          {/* Header */}
          <header className="mb-6 sm:mb-8">
            <h1 className="text-xl sm:text-2xl font-bold text-foreground mb-1">
              Meus Cursos
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Gerencie e acompanhe seu progresso nos cursos.
            </p>
          </header>

          {/* Filters */}
          <div className="glass-card p-3 sm:p-4 mb-4 sm:mb-6">
            <div className="flex flex-col md:flex-row gap-3 sm:gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  placeholder="Buscar cursos..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 text-sm sm:text-base"
                />
              </div>
              
              <div className="flex gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
                <div className="flex rounded-xl border border-border overflow-hidden min-w-fit">
                  <button
                    onClick={() => setStatusFilter('all')}
                    className={cn(
                      "px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap",
                      statusFilter === 'all' 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Todos
                  </button>
                  <button
                    onClick={() => setStatusFilter('in-progress')}
                    className={cn(
                      "px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors border-l border-border whitespace-nowrap",
                      statusFilter === 'in-progress' 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Em Andamento
                  </button>
                  <button
                    onClick={() => setStatusFilter('completed')}
                    className={cn(
                      "px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors border-l border-border whitespace-nowrap",
                      statusFilter === 'completed' 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Concluídos
                  </button>
                  <button
                    onClick={() => setStatusFilter('not-started')}
                    className={cn(
                      "px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors border-l border-border whitespace-nowrap",
                      statusFilter === 'not-started' 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Não Iniciados
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Courses Grid */}
          {filteredCourses.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Nenhum curso encontrado
              </h3>
              <p className="text-muted-foreground">
                {searchQuery || statusFilter !== 'all' 
                  ? 'Tente ajustar os filtros de busca.' 
                  : 'Você ainda não possui cursos cadastrados.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredCourses.map((course) => {
                const Icon = getIcon(course.code);
                const isNotStarted = course.status === 'not-started';
                
                const imageUrl = course.image_url;
                const API_BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3001';
                const imageSrc = imageUrl 
                  ? (imageUrl.startsWith('/') ? `${API_BASE_URL}${imageUrl}` : imageUrl)
                  : null;
                
                return (
                  <div key={course.id} className="glass-card p-5 hover-lift group overflow-hidden">
                    {/* Imagem do curso ou ícone padrão */}
                    {imageSrc ? (
                      <div className="w-full h-40 mb-4 rounded-lg overflow-hidden bg-muted">
                        <img 
                          src={imageSrc} 
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ) : (
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                          <Icon size={24} />
                        </div>
                        <span className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-medium",
                          isNotStarted ? "bg-muted text-muted-foreground" :
                          course.status === 'completed' ? "bg-success/10 text-success" :
                          "bg-accent text-accent-foreground"
                        )}>
                          {isNotStarted ? 'Não iniciado' :
                           course.status === 'completed' ? 'Concluído' :
                           'Em andamento'}
                        </span>
                      </div>
                    )}
                    
                    {imageSrc && (
                      <div className="flex items-center justify-end mb-2">
                        <span className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-medium",
                          isNotStarted ? "bg-muted text-muted-foreground" :
                          course.status === 'completed' ? "bg-success/10 text-success" :
                          "bg-accent text-accent-foreground"
                        )}>
                          {isNotStarted ? 'Não iniciado' :
                           course.status === 'completed' ? 'Concluído' :
                           'Em andamento'}
                        </span>
                      </div>
                    )}
                    
                    <h3 className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                      {course.code}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {course.title}
                    </p>
                    
                    {isNotStarted ? (
                      <Button 
                        className="w-full" 
                        onClick={(e) => {
                          e.stopPropagation();
                          if (course.enrollment_id) {
                            handleStartCourse(course.enrollment_id, course.id);
                          }
                        }}
                      >
                        <Play size={16} className="mr-2" />
                        Iniciar Curso
                      </Button>
                    ) : (
                      <>
                        <div className="space-y-2 mb-4">
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">Progresso</span>
                            <span className="font-medium text-foreground">{course.progress || 0}%</span>
                          </div>
                          <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all duration-500"
                              style={{ width: `${course.progress || 0}%` }}
                            />
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          className="w-full"
                          onClick={() => handleCourseClick(course.id)}
                        >
                          {course.status === 'completed' ? 'Ver Certificado' : 'Continuar Curso'}
                        </Button>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <FooterMobile />
    </div>
  );
};

export default Courses;
