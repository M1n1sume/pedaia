import fs from 'fs';

const html = fs.readFileSync('public/index.html', 'utf8');
const scriptSrcs = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/g)].map(m => m[1]);
const linkHrefs = [...html.matchAll(/<link[^>]+href=["']([^"']+)["']/g)].map(m => m[1]);
let missingCount = 0;

console.log('--- Checking Scripts ---');
for (const s of scriptSrcs) {
  if (!s.startsWith('http')) {
    const cleanRel = s.split(/[?#]/)[0].replace(/^\.\//, '').replace(/^\//, '');
    const p = 'public/' + cleanRel;
    if (!fs.existsSync(p)) {
      console.error('❌ Missing script file:', p);
      missingCount += 1;
    } else {
      console.log('✓ Found script:', p);
    }
  } else {
    console.log('✓ External CDN script:', s);
  }
}

console.log('\n--- Checking Links ---');
for (const l of linkHrefs) {
  if (!l.startsWith('http') && !l.startsWith('data:')) {
    const cleanRel = l.split(/[?#]/)[0].replace(/^\.\//, '').replace(/^\//, '');
    const p = 'public/' + cleanRel;
    if (!fs.existsSync(p)) {
      console.error('❌ Missing link href:', p);
      missingCount += 1;
    } else {
      console.log('✓ Found link:', p);
    }
  } else {
    console.log('✓ External or inline link:', l);
  }
}

console.log('\nAsset verification completed.');
if (missingCount > 0) process.exit(1);
