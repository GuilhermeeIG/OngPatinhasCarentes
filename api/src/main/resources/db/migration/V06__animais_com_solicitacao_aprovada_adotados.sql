-- Regra nova: solicitacao aprovada (ou concluida) = animal adotado.
-- Ajusta os registros que ja estavam aprovados antes dessa regra.
UPDATE animal SET status = 'ADOTADO'
WHERE id IN (SELECT animal_id FROM solicitacao_adocao WHERE status IN ('APROVADA', 'CONCLUIDA'));
