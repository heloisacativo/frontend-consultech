import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Award,
  Download,
  Eye,
  Calendar,
  FileText,
  CheckCircle2
} from 'lucide-react';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { NavbarMobile } from '@/components/NavbarMobile';
import { FooterMobile } from '@/components/FooterMobile';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

export const Certificates: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCertificates();
  }, []);

  const loadCertificates = async () => {
    try {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        navigate('/');
        return;
      }

      const certificatesData = await api.getCertificates(Number(userId));
      
      // Garantir que seja um array e fazer log para debug
      const certsArray = Array.isArray(certificatesData) ? certificatesData : [];
      console.log(`[CERTIFICATES FRONTEND] Carregados ${certsArray.length} certificados para usuário ${userId}`);
      certsArray.forEach((cert, index) => {
        console.log(`  [${index + 1}] ID: ${cert.id}, Curso: ${cert.course_code || cert.course_id}, Título: ${cert.course_title || 'N/A'}`);
      });
      
      setCertificates(certsArray);
    } catch (error) {
      console.error('Erro ao carregar certificados:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os certificados',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (certificate: any) => {
    let certificateUrl = certificate.certificate_url;
    
    // Se não tem URL, tentar gerar o PDF
    if (!certificateUrl) {
      try {
        toast({
          title: 'Gerando certificado',
          description: 'Aguarde enquanto o certificado é gerado...',
        });
        
        // Tentar gerar o PDF
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/certificates/${certificate.id}/generate-pdf`, {
          method: 'POST'
        });
        
        if (response.ok) {
          const result = await response.json();
          certificateUrl = result.certificate_url;
          // Atualizar na lista
          setCertificates(certificates.map(c => 
            c.id === certificate.id ? { ...c, certificate_url: certificateUrl } : c
          ));
        } else {
          throw new Error('Não foi possível gerar o certificado');
        }
      } catch (error) {
        toast({
          title: 'Erro',
          description: 'Não foi possível gerar o certificado. Tente novamente mais tarde.',
          variant: 'destructive',
        });
        return;
      }
    }
    
    if (certificateUrl) {
      const API_BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3001';
      const url = certificateUrl.startsWith('/') 
        ? `${API_BASE_URL}${certificateUrl}`
        : certificateUrl;
      
      // Abrir em nova aba para download
      window.open(url, '_blank');
    }
  };

  const handleView = async (certificate: any) => {
    let certificateUrl = certificate.certificate_url;
    
    // Se não tem URL, tentar gerar o PDF
    if (!certificateUrl) {
      try {
        toast({
          title: 'Gerando certificado',
          description: 'Aguarde enquanto o certificado é gerado...',
        });
        
        // Tentar gerar o PDF
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/certificates/${certificate.id}/generate-pdf`, {
          method: 'POST'
        });
        
        if (response.ok) {
          const result = await response.json();
          certificateUrl = result.certificate_url;
          // Atualizar na lista
          setCertificates(certificates.map(c => 
            c.id === certificate.id ? { ...c, certificate_url: certificateUrl } : c
          ));
        } else {
          throw new Error('Não foi possível gerar o certificado');
        }
      } catch (error) {
        toast({
          title: 'Erro',
          description: 'Não foi possível gerar o certificado. Tente novamente mais tarde.',
          variant: 'destructive',
        });
        return;
      }
    }
    
    if (certificateUrl) {
      const API_BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3001';
      const url = certificateUrl.startsWith('/') 
        ? `${API_BASE_URL}${certificateUrl}`
        : certificateUrl;
      
      window.open(url, '_blank');
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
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
        <div className="px-4 sm:px-8 lg:px-12 pt-5 pb-5 max-w-7xl mx-auto">
          {/* Header */}
          <header className="mb-8">
            <h1 className="text-2xl font-bold text-foreground mb-1">
              Meus Certificados
            </h1>
            <p className="text-muted-foreground">
              Visualize e baixe seus certificados de conclusão.
            </p>
          </header>

          {/* Certificates List */}
          {loading ? (
            <div className="glass-card p-12 text-center">
              <p className="text-muted-foreground">Carregando certificados...</p>
            </div>
          ) : certificates.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <Award className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Nenhum certificado disponível
              </h3>
              <p className="text-muted-foreground">
                Complete cursos para receber certificados.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {certificates.map((certificate) => (
                <div
                  key={certificate.id}
                  className="glass-card p-6 hover-lift"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Award size={24} className="text-primary" />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-foreground">
                            {certificate.course_code} - {certificate.course_title}
                          </h3>
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-success/10 text-success">
                            Válido
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <FileText size={16} />
                            <span>Certificado #{certificate.certificate_number}</span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar size={16} />
                            <span>Emitido em {formatDate(certificate.issued_at)}</span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <CheckCircle2 size={16} />
                            <span>Curso: {certificate.course_title}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleView(certificate)}
                        className="h-9 w-9"
                      >
                        <Eye size={16} />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDownload(certificate)}
                        className="h-9 w-9"
                      >
                        <Download size={16} />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <FooterMobile />
    </div>
  );
};

export default Certificates;
