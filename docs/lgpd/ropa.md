# Registro das Operações de Tratamento (ROPA) — RASCUNHO

Controlador: SEU_NOME_OU_RAZAO_SOCIAL_AQUI · Encarregado: SEU_EMAIL_AQUI · Atualizado em 21/12/2026
Revisar a cada mudança de funcionalidade, SDK ou provedor.

| # | Operação | Dados | Titulares | Finalidade | Base legal | Compartilhamento | Local / retenção | Segurança |
|---|---|---|---|---|---|---|---|---|
| 1 | Uso local do app | Tarefas, configurações, sessões de foco, nome de exibição | Usuários | Prestar o serviço | Contrato (art. 7º, V) | Nenhum | Aparelho; até apagar/desinstalar | Sandbox do app |
| 2 | Conta e sincronização | E-mail, id da conta, nome, tarefas, configurações, sessões | Usuários com conta | Autenticar, sincronizar e fazer backup | Contrato (V) | Supabase (operador) | Nuvem (sa-east-1); até excluir a conta | TLS, RLS por usuário, service_role só no servidor |
| 3 | Login com Google | E-mail, identificador Google | Usuários que escolherem | Autenticação | Contrato (V) | Google | Conforme provedor | OAuth/PKCE |
| 4 | Registro do aceite | Data/hora do aceite dos Termos | Usuários | Comprovação | Obrigação legal / exercício regular de direitos (II, VI) | Nenhum (local; na nuvem só se houver conta) | Até exclusão | — |
| 5 | Anúncios personalizados | Id de publicidade, IP, dados do aparelho, interações | Usuários **18+** que consentirem | Publicidade | Consentimento (I) | Google AdMob | Conforme Google | UMP; revogável |
| 6 | Anúncios não personalizados / antifraude | Idem, sem personalização | Usuários que não consentirem **e todos os menores de 18** (tag de menor de idade, conteúdo limitado a PG) | Publicidade contextual, antifraude | Legítimo interesse (IX) — ver `lia.md` | Google AdMob | Conforme Google | — |
| 7 | Faixa etária | under13 / teen / adult (sem data de nascimento) | Usuários | Adequar anúncios/termos; bloquear menores de 13 | Legítimo interesse (IX); melhor interesse do adolescente (art. 14) | Nenhum | Só no aparelho | — |
| 8 | Atendimento | E-mail e conteúdo da mensagem | Quem contatar | Responder solicitações | Legítimo interesse (IX) / contrato (V) | Provedor de e-mail | Até 5 anos | — |

## Crianças e adolescentes
Público 13+. Menores de 13 são bloqueados na tela de idade (neutra, sem incentivo a mentir). Adolescentes: tratamento no melhor interesse (art. 14), sem anúncios personalizados e sem perfilamento. Revisar com advogado se há exigência de consentimento parental para o login de menores.

## Transferência internacional
Google (AdMob, login) e Supabase Inc. podem tratar dados fora do Brasil (art. 33). Confirmar cláusulas/DPAs vigentes dos provedores.

## Direitos dos titulares — como atendemos
Acesso/portabilidade: exportação JSON no app · Correção: edição do nome · Eliminação: excluir dados do aparelho / excluir conta (app e /excluir-conta) · Revogação: gerenciar consentimento de anúncios · Demais: e-mail do encarregado.

## Incidentes
Procedimento: avaliar risco → se relevante, comunicar titulares e ANPD (art. 48) em prazo razoável → registrar causa e correção.
