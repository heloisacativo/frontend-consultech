-- Script SQL para migrar o banco de dados
-- Execute este script no SQLite para adicionar as novas colunas

-- Adicionar coluna image_url se não existir
ALTER TABLE courses ADD COLUMN image_url VARCHAR(500);

-- Adicionar coluna certificate_template_id se não existir
ALTER TABLE courses ADD COLUMN certificate_template_id INTEGER;

-- Criar tabela certificate_templates se não existir
CREATE TABLE IF NOT EXISTS certificate_templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(255) NOT NULL,
    template_path VARCHAR(500) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT 1 NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
