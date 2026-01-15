import React, { useState } from 'react';
import { 
  User,
  Mail,
  Phone,
  Building,
  Save,
  Edit,
  Lock,
  Bell,
  Shield
} from 'lucide-react';
import { DashboardSidebar } from '@/components/DashboardSidebar';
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
    // TODO: Implementar salvamento do perfil
    console.log('Salvar perfil:', formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // TODO: Restaurar dados originais
  };

  return (
    <div className="min-h-screen bg-background flex w-full">
      <DashboardSidebar 
        collapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />

      <main className={cn(
        "transition-all duration-300 min-h-screen flex-1",
        sidebarCollapsed ? "ml-[72px]" : "ml-64"
      )}>
        <div className="p-6 lg:p-8 max-w-4xl">
          {/* Header */}
          <header className="mb-8">
            <h1 className="text-2xl font-bold text-foreground mb-1">
              Meu Perfil
            </h1>
            <p className="text-muted-foreground">
              Gerencie suas informações pessoais e preferências.
            </p>
          </header>

          {/* Profile Card */}
          <div className="glass-card p-6 mb-6">
            <div className="flex items-center gap-6 mb-8">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                <User size={40} className="text-primary" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-foreground mb-1">
                  {formData.name}
                </h2>
                <p className="text-muted-foreground">{formData.email}</p>
              </div>
              {!isEditing && (
                <Button onClick={() => setIsEditing(true)}>
                  <Edit size={16} className="mr-2" />
                  Editar Perfil
                </Button>
              )}
            </div>

            {/* Form */}
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome Completo</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    disabled={!isEditing}
                    placeholder="(00) 00000-0000"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company">Empresa</Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    disabled={!isEditing}
                    placeholder="Nome da empresa"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="position">Cargo</Label>
                  <Input
                    id="position"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    disabled={!isEditing}
                    placeholder="Seu cargo na empresa"
                  />
                </div>
              </div>

              {isEditing && (
                <div className="flex gap-3 pt-4 border-t border-border">
                  <Button onClick={handleSave}>
                    <Save size={16} className="mr-2" />
                    Salvar Alterações
                  </Button>
                  <Button variant="outline" onClick={handleCancel}>
                    Cancelar
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Security Section */}
          <div className="glass-card p-6 mb-6">
            <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Shield size={20} />
              Segurança
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">Alterar Senha</p>
                  <p className="text-sm text-muted-foreground">
                    Atualize sua senha regularmente para manter sua conta segura
                  </p>
                </div>
                <Button variant="outline">
                  <Lock size={16} className="mr-2" />
                  Alterar Senha
                </Button>
              </div>
            </div>
          </div>

          {/* Preferences Section */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Bell size={20} />
              Preferências
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">Notificações por E-mail</p>
                  <p className="text-sm text-muted-foreground">
                    Receba atualizações sobre seus cursos e certificados
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Configurar
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;
