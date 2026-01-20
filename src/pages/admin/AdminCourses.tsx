import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus,
  Search,
  BookOpen,
  Users,
  Pencil,
  Copy,
  Trash2,
  Eye,
  MoreVertical,
  Calendar,
  ChevronDown,
} from 'lucide-react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { NavbarMobile } from '@/components/NavbarMobile';
import { FooterMobile } from '@/components/FooterMobile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Course {
  id: number;
  code: string;
  title: string;
  author: string;
  student_count: number;
  video_count: number;
  status: 'published' | 'draft';
  created_at: string;
}

export const AdminCourses: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const data = await api.getCourses();
      // Garantir que seja um array
      setCourses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Erro ao carregar cursos:', error);
      setCourses([]); // Garantir que seja um array mesmo em caso de erro
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os cursos',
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

  const handleDelete = async (courseId: number) => {
    if (confirm('Tem certeza que deseja excluir este curso?')) {
      try {
        await api.deleteCourse(courseId);
        toast({
          title: 'Sucesso',
          description: 'Curso excluído com sucesso',
        });
        loadCourses();
      } catch (error) {
        toast({
          title: 'Erro',
          description: 'Não foi possível excluir o curso',
          variant: 'destructive',
        });
      }
    }
  };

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
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {/* Header */}
          <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-foreground mb-1">
                Gerenciar Cursos
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground">
                Crie, edite e gerencie os cursos da plataforma.
              </p>
            </div>
            <Button size="lg" className="gap-2 w-full sm:w-auto" onClick={() => navigate('/admin/courses/new')}>
              <Plus size={18} />
              Novo Curso
            </Button>
          </header>

          {/* Filter Bar */}
          <div className="glass-card p-4 mb-6">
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

                <Button variant="outline" className="gap-2">
                  <Calendar size={16} />
                  Período
                  <ChevronDown size={14} />
                </Button>
              </div>
            </div>
          </div>

          {/* Courses Table */}
          <div className="glass-card overflow-hidden">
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
                      Status
                    </th>
                    <th className="text-right py-4 px-6 text-sm font-medium text-muted-foreground">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCourses.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center">
                        <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                        <p className="text-muted-foreground">
                          {searchQuery || filter !== 'all' 
                            ? 'Nenhum curso encontrado com os filtros aplicados.' 
                            : 'Nenhum curso cadastrado. Crie seu primeiro curso!'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredCourses.map((course) => (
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
                          <span className={cn(
                            "px-2.5 py-1 rounded-full text-xs font-medium",
                            course.status === 'published' 
                              ? "bg-success/10 text-success" 
                              : "bg-muted text-muted-foreground"
                          )}>
                            {course.status === 'published' ? 'Publicado' : 'Rascunho'}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center justify-end gap-1">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreVertical size={14} />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => navigate(`/admin/courses/${course.id}/edit`)}>
                                  <Pencil size={14} className="mr-2" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDelete(course.id)} className="text-destructive">
                                  <Trash2 size={14} className="mr-2" />
                                  Excluir
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
      <FooterMobile isAdmin />
    </div>
  );
};

export default AdminCourses;
