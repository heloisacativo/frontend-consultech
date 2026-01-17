-- Migração para adicionar campos de localização e assinatura na tabela certificates
-- Execute este script no banco de dados SQLite

-- Adicionar coluna issuer_location (local de expedição - cidade/estado)
ALTER TABLE certificates ADD COLUMN issuer_location VARCHAR(100);

-- Adicionar coluna issuer_name (nome do assinante)
ALTER TABLE certificates ADD COLUMN issuer_name VARCHAR(255);

-- Adicionar coluna issuer_cpf (CPF do assinante)
ALTER TABLE certificates ADD COLUMN issuer_cpf VARCHAR(14);

-- Adicionar coluna user_location (cidade do usuário)
ALTER TABLE certificates ADD COLUMN user_location VARCHAR(100);
