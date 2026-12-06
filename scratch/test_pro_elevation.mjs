// Test Suite for Professional Studio Elevation Package
import assert from 'assert';

console.log('--- Testing Professional Studio Elevation Features ---');

// Mock localStorage & window for headless Node before importing state
const mockStore = {};
global.localStorage = {
  getItem: (k) => mockStore[k] || null,
  setItem: (k, v) => { mockStore[k] = String(v); },
  removeItem: (k) => delete mockStore[k]
};
global.window = {
  location: { origin: 'http://localhost:3000' }
};

const { store } = await import('../public/js/state.js');
const { renderOutputWorkspaceView, setActiveWorkspaceDesignId } = await import('../public/js/views/outputWorkspace.js');

const sample = store.saveDesign({
  title: 'Photosynthesis 5E Inquiry',
  subject: 'Biology',
  level: 'Grade 9',
  framework: '5E Inquiry Model',
  topic: 'Cellular Energy & Photosynthesis',
  output: '# Photosynthesis 5E Lesson Plan\n\n## Learning Objectives\nStudents analyze energy conversion.\n\n## Engage\nLight vs dark leaf inquiry.'
});
assert(sample && sample.id, 'Must create an instructional design to inspect workspace');

// Test rendering output workspace with active design
setActiveWorkspaceDesignId(sample.id);
const html = renderOutputWorkspaceView();

// Verify Scholarly Manuscript Masthead is present
assert(html.includes('PEDAIA FOLIO'), 'Workspace must include Scholarly Folio header');
assert(html.includes('Curricular Dossier'), 'Workspace must include Curricular Dossier');
assert(html.includes('Faculty Designer'), 'Workspace must include Faculty Designer metadata');
console.log('✓ Scholarly Manuscript Folio masthead verified');

// Verify Inclusive & UDL Quality Analyzer (live computed scorecard) is present
assert(html.includes('Inclusive & UDL Quality Analyzer (Live Text Audit)'), 'Workspace must render Inclusive & UDL Quality Analyzer');
assert(html.includes("Detected Bloom's Action Verb Distribution"), "Analyzer must render Bloom's Action Verb Distribution meter");
assert(html.includes('UDL: Engagement'), 'Analyzer must render UDL engagement check');
assert(html.includes('UDL: Action & Expression'), 'Analyzer must render UDL expression check');
console.log('✓ Live Inclusive & UDL Quality Analyzer verified');

// Verify Focus Mode & Print Folio buttons are present
assert(html.includes('ws-toggle-focus-btn'), 'Workspace must have Focus Mode button');
assert(html.includes('ws-print-folio-btn'), 'Workspace must have Print Folio button');
console.log('✓ Focus Folio mode and Print buttons verified');

console.log('🎉 ALL PROFESSIONAL STUDIO ELEVATION TESTS PASSED!');
