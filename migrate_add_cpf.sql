-- Migração para adicionar coluna CPF na tabela users
-- Execute este script no banco de dados SQLite

-- Verificar se a coluna CPF já existe
-- Se não existir, adicionar
PRAGMA table_info(users);

-- Adicionar coluna CPF se não existir
-- Execute manualmente se a coluna não existir:
ALTER TABLE users ADD COLUMN cpf VARCHAR(14);
