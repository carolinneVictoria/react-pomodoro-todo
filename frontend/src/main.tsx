import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/nunito'
import '@fontsource-variable/fredoka'
import './index.css'
import { initNative } from './lib/native'
import App from './App.tsx'
import TodoProvider from './components/TodoProvider/index.tsx'
import SettingsProvider from './components/SettingsProvider/index.tsx'
import AuthProvider from './components/AuthProvider/index.tsx'
import SyncProvider from './components/SyncProvider/index.tsx'
import ProProvider from './components/ProProvider/index.tsx'
import TimerProvider from './components/TimerProvider/index.tsx'
import { DeleteAccountPage } from './components/DeleteAccountPage/index.tsx'

// Página pública de exclusão de conta (URL informada no Play Console)
const isDeletePage = window.location.pathname.replace(/\/$/, '') === '/excluir-conta'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <AuthProvider>
        {isDeletePage ? (
          <DeleteAccountPage />
        ) : (
          <ProProvider>
            <TodoProvider>
              <SyncProvider>
                <TimerProvider>
                  <App />
                </TimerProvider>
              </SyncProvider>
            </TodoProvider>
          </ProProvider>
        )}
      </AuthProvider>
    </SettingsProvider>
  </StrictMode>,
)

void initNative()
