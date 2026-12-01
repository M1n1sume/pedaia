// Verification test suite for Google / Web / Any Website Image Sourcing in AI Output Studio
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

console.log('🧪 Starting Google / Web / Website Image Sourcing Verification Suite...\n');

// 1. Test SSRF URL validation
console.log('1. Testing isSafePublicHttpUrl (SSRF & protocol safety)...');
const imgSvc = await import('../imageSearchService.js');
assert.strictEqual(imgSvc.isSafePublicHttpUrl('https://upload.wikimedia.org/wikipedia/commons/a/a1/Cell.jpg'), true);
assert.strictEqual(imgSvc.isSafePublicHttpUrl('https://images.unsplash.com/photo-12345?w=800'), true);
assert.strictEqual(imgSvc.isSafePublicHttpUrl('http://localhost:3000/secret.png'), false);
assert.strictEqual(imgSvc.isSafePublicHttpUrl('http://127.0.0.1/internal.jpg'), false);
assert.strictEqual(imgSvc.isSafePublicHttpUrl('http://169.254.169.254/latest/meta-data'), false);
assert.strictEqual(imgSvc.isSafePublicHttpUrl('http://192.168.1.5/router.png'), false);
assert.strictEqual(imgSvc.isSafePublicHttpUrl('http://10.0.0.2/private.png'), false);
assert.strictEqual(imgSvc.isSafePublicHttpUrl('file:///etc/passwd'), false);
assert.strictEqual(imgSvc.isSafePublicHttpUrl('javascript:alert(1)'), false);
console.log('   ✓ Public URLs allowed and private/internal/non-HTTP URLs strictly blocked!\n');

// 2. Test HTML Webpage Image Extraction (og:image, twitter:image, <img>)
console.log('2. Testing extractImagesFromHtml on sample educational webpage...');
const sampleHtml = `
<!doctype html>
<html>
<head>
  <title>Photosynthesis — Encyclopedia</title>
  <meta property="og:image" content="https://cdn.example.org/images/chloroplast-hero.jpg">
  <meta name="twitter:image" content="/assets/leaf-diagram.png">
</head>
<body>
  <img src="/icons/favicon-16x16.png" width="16" height="16">
  <img src="/photos/calvin-cycle.webp" alt="Calvin Cycle Pathway" width="600">
  <img data-src="https://nasa.example.gov/earth-biosphere.jpg" alt="Earth Biosphere">
</body>
</html>
`;
const extracted = imgSvc.extractImagesFromHtml(sampleHtml, 'https://edu.example.org/biology/photosynthesis');
assert.strictEqual(extracted.length, 4, `Expected 4 valid images, got ${extracted.length}`);
assert.strictEqual(extracted[0].url, 'https://cdn.example.org/images/chloroplast-hero.jpg');
assert.strictEqual(extracted[1].url, 'https://edu.example.org/assets/leaf-diagram.png');
assert.strictEqual(extracted[2].url, 'https://edu.example.org/photos/calvin-cycle.webp');
assert.strictEqual(extracted[2].title, 'Calvin Cycle Pathway');
assert.strictEqual(extracted[3].url, 'https://nasa.example.gov/earth-biosphere.jpg');
console.log('   ✓ Extracted og:image, twitter:image, relative & data-src <img> tags while skipping tiny icons!\n');

// 3. Test Client Helpers & Google CSE Config Storage
console.log('3. Testing webImageClient.js utilities...');
const clientMod = await import('../public/js/webImageClient.js');
assert.strictEqual(clientMod.looksLikeDirectImageUrl('https://site.com/img/cell.png'), true);
assert.strictEqual(clientMod.looksLikeDirectImageUrl('https://en.wikipedia.org/wiki/Cell'), false);
assert.ok(clientMod.getGoogleImagesSearchUrl('Cellular Respiration').includes('google.com/search?tbm=isch'));

const parsedList = clientMod.parseCustomImageUrls('https://a.com/1.jpg\nhttps://b.com/2.png, invalid-text\nhttps://c.com/article');
assert.deepStrictEqual(parsedList, ['https://a.com/1.jpg', 'https://b.com/2.png', 'https://c.com/article']);

clientMod.saveGoogleImageConfig({ apiKey: 'AIzaTestKey', cx: 'test-cx-123' });
assert.deepStrictEqual(clientMod.getGoogleImageConfig(), { apiKey: 'AIzaTestKey', cx: 'test-cx-123' });

const fallbackImgHtml = clientMod.renderWebImageWithFallback({
  src: 'https://example.org/photo.jpg',
  alt: 'Sample Photo',
  fallbackSvg: '<svg></svg>'
});
assert.ok(fallbackImgHtml.includes('referrerpolicy="no-referrer"'), 'Missing referrerpolicy="no-referrer"');
assert.ok(fallbackImgHtml.includes('/api/images/proxy?url='), 'Missing automatic proxy fallback');
assert.ok(fallbackImgHtml.includes('<svg></svg>'), 'Missing SVG fallback element');
console.log('   ✓ Client utilities, Google CSE config, and resilient fallback <img> verified!\n');

// 4. Test AI Output Studio UI & Hydration across Slides, Posters, Worksheets, Flashcards
console.log('4. Testing AI Output Studio UI controls & hydrateOutputWithWebImages...');
const studioMod = await import('../public/js/views/aiOutputStudio.js');
const studioHtml = studioMod.renderAiOutputStudioView();
assert.ok(studioHtml.includes('id="opt-image-source"'), 'Missing #opt-image-source selector');
assert.ok(studioHtml.includes('id="opt-custom-image-urls"'), 'Missing #opt-custom-image-urls textarea');
assert.ok(studioHtml.includes('id="browse-web-images-preset-btn"'), 'Missing Google/Web browse button');

const customUrlsText = 'https://images.example.org/photo1.jpg\nhttps://images.example.org/photo2.png\nhttps://images.example.org/photo3.webp';

// 4A. Presentation Slides Hydration
const mockDeck = {
  category: 'presentation',
  topic: 'Photosynthesis',
  subject: 'Biology',
  slides: [
    { title: 'Slide 1', bullets: ['A'] },
    { title: 'Slide 2', bullets: ['B'] },
    { title: 'Slide 3', bullets: ['C'] }
  ]
};
const slideImgCount = await studioMod.hydrateOutputWithWebImages(mockDeck, { topic: 'Photosynthesis' }, {
  imageSource: 'custom-urls',
  customImageUrls: customUrlsText
});
assert.strictEqual(slideImgCount, 3);
assert.strictEqual(mockDeck.slides[0].customImage, 'https://images.example.org/photo1.jpg');
assert.strictEqual(mockDeck.slides[1].customImage, 'https://images.example.org/photo2.png');
assert.strictEqual(mockDeck.slides[2].customImage, 'https://images.example.org/photo3.webp');

// 4B. Poster Hydration (Hero + 3 Pillars)
const mockPoster = {
  category: 'poster',
  topic: 'Photosynthesis',
  posterData: {
    headline: 'Photosynthesis',
    cards: [{ title: 'P1' }, { title: 'P2' }, { title: 'P3' }]
  }
};
const posterImgCount = await studioMod.hydrateOutputWithWebImages(mockPoster, { topic: 'Photosynthesis' }, {
  imageSource: 'custom-urls',
  customImageUrls: customUrlsText
});
assert.strictEqual(posterImgCount, 4);
assert.strictEqual(mockPoster.posterData.heroImageUrl, 'https://images.example.org/photo1.jpg');
assert.strictEqual(mockPoster.posterData.cards[0].customImage, 'https://images.example.org/photo2.png');

// 4C. Worksheet Hydration (Figure 1 & Figure 2)
const mockWorksheet = { category: 'worksheet', topic: 'Photosynthesis' };
const wsImgCount = await studioMod.hydrateOutputWithWebImages(mockWorksheet, { topic: 'Photosynthesis' }, {
  imageSource: 'custom-urls',
  customImageUrls: customUrlsText
});
assert.strictEqual(wsImgCount, 2);
assert.strictEqual(mockWorksheet.worksheetImages.length, 2);

// 4D. Flashcards Hydration
const mockCards = {
  category: 'flashcards',
  topic: 'Photosynthesis',
  cards: [{ front: 'Chloroplast', back: 'Organelle' }, { front: 'ATP', back: 'Energy' }]
};
const cardImgCount = await studioMod.hydrateOutputWithWebImages(mockCards, { topic: 'Photosynthesis' }, {
  imageSource: 'custom-urls',
  customImageUrls: customUrlsText
});
assert.strictEqual(cardImgCount, 2);
assert.strictEqual(mockCards.cards[0].customImage, 'https://images.example.org/photo1.jpg');

// 4E. Offline SVG-only mode should NOT fetch or overwrite custom images
const offlineDeck = { category: 'presentation', topic: 'Cell', slides: [{ title: 'S1' }] };
const offlineCount = await studioMod.hydrateOutputWithWebImages(offlineDeck, { topic: 'Cell' }, { imageSource: 'svg-diagrams' });
assert.strictEqual(offlineCount, 0);
assert.strictEqual(offlineDeck.slides[0].customImage, undefined);
console.log('   ✓ Hydrated Slides, Posters, Worksheets & Flashcards with web images and respected SVG-only mode!\n');

// 5. Verify Web Image Picker Modal & Server Routes
console.log('5. Verifying webImagePickerModal.js & server.js API endpoints...');
const pickerMod = await import('../public/js/views/webImagePickerModal.js');
assert.strictEqual(typeof pickerMod.openWebImagePickerModal, 'function');

const serverSrc = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
assert.ok(serverSrc.includes("pathname === '/api/images/search'"), 'server.js missing /api/images/search');
assert.ok(serverSrc.includes("pathname === '/api/images/extract'"), 'server.js missing /api/images/extract');
assert.ok(serverSrc.includes("pathname === '/api/images/proxy'"), 'server.js missing /api/images/proxy');
console.log('   ✓ Modal export & server.js endpoints (/api/images/search, /extract, /proxy) verified!\n');

console.log('🎉 ALL GOOGLE / WEB IMAGE SOURCING TESTS PASSED (100%)!');
