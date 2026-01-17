-- Script SQL para sincronizar templates de certificado
-- Execute este script sempre que adicionar novos PDFs na pasta backend/certificados

-- Template NR 12 (já deve existir, mas vamos garantir)
INSERT OR IGNORE INTO certificate_templates (name, template_path, description, is_active)
VALUES ('NR 12', 'certificadonr12.pdf', 'Certificado NR 12 - Segurança no trabalho em Máquinas e Equipamentos', 1);

-- Se você adicionar mais PDFs, adicione aqui seguindo o mesmo padrão:
-- INSERT OR IGNORE INTO certificate_templates (name, template_path, description, is_active)
-- VALUES ('NR 10', 'certificadonr10.pdf', 'Certificado NR 10 - Segurança em Instalações e Serviços em Eletricidade', 1);

-- Verificar templates criados
SELECT id, name, template_path, is_active FROM certificate_templates;
