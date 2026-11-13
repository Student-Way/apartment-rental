import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App.tsx';
import './index.css';

import { AuthProvider } from '@/context/AuthContext';

async function bootstrap() {
  if (import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS === 'true') {
    const { worker } =
      await import('./mocks/browser');

    await worker.start();
  }

  createRoot(
    document.getElementById('root')!,
  ).render(
    <StrictMode>
      <AuthProvider>
        <App />
      </AuthProvider>
    </StrictMode>,
  );
}

bootstrap();