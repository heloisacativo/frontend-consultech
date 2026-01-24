-- Script SQL para sincronizar templates de certificado
-- Execute este script sempre que adicionar novos PDFs na pasta backend/certificados

-- Template NR 06
INSERT OR IGNORE INTO certificate_templates (name, template_path, description, is_active)
VALUES ('NR 06', 'certificadonr06.pdf', 'Certificado NR 06 - Equipamentos de Proteção Individual - EPI', 1);

-- Template NR 12 (já deve existir, mas vamos garantir)
INSERT OR IGNORE INTO certificate_templates (name, template_path, description, is_active)
VALUES ('NR 12', 'certificadonr12.pdf', 'Certificado NR 12 - Segurança no trabalho em Máquinas e Equipamentos', 1);

-- Template NR 18
INSERT OR IGNORE INTO certificate_templates (name, template_path, description, is_active)
VALUES ('NR 18', 'certificadonr18.pdf', 'Certificado NR 18 - Sistema Elétrico de Potência e Comando', 1);

-- Template NR 20
INSERT OR IGNORE INTO certificate_templates (name, template_path, description, is_active)
VALUES ('NR 20', 'certificadonr20.pdf', 'Certificado NR 20 - Segurança com Inflamáveis e Combustíveis', 1);

-- Template NR 33
INSERT OR IGNORE INTO certificate_templates (name, template_path, description, is_active)
VALUES ('NR 33', 'certificadonr33.pdf', 'Certificado NR 33 - Segurança e Saúde nos Trabalhos em Espaços Confinados', 1);

-- Template NR 35
INSERT OR IGNORE INTO certificate_templates (name, template_path, description, is_active)
VALUES ('NR 35', 'certificadonr35.pdf', 'Certificado NR 35 - Trabalho em Altura', 1);

-- Se você adicionar mais PDFs, adicione aqui seguindo o mesmo padrão:
-- INSERT OR IGNORE INTO certificate_templates (name, template_path, description, is_active)
-- VALUES ('NR 10', 'certificadonr10.pdf', 'Certificado NR 10 - Segurança em Instalações e Serviços em Eletricidade', 1);

-- Verificar templates criados
SELECT id, name, template_path, is_active FROM certificate_templates;
