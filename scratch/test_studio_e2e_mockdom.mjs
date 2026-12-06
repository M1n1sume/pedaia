import fs from 'fs';

// Lightweight browser globals mock for Node ESM module verification
const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  clear: () => mem.clear()
};
globalThis.window = {
  location: { origin: 'http://localhost:3000', pathname: '/', hash: '' },
  matchMedia: () => ({ matches: false, addEventListener: () => {} }),
  addEventListener: () => {},
  dispatchEvent: () => {},
  scrollTo: () => {},
  CustomEvent: class CustomEvent { constructor(t) { this.type = t; } }
};
globalThis.document = {
  documentElement: { classList: { add: () => {}, remove: () => {}, contains: () => false }, setAttribute: () => {}, style: {} },
  body: { appendChild: () => {}, removeChild: () => {} },
  addEventListener: () => {},
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => []
};

console.log('Testing full HTML and listeners setup...');
const html = fs.readFileSync('public/index.html', 'utf8');

// We test if imports and modules load without errors
try {
  const aiOutputMod = await import('../public/js/views/aiOutputStudio.js');
  const rendered = aiOutputMod.renderAiOutputStudioView();
  console.log('AiOutputStudio rendered successfully. Length:', rendered.length);

  // Check all template variables
  const appMod = await import('../public/js/app.js');
  console.log('app.js imported successfully.');
  
  const stateMod = await import('../public/js/state.js');
  console.log('state.js imported successfully.');
  
  const authModalMod = await import('../public/js/views/authModal.js');
  console.log('authModal.js imported successfully.');
  
  const adminDashMod = await import('../public/js/views/adminDashboard.js');
  console.log('adminDashboard.js imported successfully.');
  
} catch (e) {
  console.error('ERROR during module import / render:', e);
  process.exit(1);
}
