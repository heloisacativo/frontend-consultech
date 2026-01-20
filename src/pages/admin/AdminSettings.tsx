import React, { useState } from 'react';
import { 
  Settings,
  Save,
  Bell,
  Mail,
  Shield,
  Users,
  Globe,
  Palette,
} from 'lucide-react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { NavbarMobile } from '@/components/NavbarMobile';
import { FooterMobile } from '@/components/FooterMobile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export const AdminSettings: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [settings, setSettings] = useState({
    platformName: 'ConsulTech Learn',
    platformDescription: 'Plataforma de aprendizado em segurança do trabalho',
    supportEmail: 'suporte@consultech.com',
    maxStudentsPerCourse: 100,
    enableNotifications: true,
    enableEmailNotifications: true,
    requireEmailVerification: false,
    allowPublicRegistration: true,
  });

  const handleSave = () => {
    // TODO: Implementar salvamento de configurações
    console.log('Salvar configurações:', settings);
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
        <div className="p-6 lg:p-8 max-w-4xl">
          {/* Header */}
          <header className="mb-8">
            <h1 className="text-2xl font-bold text-foreground mb-1">
              Configurações
            </h1>
            <p className="text-muted-foreground">
              Gerencie as configurações gerais da plataforma.
            </p>
          </header>

          <Tabs defaultValue="general" className="space-y-6">
            <TabsList>
              <TabsTrigger value="general">Geral</TabsTrigger>
              <TabsTrigger value="notifications">Notificações</TabsTrigger>
              <TabsTrigger value="security">Segurança</TabsTrigger>
              <TabsTrigger value="appearance">Aparência</TabsTrigger>
            </TabsList>

            {/* General Settings */}
            <TabsContent value="general" className="space-y-6">
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
                  <Globe size={20} />
                  Informações da Plataforma
                </h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="platformName">Nome da Plataforma</Label>
                    <Input
                      id="platformName"
                      value={settings.platformName}
                      onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="platformDescription">Descrição</Label>
                    <Textarea
                      id="platformDescription"
                      value={settings.platformDescription}
                      onChange={(e) => setSettings({ ...settings, platformDescription: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="supportEmail">E-mail de Suporte</Label>
                    <Input
                      id="supportEmail"
                      type="email"
                      value={settings.supportEmail}
                      onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maxStudents">Máximo de Alunos por Curso</Label>
                    <Input
                      id="maxStudents"
                      type="number"
                      value={settings.maxStudentsPerCourse}
                      onChange={(e) => setSettings({ ...settings, maxStudentsPerCourse: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Notifications Settings */}
            <TabsContent value="notifications" className="space-y-6">
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
                  <Bell size={20} />
                  Configurações de Notificações
                </h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Notificações Gerais</Label>
                      <p className="text-sm text-muted-foreground">
                        Ativar notificações na plataforma
                      </p>
                    </div>
                    <Switch
                      checked={settings.enableNotifications}
                      onCheckedChange={(checked) => setSettings({ ...settings, enableNotifications: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Notificações por E-mail</Label>
                      <p className="text-sm text-muted-foreground">
                        Enviar notificações por e-mail
                      </p>
                    </div>
                    <Switch
                      checked={settings.enableEmailNotifications}
                      onCheckedChange={(checked) => setSettings({ ...settings, enableEmailNotifications: checked })}
                    />
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Security Settings */}
            <TabsContent value="security" className="space-y-6">
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
                  <Shield size={20} />
                  Segurança
                </h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Verificação de E-mail Obrigatória</Label>
                      <p className="text-sm text-muted-foreground">
                        Exigir verificação de e-mail no cadastro
                      </p>
                    </div>
                    <Switch
                      checked={settings.requireEmailVerification}
                      onCheckedChange={(checked) => setSettings({ ...settings, requireEmailVerification: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Registro Público</Label>
                      <p className="text-sm text-muted-foreground">
                        Permitir registro público de novos usuários
                      </p>
                    </div>
                    <Switch
                      checked={settings.allowPublicRegistration}
                      onCheckedChange={(checked) => setSettings({ ...settings, allowPublicRegistration: checked })}
                    />
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Appearance Settings */}
            <TabsContent value="appearance" className="space-y-6">
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
                  <Palette size={20} />
                  Aparência
                </h3>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Configurações de aparência serão implementadas em breve.
                  </p>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Save Button */}
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline">Cancelar</Button>
            <Button onClick={handleSave}>
              <Save size={16} className="mr-2" />
              Salvar Configurações
            </Button>
          </div>
        </div>
      </main>
      <FooterMobile isAdmin />
    </div>
  );
};

export default AdminSettings;
