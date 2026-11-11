import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './config/zod';
import App from './app/App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
