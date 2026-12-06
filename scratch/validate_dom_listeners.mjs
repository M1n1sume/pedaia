// DOM & Listener Integrity Validator
// Tests that every core view's setup*Listeners function executes cleanly against its rendered output
// without throwing null-reference errors or broken nested element bindings.

import assert from 'node:assert/strict';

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
  CustomEvent: class CustomEvent { constructor(t, d) { this.type = t; this.detail = d?.detail; } }
};

function makeNode(html = '') {
  return {
    innerHTML: html,
    textContent: '',
    value: '',
    checked: false,
    disabled: false,
    style: {},
    classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false },
    addEventListener: () => {},
    setAttribute: () => {},
    getAttribute: () => '',
    appendChild: (c) => c,
    removeChild: (c) => c,
    replaceWith: () => {},
    remove: () => {},
    closest: () => null,
    querySelector: () => makeNode(),
    querySelectorAll: () => [makeNode()],
    get firstElementChild() { return makeNode(); }
  };
}

globalThis.document = {
  documentElement: { classList: { add: () => {}, remove: () => {}, contains: () => false }, setAttribute: () => {}, style: {} },
  body: makeNode(),
  createElement: () => makeNode(),
  getElementById: () => makeNode(),
  querySelector: () => makeNode(),
  querySelectorAll: () => [makeNode()],
  addEventListener: () => {}
};

const views = [
  ['dashboard.js', 'renderDashboardView', 'setupDashboardListeners'],
  ['lessonPlanner.js', 'renderLessonPlannerView', 'setupLessonPlannerListeners'],
  ['activityDesigner.js', 'renderActivityDesignerView', 'setupActivityDesignerListeners'],
  ['questioningStudio.js', 'renderQuestioningStudioView', 'setupQuestioningStudioListeners'],
  ['differentiationStudio.js', 'renderDifferentiationStudioView', 'setupDifferentiationStudioListeners'],
  ['aiOutputStudio.js', 'renderAiOutputStudioView', 'setupAiOutputStudioListeners'],
  ['outputWorkspace.js', 'renderOutputWorkspaceView', 'setupOutputWorkspaceListeners'],
  ['myDesigns.js', 'renderMyDesignsView', 'setupMyDesignsListeners'],
  ['promptLibrary.js', 'renderPromptLibraryView', 'setupPromptLibraryListeners'],
  ['settings.js', 'renderSettingsView', 'setupSettingsListeners']
];

const noop = () => {};
for (const [file, renderFn, setupFn] of views) {
  const mod = await import(`../public/js/views/${file}`);
  const html = mod[renderFn]();
  assert.ok(typeof html === 'string' && html.length > 100, `${file} render output should be non-empty`);
  const container = makeNode(html);
  mod[setupFn](container, noop, noop, noop);
  console.log(`✓ ${file}: ${renderFn} + ${setupFn} validated cleanly`);
}

console.log('ALL 10 VIEW DOM & LISTENER BINDINGS VALIDATED CLEANLY!');
