// PEDAIA Client-Side Web & Google Image Service
// Connects to /api/images/* with direct browser Wikimedia CORS fallback for static deployments.

const GOOGLE_IMG_CONFIG_KEY = 'pedaia_google_image_config_v1';

export function getGoogleImageConfig() {
  try {
    const raw = localStorage.getItem(GOOGLE_IMG_CONFIG_KEY);
    if (!raw) return { apiKey: '', cx: '' };
    const parsed = JSON.parse(raw);
    return {
      apiKey: String(parsed.apiKey || '').trim(),
      cx: String(parsed.cx || '').trim()
    };
  } catch {
    return { apiKey: '', cx: '' };
  }
}

export function saveGoogleImageConfig({ apiKey = '', cx = '' } = {}) {
  try {
    localStorage.setItem(GOOGLE_IMG_CONFIG_KEY, JSON.stringify({
      apiKey: String(apiKey || '').trim(),
      cx: String(cx || '').trim()
    }));
  } catch {
    // Ignore storage errors
  }
}

export function getGoogleImagesSearchUrl(query = '') {
  return `https://www.google.com/search?tbm=isch&safe=active&q=${encodeURIComponent(String(query || '').trim())}`;
}

export function looksLikeDirectImageUrl(url = '') {
  const s = String(url || '').trim();
  if (!s) return false;
  if (s.startsWith('data:image/')) return true;
  try {
    const u = new URL(s);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
    return /\.(png|jpe?g|webp|gif|svg|avif|bmp)(\?.*)?$/i.test(u.pathname);
  } catch {
    return false;
  }
}

export function getSafeDomainLabel(url = '') {
  if (String(url).startsWith('data:')) return 'Uploaded Image';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'Web Image';
  }
}

export function parseCustomImageUrls(rawText = '') {
  if (!rawText || typeof rawText !== 'string') return [];
  return rawText
    .split(/[\n,]+/)
    .map(s => s.trim())
    .filter(s => /^https?:\/\/.+/i.test(s) || s.startsWith('data:image/'));
}

/**
 * Direct browser fallback using CORS-friendly Wikipedia + Wikimedia Commons APIs
 */
async function fetchWikimediaBrowserFallback(query, limit = 8) {
  const results = [];
  const seen = new Set();

  try {
    const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=${Math.min(limit, 10)}&prop=pageimages|info&piprop=thumbnail&pithumbsize=800&inprop=url&format=json&origin=*`;
    const res = await fetch(wikiUrl);
    if (res.ok) {
      const data = await res.json();
      const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
      pages.sort((a, b) => (a.index || 99) - (b.index || 99));
      for (const page of pages) {
        const imgUrl = page?.thumbnail?.source;
        if (imgUrl && !seen.has(imgUrl)) {
          seen.add(imgUrl);
          results.push({
            url: imgUrl,
            thumb: imgUrl,
            title: page.title || query,
            source: 'Wikipedia',
            sourceDomain: 'en.wikipedia.org',
            pageUrl: page.fullurl || imgUrl,
            attribution: `Image via Wikipedia (${page.title || query})`
          });
        }
      }
    }
  } catch {
    // Offline or blocked
  }

  if (results.length < limit) {
    try {
      const commonsUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=${Math.min(limit + 2, 12)}&prop=imageinfo&iiprop=url|mime&iiurlwidth=800&format=json&origin=*`;
      const res = await fetch(commonsUrl);
      if (res.ok) {
        const data = await res.json();
        const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
        for (const page of pages) {
          const info = page?.imageinfo?.[0];
          const mime = (info?.mime || '').toLowerCase();
          const imgUrl = info?.thumburl || info?.url;
          if (imgUrl && mime.startsWith('image/') && !mime.includes('tiff') && !seen.has(imgUrl)) {
            seen.add(imgUrl);
            const cleanTitle = (page.title || query).replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ');
            results.push({
              url: imgUrl,
              thumb: imgUrl,
              title: cleanTitle,
              source: 'Wikimedia Commons',
              sourceDomain: 'commons.wikimedia.org',
              pageUrl: info.descriptionurl || imgUrl,
              attribution: `Wikimedia Commons — ${cleanTitle}`
            });
          }
        }
      }
    } catch {
      // Offline or blocked
    }
  }

  return results.slice(0, limit);
}

/**
 * Search real educational images across the web (Google CSE if configured + Wikimedia + Openverse)
 */
export async function fetchWebImages({ query = '', limit = 8, source = 'auto' } = {}) {
  const cleanQuery = String(query || '').trim();
  if (!cleanQuery) return { query: '', images: [], providersUsed: [] };

  const googleCfg = getGoogleImageConfig();

  try {
    const res = await fetch('/api/images/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: cleanQuery,
        limit,
        source,
        googleApiKey: googleCfg.apiKey,
        googleCx: googleCfg.cx
      })
    });

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.images) && data.images.length > 0) {
        return data;
      }
    }
  } catch {
    // Fall back to direct browser Wikimedia search when server proxy is unavailable
  }

  const fallbackImages = await fetchWikimediaBrowserFallback(cleanQuery, limit);
  return {
    query: cleanQuery,
    images: fallbackImages,
    providersUsed: fallbackImages.length ? ['Wikimedia'] : []
  };
}

/**
 * Extract pictures from ANY website URL or validate a direct image link
 */
export async function extractImagesFromUrl(rawUrl, limit = 12) {
  const cleanUrl = String(rawUrl || '').trim();
  if (!cleanUrl) {
    throw new Error('Please paste a valid image or website URL.');
  }

  if (cleanUrl.startsWith('data:image/')) {
    return {
      url: cleanUrl,
      type: 'direct-image',
      images: [{
        url: cleanUrl,
        thumb: cleanUrl,
        title: 'Uploaded Image',
        source: 'Local Upload',
        sourceDomain: 'Local File',
        pageUrl: '',
        attribution: 'Custom Uploaded Image'
      }]
    };
  }

  if (!/^https?:\/\/.+/i.test(cleanUrl)) {
    throw new Error('URL must start with https:// or http://');
  }

  try {
    const res = await fetch('/api/images/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: cleanUrl, limit })
    });
    const data = await res.json();
    if (res.ok && data.success) {
      return data;
    }
    if (data?.error) {
      // If user pasted a direct image URL, still let them use it even if HEAD/GET was blocked
      if (looksLikeDirectImageUrl(cleanUrl)) {
        const domain = getSafeDomainLabel(cleanUrl);
        return {
          url: cleanUrl,
          type: 'direct-image',
          images: [{
            url: cleanUrl,
            thumb: cleanUrl,
            title: `Web Image (${domain})`,
            source: domain,
            sourceDomain: domain,
            pageUrl: cleanUrl,
            attribution: `Source: ${domain}`
          }]
        };
      }
      throw new Error(data.error);
    }
  } catch (err) {
    if (looksLikeDirectImageUrl(cleanUrl)) {
      const domain = getSafeDomainLabel(cleanUrl);
      return {
        url: cleanUrl,
        type: 'direct-image',
        images: [{
          url: cleanUrl,
          thumb: cleanUrl,
          title: `Web Image (${domain})`,
          source: domain,
          sourceDomain: domain,
          pageUrl: cleanUrl,
          attribution: `Source: ${domain}`
        }]
      };
    }
    throw err;
  }

  return { url: cleanUrl, type: 'webpage', images: [] };
}

/**
 * Helper to resolve a list of user-pasted URLs (direct images OR website pages) into concrete image items
 */
export async function resolveCustomUrlList(urls = []) {
  const resolved = [];
  for (const raw of urls.slice(0, 12)) {
    if (looksLikeDirectImageUrl(raw)) {
      const domain = getSafeDomainLabel(raw);
      resolved.push({
        url: raw,
        thumb: raw,
        title: `Web Image (${domain})`,
        source: domain,
        sourceDomain: domain,
        attribution: `Source: ${domain}`
      });
    } else {
      try {
        const extracted = await extractImagesFromUrl(raw, 4);
        if (extracted.images?.length) {
          resolved.push(...extracted.images);
        }
      } catch {
        // Skip unreachable webpage
      }
    }
  }
  return resolved;
}

/**
 * Renders an inline <img> tag with automatic proxy retry and fallback SVG if image fails to load
 */
export function renderWebImageWithFallback({
  src,
  alt = 'Educational Visual',
  fallbackSvg = '',
  imgClass = 'w-full h-full object-cover'
} = {}) {
  const safeSrc = escapeAttr(src);
  const safeAlt = escapeAttr(alt);
  const proxyUrl = src && /^https?:\/\//i.test(src)
    ? `/api/images/proxy?url=${encodeURIComponent(src)}`
    : '';
  const safeProxy = escapeAttr(proxyUrl);

  return `
    <div class="relative w-full h-full">
      <img src="${safeSrc}"
           alt="${safeAlt}"
           referrerpolicy="no-referrer"
           loading="lazy"
           class="${imgClass}"
           onerror="if(this.dataset.proxied!=='1' && '${safeProxy}'){this.dataset.proxied='1';this.src='${safeProxy}';}else{this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';}">
      <div style="display:none;" class="w-full h-full">${fallbackSvg}</div>
    </div>
  `;
}

function escapeAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
