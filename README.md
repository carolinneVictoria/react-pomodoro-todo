# 🍅 Tomatinho — Pomodoro To-Do

Aplicativo **Android** de produtividade que une o **Método Pomodoro** a uma **Lista de Tarefas**, com um mascote (o Tomatinho) que cresce conforme você foca.

O app é construído em React + TypeScript e empacotado para Android com **Capacitor**. A versão web continua disponível para testes e uso no navegador.

## 🚀 Demonstração

🔗 **Versão web:** (https://react-pomodoro-todo-q512.vercel.app)

📱 **Android:** em preparação para publicação na Google Play (veja [docs/plano-publicacao.md](docs/plano-publicacao.md)).

## 📸 Interface

<img width="1180" height="633" alt="image" src="https://github.com/user-attachments/assets/f5035e0d-4ec9-4a0d-a245-8810fdfe7489" />

---

## ✨ Funcionalidades

### 🍅 Pomodoro

* Cronômetro baseado em timestamp (continua correto com o app em segundo plano)
* Pausa, continuação e reinício do ciclo
* Duração personalizável de cada modo: Pomodoro, Descanso Curto e Descanso Longo
* Início automático da próxima fase
* Sons e vibração (haptics) configuráveis
* Notificações locais ao fim de cada fase
* Lembrete para iniciar um novo pomodoro, com pedido de permissão de notificações

### 🐾 Tomatinho (pet)

* Mascote que evolui conforme os pomodoros concluídos: Semente → Broto → Mudinha → Tomatinho bebê → Tomatinho → Tomatão
* Tela própria do pet, com progresso até o próximo estágio
* Nome personalizável
* Interação com toque, vibração e animação de corações
* Diálogo de evolução ao subir de estágio

### 📝 Lista de tarefas

* Criar, editar, excluir e concluir tarefas
* **Tomatinho Pro:** tags, estimativa de pomodoros, data, repetição (diária, dias úteis, semanal) e foco por tarefa

### 📊 Estatísticas

* Resumo dos pomodoros e do tempo de foco
* **Pro:** períodos de 30 dias a 12 meses, mapa de calor, meta diária e exportação em CSV

### ⭐ Tomatinho Pro

Assinatura gerenciada pelo **RevenueCat**:

* Sem anúncios
* Temas exclusivos (Escuro, Matcha, Lavanda e Noite); sem o Pro, é possível ver a **prévia** de cada tema, sem salvar
* Estatísticas avançadas
* Tarefas Pro
* Sons de alarme e ambiente *(em breve)*

### 📢 Anúncios

* Banners com **AdMob** para usuários gratuitos
* Consentimento via UMP e regras para menores de idade

### ☁️ Conta e sincronização (opcional)

* Login com link por e-mail ou Google (**Supabase**)
* Backup e sincronização entre aparelhos; sem conta, tudo funciona localmente
* Exclusão de conta pelo app e pela web

### 🔒 Privacidade e LGPD

* Política de privacidade e termos dentro do app
* Exportação dos dados do usuário (portabilidade)
* Exclusão de conta e dados
* Documentação em [docs/lgpd](docs/lgpd)

### 📱 Interface

* Design mobile no estilo Tomatinho, com menu lateral e onboarding
* Layout responsivo, com sidebar recolhível no desktop

---

## 🛠️ Tecnologias utilizadas

* React 19 + TypeScript
* Vite
* Context API e CSS Modules
* Capacitor (Android): Local Notifications, Haptics, Preferences, Share, Filesystem, Browser, Splash Screen, Status Bar
* Supabase (autenticação, banco e Edge Functions)
* RevenueCat (assinatura Pro)
* AdMob (anúncios)
* LocalStorage / Preferences para dados locais

---

## 📂 Estrutura

```
frontend/   app React + projeto Android (Capacitor)
supabase/   migrations e funções (ex.: delete-account)
docs/       LGPD, plano de publicação e materiais da Play Store
```

---

## ⚙️ Como executar

Entre na pasta do app e instale as dependências:

```bash
cd frontend
npm install
```

### Web

```bash
npm run dev
```

Build de produção:

```bash
npm run build
```

### Android

Requer Android Studio e SDK configurados.

```bash
npm run android:sync   # build + cap sync android
npm run android:run    # build, sync e executa em dispositivo/emulador
```

### Variáveis de ambiente

Crie `frontend/.env` a partir do `.env.example` (Supabase, RevenueCat e AdMob). **Nunca** versione chaves reais nem use a `service_role` no app. Detalhes do backend em [supabase/README.md](supabase/README.md).

---

## 💡 Objetivos do projeto

* Componentização e gerenciamento de estado com Context API
* Hooks do React e tipagem com TypeScript
* Transformar um app web em app nativo Android com Capacitor
* Persistência local e sincronização com backend
* Monetização (assinatura e anúncios) e conformidade com LGPD
* Publicação na Google Play

---

## 👩‍💻 Autora

Desenvolvido por **Carol**.
