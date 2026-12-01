// PEDAIA Web & Google Image Picker Modal
// Allows educators to search Google/Web images, extract pictures from ANY website URL,
// paste direct image addresses, or upload images into AI Output Studio deliverables.

import {
  fetchWebImages,
  extractImagesFromUrl,
  getGoogleImagesSearchUrl,
  getGoogleImageConfig,
  saveGoogleImageConfig,
  looksLikeDirectImageUrl,
  getSafeDomainLabel
} from '../webImageClient.js';

export function openWebImagePickerModal({
  initialQuery = '',
  targetLabel = 'Visual',
  onSelect,
  showToast
} = {}) {
  const existing = document.getElementById('web-image-picker-modal');
  if (existing) existing.remove();

  let activeTab = 'search'; // 'search' | 'url' | 'google-api'
  let searchResults = [];
  let extractedResults = [];
  const googleCfg = getGoogleImageConfig();

  const modalHtml = `
    <div id="web-image-picker-modal" class="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in" role="dialog" aria-modal="true" aria-labelledby="web-image-picker-title">
      <div class="bg-white dark:bg-slate-850 rounded-2xl max-w-3xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-750 flex flex-col max-h-[92vh] text-slate-800 dark:text-slate-100">
        
        <!-- Header -->
        <div class="flex items-start justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 flex items-center justify-center text-lg shrink-0">
              🌐
            </div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h3 id="web-image-picker-title" class="text-base font-bold font-scholarly text-slate-900 dark:text-white">Web & Google Image Picker</h3>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-violet-50 dark:bg-violet-950/80 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800">
                  ${escapeHtml(targetLabel)}
                </span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Search web images, open Google Images, or pull pictures from any website URL.</p>
            </div>
          </div>
          <button id="close-web-img-modal-btn" class="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer" title="Close">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Tabs -->
        <div class="flex items-center gap-1.5 py-3 border-b border-slate-100 dark:border-slate-800 shrink-0 flex-wrap">
          <button type="button" data-img-tab="search" class="img-picker-tab px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white shadow-2xs cursor-pointer">
            🔍 Search Web & Google
          </button>
          <button type="button" data-img-tab="url" class="img-picker-tab px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            🔗 Any Website / Image URL
          </button>
          <button type="button" data-img-tab="google-api" class="img-picker-tab px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            ⚙️ Google Search Key (Optional)
          </button>
        </div>

        <!-- Tab 1: Search Web Images -->
        <div id="img-panel-search" class="py-4 flex-1 overflow-y-auto space-y-4">
          <div class="flex flex-col sm:flex-row gap-2">
            <input type="text" id="web-img-search-input" value="${escapeHtml(initialQuery)}" placeholder="Search educational pictures (e.g. photosynthesis chloroplast, solar system, World War I)..." class="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500">
            <select id="web-img-source-select" class="px-2.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none">
              <option value="auto">All Web Sources</option>
              <option value="wikimedia">Wikipedia & Commons</option>
              <option value="openverse">Openverse Web Photos</option>
              ${googleCfg.apiKey && googleCfg.cx ? '<option value="google">Google Images API</option>' : ''}
            </select>
            <button type="button" id="web-img-search-btn" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer shrink-0">
              Search
            </button>
          </div>

          <!-- Quick Google Images Launcher Strip -->
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span class="text-slate-600 dark:text-slate-300 text-[11px]">
              Want a specific photo from <strong>Google Images</strong>? Open Google, right-click any photo → <strong>Copy image address</strong>, and paste it in the <em>Any Website / Image URL</em> tab.
            </span>
            <a id="open-google-images-link" href="${escapeHtml(getGoogleImagesSearchUrl(initialQuery || 'education'))}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 border border-slate-200 dark:border-slate-700 text-indigo-700 dark:text-indigo-300 font-semibold text-[11px] inline-flex items-center gap-1.5 shrink-0 shadow-2xs">
              <span>🔎</span>
              <span>Open in Google Images ↗</span>
            </a>
          </div>

          <div id="web-img-search-status" class="text-xs text-slate-500 dark:text-slate-400"></div>

          <div id="web-img-results-grid" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            <!-- Populated dynamically -->
          </div>
        </div>

        <!-- Tab 2: Any Website / Image URL + Local Upload -->
        <div id="img-panel-url" class="hidden py-4 flex-1 overflow-y-auto space-y-4">
          <div class="space-y-2">
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Paste Direct Image Address OR Any Website Page URL
            </label>
            <div class="flex flex-col sm:flex-row gap-2">
              <input type="url" id="web-img-url-input" placeholder="https://example.com/photo.jpg  OR  https://en.wikipedia.org/wiki/Photosynthesis" class="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500">
              <button type="button" id="web-img-extract-btn" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer shrink-0">
                Fetch / Extract
              </button>
            </div>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">
              Works with copied Google Images links, Wikipedia articles, NASA, Unsplash, Pixabay, blogs, or any public webpage.
            </p>
          </div>

          <!-- Instant Apply Direct URL Preview -->
          <div id="web-img-direct-preview" class="hidden p-3.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/30 flex flex-col sm:flex-row items-center gap-4">
            <div class="w-40 h-24 rounded-lg overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-700 shrink-0">
              <img id="web-img-direct-preview-el" src="" alt="Preview" referrerpolicy="no-referrer" class="w-full h-full object-cover">
            </div>
            <div class="flex-1 min-w-0 space-y-1.5 text-center sm:text-left">
              <div class="text-xs font-bold text-slate-900 dark:text-white">Direct Image Ready</div>
              <div id="web-img-direct-domain" class="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate"></div>
              <button type="button" id="web-img-apply-direct-btn" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
                ✓ Use This Picture
              </button>
            </div>
          </div>

          <div id="web-img-extract-status" class="text-xs text-slate-500 dark:text-slate-400"></div>
          <div id="web-img-extracted-grid" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"></div>

          <!-- Bonus: Upload Image from Computer -->
          <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs text-slate-500 dark:text-slate-400">Or upload a picture directly from your device:</span>
            <label class="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer inline-flex items-center gap-1.5">
              <span>📁</span>
              <span>Upload Image File</span>
              <input type="file" id="web-img-local-file" accept="image/*" class="hidden">
            </label>
          </div>
        </div>

        <!-- Tab 3: Optional Google Custom Search API -->
        <div id="img-panel-google-api" class="hidden py-4 flex-1 overflow-y-auto space-y-4">
          <div class="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-950 dark:text-indigo-200 leading-relaxed">
            <strong>Optional Setup:</strong> PEDAIA already searches Wikipedia, Wikimedia Commons, and Openverse web images automatically with <strong>zero API keys</strong>. If you want live results directly from <strong>Google Custom Search (Google Images)</strong> inside the app, enter your credentials below (stored locally in your browser).
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Google API Key</label>
              <input type="password" id="google-cse-key-input" value="${escapeHtml(googleCfg.apiKey)}" placeholder="AIza..." class="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Search Engine ID (CX)</label>
              <input type="text" id="google-cse-cx-input" value="${escapeHtml(googleCfg.cx)}" placeholder="e.g. 0123456789abcdef:xyz" class="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" id="save-google-cse-btn" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
              Save Google Search Settings
            </button>
            <button type="button" id="clear-google-cse-btn" class="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold cursor-pointer">
              Clear
            </button>
          </div>
        </div>

        <!-- Footer -->
        <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
          <span>Click any picture to apply it instantly to your output.</span>
          <button type="button" id="cancel-web-img-modal-btn" class="px-3.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer">
            Cancel
          </button>
        </div>

      </div>
    </div>
  `;

  const wrapper = document.createElement('div');
  wrapper.innerHTML = modalHtml;
  document.body.appendChild(wrapper.firstElementChild);

  const modal = document.getElementById('web-image-picker-modal');
  const searchInput = document.getElementById('web-img-search-input');
  const sourceSelect = document.getElementById('web-img-source-select');
  const searchStatus = document.getElementById('web-img-search-status');
  const resultsGrid = document.getElementById('web-img-results-grid');
  const googleLink = document.getElementById('open-google-images-link');

  const urlInput = document.getElementById('web-img-url-input');
  const directPreviewBox = document.getElementById('web-img-direct-preview');
  const directPreviewEl = document.getElementById('web-img-direct-preview-el');
  const directDomainEl = document.getElementById('web-img-direct-domain');
  const extractStatus = document.getElementById('web-img-extract-status');
  const extractedGrid = document.getElementById('web-img-extracted-grid');

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  };

  const close = () => {
    window.removeEventListener('keydown', onKeyDown);
    modal?.remove();
  };

  const selectAndClose = (item) => {
    if (typeof onSelect === 'function') {
      onSelect({
        url: item.url,
        caption: item.title || '',
        attribution: item.attribution || `Source: ${item.sourceDomain || getSafeDomainLabel(item.url)}`,
        sourceDomain: item.sourceDomain || getSafeDomainLabel(item.url)
      });
    }
    close();
  };

  const renderGridCards = (gridEl, items) => {
    if (!items.length) {
      gridEl.innerHTML = `<div class="col-span-full py-8 text-center text-xs text-slate-400">No images found. Try simpler keywords, open Google Images above, or paste a website/image URL.</div>`;
      return;
    }

    gridEl.innerHTML = items.map((item, idx) => {
      const proxyUrl = /^https?:\/\//i.test(item.thumb || item.url)
        ? `/api/images/proxy?url=${encodeURIComponent(item.thumb || item.url)}`
        : '';
      return `
        <button type="button" data-pick-idx="${idx}" class="web-img-card group rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 overflow-hidden text-left hover:border-indigo-500 hover:ring-2 hover:ring-indigo-500/30 transition-all cursor-pointer flex flex-col">
          <div class="aspect-[4/3] w-full bg-slate-900 overflow-hidden relative">
            <img src="${escapeHtml(item.thumb || item.url)}"
                 alt="${escapeHtml(item.title || 'Web Image')}"
                 referrerpolicy="no-referrer"
                 loading="lazy"
                 class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                 onerror="if(this.dataset.p!=='1' && '${escapeHtml(proxyUrl)}'){this.dataset.p='1';this.src='${escapeHtml(proxyUrl)}';}">
            <span class="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-mono truncate max-w-[90%]">
              ${escapeHtml(item.sourceDomain || 'web')}
            </span>
          </div>
          <div class="p-2">
            <div class="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate" title="${escapeHtml(item.title || '')}">${escapeHtml(item.title || 'Web Image')}</div>
            <div class="text-[9.5px] text-slate-400 truncate">${escapeHtml(item.source || 'Web')}</div>
          </div>
        </button>
      `;
    }).join('');

    gridEl.querySelectorAll('.web-img-card').forEach(card => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.getAttribute('data-pick-idx'), 10);
        if (items[idx]) selectAndClose(items[idx]);
      });
    });
  };

  const runSearch = async () => {
    const q = (searchInput?.value || '').trim();
    if (googleLink) googleLink.href = getGoogleImagesSearchUrl(q || 'education');
    if (!q) {
      searchStatus.textContent = 'Enter a topic or keyword to search web pictures.';
      return;
    }

    searchStatus.textContent = `Searching web images for "${q}"...`;
    resultsGrid.innerHTML = `<div class="col-span-full py-10 text-center text-xs text-slate-400">⏳ Searching Google / Web educational image repositories...</div>`;

    const data = await fetchWebImages({
      query: q,
      limit: 12,
      source: sourceSelect?.value || 'auto'
    });

    searchResults = data.images || [];
    const providers = (data.providersUsed || []).join(', ');
    searchStatus.textContent = searchResults.length
      ? `Found ${searchResults.length} images${providers ? ` via ${providers}` : ''}. Click any image to use it.`
      : 'No results returned (offline or blocked). Try opening Google Images or pasting a direct URL.';
    renderGridCards(resultsGrid, searchResults);
  };

  const runExtract = async () => {
    const raw = (urlInput?.value || '').trim();
    if (!raw) {
      extractStatus.textContent = 'Please paste a direct image address or webpage URL.';
      return;
    }

    extractStatus.textContent = 'Extracting pictures from website...';
    extractedGrid.innerHTML = `<div class="col-span-full py-8 text-center text-xs text-slate-400">⏳ Fetching images from URL...</div>`;

    try {
      const data = await extractImagesFromUrl(raw, 12);
      extractedResults = data.images || [];
      if (data.type === 'direct-image' && extractedResults.length === 1) {
        directPreviewBox.classList.remove('hidden');
        directPreviewEl.src = extractedResults[0].url;
        directDomainEl.textContent = extractedResults[0].sourceDomain;
        extractStatus.textContent = 'Direct image URL verified! Click "Use This Picture" above.';
        extractedGrid.innerHTML = '';
      } else {
        directPreviewBox.classList.add('hidden');
        extractStatus.textContent = extractedResults.length
          ? `Extracted ${extractedResults.length} pictures from ${getSafeDomainLabel(raw)}. Click any image to apply it.`
          : 'No usable pictures found on that page. Try right-clicking a photo on the site → Copy image address.';
        renderGridCards(extractedGrid, extractedResults);
      }
    } catch (err) {
      extractStatus.textContent = `Could not extract from URL: ${err.message}`;
      extractedGrid.innerHTML = '';
    }
  };

  // Tab switching
  const switchTab = (tab) => {
    activeTab = tab;
    modal.querySelectorAll('.img-picker-tab').forEach(btn => {
      const selected = btn.getAttribute('data-img-tab') === tab;
      btn.className = selected
        ? 'img-picker-tab px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white shadow-2xs cursor-pointer'
        : 'img-picker-tab px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer';
    });
    document.getElementById('img-panel-search')?.classList.toggle('hidden', tab !== 'search');
    document.getElementById('img-panel-url')?.classList.toggle('hidden', tab !== 'url');
    document.getElementById('img-panel-google-api')?.classList.toggle('hidden', tab !== 'google-api');
  };

  modal.querySelectorAll('.img-picker-tab').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-img-tab')));
  });

  // Search listeners
  document.getElementById('web-img-search-btn')?.addEventListener('click', runSearch);
  searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runSearch();
    }
  });
  searchInput?.addEventListener('input', () => {
    if (googleLink) googleLink.href = getGoogleImagesSearchUrl(searchInput.value || 'education');
  });
  sourceSelect?.addEventListener('change', runSearch);

  // URL / Website extract listeners
  document.getElementById('web-img-extract-btn')?.addEventListener('click', runExtract);
  urlInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runExtract();
    }
  });
  urlInput?.addEventListener('input', () => {
    const val = (urlInput.value || '').trim();
    if (looksLikeDirectImageUrl(val)) {
      directPreviewBox.classList.remove('hidden');
      directPreviewEl.src = val;
      directDomainEl.textContent = getSafeDomainLabel(val);
    } else {
      directPreviewBox.classList.add('hidden');
    }
  });
  document.getElementById('web-img-apply-direct-btn')?.addEventListener('click', () => {
    const val = (urlInput?.value || '').trim();
    if (val) {
      const domain = getSafeDomainLabel(val);
      selectAndClose({
        url: val,
        title: `Web Image (${domain})`,
        sourceDomain: domain,
        attribution: `Source: ${domain}`
      });
    }
  });

  // Local image upload
  document.getElementById('web-img-local-file')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      if (showToast) showToast('Please choose an image smaller than 4MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      selectAndClose({
        url: String(reader.result || ''),
        title: file.name.replace(/\.[^.]+$/, ''),
        sourceDomain: 'Uploaded File',
        attribution: `Uploaded: ${file.name}`
      });
    };
    reader.readAsDataURL(file);
  });

  // Google CSE API settings
  document.getElementById('save-google-cse-btn')?.addEventListener('click', () => {
    const apiKey = document.getElementById('google-cse-key-input')?.value || '';
    const cx = document.getElementById('google-cse-cx-input')?.value || '';
    saveGoogleImageConfig({ apiKey, cx });
    if (showToast) showToast('✓ Saved Google Custom Search credentials locally.', 'success');
    switchTab('search');
    runSearch();
  });
  document.getElementById('clear-google-cse-btn')?.addEventListener('click', () => {
    saveGoogleImageConfig({ apiKey: '', cx: '' });
    const kEl = document.getElementById('google-cse-key-input');
    const cEl = document.getElementById('google-cse-cx-input');
    if (kEl) kEl.value = '';
    if (cEl) cEl.value = '';
    if (showToast) showToast('Cleared Google Custom Search credentials.', 'info');
  });

  // Close listeners
  document.getElementById('close-web-img-modal-btn')?.addEventListener('click', close);
  document.getElementById('cancel-web-img-modal-btn')?.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  window.addEventListener('keydown', onKeyDown);

  // Auto-run search on open if initialQuery exists
  if (initialQuery && initialQuery.trim()) {
    runSearch();
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
