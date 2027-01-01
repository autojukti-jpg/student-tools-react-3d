import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { LOGO_DATA_URI } from './assets/logoData';

// Favicon = the approved logo
const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
if (favicon) { favicon.type = 'image/webp'; favicon.href = LOGO_DATA_URI; }
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
