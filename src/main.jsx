import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { loadMathRender } from './components/topic-hub/Localized';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Lessons need the Markdown + math renderer: fetch it right away, without holding up the first paint.
loadMathRender();
