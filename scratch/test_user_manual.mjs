// Test suite for PEDAIA Concise User Manual (Startup Auto-Popup + Per-Tab Instructions + Standalone Guide)
import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.join(__dirname, '..');

// Provide clean localStorage mock
globalThis.localStorage = {
  _data: {},
  getItem(k) { return this._data[k] ?? null; },
  setItem(k, v) { this._data[k] = String(v); },
  removeItem(k) { delete this._data[k]; }
};

console.log('🧪 Starting User Manual & Per-Tab Instructions Verification Suite...\n');

// 1. Verify standalone USER_MANUAL.md
console.log('1. Checking USER_MANUAL.md...');
const manualMd = fs.readFileSync(path.join(root, 'USER_MANUAL.md'), 'utf8');
assert.ok(manualMd.includes('Get Started in 3 Steps'), 'USER_MANUAL.md missing 3-step quick start');
assert.ok(manualMd.includes('Lesson Planner') && manualMd.includes('AI Output Studio'), 'USER_MANUAL.md missing studio reference');
assert.ok(manualMd.includes('Ctrl + K'), 'USER_MANUAL.md missing shortcuts');
assert.ok(manualMd.split('\n').length <= 65, 'USER_MANUAL.md should stay short and concise');
console.log(`   ✓ USER_MANUAL.md verified (${manualMd.split('\n').length} lines)\n`);

// 2. Verify startup preference & per-tab toggle helpers
console.log('2. Testing startup auto-popup & per-tab hide/show preferences...');
const manualMod = await import('../public/js/views/userManualModal.js');
assert.strictEqual(typeof manualMod.openUserManualModal, 'function');
assert.strictEqual(typeof manualMod.shouldShowStartupManual, 'function');
assert.strictEqual(typeof manualMod.setHideStartupManual, 'function');
assert.strictEqual(typeof manualMod.renderTabGuideBanner, 'function');

// Default should show on startup
assert.strictEqual(manualMod.shouldShowStartupManual(), true, 'Manual should show on startup by default');
manualMod.setHideStartupManual(true);
assert.strictEqual(manualMod.shouldShowStartupManual(), false, 'Manual should respect Don\'t show on startup preference');
manualMod.setHideStartupManual(false);
assert.strictEqual(manualMod.shouldShowStartupManual(), true, 'Manual should re-enable startup popup when unchecked');

// Per-tab toggle state
assert.strictEqual(manualMod.isTabGuideHidden('lesson-planning'), false);
manualMod.setTabGuideHidden('lesson-planning', true);
assert.strictEqual(manualMod.isTabGuideHidden('lesson-planning'), true);
const collapsedHtml = manualMod.renderTabGuideBanner('lesson-planning');
assert.ok(collapsedHtml.includes('tab-guide-expanded hidden'), 'Collapsed state should hide expanded strip');
manualMod.setTabGuideHidden('lesson-planning', false);
const expandedHtml = manualMod.renderTabGuideBanner('lesson-planning');
assert.ok(!expandedHtml.includes('tab-guide-expanded hidden'), 'Expanded state should show step strip');
console.log('   ✓ Startup auto-popup & per-tab hide/show persistence verified!\n');

// 3. Verify app.js auto-popup & delegation wiring
console.log('3. Checking app.js startup popup and per-tab click delegation...');
const appJs = fs.readFileSync(path.join(root, 'public', 'js', 'app.js'), 'utf8');
assert.ok(appJs.includes('shouldShowStartupManual()'), 'app.js must check shouldShowStartupManual() on load');
assert.ok(appJs.includes('isStartup: true'), 'app.js must launch startup manual popup');
assert.ok(appJs.includes('!isSharedLink'), 'app.js should skip startup popup on read-only share links');
assert.ok(appJs.includes('[data-tab-guide-toggle]'), 'app.js must handle per-tab guide toggle clicks');
assert.ok(appJs.includes('[data-tab-guide-open-manual]'), 'app.js must handle per-tab Full Guide clicks');
console.log('   ✓ app.js startup auto-popup and global tab guide delegation verified!\n');

// 4. Verify all 8 tabs render their contextual instruction strip cleanly
console.log('4. Verifying contextual instructions rendered on every tab...');
const viewChecks = [
  { name: 'LessonPlanner', tabId: 'lesson-planning', loader: () => import('../public/js/views/lessonPlanner.js').then(m => m.renderLessonPlannerView()) },
  { name: 'ActivityDesigner', tabId: 'activity-design', loader: () => import('../public/js/views/activityDesigner.js').then(m => m.renderActivityDesignerView()) },
  { name: 'QuestioningStudio', tabId: 'questioning', loader: () => import('../public/js/views/questioningStudio.js').then(m => m.renderQuestioningStudioView()) },
  { name: 'DifferentiationStudio', tabId: 'differentiation', loader: () => import('../public/js/views/differentiationStudio.js').then(m => m.renderDifferentiationStudioView()) },
  { name: 'AiOutputStudio', tabId: 'ai-output-studio', loader: () => import('../public/js/views/aiOutputStudio.js').then(m => m.renderAiOutputStudioView()) },
  { name: 'MyDesigns', tabId: 'designs', loader: () => import('../public/js/views/myDesigns.js').then(m => m.renderMyDesignsView()) },
  { name: 'PromptLibrary', tabId: 'prompt-library', loader: () => import('../public/js/views/promptLibrary.js').then(m => m.renderPromptLibraryView()) },
  { name: 'Settings', tabId: 'settings', loader: () => import('../public/js/views/settings.js').then(m => m.renderSettingsView()) }
];

for (const vc of viewChecks) {
  const html = await vc.loader();
  assert.ok(html.includes(`data-tab-guide="${vc.tabId}"`), `${vc.name} missing data-tab-guide="${vc.tabId}"`);
  assert.ok(html.includes('How to use:'), `${vc.name} missing "How to use:" instruction bar`);
  console.log(`   ✓ ${vc.name} renders contextual step strip (${vc.tabId})`);
}

// 5. Verify modal markup contains startup checkbox
const modalSrc = fs.readFileSync(path.join(root, 'public', 'js', 'views', 'userManualModal.js'), 'utf8');
assert.ok(modalSrc.includes('id="manual-dont-show-startup"'), 'Modal missing startup opt-out checkbox');
console.log('\n   ✓ Modal includes "Don\'t show automatically on startup" preference toggle.');

console.log('\n🎉 ALL STARTUP MANUAL & PER-TAB INSTRUCTION TESTS PASSED (100%)!');
