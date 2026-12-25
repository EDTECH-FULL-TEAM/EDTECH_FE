// Pages are lazy chunks in the app (App.jsx). Tests that move between pages import this first, so a page change
// renders in the same step instead of first showing the loading placeholder. (Not in setup.js: loading every page
// there would load real modules before a test file's vi.mock stand-ins.)
import { preloadAllPages } from '../App';

await preloadAllPages();
