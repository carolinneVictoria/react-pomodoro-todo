# Play Console — Segurança dos dados (rascunho de respostas)

Revalidar a cada versão: o formulário precisa refletir o app **e** os SDKs.

**Coleta/compartilhamento de dados?** Sim.
**Criptografado em trânsito?** Sim (HTTPS/TLS).
**Usuário pode solicitar exclusão?** Sim. URL de exclusão: `https://SEU_DOMINIO_AQUI/excluir-conta`. Também há exclusão dentro do app.
**Política de Privacidade:** `https://SEU_DOMINIO_AQUI/privacidade/`

| Categoria / tipo | Coletado | Compartilhado | Opcional | Finalidade | Observação |
|---|---|---|---|---|---|
| Informações pessoais → E-mail | Sim | Não | **Sim** (só com conta) | Gerenciamento de conta | Supabase é *prestador de serviço* (não conta como "compartilhamento") |
| Informações pessoais → Nome | Sim | Não | Sim | Funcionalidade do app | Nome de exibição |
| Atividade no app → Conteúdo gerado pelo usuário (tarefas) | Sim | Não | Sim (só com conta) | Funcionalidade do app | Dados locais não saem do aparelho |
| Atividade no app → Interações com o app | Sim (AdMob) | **Sim** (Google) | Não | Publicidade | Interações com anúncios |
| Identificadores → ID do dispositivo ou outros (inclui ID de publicidade) | Sim (AdMob) | **Sim** (Google) | Não | Publicidade, prevenção de fraude | Declarar AD_ID |
| Informações do app e desempenho → Falhas/diagnósticos | Sim (AdMob) | **Sim** (Google) | Não | Prevenção de fraude, segurança | Conferir no relatório do SDK |
| Localização / contatos / fotos / áudio | **Não** | — | — | — | — |

Notas:
- Confira a página "Data disclosure" do AdMob/Google Mobile Ads SDK na versão usada (hoje Next-Gen 1.7.0) e alinhe as linhas de AdMob.
- Declarações de app: **Contém anúncios = Sim**; **ID de publicidade = Sim** (propósito: publicidade); **Público-alvo: 13–17 e 18+** (não selecionar faixas abaixo de 13; não direcionado a crianças). Como inclui menores de 18, a Play exige que anúncios sigam a política para usuários menores: o app marca `tagForUnderAgeOfConsent` e limita a classificação do conteúdo dos anúncios (PG) para quem informa menos de 18. Verifique se a Play pede declarações adicionais para esse público.
- Classificação de conteúdo (IARC): sem violência, sem conteúdo sexual, sem compras, sem interação entre usuários → deve resultar em "Livre".
