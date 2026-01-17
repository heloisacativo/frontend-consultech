import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus,
  Search,
  BookOpen,
  Users,
  TrendingUp,
  BarChart3,
  Pencil,
  Copy,
  ChevronDown,
  Calendar,
  ArrowRight,
  Award,
  Clock,
} from 'lucide-react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { MetricCard } from '@/components/MetricCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [overview, coursesData] = await Promise.all([
        api.getAnalyticsOverview(),
        api.getCoursesAnalytics()
      ]);

      setMetrics({
        title: 'Total de Alunos',
        value: overview.total_students,
        change: `+${overview.enrollments_this_month} este mês`,
        changeType: 'positive' as const,
        icon: Users
      });

      // Garantir que coursesData seja um array
      setCourses(Array.isArray(coursesData) ? coursesData : []);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setCourses([]); // Garantir que seja um array mesmo em caso de erro
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os dados',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = Array.isArray(courses) ? courses.filter(course => {
    const matchesSearch = 
      course.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.code?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || course.status === filter;
    return matchesSearch && matchesFilter;
  }) : [];

  const allMetrics = metrics ? [
    {
      title: 'Total de Alunos',
      value: metrics.value,
      change: metrics.change,
      changeType: 'positive' as const,
      icon: Users
    },
    {
      title: 'Cursos Ativos',
      value: courses.length,
      change: `${courses.filter(c => c.status === 'published').length} publicados`,
      changeType: 'positive' as const,
      icon: BookOpen
    },
    {
      title: 'Taxa de Conclusão',
      value: metrics ? `${((courses.reduce((sum, c) => sum + (c.completed_count || 0), 0) / 
        Math.max(courses.reduce((sum, c) => sum + (c.student_count || 0), 0), 1)) * 100).toFixed(1)}%` : '0%',
      change: `${courses.reduce((sum, c) => sum + (c.completed_count || 0), 0)} concluídos`,
      changeType: 'positive' as const,
      icon: Award
    },
    {
      title: 'Certificados Emitidos',
      value: courses.reduce((sum, c) => sum + (c.certificates_count || 0), 0),
      change: `${courses.reduce((sum, c) => sum + (c.in_progress_count || 0), 0)} em andamento`,
      changeType: 'positive' as const,
      icon: TrendingUp
    },
  ] : [];

  return (
    <div className="min-h-screen bg-background flex w-full">
      <AdminSidebar 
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
          <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-foreground mb-1">
                Visão Geral
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground">
                Acompanhe o desempenho geral da plataforma.
              </p>
            </div>
            <Button size="lg" className="gap-2 w-full sm:w-auto" onClick={() => navigate('/admin/courses')}>
              <Plus size={18} />
              Novo Curso
            </Button>
          </header>

          {/* Metrics Row */}
          {!loading && allMetrics.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {allMetrics.map((metric, index) => (
                <div 
                  key={metric.title}
                  className={cn("opacity-0 animate-fade-in", `stagger-${index + 1}`)}
                >
                  <MetricCard
                    title={metric.title}
                    value={metric.value}
                    change={metric.change}
                    changeType={metric.changeType}
                    icon={<metric.icon size={18} />}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Filter Bar */}
          <div className="glass-card p-4 mb-6 opacity-0 animate-fade-in stagger-2">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  placeholder="Buscar cursos..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <div className="flex gap-2">
                <div className="flex rounded-xl border border-border overflow-hidden">
                  <button
                    onClick={() => setFilter('all')}
                    className={cn(
                      "px-4 py-2 text-sm font-medium transition-colors",
                      filter === 'all' 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Todos
                  </button>
                  <button
                    onClick={() => setFilter('published')}
                    className={cn(
                      "px-4 py-2 text-sm font-medium transition-colors border-l border-border",
                      filter === 'published' 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Publicados
                  </button>
                  <button
                    onClick={() => setFilter('draft')}
                    className={cn(
                      "px-4 py-2 text-sm font-medium transition-colors border-l border-border",
                      filter === 'draft' 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Rascunhos
                  </button>
                </div>

                <Button variant="outline" className="gap-2" onClick={() => navigate('/admin/analytics')}>
                  <BarChart3 size={16} />
                  Analytics
                  <ArrowRight size={14} />
                </Button>
              </div>
            </div>
          </div>

          {/* Courses Table */}
          <div className="glass-card overflow-hidden opacity-0 animate-fade-in stagger-3">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">
                      Curso
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">
                      Autor
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">
                      Alunos
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">
                      Aulas
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">
                      Progresso
                    </th>
                    <th className="text-right py-4 px-6 text-sm font-medium text-muted-foreground">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center">
                        <p className="text-muted-foreground">Carregando...</p>
                      </td>
                    </tr>
                  ) : filteredCourses.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center">
                        <p className="text-muted-foreground">Nenhum curso encontrado</p>
                      </td>
                    </tr>
                  ) : (
                    filteredCourses.map((course) => {
                      const completionRate = course.student_count > 0 
                        ? ((course.completed_count || 0) / course.student_count * 100).toFixed(1)
                        : '0';
                      
                      return (
                        <tr 
                          key={course.id} 
                          className="table-row-hover border-b border-border last:border-0"
                        >
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
                                <BookOpen size={18} className="text-primary" />
                              </div>
                              <div>
                                <p className="font-medium text-foreground">{course.code}</p>
                                <p className="text-sm text-muted-foreground">{course.title}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <span className="text-sm text-foreground">{course.author}</span>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-2">
                              <Users size={14} className="text-muted-foreground" />
                              <span className="text-sm text-foreground">{course.student_count || 0}</span>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <span className="text-sm text-foreground">{course.video_count || 0} aulas</span>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 min-w-[100px]">
                                <div className="flex justify-between text-xs mb-1">
                                  <span className="text-muted-foreground">Concluído</span>
                                  <span className="font-medium">{completionRate}%</span>
                                </div>
                                <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-primary rounded-full transition-all"
                                    style={{ width: `${completionRate}%` }}
                                  />
                                </div>
                                <div className="flex gap-2 mt-1 text-xs text-muted-foreground">
                                  <span>{course.completed_count || 0} concluídos</span>
                                  <span>•</span>
                                  <span>{course.in_progress_count || 0} em andamento</span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="row-actions flex items-center justify-end gap-1">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8"
                                onClick={() => navigate(`/admin/courses/edit/${course.id}`)}
                              >
                                <Pencil size={14} />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8"
                                onClick={() => navigate(`/admin/analytics?course=${course.id}`)}
                              >
                                <BarChart3 size={14} />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
