import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Upload,
  Video,
  FileQuestion,
  X,
} from 'lucide-react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { NavbarMobile } from '@/components/NavbarMobile';
import { FooterMobile } from '@/components/FooterMobile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface Video {
  id?: number;
  title: string;
  description?: string;
  video_url?: string;
  order_index: number;
  file?: File;
}

interface Quiz {
  id?: number;
  question: string;
  options: string[];
  correct_answer: number;
  order_index: number;
}

export const CourseEdit: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    code: '',
    title: '',
    description: '',
    author: '',
    status: 'draft' as 'draft' | 'published',
    image_url: '',
    certificate_template_id: null as number | null,
  });

  const [videos, setVideos] = useState<Video[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [certificateTemplates, setCertificateTemplates] = useState<any[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  useEffect(() => {
    loadCertificateTemplates();
    if (id) {
      loadCourse();
    }
  }, [id]);

  const loadCertificateTemplates = async () => {
    try {
      setLoadingTemplates(true);
      const templates = await api.getCertificateTemplates();
      console.log('Templates carregados:', templates);
      setCertificateTemplates(Array.isArray(templates) ? templates : []);
      if (!Array.isArray(templates) || templates.length === 0) {
        console.warn('Nenhum template de certificado encontrado');
      }
    } catch (error) {
      console.error('Erro ao carregar templates de certificado:', error);
      setCertificateTemplates([]);
      toast({
        title: 'Aviso',
        description: 'Não foi possível carregar os templates de certificado',
        variant: 'destructive',
      });
    } finally {
      setLoadingTemplates(false);
    }
  };

  const loadCourse = async () => {
    try {
      setLoading(true);
      const course = await api.getCourse(Number(id));
      setFormData({
        code: course.code || '',
        title: course.title || '',
        description: course.description || '',
        author: course.author || '',
        status: course.status || 'draft',
        image_url: course.image_url || '',
        certificate_template_id: course.certificate_template_id ? Number(course.certificate_template_id) : null,
      });
      
      if (course.image_url) {
        const API_BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3001';
        setImagePreview(course.image_url.startsWith('/') 
          ? `${API_BASE_URL}${course.image_url}` 
          : course.image_url);
      }

      const courseVideos = await api.getVideos(Number(id));
      setVideos(Array.isArray(courseVideos) ? courseVideos.map((v: any) => ({
        id: v.id,
        title: v.title || '',
        description: v.description || '',
        video_url: v.video_url,
        order_index: v.order_index || 0,
      })) : []);

      const courseQuizzes = await api.getQuizzes(Number(id));
      setQuizzes(Array.isArray(courseQuizzes) ? courseQuizzes.map((q: any) => ({
        id: q.id,
        question: q.question || '',
        // options já vem como array do backend, não precisa fazer JSON.parse
        options: Array.isArray(q.options) ? q.options : (typeof q.options === 'string' ? JSON.parse(q.options) : ['', '', '', '']),
        correct_answer: q.correct_answer || 0,
        order_index: q.order_index || 0,
      })) : []);
    } catch (error: any) {
      console.error('Erro ao carregar curso:', error);
      toast({
        title: 'Erro',
        description: error.message || error.error || 'Não foi possível carregar o curso',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
    const response = await fetch(`${API_BASE_URL}/courses/upload-image`, {
      method: 'POST',
      body: formData
    });
    
    if (!response.ok) {
      throw new Error('Erro ao fazer upload da imagem');
    }
    
    const result = await response.json();
    return result.image_url;
  };

  const handleSave = async () => {
    if (!formData.code || !formData.title || !formData.author) {
      toast({
        title: 'Erro',
        description: 'Preencha todos os campos obrigatórios',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      // Upload da imagem se houver
      let imageUrl = formData.image_url;
      if (imageFile) {
        imageUrl = await handleImageUpload(imageFile);
      }
      
      const courseData = {
        ...formData,
        image_url: imageUrl
      };
      
      let courseId = id ? Number(id) : null;
      
      if (!courseId) {
        const newCourse = await api.createCourse(courseData);
        courseId = newCourse.id;
      } else {
        await api.updateCourse(courseId, courseData);
      }

      // Upload videos
      for (const video of videos) {
        if (video.file) {
          const formData = new FormData();
          formData.append('file', video.file); // Mudado de 'video' para 'file'
          formData.append('title', video.title);
          formData.append('description', video.description || '');
          formData.append('order_index', video.order_index.toString());
          await api.uploadVideo(courseId!, formData);
        }
      }

      // Save quizzes
      for (const quiz of quizzes) {
        if (!quiz.id) {
          await api.createQuiz(courseId!, {
            question: quiz.question,
            options: quiz.options,
            correct_answer: quiz.correct_answer,
            order_index: quiz.order_index,
          });
        }
      }

      toast({
        title: 'Sucesso',
        description: 'Curso salvo com sucesso!',
      });
      
      navigate('/admin/courses');
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.message || 'Não foi possível salvar o curso',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const addVideo = () => {
    setVideos([...videos, {
      title: '',
      description: '',
      order_index: videos.length,
    }]);
  };

  const removeVideo = (index: number) => {
    const video = videos[index];
    if (video.id) {
      api.deleteVideo(video.id);
    }
    setVideos(videos.filter((_, i) => i !== index));
  };

  const updateVideo = (index: number, field: keyof Video, value: any) => {
    const updated = [...videos];
    updated[index] = { ...updated[index], [field]: value };
    setVideos(updated);
  };

  const addQuiz = () => {
    setQuizzes([...quizzes, {
      question: '',
      options: ['', '', '', ''],
      correct_answer: 0,
      order_index: quizzes.length,
    }]);
  };

  const removeQuiz = (index: number) => {
    setQuizzes(quizzes.filter((_, i) => i !== index));
  };

  const updateQuiz = (index: number, field: keyof Quiz, value: any) => {
    const updated = [...quizzes];
    updated[index] = { ...updated[index], [field]: value };
    setQuizzes(updated);
  };

  const updateQuizOption = (quizIndex: number, optionIndex: number, value: string) => {
    const updated = [...quizzes];
    updated[quizIndex].options[optionIndex] = value;
    setQuizzes(updated);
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
        <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate('/admin/courses')}
              className="sm:relative absolute top-4 right-4 sm:top-0 sm:right-0 sm:static"
            >
              <ArrowLeft size={20} />
            </Button>
            <div className="flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-foreground">
                {id ? 'Editar Curso' : 'Novo Curso'}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground">
                {id ? 'Atualize as informações do curso' : 'Crie um novo curso com vídeos e quiz'}
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="space-y-4 sm:space-y-6">
            {/* Basic Info */}
            <div className="glass-card p-4 sm:p-6">
              <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Informações Básicas</h2>
              <div className="space-y-3 sm:space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="code">Código do Curso *</Label>
                    <Input
                      id="code"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      placeholder="Ex: NR 10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value: any) => setFormData({ ...formData, status: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Rascunho</SelectItem>
                        <SelectItem value="published">Publicado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title">Título *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Nome do curso"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    placeholder="Descrição do curso"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="author">Autor *</Label>
                  <Input
                    id="author"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    placeholder="Nome do autor"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="image">Imagem do Curso</Label>
                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center">
                    <Input
                      id="image"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setImageFile(file);
                          const reader = new FileReader();
                          reader.onload = (e) => {
                            setImagePreview(e.target?.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="flex-1 w-full"
                    />
                    {imagePreview && (
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg"
                      />
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="certificate_template">Template de Certificado</Label>
                  <Select
                    value={formData.certificate_template_id?.toString() || 'none'}
                    onValueChange={(value) => setFormData({ 
                      ...formData, 
                      certificate_template_id: value === 'none' ? null : Number(value)
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um template de certificado" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Nenhum</SelectItem>
                      {loadingTemplates ? (
                        <SelectItem value="loading" disabled>
                          Carregando templates...
                        </SelectItem>
                      ) : certificateTemplates.length === 0 ? (
                        <SelectItem value="no-templates" disabled>
                          Nenhum template disponível
                        </SelectItem>
                      ) : (
                        certificateTemplates.map((template) => (
                          <SelectItem key={template.id} value={template.id.toString()}>
                            {template.name} {template.description ? `- ${template.description}` : ''} ({template.template_path})
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Videos */}
            <div className="glass-card p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-4">
                <h2 className="text-base sm:text-lg font-semibold">Vídeos do Curso</h2>
                <Button onClick={addVideo} size="sm" className="w-full sm:w-auto">
                  <Plus size={16} className="mr-2" />
                  Adicionar Vídeo
                </Button>
              </div>
              <div className="space-y-4">
                {videos.map((video, index) => (
                  <div key={index} className="p-3 sm:p-4 border border-border rounded-lg space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <Video size={18} className="text-primary flex-shrink-0" />
                        <span className="font-medium text-sm sm:text-base truncate">Vídeo {index + 1}</span>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => removeVideo(index)} className="flex-shrink-0">
                        <Trash2 size={16} />
                      </Button>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <Label>Título do Vídeo</Label>
                        <Input
                          value={video.title}
                          onChange={(e) => updateVideo(index, 'title', e.target.value)}
                          placeholder="Título do vídeo"
                        />
                      </div>
                      <div>
                        <Label>Descrição</Label>
                        <Textarea
                          value={video.description || ''}
                          onChange={(e) => updateVideo(index, 'description', e.target.value)}
                          rows={2}
                          placeholder="Descrição do vídeo"
                        />
                      </div>
                      {!video.video_url && (
                        <div>
                          <Label>Arquivo de Vídeo</Label>
                          <Input
                            type="file"
                            accept="video/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) updateVideo(index, 'file', file);
                            }}
                          />
                        </div>
                      )}
                      {video.video_url && (
                        <div className="text-sm text-muted-foreground">
                          Vídeo: {video.video_url}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {videos.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhum vídeo adicionado. Clique em "Adicionar Vídeo" para começar.
                  </p>
                )}
              </div>
            </div>

            {/* Quizzes */}
            <div className="glass-card p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-4">
                <h2 className="text-base sm:text-lg font-semibold">Quiz Final</h2>
                <Button onClick={addQuiz} size="sm" className="w-full sm:w-auto">
                  <Plus size={16} className="mr-2" />
                  Adicionar Pergunta
                </Button>
              </div>
              <div className="space-y-4">
                {quizzes.map((quiz, quizIndex) => (
                  <div key={quizIndex} className="p-3 sm:p-4 border border-border rounded-lg space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <FileQuestion size={18} className="text-primary flex-shrink-0" />
                        <span className="font-medium text-sm sm:text-base truncate">Pergunta {quizIndex + 1}</span>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => removeQuiz(quizIndex)} className="flex-shrink-0">
                        <Trash2 size={16} />
                      </Button>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <Label>Pergunta</Label>
                        <Input
                          value={quiz.question}
                          onChange={(e) => updateQuiz(quizIndex, 'question', e.target.value)}
                          placeholder="Digite a pergunta"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Opções de Resposta</Label>
                        {quiz.options.map((option, optionIndex) => (
                          <div key={optionIndex} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                            <Input
                              value={option}
                              onChange={(e) => updateQuizOption(quizIndex, optionIndex, e.target.value)}
                              placeholder={`Opção ${optionIndex + 1}`}
                              className="flex-1"
                            />
                            <Button
                              variant={quiz.correct_answer === optionIndex ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => updateQuiz(quizIndex, 'correct_answer', optionIndex)}
                              className="w-full sm:w-auto"
                            >
                              Correta
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
                {quizzes.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhuma pergunta adicionada. Adicione perguntas para o quiz final.
                  </p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button onClick={handleSave} disabled={loading} size="lg" className="w-full sm:w-auto">
                <Save size={18} className="mr-2" />
                {loading ? 'Salvando...' : 'Salvar Curso'}
              </Button>
              <Button variant="outline" onClick={() => navigate('/admin/courses')} className="w-full sm:w-auto">
                Cancelar
              </Button>
            </div>
          </div>
        </div>
      </main>
      <FooterMobile isAdmin />
    </div>
  );
};

export default CourseEdit;
