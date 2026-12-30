import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { KitchenProvider } from './lib/store.js';

createRoot(document.getElementById('root')).render(<StrictMode><KitchenProvider><App /></KitchenProvider></StrictMode>);

if (import.meta.env.PROD && 'serviceWorker' in navigator)
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
