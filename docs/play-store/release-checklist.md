# Checklist de publicação

## 0. Pendências no código (buscar `SEU_` e `seudominio`)
- [ ] `appId` definitivo, igual nestes 4 lugares: `frontend/capacitor.config.ts`, `frontend/src/lib/supabase.ts` (`NATIVE_REDIRECT`), scheme no `AndroidManifest.xml` e `package_name`/`custom_url_scheme` em `android/app/src/main/res/values/strings.xml`. Depois: `npx cap sync android` (e ajustar `namespace`/`applicationId` em `android/app/build.gradle` e o pacote do `MainActivity` se necessário).
- [ ] `frontend/src/lib/legal.ts`: URLs e e-mail reais.
- [ ] `frontend/public/privacidade` e `termos`: preencher `SEU_..._AQUI`, revisão jurídica, remover o aviso RASCUNHO.
- [ ] Ícone/splash com arte final 1024px em `frontend/assets/` → `npx capacitor-assets generate --android`; criar ícone monocromático de notificação.
- [ ] `frontend/.env` (Supabase, `VITE_ADMOB_BANNER_ID`) — nunca commitar.
- [ ] `admob_app_id` real em `strings.xml`.
- [ ] Testar a tela de idade: "menos de 13" bloqueia o app e o bloqueio persiste ao reabrir; 13–17 vê só anúncios de teste não personalizados.
- [ ] Revisão jurídica específica sobre menores (LGPD art. 14, login por e-mail/Google para 13–17, autorização do responsável).
- [ ] Decidir `android:allowBackup` (`false` recomendado para a LGPD).

- [ ] Compras (Pro): `VITE_REVENUECAT_ANDROID_KEY` no `.env`; produtos e entitlement `pro` no RevenueCat; migrações `0002_pro.sql` e `0003_tasks_pro.sql` aplicadas; função `revenuecat-webhook` publicada com segredo.
- [ ] Documentos atualizados para o Pro (termos, privacidade, ROPA, segurança dos dados, ficha, IARC com compras digitais) e revisados pelo advogado; aceitar o DPA do RevenueCat.
- [ ] Decidir como apagar o cliente no RevenueCat ao excluir a conta (ver `docs/lgpd/ropa.md`, "Pendências conhecidas").

## 1. Contas e serviços
- [ ] Supabase em sa-east-1: migração, função `delete-account`, redirect URLs, Google provider (`supabase/README.md`).
- [ ] AdMob: app + bloco banner + mensagem de consentimento (Privacidade e mensagens).
- [ ] Hospedagem (Vercel): `/privacidade/`, `/termos/`, `/excluir-conta` no ar (confirmar que a raiz do projeto é `frontend/`).
- [ ] Conta Google Play Console (verificação de identidade) e perfil de pagamentos (necessário para vender o Pro).
- [ ] RevenueCat: projeto, app Android, service account da Play, offering `default`.

## 2. Build
- [ ] JDK + Android Studio; `npm run android:run` em emulador API 35+ e em aparelho real.
- [ ] Testar: timer com tela bloqueada, notificação, permissão de notificação, login e sync, exclusão de conta, exportação, UMP, banner.
- [ ] Keystore de upload **fora do repositório**; Play App Signing; gerar AAB assinado; `versionCode` incremental.
- [ ] `targetSdk` na versão exigida pela Play no ano.

## 3. Play Console
- [ ] Ficha da loja (`store-listing.md`) e gráficos.
- [ ] Segurança dos dados (`data-safety.md`), anúncios, ID de publicidade, público-alvo 13–17 e 18+, classificação IARC, URL de política e de exclusão de conta.
- [ ] Teste interno → Pre-launch report e Android Vitals sem críticos.
- [ ] Conta pessoal nova: **teste fechado com 12+ testadores por 14 dias contínuos**, depois solicitar produção.

## 4. Pós-publicação
- [ ] Monitorar ANRs/crashes e avaliações; manter ROPA e formulário de dados atualizados a cada release.
