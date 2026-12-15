import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ErrorBoundary} from './components/common/ErrorBoundary.tsx';
import './index.css';

// Firebase authorizes localhost for Google sign-in, but not the numeric loopback IP.
if (window.location.hostname === '127.0.0.1') {
  const local = new URL(window.location.href);
  local.hostname = 'localhost';
  window.location.replace(local.href);
} else {
  createRoot(document.getElementById('root')!).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}
