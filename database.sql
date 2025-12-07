-- ============================================
-- FireNPS - Script de Criação do Banco de Dados
-- Sistema de Gestão de Net Promoter Score (NPS)
-- ============================================

-- Criar extensão para UUID (se ainda não existir)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- Tabela: perfis
-- Descrição: Armazena informações dos usuários cadastrados
-- ============================================
CREATE TABLE IF NOT EXISTS perfis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome_completo VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    senha TEXT NOT NULL,
    funcao VARCHAR(10) NOT NULL CHECK (funcao IN ('admin', 'client')),
    empresa VARCHAR(255),
    segmento_negocio VARCHAR(255),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índice para busca rápida por email
CREATE INDEX IF NOT EXISTS idx_perfis_email ON perfis(email);

-- Índice para busca por tipo de usuário
CREATE INDEX IF NOT EXISTS idx_perfis_funcao ON perfis(funcao);

-- ============================================
-- Tabela: contatos
-- Descrição: Armazena os contatos cadastrados pelos clientes para pesquisa
-- ============================================
CREATE TABLE IF NOT EXISTS contatos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cliente_id UUID NOT NULL REFERENCES perfis(id) ON DELETE CASCADE,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    telefone VARCHAR(50) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índice para busca por cliente
CREATE INDEX IF NOT EXISTS idx_contatos_cliente_id ON contatos(cliente_id);

-- Índice para busca por email
CREATE INDEX IF NOT EXISTS idx_contatos_email ON contatos(email);

-- ============================================
-- Tabela: pesquisas_nps
-- Descrição: Registra as avaliações NPS realizadas
-- ============================================
CREATE TABLE IF NOT EXISTS pesquisas_nps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contato_id UUID NOT NULL REFERENCES contatos(id) ON DELETE CASCADE,
    cliente_id UUID NOT NULL REFERENCES perfis(id) ON DELETE CASCADE,
    pontuacao INTEGER NOT NULL CHECK (pontuacao >= 0 AND pontuacao <= 10),
    feedback TEXT,
    regiao VARCHAR(100),
    estado VARCHAR(2),
    analisado_por UUID NOT NULL REFERENCES perfis(id) ON DELETE RESTRICT,
    analisado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(contato_id)
);

-- Índice para busca por contato
CREATE INDEX IF NOT EXISTS idx_pesquisas_contato_id ON pesquisas_nps(contato_id);

-- Índice para busca por cliente
CREATE INDEX IF NOT EXISTS idx_pesquisas_cliente_id ON pesquisas_nps(cliente_id);

-- Índice para busca por analisador
CREATE INDEX IF NOT EXISTS idx_pesquisas_analisado_por ON pesquisas_nps(analisado_por);

-- Índice para busca por pontuação
CREATE INDEX IF NOT EXISTS idx_pesquisas_pontuacao ON pesquisas_nps(pontuacao);

-- ============================================
-- Função para atualizar o campo atualizado_em automaticamente
-- ============================================
CREATE OR REPLACE FUNCTION atualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.atualizado_em = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para atualizar automaticamente o timestamp
CREATE TRIGGER trigger_atualizar_perfis
    BEFORE UPDATE ON perfis
    FOR EACH ROW
    EXECUTE FUNCTION atualizar_timestamp();

-- ============================================
-- Dados de exemplo (opcional)
-- ============================================

-- Inserir usuário administrador de exemplo
-- A senha deve ser hasheada antes de ser inserida.
-- Para fins de inicialização, vamos remover a inserção de dados de exemplo.
-- O primeiro acesso deve ser feito pelo endpoint de registro.
-- INSERT INTO perfis (id, nome_completo, email, senha, tipo_usuario, empresa)
-- VALUES 
--     (uuid_generate_v4(), 'Administrador Sistema', 'admin@firenps.com', 'admin123', 'admin', 'FireNPS'),
--     (uuid_generate_v4(), 'Cliente Exemplo', 'cliente@exemplo.com', 'cliente123', 'client', 'Empresa Exemplo')
-- ON CONFLICT (email) DO NOTHING;

-- ============================================
-- Comentários nas tabelas e colunas
-- ============================================

COMMENT ON TABLE perfis IS 'Armazena informações dos usuários cadastrados no sistema';
COMMENT ON COLUMN perfis.id IS 'Identificador único do usuário (UUID)';
COMMENT ON COLUMN perfis.nome_completo IS 'Nome completo do usuário';
COMMENT ON COLUMN perfis.email IS 'Email do usuário (único)';
COMMENT ON COLUMN perfis.senha IS 'Senha do usuário hasheada (bcrypt)';
COMMENT ON COLUMN perfis.funcao IS 'Função do usuário: admin ou client';
COMMENT ON COLUMN perfis.empresa IS 'Nome da empresa (opcional)';
COMMENT ON COLUMN perfis.segmento_negocio IS 'Segmento de atuação (opcional)';
COMMENT ON COLUMN perfis.criado_em IS 'Data de criação do registro';
COMMENT ON COLUMN perfis.atualizado_em IS 'Data da última atualização';

COMMENT ON TABLE contatos IS 'Armazena os contatos cadastrados pelos clientes para pesquisa NPS';
COMMENT ON COLUMN contatos.id IS 'Identificador único do contato (UUID)';
COMMENT ON COLUMN contatos.cliente_id IS 'Referência ao cliente proprietário';
COMMENT ON COLUMN contatos.nome IS 'Nome do contato';
COMMENT ON COLUMN contatos.email IS 'Email do contato';
COMMENT ON COLUMN contatos.telefone IS 'Telefone do contato';
COMMENT ON COLUMN contatos.criado_em IS 'Data de cadastro';

COMMENT ON TABLE pesquisas_nps IS 'Registra as avaliações NPS realizadas pelos administradores';
COMMENT ON COLUMN pesquisas_nps.id IS 'Identificador único da pesquisa (UUID)';
COMMENT ON COLUMN pesquisas_nps.contato_id IS 'Referência ao contato avaliado';
COMMENT ON COLUMN pesquisas_nps.cliente_id IS 'Referência ao cliente proprietário';
COMMENT ON COLUMN pesquisas_nps.pontuacao IS 'Nota de 0 a 10';
COMMENT ON COLUMN pesquisas_nps.feedback IS 'Comentário do cliente (opcional)';
COMMENT ON COLUMN pesquisas_nps.regiao IS 'Região geográfica (opcional)';
COMMENT ON COLUMN pesquisas_nps.estado IS 'Estado brasileiro (opcional)';
COMMENT ON COLUMN pesquisas_nps.analisado_por IS 'Administrador que realizou a análise';
COMMENT ON COLUMN pesquisas_nps.analisado_em IS 'Data da análise';
COMMENT ON COLUMN pesquisas_nps.criado_em IS 'Data de criação';

-- ============================================
-- Views úteis para consultas
-- ============================================

-- View: Contatos com informações do cliente
CREATE OR REPLACE VIEW vw_contatos_completos AS
SELECT 
    c.id,
    c.nome,
    c.email,
    c.telefone,
    c.criado_em,
    c.cliente_id,
    p.nome_completo AS cliente_nome,
    p.email AS cliente_email,
    p.empresa,
    p.segmento_negocio
FROM contatos c
INNER JOIN perfis p ON c.cliente_id = p.id;

-- View: Pesquisas NPS com informações completas
CREATE OR REPLACE VIEW vw_pesquisas_completas AS
SELECT 
    pn.id,
    pn.pontuacao,
    pn.feedback,
    pn.regiao,
    pn.estado,
    pn.analisado_em,
    pn.criado_em,
    c.nome AS contato_nome,
    c.email AS contato_email,
    c.telefone AS contato_telefone,
    cl.nome_completo AS cliente_nome,
    cl.email AS cliente_email,
    cl.empresa,
    adm.nome_completo AS analisado_por_nome,
    CASE 
        WHEN pn.pontuacao >= 9 THEN 'Promotor'
        WHEN pn.pontuacao >= 7 THEN 'Neutro'
        ELSE 'Detrator'
    END AS classificacao
FROM pesquisas_nps pn
INNER JOIN contatos c ON pn.contato_id = c.id
INNER JOIN perfis cl ON pn.cliente_id = cl.id
INNER JOIN perfis adm ON pn.analisado_por = adm.id;

-- View: Métricas NPS por cliente
CREATE OR REPLACE VIEW vw_metricas_nps_por_cliente AS
SELECT 
    p.id AS cliente_id,
    p.nome_completo AS cliente_nome,
    p.empresa,
    COUNT(pn.id) AS total_respostas,
    SUM(CASE WHEN pn.pontuacao >= 9 THEN 1 ELSE 0 END) AS promotores,
    SUM(CASE WHEN pn.pontuacao >= 7 AND pn.pontuacao <= 8 THEN 1 ELSE 0 END) AS neutros,
    SUM(CASE WHEN pn.pontuacao <= 6 THEN 1 ELSE 0 END) AS detratores,
    ROUND(
        (SUM(CASE WHEN pn.pontuacao >= 9 THEN 1 ELSE 0 END)::DECIMAL / NULLIF(COUNT(pn.id), 0) * 100) -
        (SUM(CASE WHEN pn.pontuacao <= 6 THEN 1 ELSE 0 END)::DECIMAL / NULLIF(COUNT(pn.id), 0) * 100),
        2
    ) AS nps_score,
    CASE 
        WHEN ROUND(
            (SUM(CASE WHEN pn.pontuacao >= 9 THEN 1 ELSE 0 END)::DECIMAL / NULLIF(COUNT(pn.id), 0) * 100) -
            (SUM(CASE WHEN pn.pontuacao <= 6 THEN 1 ELSE 0 END)::DECIMAL / NULLIF(COUNT(pn.id), 0) * 100),
            2
        ) >= 75 THEN 'Excelente'
        WHEN ROUND(
            (SUM(CASE WHEN pn.pontuacao >= 9 THEN 1 ELSE 0 END)::DECIMAL / NULLIF(COUNT(pn.id), 0) * 100) -
            (SUM(CASE WHEN pn.pontuacao <= 6 THEN 1 ELSE 0 END)::DECIMAL / NULLIF(COUNT(pn.id), 0) * 100),
            2
        ) >= 50 THEN 'Muito Bom'
        WHEN ROUND(
            (SUM(CASE WHEN pn.pontuacao >= 9 THEN 1 ELSE 0 END)::DECIMAL / NULLIF(COUNT(pn.id), 0) * 100) -
            (SUM(CASE WHEN pn.pontuacao <= 6 THEN 1 ELSE 0 END)::DECIMAL / NULLIF(COUNT(pn.id), 0) * 100),
            2
        ) >= 0 THEN 'Razoável'
        ELSE 'Crítico'
    END AS classificacao
FROM perfis p
LEFT JOIN pesquisas_nps pn ON p.id = pn.cliente_id
WHERE p.funcao = 'client'
GROUP BY p.id, p.nome_completo, p.empresa;

-- ============================================
-- Permissões (ajuste conforme necessário)
-- ============================================

-- Exemplo de concessão de permissões para um usuário específico
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO seu_usuario;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO seu_usuario;

-- ============================================
-- Fim do Script
-- ============================================

-- Para verificar se tudo foi criado corretamente:
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
-- SELECT * FROM perfis;
