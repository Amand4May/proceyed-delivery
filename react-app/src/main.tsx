import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/inter'
import './styles/tokens.css'
import './styles/global.css'
import App from './App'

async function iniciarMocks() {
  if (import.meta.env.VITE_USE_MOCK !== 'true') return
  // Import dinâmico: o código dos mocks só é baixado quando eles estão ligados.
  const { worker } = await import('./mocks/browser')
  await worker.start({
    onUnhandledFrame: 'bypass', // fontes, imagens etc. passam direto
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
  })
}

// O app só é montado depois do MSW pronto, senão a primeira requisição escapa do mock.
iniciarMocks()
  .catch((erro: unknown) => console.error('Não foi possível iniciar os mocks.', erro))
  .finally(() => {
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
