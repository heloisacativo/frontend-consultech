import React, { useState, useEffect } from 'react';
import { 
  TrendingUp,
  Users,
  BookOpen,
  Award,
  BarChart3,
  Calendar,
  Download,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  FileQuestion,
} from 'lucide-react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { NavbarMobile } from '@/components/NavbarMobile';
import { FooterMobile } from '@/components/FooterMobile';
import { MetricCard } from '@/components/MetricCard';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export const AdminAnalytics: React.FC = () => {
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [enrollmentTimeline, setEnrollmentTimeline] = useState<any[]>([]);
  const [courseCompletion, setCourseCompletion] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [studentDetails, setStudentDetails] = useState<any>(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const [overviewData, studentsData, coursesData, timelineData, completionData] = await Promise.all([
        api.getAnalyticsOverview(),
        api.getStudentsAnalytics(),
        api.getCoursesAnalytics(),
        api.getEnrollmentsTimeline(),
        api.getCourseCompletion(),
      ]);

      setOverview(overviewData);
      setStudents(studentsData);
      setCourses(coursesData);
      setEnrollmentTimeline(timelineData.map((item: any) => ({
        month: item.month,
        alunos: item.count
      })));
      setCourseCompletion(completionData);
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os dados de analytics',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadStudentDetails = async (studentId: number) => {
    try {
      const details = await api.getStudentDetails(studentId);
      setStudentDetails(details);
      setSelectedStudent(students.find(s => s.id === studentId));
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar detalhes do aluno',
        variant: 'destructive',
      });
    }
  };

  const metrics = overview ? [
    { 
      title: 'Total de Alunos', 
      value: overview.total_students, 
      change: `+${overview.enrollments_this_month} este mês`, 
      changeType: 'positive' as const,
      icon: Users 
    },
    { 
      title: 'Cursos Ativos', 
      value: overview.total_courses, 
      change: `${overview.total_enrollments} matrículas`, 
      changeType: 'positive' as const,
      icon: BookOpen 
    },
    { 
      title: 'Taxa de Conclusão', 
      value: `${overview.completion_rate}%`, 
      change: `${overview.completed_courses} concluídos`, 
      changeType: 'positive' as const,
      icon: Award 
    },
    { 
      title: 'Engajamento', 
      value: `${overview.in_progress_courses}`, 
      change: 'cursos em andamento', 
      changeType: 'positive' as const,
      icon: TrendingUp 
    },
  ] : [];

  return (
    <div className="min-h-screen bg-background flex w-full">
      <NavbarMobile onMenuClick={() => setSidebarCollapsed(!sidebarCollapsed)} isAdmin />
      <AdminSidebar 
        collapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />

      <main className={cn(
        "transition-all duration-300 min-h-screen flex-1",
        "lg:ml-64",
        sidebarCollapsed ? "lg:ml-[72px]" : "lg:ml-64",
        "w-full pt-14 lg:pt-0 pb-16 lg:pb-0"
      )}>
        <div className="p-6 lg:p-8 max-w-7xl">
          {/* Header */}
          <header className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-foreground mb-1">
                Analytics
              </h1>
              <p className="text-muted-foreground">
                Acompanhe métricas e desempenho da plataforma.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="gap-2" onClick={loadAnalytics}>
                <Filter size={16} />
                Atualizar
              </Button>
            </div>
          </header>

          {/* Metrics Row */}
          {!loading && metrics.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {metrics.map((metric, index) => (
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

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Enrollment Chart */}
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-foreground">
                  Matrículas por Mês
                </h3>
              </div>
              {enrollmentTimeline.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={enrollmentTimeline}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="alunos" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Sem dados disponíveis</p>
                  </div>
                </div>
              )}
            </div>

            {/* Course Completion Chart */}
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-foreground">
                  Conclusão de Cursos
                </h3>
              </div>
              {courseCompletion.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={courseCompletion}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="course" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="concluidos" fill="hsl(var(--success))" />
                    <Bar dataKey="emAndamento" fill="hsl(var(--primary))" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Sem dados disponíveis</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Students Table */}
          <div className="glass-card p-6 mb-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              Detalhes dos Alunos
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Aluno</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Cursos</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Concluídos</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Em Andamento</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Vídeos Assistidos</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Tentativas Quiz</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Certificados</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-muted-foreground">
                        Carregando...
                      </td>
                    </tr>
                  ) : students.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-muted-foreground">
                        Nenhum aluno encontrado
                      </td>
                    </tr>
                  ) : (
                    students.map((student) => (
                      <tr key={student.id} className="border-b border-border hover:bg-muted/50">
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium text-foreground">{student.name}</p>
                            <p className="text-sm text-muted-foreground">{student.email}</p>
                            {student.company && (
                              <p className="text-xs text-muted-foreground">{student.company}</p>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-sm text-foreground">{student.total_enrollments || 0}</span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1">
                            <CheckCircle2 size={14} className="text-success" />
                            <span className="text-sm text-foreground">{student.completed_courses || 0}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1">
                            <Clock size={14} className="text-primary" />
                            <span className="text-sm text-foreground">{student.in_progress_courses || 0}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-sm text-foreground">{student.videos_watched || 0}</span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1">
                            <FileQuestion size={14} className="text-muted-foreground" />
                            <span className="text-sm text-foreground">{student.quiz_attempts_count || 0}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1">
                            <Award size={14} className="text-success" />
                            <span className="text-sm text-foreground">{student.certificates_count || 0}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => loadStudentDetails(student.id)}
                          >
                            Ver Detalhes
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Student Details Modal */}
          {studentDetails && selectedStudent && (
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    Detalhes: {selectedStudent.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">{selectedStudent.email}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => {
                  setStudentDetails(null);
                  setSelectedStudent(null);
                }}>
                  <XCircle size={20} />
                </Button>
              </div>

              <div className="space-y-6">
                {studentDetails.enrollments.map((enrollment: any) => {
                  const progressPercent = enrollment.total_videos > 0
                    ? ((enrollment.videos_watched || 0) / enrollment.total_videos * 100).toFixed(1)
                    : '0';
                  
                  return (
                    <div key={enrollment.id} className="border border-border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h4 className="font-semibold text-foreground">{enrollment.code} - {enrollment.title}</h4>
                          <p className="text-sm text-muted-foreground">{enrollment.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {enrollment.status === 'completed' && (
                            <span className="px-2 py-1 rounded-full bg-success/10 text-success text-xs font-medium">
                              Concluído
                            </span>
                          )}
                          {enrollment.status === 'in-progress' && (
                            <span className="px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                              Em Andamento
                            </span>
                          )}
                          {enrollment.status === 'quiz-pending' && (
                            <span className="px-2 py-1 rounded-full bg-warning/10 text-warning text-xs font-medium">
                              Quiz Pendente
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-muted-foreground">Progresso do Curso</span>
                            <span className="font-medium">{progressPercent}%</span>
                          </div>
                          <div className="h-2 bg-secondary rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all"
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {enrollment.videos_watched || 0} de {enrollment.total_videos} vídeos assistidos
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Progresso: </span>
                            <span className="font-medium">{enrollment.progress}%</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Tentativas de Quiz: </span>
                            <span className="font-medium">{enrollment.quiz_attempts_count || 0}</span>
                          </div>
                        </div>

                        {studentDetails.quiz_details
                          .find((qd: any) => qd.course_id === enrollment.course_id)?.quizzes
                          .map((quiz: any, idx: number) => (
                            <div key={idx} className="border-t border-border pt-3">
                              <p className="text-sm font-medium mb-2">{quiz.question}</p>
                              <div className="flex items-center gap-2 text-xs">
                                {quiz.attempted_at ? (
                                  <>
                                    {quiz.is_correct ? (
                                      <CheckCircle2 size={14} className="text-success" />
                                    ) : (
                                      <XCircle size={14} className="text-destructive" />
                                    )}
                                    <span className={quiz.is_correct ? 'text-success' : 'text-destructive'}>
                                      {quiz.is_correct ? 'Correto' : 'Incorreto'}
                                    </span>
                                    <span className="text-muted-foreground">
                                      • Resposta: {quiz.selected_answer !== null ? quiz.selected_answer + 1 : 'N/A'}
                                    </span>
                                    <span className="text-muted-foreground">
                                      • Correta: {quiz.correct_answer + 1}
                                    </span>
                                  </>
                                ) : (
                                  <span className="text-muted-foreground">Não respondido</span>
                                )}
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Additional Stats */}
          {overview && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-foreground mb-6">
                Estatísticas Detalhadas
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 rounded-xl bg-muted/50">
                  <p className="text-2xl font-bold text-foreground mb-1">
                    {overview.total_enrollments}
                  </p>
                  <p className="text-sm text-muted-foreground">Total de Matrículas</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-muted/50">
                  <p className="text-2xl font-bold text-foreground mb-1">
                    {overview.total_certificates}
                  </p>
                  <p className="text-sm text-muted-foreground">Certificados Emitidos</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-muted/50">
                  <p className="text-2xl font-bold text-foreground mb-1">
                    {overview.completion_rate}%
                  </p>
                  <p className="text-sm text-muted-foreground">Taxa de Conclusão</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <FooterMobile isAdmin />
    </div>
  );
};

export default AdminAnalytics;
