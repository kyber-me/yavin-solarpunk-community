# Envio real com Silas e histórico por thread

**Natureza** — verificação de integração.

**Data** — 03/12/2026.

**Ponto de entrada** — Ego Browser em `http://127.0.0.1:5176/#/mapa`. A SPA da worktree `codex/thread-history-contract` usou a API da mesma worktree na porta 8001, conectada ao PostgreSQL e ao Qdrant existentes do projeto. O ambiente de verificação abriu as conexões sem seed nem migrações.

- Consultei a listagem do Idealizador e comparei as duas rotas de histórico por autoria, conteúdo e número de ocorrências. A única conversa listada tinha seis mensagens na tabela relacional, todas presentes no checkpoint.
- Pela SPA, enviei uma mensagem de teste para Silas. O indicador apareceu durante a espera. Ao fim do envio, o painel mostrou oito mensagens, incluindo o novo turno.
- Recarreguei a página, reabri o chat e confirmei a presença das oito mensagens. A comparação posterior encontrou seis mensagens no histórico relacional e oito no checkpoint, com todas as seis antigas presentes nas duas fontes.

Um turno de teste ficou persistido. O teste cobriu a conversa disponível do Idealizador. O comportamento para históricos parcialmente sobrepostos continua fora da cobertura com dados reais.
