import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, Shield, BookOpen, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Logo } from '@/components/Logo';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

type LoginStep = 'email' | 'password';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState<LoginStep>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !email.includes('@')) {
      setError('Por favor, insira um e-mail válido');
      return;
    }
    
    setStep('password');
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const user = await api.login(email, password);
      localStorage.setItem('userId', user.id.toString());
      localStorage.setItem('userRole', user.role);
      localStorage.setItem('userName', user.name);
      localStorage.setItem('userEmail', user.email);
      if (user.company) localStorage.setItem('userCompany', user.company);
      if (user.phone) localStorage.setItem('userPhone', user.phone);
      if (user.position) localStorage.setItem('userPosition', user.position);
      
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (error: any) {
      setError('Email ou senha incorretos');
      toast({
        title: 'Erro',
        description: 'Email ou senha incorretos',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Decorative */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-primary/70" />
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-20 w-72 h-72 bg-secondary/30 rounded-full blur-3xl" />
          <div className="absolute bottom-40 right-20 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />
        </div>
        
        <div className="relative z-10 flex flex-col justify-between p-12 text-primary-foreground">
          <Logo size="lg" />
          
          <div className="max-w-md space-y-8">
            <h1 className="text-4xl font-bold leading-tight">
              Capacite sua equipe em segurança do trabalho
            </h1>
            <p className="text-lg text-primary-foreground/80">
              Acesse cursos de NR, certificados e todo o conhecimento que sua empresa precisa para manter a conformidade.
            </p>
            
            <div className="grid grid-cols-3 gap-4 pt-8">
              <div className="flex flex-col items-center p-4 rounded-2xl bg-primary-foreground/10 backdrop-blur">
                <BookOpen className="w-8 h-8 mb-2" />
                <span className="text-sm font-medium">Cursos</span>
              </div>
              <div className="flex flex-col items-center p-4 rounded-2xl bg-primary-foreground/10 backdrop-blur">
                <Award className="w-8 h-8 mb-2" />
                <span className="text-sm font-medium">Certificados</span>
              </div>
              <div className="flex flex-col items-center p-4 rounded-2xl bg-primary-foreground/10 backdrop-blur">
                <Shield className="w-8 h-8 mb-2" />
                <span className="text-sm font-medium">Normas</span>
              </div>
            </div>
          </div>
          
          <p className="text-sm text-primary-foreground/60">
            © 2024 ConsulTech. Todos os direitos reservados.
          </p>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-12">
            <Logo size="lg" />
          </div>

          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Acesse sua plataforma de aprendizado
            </h2>
            <p className="text-muted-foreground mb-8">
              Cursos, certificados e conteúdos de segurança do trabalho
            </p>

            {step === 'email' ? (
              <form onSubmit={handleEmailSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium text-foreground">
                    E-mail
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoFocus
                  />
                </div>

                {error && (
                  <p className="text-sm text-destructive">{error}</p>
                )}

                <Button type="submit" size="lg" className="w-full">
                  Continuar
                  <ArrowRight size={18} />
                </Button>
              </form>
            ) : (
              <form onSubmit={handlePasswordSubmit} className="space-y-6 animate-slide-in">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 mb-6">
                  <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
                    <span className="text-sm font-semibold text-accent-foreground">
                      {email.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{email}</p>
                    <button
                      type="button"
                      onClick={() => setStep('email')}
                      className="text-xs text-primary hover:underline"
                    >
                      Alterar
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-medium text-foreground">
                    Senha
                  </label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoFocus
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    className="text-sm text-primary hover:underline"
                  >
                    Esqueceu a senha?
                  </button>
                </div>

                {error && (
                  <p className="text-sm text-destructive">{error}</p>
                )}

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Entrando...
                    </>
                  ) : (
                    'Entrar'
                  )}
                </Button>
              </form>
            )}

            <div className="mt-8 pt-8 border-t border-border">
              <p className="text-sm text-muted-foreground text-center">
                Problemas para acessar?{' '}
                <a href="#" className="text-primary hover:underline font-medium">
                  Fale com o suporte
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
