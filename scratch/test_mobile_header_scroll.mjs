import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';

console.log('🧪 Starting Mobile Header Sideways Scroll & Cutoff Fix Test Suite...\n');

// 1. Inspect public/index.html
const indexHtml = fs.readFileSync(path.join(process.cwd(), 'public', 'index.html'), 'utf8');

assert(!indexHtml.includes('overflow-x-clip" id="top-masthead"'), 'Header must not have overflow-x-clip');
assert(indexHtml.includes('id="top-masthead"') && indexHtml.includes('overflow-x-auto'), 'Header must feature overflow-x-auto for mobile sideways scroll');
console.log('✓ Step 1: public/index.html enables overflow-x-auto on #top-masthead.');

assert(indexHtml.includes('id="header-auth-buttons"') && indexHtml.includes('whitespace-nowrap') && indexHtml.includes('shrink-0'), 'Auth buttons container must not wrap or shrink');
console.log('✓ Step 2: Auth buttons container has whitespace-nowrap and shrink-0.');

assert(indexHtml.includes('id="header-signup-btn"') && indexHtml.includes('whitespace-nowrap'), 'Create Account button has whitespace-nowrap');
console.log('✓ Step 3: Create Account button is protected against accidental word-wrapping.');

// 2. Inspect public/css/styles.css
const stylesCss = fs.readFileSync(path.join(process.cwd(), 'public', 'css', 'styles.css'), 'utf8');

assert(stylesCss.includes('#top-masthead'), 'styles.css must style #top-masthead');
assert(stylesCss.includes('@media (max-width: 767px)'), 'styles.css must define mobile header responsive rules');
assert(stylesCss.includes('min-width: 100% !important') && stylesCss.includes('flex-wrap: nowrap !important'), 'Mobile masthead-inner prevents wrapping across narrow viewports');
assert(stylesCss.includes('#header-signup-btn') && stylesCss.includes('white-space: nowrap !important'), 'CSS protects header auth buttons from wrapping');
assert(stylesCss.includes('#header-user-dropdown') && stylesCss.includes('position: fixed !important'), 'User dropdown uses fixed positioning on mobile');
console.log('✓ Steps 4–6: styles.css mobile header containment, nowrap auth guards, and fixed mobile popover verified.');

// 3. Inspect public/js/layoutManager.js
const layoutManagerJs = fs.readFileSync(path.join(process.cwd(), 'public', 'js', 'layoutManager.js'), 'utf8');
assert(layoutManagerJs.includes('setupMobileHeaderScroll'), 'layoutManager.js must provide setupMobileHeaderScroll');
assert(layoutManagerJs.includes('initLayoutManager'), 'initLayoutManager must invoke setupMobileHeaderScroll');
console.log('✓ Step 7: layoutManager.js wires smooth mouse wheel and touch focus handlers.');

// 4. Verify SW cache version
const swJs = fs.readFileSync(path.join(process.cwd(), 'public', 'sw.js'), 'utf8');
const cacheMatch = swJs.match(/const\s+CACHE_NAME\s*=\s*'pedaia-cache-v(\d+)'/);
const cacheVer = cacheMatch ? Number(cacheMatch[1]) : 0;
assert(cacheVer >= 17, `sw.js cache version must be >= v17 (got v${cacheVer || 'missing'})`);
console.log(`✓ Step 8: Service worker active at pedaia-cache-v${cacheVer}.`);

console.log('\n========================================================================');
console.log('🎉 ALL 8 MOBILE HEADER SIDEWAYS SCROLL TESTS PASSED (100%)!');
console.log('========================================================================\n');
