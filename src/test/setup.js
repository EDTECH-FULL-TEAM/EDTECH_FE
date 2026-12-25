import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup, configure } from '@testing-library/react';
import { loadMathRender } from '../components/topic-hub/Localized';

// The Markdown + math renderer is loaded after first paint in the app; tests render with it ready.
await loadMathRender();

// findBy*/waitFor give up after 1 s by default; slow machines need longer for KaTeX-heavy pages.
configure({ asyncUtilTimeout: 4000 });

// jsdom has <dialog> but not its modal API.
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
}

afterEach(() => cleanup());
