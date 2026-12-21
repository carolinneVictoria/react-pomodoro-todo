# Plano de publicação do Tomatinho na Google Play

## Context
O código das 7 etapas já está pronto e na branch `feat/app-android-play-store` (Capacitor, timer em segundo plano, Supabase, AdMob/UMP, telas, documentos). O que falta para publicar é **configuração, contas e testes**, e quase nada disso eu consigo fazer por você: criar contas, gerar chaves, preencher o Play Console e testar num aparelho. O plano abaixo é a lista ordenada de tudo isso. Cada item diz **quem faz**: **[Você]** ou **[Claude]** (mudanças de código que eu faço depois que você aprovar e me passar os valores).

**Decisões já tomadas:** Capacitor · login opcional com Supabase (São Paulo) · AdMob (banner) · público **13+** (anúncios não personalizados para menores de 18) · **conta de pessoa física** · nome do app **Tomatinho**.

**Caminho crítico:** conta Play (verificação de identidade: dias) → build assinado → **teste fechado com 12+ testadores por 14 dias seguidos** → produção. Comece pelas contas (Fase 1) hoje, em paralelo ao resto.

---

## Fase 0 — Decisões e valores que eu preciso de você
- [Você] **appId definitivo** (não muda depois de publicado). Formato `br.com.<algo>.tomatinho`. Se não tiver domínio, use algo que você controle, por exemplo `br.com.<seunome>.tomatinho`.
- [Você] **Domínio/URL do site** onde ficarão `/privacidade/`, `/termos/` e `/excluir-conta`. Recomendado: Vercel (já usado) + domínio próprio (opcional, mas melhora a confiança na ficha da loja).
- [Você] **E-mail de contato/encarregado** (use um e-mail dedicado, não o pessoal principal).
- [Você] **Dados do controlador**: seu nome completo e CPF (vão na Política e nos Termos), cidade/foro.
- [Você] Confirmar o nome da loja: **Tomatinho — Foco e Tarefas**.

## Fase 1 — Contas (comece já, em paralelo)
1. **Google Play Console** [Você] — play.google.com/console · taxa única de US$ 25.
   - Tipo **Pessoal**. Verificação de identidade: documento oficial com foto, endereço, telefone e e-mail de contato.
   - Verificar um **aparelho Android real** pelo app Play Console (exigência para contas pessoais novas).
   - Pode levar de alguns dias a 2 semanas: é o primeiro item a iniciar.
2. **Supabase** [Você] — supabase.com · novo projeto na região **South America (São Paulo) `sa-east-1`**. Guarde a senha do banco num gerenciador de senhas.
3. **Google Cloud** [Você] — console.cloud.google.com · projeto para o login com Google (Fase 4).
4. **AdMob** [Você] — admob.google.com · conta com perfil de pagamento (CPF, endereço), dados fiscais e verificação por PIN (chega por carta ao atingir US$ 10).
5. **Vercel** [Você] — onde o site está hoje. Conferir que o **Root Directory é `frontend/`** (por causa do `vercel.json` e das páginas em `public/`).
6. **GitHub** — fazer o merge do PR da branch `feat/app-android-play-store` na `main` quando estiver tudo revisado [Você; eu abro o PR se pedir].

## Fase 2 — Site e documentos públicos
1. [Você] Apontar o domínio para o Vercel (se for usar domínio próprio) e confirmar HTTPS.
2. [Claude] Preencher `frontend/src/lib/legal.ts` (`PRIVACY_URL`, `TERMS_URL`, `CONTACT_EMAIL`) com os valores da Fase 0.
3. [Claude] Preencher os campos `SEU_..._AQUI` em `frontend/public/privacidade/index.html` e `termos/index.html`, e trocar "Pomodoro To-Do" por "Tomatinho" nos textos.
4. [Você] **Revisão por advogado** (pontos específicos: menores de 13–17 e login, autorização do responsável, bases legais, transferência internacional). Só depois remover o aviso amarelo "RASCUNHO" [Claude remove].
5. [Claude] Criar `frontend/public/app-ads.txt` com a linha do seu publisher ID do AdMob (melhora a receita e é exigido pelo AdMob para validar o app).
6. Verificar no ar: `https://SEU_DOMINIO/privacidade/`, `/termos/`, `/excluir-conta` (SPA, abre a tela de exclusão).

## Fase 3 — Supabase
1. [Você] No SQL Editor, executar `supabase/migrations/0001_init.sql`.
2. [Você] Instalar a CLI (`brew install supabase/tap/supabase`), `supabase login`, `supabase link --project-ref <ref>` e `supabase functions deploy delete-account`.
3. [Você] **Authentication → URL Configuration:**
   - *Site URL*: `https://SEU_DOMINIO`.
   - *Redirect URLs*: `https://SEU_DOMINIO/**`, `https://SEU_DOMINIO/excluir-conta` e `SEU_APP_ID://auth-callback`.
4. [Você] **Authentication → Providers → Email:** habilitar (magic link). Em *SMTP Settings*, configurar SMTP próprio (o e-mail padrão do Supabase tem limite baixo e remetente genérico; sem isso o login por e-mail falha com poucos usuários). Ajustar o template de e-mail para "Tomatinho" em pt-BR.
5. [Você] Copiar **Project URL** e **anon key** (Settings → API) para `frontend/.env`. **Nunca** usar nem colar a `service_role`. Não cole chaves no chat.
6. [Você] Conferir que **RLS está ativo** nas 4 tabelas (Table Editor mostra o cadeado) e testar com 2 usuários que um não enxerga os dados do outro.

## Fase 4 — Login com Google
1. [Você] Google Cloud → **APIs e serviços → Tela de consentimento OAuth**: tipo Externo, nome "Tomatinho", e-mail de suporte, logo, **URL da Política de Privacidade e dos Termos**, domínio autorizado. Escopos: só `email`/`profile`/`openid`.
2. [Você] **Publicar** a tela de consentimento (status "Em produção"). Em "Teste" só 100 contas autorizadas conseguem entrar.
3. [Você] Credenciais → **ID do cliente OAuth → Aplicativo da Web**. *Origens*: `https://SEU_DOMINIO`. *URI de redirecionamento*: `https://<ref>.supabase.co/auth/v1/callback`.
4. [Você] Supabase → Providers → Google: colar Client ID e Client Secret (fica só no Supabase).
5. O fluxo nativo abre o navegador e volta pelo deep link `SEU_APP_ID://auth-callback`, então **não** precisa de cliente Android no Google Cloud.

## Fase 5 — AdMob
1. [Você] AdMob → Apps → **Adicionar app** → Android → "O app ainda não está publicado". Anote o **ID do app** (`ca-app-pub-xxxxxxxx~yyyyyyyy`).
2. [Você] Criar bloco de anúncio **Banner**; anote o **ID do bloco** (`ca-app-pub-xxxxxxxx/zzzzzzzz`).
3. [Você] **Privacidade e mensagens → Consentimento**: criar a mensagem (UMP) e vinculá-la ao app. Sem mensagem o formulário não aparece.
4. [Você] Em *Bloqueio de anúncios/Controles de conteúdo*, bloquear categorias sensíveis (apps com público adolescente). Marcar o app como **não** direcionado a crianças.
5. [Claude] Trocar `admob_app_id` em `android/app/src/main/res/values/strings.xml` e colocar `VITE_ADMOB_BANNER_ID` no `.env`.
6. Depois de publicado, **vincular o app da Play ao AdMob** (Apps → Vincular) para os anúncios começarem a veicular e a receita ser atribuída.
7. Durante todos os testes, usar **IDs de teste** (comportamento atual quando a variável está vazia). Clicar nos próprios anúncios reais pode banir a conta.

## Fase 6 — Mudanças de código antes do build de produção [Claude, depois dos valores da Fase 0]
1. **Trocar o appId** em todos estes pontos (precisam ficar idênticos):
   - `frontend/capacitor.config.ts` (`appId`, e `appName` → "Tomatinho")
   - `frontend/src/lib/supabase.ts` (`NATIVE_REDIRECT`)
   - `android/app/src/main/AndroidManifest.xml` (scheme do deep link)
   - `android/app/src/main/res/values/strings.xml` (`package_name`, `custom_url_scheme`, `app_name`, `title_activity_main` → "Tomatinho")
   - `android/app/build.gradle` (`namespace` e `applicationId`)
   - `android/app/src/main/java/br/com/seudominio/pomodoro/MainActivity.java`: mover para a pasta do novo pacote e ajustar a linha `package`.
   - Depois: `npm run build && npx cap sync android`.
2. **Nome do app**: `frontend/index.html` (`<title>` "Pomodoro App" → "Tomatinho"), textos legais e `docs/play-store/store-listing.md`.
3. `AndroidManifest.xml`: `android:allowBackup="false"` (LGPD: evita backup automático dos dados locais na conta Google).
4. **Ícone final** (1024×1024, sem transparência no fundo) e **ícone de notificação monocromático** (`ic_stat_notification`): colocar a arte em `frontend/assets/` e rodar `npx capacitor-assets generate --android`. [Você: fornecer/aprovar a arte; Claude: gerar].
5. **Recomendado antes do 1.0:** persistir o estado do timer no aparelho para retomar ao reabrir (hoje, se o app for fechado à força, o ciclo é perdido) e registrar o ciclo que terminou em segundo plano.
6. `versionName "1.0.0"` / `versionCode 1` em `android/app/build.gradle`. **Cada upload novo precisa de `versionCode` maior.**
7. `frontend/.env` de produção (Supabase + `VITE_ADMOB_BANNER_ID`). O `.env` está no `.gitignore`.

## Fase 7 — Ambiente de build e testes em aparelho [Você]
1. Instalar **Android Studio** (traz JDK e SDK). No SDK Manager: Android SDK Platform 37 (e 35/36 para testar), Build-Tools, Platform-Tools.
2. `cd frontend && npm install && npm run android:run` (emulador API 35+ e **um aparelho real** com depuração USB).
3. **Roteiro de teste** (marcar tudo):
   - Onboarding: slides, tela de idade (13–17 e 18+ passam; "menos de 13" bloqueia e persiste ao reabrir), aceite dos termos.
   - Cronômetro: iniciar, bloquear a tela, esperar o fim → **notificação chega**; permissão negada → o app não quebra; pausar/continuar/reiniciar; ciclo de 4 pomodoros → descanso longo; início automático; som/vibração.
   - Tarefas: criar/editar/concluir/excluir no modal.
   - Estatísticas, preferências, configurações de tempo.
   - Sem conta: dados ficam no aparelho. **Com conta**: login por link mágico e Google (deep link volta ao app), sincronização entre 2 aparelhos, conflito, exclusão de conta no app **e** em `/excluir-conta`, confirmar no painel do Supabase que os dados sumiram.
   - Privacidade: exportar JSON (compartilhar), apagar dados do aparelho, gerenciar consentimento de anúncios (quando disponível).
   - Anúncios (IDs de teste): UMP aparece em conta de região que exige; banner some enquanto o timer roda; menor de 18 recebe só anúncio de teste não personalizado.
   - Rotação, teclado aberto no modal, notch/barra de gestos, fonte grande do sistema, modo economia de bateria.

## Fase 8 — Assinatura e geração do AAB [Você, com meu apoio nos comandos]
1. Criar a **chave de upload** (uma vez), **fora do repositório**:
   `keytool -genkeypair -v -keystore ~/chaves/tomatinho-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`
2. **Backup** do `.jks` e das senhas em dois lugares seguros (se perder a chave de upload, só o suporte da Play resolve).
3. Configurar `signingConfigs` em `android/app/build.gradle` lendo caminho e senhas de `~/.gradle/gradle.properties` (nunca no repositório) [Claude escreve a configuração].
4. `cd frontend/android && ./gradlew bundleRelease` → `app/build/outputs/bundle/release/app-release.aab`.
5. Ativar **Play App Signing** (padrão): a Play guarda a chave final e você só usa a de upload.

## Fase 9 — Play Console: criar e preencher o app [Você; textos prontos em `docs/play-store/`]
1. **Criar app**: nome "Tomatinho — Foco e Tarefas", idioma pt-BR, tipo App, **Gratuito**, aceitar declarações.
2. **Ficha da loja principal** (`store-listing.md`): descrição curta (≤80) e completa, ícone 512×512, gráfico de recursos 1024×500, 4–8 screenshots de celular (usar só tarefas fictícias), e-mail de contato, site.
3. **Conteúdo do app** (todas as declarações):
   - Política de Privacidade: `https://SEU_DOMINIO/privacidade/`.
   - **Anúncios:** sim, contém anúncios.
   - **Acesso ao app:** todas as funções disponíveis sem login (login é opcional).
   - **Público-alvo:** faixas **13–17 e 18+**; marcar que **não** é direcionado a crianças.
   - **Classificação de conteúdo (IARC):** questionário (sem violência/sexo/compras/interação entre usuários).
   - **Segurança dos dados:** seguir `data-safety.md` linha a linha (e-mail, nome, conteúdo do usuário, ID de dispositivo/publicidade, interações, diagnósticos; criptografado em trânsito; exclusão disponível).
   - **Exclusão de conta:** URL `https://SEU_DOMINIO/excluir-conta`.
   - **ID de publicidade:** sim (finalidade: publicidade).
   - **Categoria:** Produtividade. Tags: foco, produtividade, tarefas.
   - Declarações que devem ser "não": app de notícias, saúde, finanças, governo, COVID-19, permissões de SMS/ligações, localização em segundo plano.
4. **Países:** Brasil (e outros, se quiser) · **Preço:** gratuito.

## Fase 10 — Lançamento escalonado [Você]
1. **Teste interno** (até 100 testadores, sem revisão longa): subir o primeiro AAB, instalar pelo link, rodar o roteiro da Fase 7 de novo. Conferir o **Pre-launch report** (testes automáticos da Play em aparelhos reais) e corrigir crashes/acessibilidade.
2. **Teste fechado** (exigência de conta pessoal): **12+ testadores com a opt-in ativa por 14 dias contínuos**. Reunir testadores cedo (amigos, família, grupos de testadores); eles precisam entrar pelo link e permanecer inscritos. Responder aos feedbacks.
3. **Solicitar acesso à produção** no Console (questionário sobre o teste). Revisão da Play: de poucos dias a cerca de 1 semana.
4. **Produção com liberação gradual** (ex.: 20% → 100%) e acompanhar Android Vitals (ANR/crash) e avaliações.
5. Depois de aprovado: vincular ao AdMob (Fase 5, item 6) e trocar para os **IDs reais** de anúncio no próximo build (`versionCode` maior).

## Fase 11 — Manutenção e conformidade contínua
- Atualizar **Segurança dos dados**, Política, ROPA e LIA a cada nova funcionalidade ou SDK.
- Responder pedidos de titulares (e-mail do encarregado) dentro do prazo; manter registro.
- Plano de incidente: avaliar, comunicar titulares e ANPD se houver risco relevante.
- Subir `targetSdk` quando a Play exigir (prazo anual); manter dependências atualizadas.
- Guardar com segurança: keystore de upload, senhas, acessos Supabase/Google/AdMob.

---

## Ordem prática (sugestão de calendário)
| Quando | O que |
|---|---|
| Dia 1 | Fase 0 (decisões) · iniciar conta Play (Fase 1.1) · criar Supabase/Google Cloud/AdMob |
| Dias 2–4 | Fases 2, 3, 4, 5 (site no ar, backend, login Google, AdMob) · me passar os valores → Fase 6 |
| Dias 4–7 | Fases 7 e 8 (Android Studio, testes em aparelho, AAB assinado) · revisão jurídica |
| Dia ~7 | Fase 9 (ficha e declarações) · teste interno |
| Dias ~8–22 | Teste fechado de 14 dias com 12+ testadores (Fase 10.2) |
| Dia ~23+ | Pedir produção → revisão → lançamento gradual |

## Verificação final antes de enviar à produção
- `grep -rn "SEU_\|seudominio" frontend` → **sem resultados** (fora de `node_modules`/`dist`/`android/**/assets`).
- `cd frontend && npm run lint && npm run build` sem erros; `npx cap sync android`.
- Roteiro da Fase 7 100% marcado em aparelho real, com o AAB de **release** (não só debug).
- Política/Termos publicados sem o aviso de rascunho e revisados; links funcionando dentro do app (onboarding e Privacidade).
- `/excluir-conta` testada ponta a ponta e dados confirmados como apagados no Supabase.
- Formulário de Segurança dos dados idêntico ao que o app realmente faz.
- Backup do keystore confirmado; `versionCode` maior que o anterior.
