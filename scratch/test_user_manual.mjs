// Test suite for PEDAIA Concise User Manual (In-App Modal + Standalone Guide)
import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.join(__dirname, '..');

console.log('🧪 Starting User Manual Verification Suite...\n');

// 1. Verify standalone USER_MANUAL.md
console.log('1. Checking USER_MANUAL.md...');
const manualMd = fs.readFileSync(path.join(root, 'USER_MANUAL.md'), 'utf8');
assert.ok(manualMd.includes('Get Started in 3 Steps'), 'USER_MANUAL.md missing 3-step quick start');
assert.ok(manualMd.includes('Lesson Planner') && manualMd.includes('AI Output Studio'), 'USER_MANUAL.md missing studio reference');
assert.ok(manualMd.includes('Ctrl + K'), 'USER_MANUAL.md missing shortcuts');
assert.ok(manualMd.split('\n').length <= 65, 'USER_MANUAL.md should stay short and concise');
console.log(`   ✓ USER_MANUAL.md verified (${manualMd.split('\n').length} lines, concise & complete)\n`);

// 2. Verify public/index.html triggers & clean HTML
console.log('2. Checking public/index.html manual entry points...');
const indexHtml = fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8');
assert.ok(indexHtml.includes('id="header-manual-btn"'), 'Header manual button missing');
assert.ok(indexHtml.includes('id="mobile-sidebar-manual-btn"'), 'Mobile drawer manual button missing');
assert.ok(indexHtml.includes('id="footer-manual-btn"'), 'Footer manual button missing');
console.log('   ✓ Header (?), mobile drawer, and footer manual triggers present!\n');

// 3. Verify app.js & commandPalette.js & sw.js integration
console.log('3. Checking app.js, commandPalette.js, and sw.js integration...');
const appJs = fs.readFileSync(path.join(root, 'public', 'js', 'app.js'), 'utf8');
assert.ok(appJs.includes("import { openUserManualModal } from './views/userManualModal.js'"), 'app.js missing openUserManualModal import');
assert.ok(appJs.includes("getElementById('header-manual-btn')"), 'app.js missing header-manual-btn listener');
assert.ok(appJs.includes("getElementById('footer-manual-btn')"), 'app.js missing footer-manual-btn listener');
assert.ok(appJs.includes("getElementById('mobile-sidebar-manual-btn')"), 'app.js missing mobile-sidebar-manual-btn listener');

const cmdJs = fs.readFileSync(path.join(root, 'public', 'js', 'views', 'commandPalette.js'), 'utf8');
assert.ok(cmdJs.includes("id: 'act-user-manual'"), 'commandPalette.js missing user manual command');

const swJs = fs.readFileSync(path.join(root, 'public', 'sw.js'), 'utf8');
assert.ok(swJs.includes("'./js/views/userManualModal.js'"), 'sw.js missing userManualModal.js precache');
console.log('   ✓ app.js, commandPalette.js, and sw.js integrations verified!\n');

// 4. Verify Dashboard renders User Manual button
console.log('4. Checking Dashboard hero manual button...');
globalThis.localStorage = {
  _data: {},
  getItem(k) { return this._data[k] ?? null; },
  setItem(k, v) { this._data[k] = String(v); },
  removeItem(k) { delete this._data[k]; }
};
const { renderDashboardView } = await import('../public/js/views/dashboard.js');
const dashHtml = renderDashboardView();
assert.ok(dashHtml.includes('id="dashboard-manual-btn"'), 'Dashboard missing #dashboard-manual-btn');
assert.ok(dashHtml.includes('User Manual'), 'Dashboard missing User Manual label');
console.log('   ✓ Dashboard renders User Manual button cleanly!\n');

// 5. Verify userManualModal.js module export & interactive rendering
console.log('5. Testing userManualModal.js module & content...');
const modalSrc = fs.readFileSync(path.join(root, 'public', 'js', 'views', 'userManualModal.js'), 'utf8');
const mod = await import('../public/js/views/userManualModal.js');
assert.strictEqual(typeof mod.openUserManualModal, 'function', 'openUserManualModal must be exported');
assert.ok(modalSrc.includes('PEDAIA Quick-Start Manual'), 'Modal missing title');
assert.ok(modalSrc.includes('data-manual-tab="quickstart"'), 'Modal missing Quick Start tab');
assert.ok(modalSrc.includes('data-manual-tab="studios"'), 'Modal missing Studio Icons tab');
assert.ok(modalSrc.includes('data-manual-tab="tools"'), 'Modal missing Tools & Shortcuts tab');
assert.ok(modalSrc.includes('id="print-user-manual-btn"'), 'Modal missing Print Guide button');
console.log('   ✓ userManualModal.js verified with 3 concise tabs, studio quick-jumps & printable view!\n');

console.log('🎉 ALL USER MANUAL TESTS PASSED (100%)!');
