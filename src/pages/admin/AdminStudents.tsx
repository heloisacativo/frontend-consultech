import React, { useState, useEffect } from 'react';
import { 
  Search,
  Users,
  Mail,
  Calendar,
  BookOpen,
  Award,
  MoreVertical,
  Eye,
  Mail as MailIcon,
  UserCheck,
  UserX,
  Plus,
  UserPlus,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Student {
  id: number;
  name: string;
  email: string;
  cpf?: string;
  company?: string;
  role: string;
  created_at: string;
}

interface Enrollment {
  id: number;
  user_id: number;
  course_id: number;
  status: string;
  progress: number;
  course?: {
    id: number;
    code: string;
    title: string;
  };
}

export const AdminStudents: React.FC = () => {
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [studentEnrollments, setStudentEnrollments] = useState<Record<number, Enrollment[]>>({});
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    cpf: '',
    company: '',
    phone: '',
    position: '',
  });
  const [selectedCourse, setSelectedCourse] = useState<string>('');

  useEffect(() => {
    loadStudents();
    loadCourses();
  }, []);

  useEffect(() => {
    // Carregar enrollments de todos os alunos quando a lista de alunos mudar
    if (students.length > 0 && courses.length > 0) {
      loadAllStudentEnrollments();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [students.length, courses.length]);

  const loadStudents = async () => {
    try {
      const data = await api.getUsers();
      setStudents(data.filter((u: any) => u.role === 'student'));
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os alunos',
        variant: 'destructive',
      });
    }
  };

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
    }
  };

  const loadAllStudentEnrollments = async () => {
    const enrollmentsMap: Record<number, Enrollment[]> = {};
    
    // Carregar enrollments de todos os alunos em paralelo
    const promises = students.map(async (student) => {
      try {
        const enrollments = await api.getEnrollments({ userId: student.id });
        enrollmentsMap[student.id] = Array.isArray(enrollments) ? enrollments : [];
      } catch (error) {
        console.error(`Erro ao carregar enrollments do aluno ${student.id}:`, error);
        enrollmentsMap[student.id] = [];
      }
    });

    await Promise.all(promises);
    setStudentEnrollments(enrollmentsMap);
  };

  const loadStudentEnrollments = async (studentId: number) => {
    try {
      const enrollments = await api.getEnrollments({ userId: studentId });
      setStudentEnrollments(prev => ({
        ...prev,
        [studentId]: Array.isArray(enrollments) ? enrollments : []
      }));
    } catch (error) {
      console.error(`Erro ao carregar enrollments do aluno ${studentId}:`, error);
      setStudentEnrollments(prev => ({
        ...prev,
        [studentId]: []
      }));
    }
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (student.company && student.company.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesSearch;
  });

  const handleCreate = async () => {
    if (!formData.name || !formData.email || !formData.password || !formData.cpf) {
      toast({
        title: 'Erro',
        description: 'Preencha todos os campos obrigatórios',
        variant: 'destructive',
      });
      return;
    }
    
    // Validar CPF (deve ter 11 dígitos)
    const cpfNumbers = formData.cpf.replace(/\D/g, '');
    if (cpfNumbers.length !== 11) {
      toast({
        title: 'Erro',
        description: 'CPF deve conter 11 dígitos',
        variant: 'destructive',
      });
      return;
    }

    try {
      await api.createUser({
        ...formData,
        role: 'student',
      });
      toast({
        title: 'Sucesso',
        description: 'Aluno cadastrado com sucesso',
      });
      setIsCreateDialogOpen(false);
      setFormData({ name: '', email: '', password: '', cpf: '', company: '', phone: '', position: '' });
      loadStudents();
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.message || error.detail || 'Não foi possível cadastrar o aluno',
        variant: 'destructive',
      });
    }
  };

  const handleAssignCourse = async () => {
    if (!selectedStudent || !selectedCourse) {
      toast({
        title: 'Erro',
        description: 'Selecione um aluno e um curso',
        variant: 'destructive',
      });
      return;
    }

    // Verificar se o curso já foi atribuído
    const existingEnrollments = studentEnrollments[selectedStudent.id] || [];
    const alreadyEnrolled = existingEnrollments.some(
      e => e.course_id === Number(selectedCourse)
    );

    if (alreadyEnrolled) {
      toast({
        title: 'Aviso',
        description: 'Este curso já foi atribuído a este aluno',
        variant: 'destructive',
      });
      return;
    }

    try {
      await api.createEnrollment({
        user_id: selectedStudent.id,
        course_id: Number(selectedCourse),
        status: 'not-started', 
      });
      toast({
        title: 'Sucesso',
        description: 'Curso atribuído com sucesso',
      });
      setIsAssignDialogOpen(false);
      setSelectedStudent(null);
      setSelectedCourse('');
      // Recarregar enrollments do aluno
      if (selectedStudent) {
        await loadStudentEnrollments(selectedStudent.id);
      }
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.error || 'Não foi possível atribuir o curso',
        variant: 'destructive',
      });
    }
  };

  const handleViewProfile = (studentId: number) => {
    // TODO: Navegar para perfil do estudante
    console.log('Ver perfil:', studentId);
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setFormData({
      name: student.name,
      email: student.email,
      password: '', // Não preencher senha por segurança
      cpf: student.cpf || '',
      company: student.company || '',
      phone: (student as any).phone || '',
      position: (student as any).position || '',
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdate = async () => {
    if (!editingStudent) return;

    if (!formData.name || !formData.email) {
      toast({
        title: 'Erro',
        description: 'Preencha todos os campos obrigatórios',
        variant: 'destructive',
      });
      return;
    }

    // Validar CPF se fornecido
    if (formData.cpf) {
      const cpfNumbers = formData.cpf.replace(/\D/g, '');
      if (cpfNumbers.length !== 11) {
        toast({
          title: 'Erro',
          description: 'CPF deve conter 11 dígitos',
          variant: 'destructive',
        });
        return;
      }
    }

    try {
      // Preparar dados para atualização (sem senha se não foi alterada)
      const updateData: any = {
        name: formData.name,
        email: formData.email,
        cpf: formData.cpf,
        company: formData.company,
        phone: formData.phone,
        position: formData.position,
      };

      // Só incluir senha se foi preenchida
      if (formData.password) {
        updateData.password = formData.password;
      }

      await api.updateUser(editingStudent.id, updateData);
      toast({
        title: 'Sucesso',
        description: 'Aluno atualizado com sucesso',
      });
      setIsEditDialogOpen(false);
      setEditingStudent(null);
      setFormData({ name: '', email: '', password: '', cpf: '', company: '', phone: '', position: '' });
      loadStudents();
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.message || error.detail || 'Não foi possível atualizar o aluno',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async () => {
    if (!selectedStudent) return;

    try {
      await api.deleteUser(selectedStudent.id);
      toast({
        title: 'Sucesso',
        description: 'Aluno excluído com sucesso',
      });
      setIsDeleteDialogOpen(false);
      setSelectedStudent(null);
      loadStudents();
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.message || error.detail || 'Não foi possível excluir o aluno',
        variant: 'destructive',
      });
    }
  };

  const handleSendEmail = (student: Student) => {
    // TODO: Implementar envio de email
    console.log('Enviar email para:', student.email);
  };

  return (
    <div className="min-h-screen bg-background flex w-full">
      <AdminSidebar 
        collapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />

      <main className={cn(
        "transition-all duration-300 min-h-screen flex-1",
        sidebarCollapsed ? "ml-[72px]" : "ml-64"
      )}>
        <div className="p-6 lg:p-8 max-w-7xl">
          {/* Header */}
          <header className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-foreground mb-1">
                Gerenciar Alunos
              </h1>
              <p className="text-muted-foreground">
                Visualize, cadastre e gerencie todos os alunos da plataforma.
              </p>
            </div>
            <Button size="lg" className="gap-2" onClick={() => setIsCreateDialogOpen(true)}>
              <Plus size={18} />
              Cadastrar Aluno
            </Button>
          </header>

          {/* Filter Bar */}
          <div className="glass-card p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  placeholder="Buscar alunos..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
            </div>
          </div>

          {/* Students Table */}
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">
                      Aluno
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">
                      Empresa
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">
                      Cursos Atribuídos
                    </th>
                    <th className="text-right py-4 px-6 text-sm font-medium text-muted-foreground">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-12 text-center">
                        <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                        <p className="text-muted-foreground">
                          {searchQuery 
                            ? 'Nenhum aluno encontrado com os filtros aplicados.' 
                            : 'Nenhum aluno cadastrado.'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student) => (
                      <tr 
                        key={student.id} 
                        className="table-row-hover border-b border-border last:border-0"
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
                              <Users size={18} className="text-primary" />
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{student.name}</p>
                              <p className="text-sm text-muted-foreground">{student.email}</p>
                              {student.cpf && (
                                <p className="text-xs text-muted-foreground">CPF: {student.cpf}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-sm text-foreground">{student.company || '-'}</span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex flex-wrap gap-2">
                            {(() => {
                              const enrollments = studentEnrollments[student.id] || [];
                              if (enrollments.length === 0) {
                                return (
                                  <span className="text-xs text-muted-foreground">
                                    Nenhum curso atribuído
                                  </span>
                                );
                              }
                              return enrollments.slice(0, 3).map((enrollment) => {
                                const course = courses.find(c => c.id === enrollment.course_id);
                                if (!course) return null;
                                return (
                                  <span
                                    key={enrollment.id}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary border border-primary/20"
                                  >
                                    <BookOpen size={12} />
                                    {course.code}
                                  </span>
                                );
                              });
                            })()}
                            {(() => {
                              const enrollments = studentEnrollments[student.id] || [];
                              if (enrollments.length > 3) {
                                return (
                                  <span className="text-xs text-muted-foreground">
                                    +{enrollments.length - 3} mais
                                  </span>
                                );
                              }
                              return null;
                            })()}
                          </div>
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
                                <DropdownMenuItem onClick={() => handleEdit(student)}>
                                  <Edit size={14} className="mr-2" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={async () => {
                                    setSelectedStudent(student);
                                    await loadStudentEnrollments(student.id);
                                    setIsAssignDialogOpen(true);
                                  }}
                                >
                                  <UserPlus size={14} className="mr-2" />
                                  Atribuir Curso
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={async () => {
                                    setSelectedStudent(student);
                                    await loadStudentEnrollments(student.id);
                                    setIsAssignDialogOpen(true);
                                  }}
                                >
                                  <Edit size={14} className="mr-2" />
                                  Editar Atribuições
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleSendEmail(student)}>
                                  <MailIcon size={14} className="mr-2" />
                                  Enviar E-mail
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => {
                                    setSelectedStudent(student);
                                    setIsDeleteDialogOpen(true);
                                  }}
                                  className="text-destructive focus:text-destructive"
                                >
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

      {/* Create Student Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cadastrar Novo Aluno</DialogTitle>
            <DialogDescription>
              Preencha as informações para cadastrar um novo aluno.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome Completo *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Nome do aluno"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="email@exemplo.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha *</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Senha do aluno"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cpf">CPF *</Label>
                <Input
                  id="cpf"
                  value={formData.cpf}
                  onChange={(e) => {
                    // Formatar CPF automaticamente (apenas números)
                    const value = e.target.value.replace(/\D/g, '');
                    let formattedValue = value;
                    if (value.length <= 11) {
                      formattedValue = value.replace(/(\d{3})(\d)/, '$1.$2')
                                           .replace(/(\d{3})(\d)/, '$1.$2')
                                           .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
                    }
                    setFormData({ ...formData, cpf: formattedValue });
                  }}
                  placeholder="000.000.000-00"
                  maxLength={14}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company">Empresa</Label>
              <Input
                id="company"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder="Nome da empresa"
              />
            </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="(00) 00000-0000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="position">Cargo</Label>
                <Input
                  id="position"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  placeholder="Cargo"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreate}>
              Cadastrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Student Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Aluno</DialogTitle>
            <DialogDescription>
              Atualize as informações do aluno.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nome Completo *</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Nome do aluno"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-email">E-mail *</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="email@exemplo.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-password">Nova Senha (deixe em branco para manter a atual)</Label>
              <Input
                id="edit-password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Deixe em branco para manter a senha atual"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-cpf">CPF</Label>
                <Input
                  id="edit-cpf"
                  value={formData.cpf}
                  onChange={(e) => {
                    // Formatar CPF automaticamente (apenas números)
                    const value = e.target.value.replace(/\D/g, '');
                    let formattedValue = value;
                    if (value.length <= 11) {
                      formattedValue = value.replace(/(\d{3})(\d)/, '$1.$2')
                                           .replace(/(\d{3})(\d)/, '$1.$2')
                                           .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
                    }
                    setFormData({ ...formData, cpf: formattedValue });
                  }}
                  placeholder="000.000.000-00"
                  maxLength={14}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-company">Empresa</Label>
                <Input
                  id="edit-company"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="Nome da empresa"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Telefone</Label>
                <Input
                  id="edit-phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="(00) 00000-0000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-position">Cargo</Label>
                <Input
                  id="edit-position"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  placeholder="Cargo"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsEditDialogOpen(false);
              setEditingStudent(null);
              setFormData({ name: '', email: '', password: '', cpf: '', company: '', phone: '', position: '' });
            }}>
              Cancelar
            </Button>
            <Button onClick={handleUpdate}>
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Student Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir Aluno</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir o aluno <strong>{selectedStudent?.name}</strong>? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsDeleteDialogOpen(false);
              setSelectedStudent(null);
            }}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Course Dialog */}
      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Atribuir Curso</DialogTitle>
            <DialogDescription>
              Selecione o curso que deseja atribuir ao aluno <strong>{selectedStudent?.name}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Cursos já atribuídos */}
            {(() => {
              const enrollments = selectedStudent ? (studentEnrollments[selectedStudent.id] || []) : [];
              if (enrollments.length > 0) {
                return (
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">Cursos já atribuídos ({enrollments.length})</Label>
                    <div className="grid grid-cols-1 gap-2 p-3 bg-muted/50 rounded-lg border border-border">
                      {enrollments.map((enrollment) => {
                        const course = courses.find(c => c.id === enrollment.course_id);
                        if (!course) return null;
                        return (
                          <div
                            key={enrollment.id}
                            className="flex items-center justify-between p-2 bg-background rounded border border-border"
                          >
                            <div className="flex items-center gap-2">
                              <CheckCircle2 size={16} className="text-green-500" />
                              <span className="text-sm font-medium">{course.code} - {course.title}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground capitalize">
                                {enrollment.status === 'completed' ? 'Concluído' : 
                                  enrollment.status === 'in_progress' || enrollment.status === 'in-progress' ? 'Em andamento' :
                                  enrollment.status === 'quiz-pending' ? 'Aguardando quiz' : 'Não iniciado'}
                              </span>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive"
                                title="Remover atribuição"
                                onClick={async () => {
                                  try {
                                    await api.deleteEnrollment(enrollment.id);
                                    toast({
                                      title: 'Sucesso',
                                      description: 'Curso removido do aluno',
                                    });
                                    await loadStudentEnrollments(selectedStudent.id);
                                  } catch (error: any) {
                                    toast({
                                      title: 'Erro',
                                      description: error.message || 'Não foi possível remover o curso',
                                      variant: 'destructive',
                                    });
                                  }
                                }}
                              >
                                <Trash2 size={16} />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              }
              return null;
            })()}

            {/* Seleção de novo curso */}
            <div className="space-y-2">
              <Label htmlFor="course">Selecionar Novo Curso *</Label>
              <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um curso para atribuir" />
                </SelectTrigger>
                <SelectContent>
                  {Array.isArray(courses) && courses.map((course) => {
                    const enrollments = selectedStudent ? (studentEnrollments[selectedStudent.id] || []) : [];
                    const isAlreadyEnrolled = enrollments.some(e => e.course_id === course.id);
                    
                    return (
                      <SelectItem 
                        key={course.id}
                        value={String(course.id)}
                        disabled={isAlreadyEnrolled}
                        className={cn(
                          "capitalize",
                          isAlreadyEnrolled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                        )}
                      >
                        {course.code} - {course.title}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAssignCourse}>
              Atribuir Curso
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
