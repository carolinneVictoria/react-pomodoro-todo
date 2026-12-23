# Supabase

1. Crie o projeto na região **South America (São Paulo)**.
2. Aplique todas as migrations de `migrations/`, em ordem (SQL Editor ou `supabase db push`).
3. Publique a função: `supabase functions deploy delete-account`.
4. Em Authentication → URL Configuration, adicione em *Redirect URLs*:
   - a URL do site (ex.: `https://SEU_DOMINIO_AQUI`), incluindo `/excluir-conta`;
   - `SEU_APP_ID_AQUI://auth-callback` (deep link do app; mesmo `appId` do `capacitor.config.ts`).
5. Em Authentication → Providers, habilite Email (magic link) e Google (Client ID/Secret do Google Cloud).
6. Copie a URL do projeto e a chave **anon** para `frontend/.env` (veja `.env.example`).
   Nunca use a `service_role` no app.
