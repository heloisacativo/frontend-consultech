import React, { useState } from 'react';
import {
  User,
  Save,
  Edit,
  Lock,
  Bell,
  Shield,
} from 'lucide-react';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { NavbarMobile } from '@/components/NavbarMobile';
import { FooterMobile } from '@/components/FooterMobile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export const Profile: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: 'Usuário',
    email: 'email@exemplo.com',
    phone: '',
    company: '',
    position: '',
  });

  const handleSave = () => {
    console.log('Salvar perfil:', formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-background flex w-full">
      {/* Mobile */}
      <NavbarMobile />

      {/* Desktop */}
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
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {/* Header */}
          <header className="mb-6">
            <h1 className="text-2xl font-bold">Meu Perfil</h1>
            <p className="text-muted-foreground text-sm">
              Gerencie suas informações pessoais e preferências.
            </p>
          </header>

          {/* Profile Card */}
          <div className="glass-card p-4 sm:p-6 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 mb-6">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto sm:mx-0">
                <User size={40} className="text-primary" />
              </div>

              <div className="flex-1 text-center sm:text-left">
                <h2 className="text-xl font-semibold">{formData.name}</h2>
                <p className="text-muted-foreground text-sm">
                  {formData.email}
                </p>
              </div>

              {!isEditing && (
                <Button
                  onClick={() => setIsEditing(true)}
                  className="w-full sm:w-auto"
                >
                  <Edit size={16} className="mr-2" />
                  Editar Perfil
                </Button>
              )}
            </div>

            {/* Form */}
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-2">
                  <Label>Nome Completo</Label>
                  <Input
                    value={formData.name}
                    disabled={!isEditing}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label>E-mail</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    disabled={!isEditing}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label>Telefone</Label>
                  <Input
                    value={formData.phone}
                    disabled={!isEditing}
                    placeholder="(00) 00000-0000"
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label>Empresa</Label>
                  <Input
                    value={formData.company}
                    disabled={!isEditing}
                    onChange={(e) =>
                      setFormData({ ...formData, company: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label>Cargo</Label>
                  <Input
                    value={formData.position}
                    disabled={!isEditing}
                    onChange={(e) =>
                      setFormData({ ...formData, position: e.target.value })
                    }
                  />
                </div>
              </div>

              {isEditing && (
                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
                  <Button onClick={handleSave} className="w-full sm:w-auto">
                    <Save size={16} className="mr-2" />
                    Salvar
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleCancel}
                    className="w-full sm:w-auto"
                  >
                    Cancelar
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Security */}
          <div className="glass-card p-4 sm:p-6 mb-6">
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <Shield size={20} /> Segurança
            </h3>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="font-medium">Alterar Senha</p>
                <p className="text-sm text-muted-foreground">
                  Mantenha sua conta protegida
                </p>
              </div>

              <Button variant="outline" className="w-full sm:w-auto">
                <Lock size={16} className="mr-2" />
                Alterar Senha
              </Button>
            </div>
          </div>

          {/* Preferences */}
          <div className="glass-card p-4 sm:p-6">
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <Bell size={20} /> Preferências
            </h3>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="font-medium">Notificações por E-mail</p>
                <p className="text-sm text-muted-foreground">
                  Atualizações sobre cursos e certificados
                </p>
              </div>

              <Button variant="outline" size="sm" className="w-full sm:w-auto">
                Configurar
              </Button>
            </div>
          </div>
        </div>
      </main>

      <FooterMobile />
    </div>
  );
};

export default Profile;
