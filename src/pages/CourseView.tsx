import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  FileQuestion,
  Award,
} from 'lucide-react';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { NavbarMobile } from '@/components/NavbarMobile';
import { FooterMobile } from '@/components/FooterMobile';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface Video {
  id: number;
  title: string;
  description?: string;
  video_url: string;
  order_index: number;
}

interface Quiz {
  id: number;
  question: string;
  options: string[];
  correct_answer: number;
  order_index: number;
}

export const CourseView: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [course, setCourse] = useState<any>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [enrollment, setEnrollment] = useState<any>(null);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<{ [key: number]: number }>({});
  const [quizResults, setQuizResults] = useState<{ [key: number]: boolean }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [certificateGenerated, setCertificateGenerated] = useState(false);
  const [videoProgress, setVideoProgress] = useState<any[]>([]);
  const [watchedVideos, setWatchedVideos] = useState<Set<number>>(new Set());

  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (courseId) {
      loadCourse();
    }
  }, [courseId]);

  // Removido - agora a lógica está no loadCourse

  const loadCourse = async () => {
    try {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        navigate('/');
        return;
      }

      const courseData = await api.getCourse(Number(courseId));
      setCourse(courseData);

      const videosData = await api.getVideos(Number(courseId));
      // Ordenar vídeos por order_index
      const sortedVideos = Array.isArray(videosData) 
        ? videosData.sort((a: any, b: any) => (a.order_index || 0) - (b.order_index || 0))
        : [];
      setVideos(sortedVideos);

      const quizzesData = await api.getQuizzes(Number(courseId));
      setQuizzes((Array.isArray(quizzesData) ? quizzesData : []).map((q: any) => {
        try {
          return {
            ...q,
            options: q.options ? (typeof q.options === 'string' ? JSON.parse(q.options) : q.options) : [],
          };
        } catch (e) {
          console.error('Erro ao parsear options do quiz:', e);
          return {
            ...q,
            options: [],
          };
        }
      }));

      const enrollments = await api.getEnrollments({ userId: Number(userId), courseId: Number(courseId) });
      if (enrollments && Array.isArray(enrollments) && enrollments.length > 0) {
        const enrollmentData = enrollments[0];
        setEnrollment(enrollmentData);
        
        // Verificar se o curso foi iniciado
        if (enrollmentData.status === 'not-started') {
          toast({
            title: 'Curso não iniciado',
            description: 'Por favor, inicie o curso na página de cursos antes de continuar.',
            variant: 'destructive',
          });
          navigate('/courses');
          return;
        }
        
        // Buscar progresso dos vídeos
        let progressData: any[] = [];
        try {
          const progressResponse = await api.getVideoProgress(enrollmentData.id);
          // Garantir que seja um array
          progressData = Array.isArray(progressResponse) ? progressResponse : [];
        } catch (error) {
          console.warn('Erro ao buscar progresso de vídeos, usando array vazio:', error);
          progressData = [];
        }
        
        setVideoProgress(progressData);
        
        // Criar Set com IDs dos vídeos assistidos
        const watched = new Set<number>(
          progressData
            .filter((p: any) => p && (p.watched === 1 || p.watched === true))
            .map((p: any) => Number(p.video_id))
        );
        setWatchedVideos(watched);
        
        // Determinar qual vídeo deve ser exibido
        if (sortedVideos.length > 0) {
          // Encontrar o primeiro vídeo não assistido
          const firstUnwatchedIndex = sortedVideos.findIndex((v: any) => !watched.has(v.id));
          if (firstUnwatchedIndex >= 0) {
            setCurrentVideoIndex(firstUnwatchedIndex);
            setShowQuiz(false);
          } else {
            // Todos os vídeos foram assistidos, verificar se já completou o quiz
            if (enrollmentData.status === 'completed') {
              setShowQuiz(true);
              setQuizSubmitted(true);
            } else if (enrollmentData.status === 'quiz-pending' || enrollmentData.status === 'in-progress') {
              // Todos os vídeos assistidos, mostrar quiz
              setShowQuiz(true);
            }
          }
        }
      } else {
        // Se não há enrollment, o usuário não está inscrito no curso
        toast({
          title: 'Acesso Negado',
          description: 'Você não está inscrito neste curso. Por favor, entre em contato com o administrador.',
          variant: 'destructive',
        });
        navigate('/courses');
      }
    } catch (error: any) {
      console.error('Erro ao carregar curso:', error);
      
      // Extrair mensagem de erro de forma mais robusta
      let errorMessage = 'Não foi possível carregar o curso';
      
      if (error?.error) {
        // Se o erro tem uma propriedade 'error' (resposta JSON)
        errorMessage = typeof error.error === 'string' ? error.error : errorMessage;
      } else if (error?.message) {
        errorMessage = error.message;
      } else if (error?.detail) {
        errorMessage = error.detail;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }
      
      toast({
        title: 'Erro ao carregar curso',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const handleVideoEnd = async () => {
    if (!enrollment) return;

    const currentVideo = videos[currentVideoIndex];
    
    // Marcar vídeo como assistido
    await api.updateVideoProgress({
      enrollment_id: enrollment.id,
      video_id: currentVideo.id,
      watched: true,
      watched_duration: 100,
    });

    // Atualizar Set de vídeos assistidos
    const newWatched = new Set(watchedVideos);
    newWatched.add(currentVideo.id);
    setWatchedVideos(newWatched);

    // Verificar se há próximo vídeo
    const nextVideoIndex = currentVideoIndex + 1;
    if (nextVideoIndex < videos.length) {
      // Atualizar progresso do enrollment
      const progressPercent = Math.round(((nextVideoIndex) / videos.length) * 100);
      await api.updateProgress(enrollment.id, {
        progress: progressPercent,
        current_video_id: videos[nextVideoIndex].id,
        status: 'in-progress',
      });
      
      // Ir para o próximo vídeo
      setCurrentVideoIndex(nextVideoIndex);
      toast({
        title: 'Vídeo Concluído',
        description: 'Você pode continuar para o próximo vídeo.',
      });
    } else {
      // Todos os vídeos assistidos, mostrar quiz
      await api.updateProgress(enrollment.id, {
        progress: 100,
        status: 'quiz-pending',
      });
      setShowQuiz(true);
      toast({
        title: 'Parabéns!',
        description: 'Você completou todos os vídeos. Agora é hora do quiz!',
      });
    }

    // Recarregar dados
    await loadCourse();
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      const duration = videoRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleQuizSubmit = async () => {
    if (!enrollment) return;

    const results: { [key: number]: boolean } = {};
    let correctCount = 0;

    for (const quiz of quizzes) {
      const selected = quizAnswers[quiz.id];
      const isCorrect = selected === quiz.correct_answer;
      results[quiz.id] = isCorrect;
      
      if (isCorrect) correctCount++;

      await api.submitQuizAnswer({
        enrollment_id: enrollment.id,
        quiz_id: quiz.id,
        selected_answer: selected,
      });
    }

    setQuizResults(results);
    setQuizSubmitted(true);

    // Calcular média: precisa acertar 70% (arredondado para cima)
    const totalQuestions = quizzes.length;
    const minimumCorrect = Math.ceil(totalQuestions * 0.7);
    const passed = correctCount >= minimumCorrect;

    if (passed) {
      // Gerar certificado
      try {
        await api.generateCertificate({
          user_id: enrollment.user_id,
          course_id: enrollment.course_id,
        });
        setCertificateGenerated(true);
        await api.updateProgress(enrollment.id, {
          status: 'completed',
        });
        toast({
          title: 'Parabéns!',
          description: `Você completou o curso e recebeu um certificado! (${correctCount}/${totalQuestions} acertos)`,
        });
      } catch (error) {
        toast({
          title: 'Erro',
          description: 'Não foi possível gerar o certificado',
          variant: 'destructive',
        });
      }
    } else {
      // Atualizar status para permitir nova tentativa
      await api.updateProgress(enrollment.id, {
        status: 'in-progress', // Volta para in-progress para permitir revisão
      });
      
      toast({
        title: 'Quiz Incompleto',
        description: `Você acertou ${correctCount} de ${totalQuestions} questões. É necessário acertar pelo menos ${minimumCorrect} para aprovar. Revise os vídeos e tente novamente!`,
        variant: 'destructive',
      });
      // Permitir revisão dos vídeos após falha
      setShowQuiz(false);
    }
  };

  const currentVideo = videos[currentVideoIndex];
  
  // Verificar se o vídeo atual está desbloqueado
  const isCurrentVideoUnlocked = currentVideo 
    ? (currentVideoIndex === 0 || (currentVideoIndex > 0 && watchedVideos.has(videos[currentVideoIndex - 1].id)))
    : false;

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
        <div className="p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
            <Button variant="ghost" size="icon" onClick={() => navigate('/courses')} className="flex-shrink-0">
              <ArrowLeft size={20} />
            </Button>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-foreground break-words">
                {course?.code} - {course?.title}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground break-words">{course?.description}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            {/* Video Player */}
            <div className="lg:col-span-2">
              {showQuiz ? (
                <div className="glass-card p-4 sm:p-6">
                  <div className="flex items-center gap-2 mb-4 sm:mb-6">
                    <FileQuestion size={20} className="text-primary sm:w-6 sm:h-6" />
                    <h2 className="text-lg sm:text-xl font-semibold">Quiz Final</h2>
                  </div>
                  
                  <div className="space-y-6">
                    {quizzes.map((quiz) => (
                      <div key={quiz.id} className="space-y-3">
                        <h3 className="font-medium">{quiz.question}</h3>
                        <div className="space-y-2">
                          {quiz.options.map((option, index) => (
                            <button
                              key={index}
                              onClick={() => {
                                if (!quizSubmitted) {
                                  setQuizAnswers({ ...quizAnswers, [quiz.id]: index });
                                }
                              }}
                              className={cn(
                                "w-full p-3 text-left rounded-lg border transition-colors",
                                quizAnswers[quiz.id] === index
                                  ? "border-primary bg-primary/10"
                                  : "border-border hover:bg-muted",
                                quizSubmitted && quizResults[quiz.id] !== undefined && index === quiz.correct_answer
                                  ? "border-success bg-success/10"
                                  : "",
                                quizSubmitted && quizAnswers[quiz.id] === index && !quizResults[quiz.id]
                                  ? "border-destructive bg-destructive/10"
                                  : ""
                              )}
                              disabled={quizSubmitted}
                            >
                              <div className="flex items-center gap-2">
                                {quizSubmitted && index === quiz.correct_answer && (
                                  <CheckCircle2 size={16} className="text-success" />
                                )}
                                {quizSubmitted && quizAnswers[quiz.id] === index && !quizResults[quiz.id] && (
                                  <XCircle size={16} className="text-destructive" />
                                )}
                                <span>{option}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    
                    {certificateGenerated && (
                      <div className="p-4 rounded-lg bg-success/10 border border-success text-center">
                        <Award size={32} className="mx-auto mb-2 text-success" />
                        <p className="font-semibold text-success">Certificado Gerado!</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Seu certificado está disponível na página de certificados.
                        </p>
                      </div>
                    )}

                    {quizSubmitted && !certificateGenerated && (
                      <div className="p-4 rounded-lg bg-muted border border-border">
                        <p className="text-sm text-muted-foreground mb-3">
                          Você pode revisar os vídeos e tentar novamente. Clique no botão abaixo para voltar aos vídeos.
                        </p>
                        <Button 
                          onClick={() => {
                            setShowQuiz(false);
                            setQuizSubmitted(false);
                            setQuizAnswers({});
                            setQuizResults({});
                          }} 
                          variant="outline" 
                          size="lg" 
                          className="w-full"
                        >
                          Revisar Vídeos e Tentar Novamente
                        </Button>
                      </div>
                    )}

                    {!quizSubmitted && (
                      <Button onClick={handleQuizSubmit} size="lg" className="w-full">
                        Enviar Respostas
                      </Button>
                    )}
                  </div>
                </div>
              ) : currentVideo && isCurrentVideoUnlocked ? (
                <div className="glass-card overflow-hidden">
                  <div className="relative bg-black aspect-video">
                    <video
                      ref={videoRef}
                      src={currentVideo.video_url.startsWith('/') 
                        ? `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3001'}${currentVideo.video_url}` 
                        : currentVideo.video_url}
                      className="w-full h-full"
                      onTimeUpdate={handleTimeUpdate}
                      onEnded={handleVideoEnd}
                      onPlay={() => setPlaying(true)}
                      onPause={() => setPlaying(false)}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-16 h-16 rounded-full bg-black/50 hover:bg-black/70"
                        onClick={() => {
                          if (videoRef.current) {
                            if (playing) {
                              videoRef.current.pause();
                            } else {
                              videoRef.current.play();
                            }
                          }
                        }}
                      >
                        {playing ? <Pause size={24} /> : <Play size={24} />}
                      </Button>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-black/50 p-4">
                      <Progress value={progress} className="mb-2" />
                      <div className="flex items-center justify-between text-white">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (videoRef.current) {
                                videoRef.current.muted = !muted;
                                setMuted(!muted);
                              }
                            }}
                          >
                            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                          </Button>
                        </div>
                        <Button variant="ghost" size="icon">
                          <Maximize size={16} />
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 sm:p-6">
                    <h2 className="text-lg sm:text-xl font-semibold mb-2 break-words">{currentVideo.title}</h2>
                    <p className="text-sm sm:text-base text-muted-foreground break-words">{currentVideo.description}</p>
                  </div>
                </div>
              ) : currentVideo && !isCurrentVideoUnlocked ? (
                <div className="glass-card p-12 text-center">
                  <div className="max-w-md mx-auto">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted-foreground">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Vídeo Bloqueado</h3>
                    <p className="text-muted-foreground mb-4">
                      Você precisa assistir os vídeos anteriores para desbloquear este conteúdo.
                    </p>
                    {currentVideoIndex > 0 && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          // Voltar para o último vídeo assistido ou o primeiro
                          const lastWatchedIndex = videos.findIndex((v, idx) => 
                            idx < currentVideoIndex && watchedVideos.has(v.id)
                          );
                          if (lastWatchedIndex >= 0) {
                            setCurrentVideoIndex(lastWatchedIndex);
                          } else {
                            setCurrentVideoIndex(0);
                          }
                        }}
                      >
                        Voltar para o Vídeo Anterior
                      </Button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="glass-card p-12 text-center">
                  <p className="text-muted-foreground">Nenhum vídeo disponível</p>
                </div>
              )}
            </div>

            {/* Sidebar - Video List */}
            <div className="glass-card p-3 sm:p-4">
              <h3 className="text-sm sm:text-base font-semibold mb-3 sm:mb-4">Aulas do Curso</h3>
              <div className="space-y-2 max-h-[60vh] lg:max-h-none overflow-y-auto">
                {videos.map((video, index) => {
                  const isWatched = watchedVideos.has(video.id);
                  const isCurrent = index === currentVideoIndex;
                  // Vídeo está liberado se:
                  // - É o primeiro vídeo (index 0)
                  // - O vídeo anterior foi assistido
                  const isUnlocked = index === 0 || (index > 0 && watchedVideos.has(videos[index - 1].id));
                  const isDisabled = !isUnlocked && !isCurrent;

                  return (
                    <button
                      key={video.id}
                      onClick={() => {
                        if (isUnlocked || isCurrent) {
                          setCurrentVideoIndex(index);
                        }
                      }}
                      disabled={isDisabled}
                      className={cn(
                        "w-full p-3 text-left rounded-lg border transition-colors",
                        isCurrent
                          ? "border-primary bg-primary/10"
                          : isDisabled
                          ? "border-border bg-muted/50 opacity-50 cursor-not-allowed"
                          : "border-border hover:bg-muted cursor-pointer"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium relative",
                          isCurrent
                            ? "bg-primary text-primary-foreground"
                            : isWatched
                            ? "bg-success/10 text-success"
                            : isUnlocked
                            ? "bg-muted text-muted-foreground"
                            : "bg-muted/50 text-muted-foreground"
                        )}>
                          {isWatched ? (
                            <CheckCircle2 size={16} />
                          ) : (
                            index + 1
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{video.title}</p>
                          {isWatched && (
                            <p className="text-xs text-muted-foreground">Concluído</p>
                          )}
                          {isDisabled && !isWatched && (
                            <p className="text-xs text-muted-foreground">Bloqueado</p>
                          )}
                        </div>
                        {!isUnlocked && !isWatched && (
                          <div className="text-muted-foreground">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                            </svg>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
              {enrollment && (
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Progresso</span>
                    <span className="text-sm font-medium">{enrollment.progress}%</span>
                  </div>
                  <Progress value={enrollment.progress} />
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <FooterMobile />
    </div>
  );
};

export default CourseView;
