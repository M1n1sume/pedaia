// PEDAIA Server-Side Web & Google Image Search + Website Image Extractor
// Supports:
//  1. Google Custom Search JSON API (optional user/env API key + CX)
//  2. Openverse Creative Commons Web Image Search API (zero-key)
//  3. Wikimedia Commons & Wikipedia Media API (zero-key, ideal for education)
//  4. Any Website Image Extractor (og:image, twitter:image, <img> tags, or direct image URLs)

const REQUEST_TIMEOUT_MS = 8000;
const USER_AGENT = 'PEDAIA-Educational-Studio/1.0 (https://pedaia.onrender.com; educational-tool)';

/**
 * Validate external URL and block private/loopback/link-local addresses (SSRF protection)
 */
export function isSafePublicHttpUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return false;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return false;
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    /^fc[0-9a-f]{2}:/i.test(host) ||
    /^fd[0-9a-f]{2}:/i.test(host) ||
    /^fe80:/i.test(host)
  ) {
    return false;
  }

  return true;
}

/**
 * Helper to perform a fetch with timeout and clean error handling
 */
async function fetchWithTimeout(url, options = {}, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        ...(options.headers || {})
      }
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Extract domain cleanly from URL
 */
export function getSourceDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'web';
  }
}

/**
 * Check if a URL path clearly looks like an image file
 */
export function looksLikeImageUrl(url) {
  if (!url) return false;
  try {
    const u = new URL(url);
    return /\.(png|jpe?g|webp|gif|svg|avif|bmp)(\?.*)?$/i.test(u.pathname);
  } catch {
    return false;
  }
}

/**
 * 1. Optional Google Custom Search JSON API (Official Google Images Search)
 */
async function searchGoogleCustomImages(query, limit, googleApiKey, googleCx) {
  const apiKey = googleApiKey || process.env.GOOGLE_CSE_KEY || '';
  const cx = googleCx || process.env.GOOGLE_CSE_CX || '';
  if (!apiKey || !cx) return [];

  try {
    const num = Math.min(Math.max(limit, 1), 10);
    const url = `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(apiKey)}&cx=${encodeURIComponent(cx)}&searchType=image&safe=active&num=${num}&q=${encodeURIComponent(query)}`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return [];
    const data = await res.json();
    const items = Array.isArray(data.items) ? data.items : [];

    return items
      .filter(it => it?.link && isSafePublicHttpUrl(it.link))
      .map(it => ({
        url: it.link,
        thumb: it.image?.thumbnailLink || it.link,
        title: it.title || query,
        source: 'Google Images',
        sourceDomain: it.displayLink || getSourceDomain(it.link),
        pageUrl: it.image?.contextLink || it.link,
        attribution: `Source: ${it.displayLink || getSourceDomain(it.link)} (Google Images)`
      }));
  } catch {
    return [];
  }
}

/**
 * 2. Wikipedia PageImages + Wikimedia Commons API (Zero-Key, High Educational Quality)
 */
async function searchWikimediaImages(query, limit = 8) {
  const results = [];
  const seen = new Set();

  // 2A. Wikipedia article lead images (great for academic concepts like Photosynthesis, World War I, DNA)
  try {
    const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=${Math.min(limit, 10)}&prop=pageimages|info&piprop=thumbnail|original&pithumbsize=800&inprop=url&format=json&origin=*`;
    const res = await fetchWithTimeout(wikiUrl);
    if (res.ok) {
      const data = await res.json();
      const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
      pages.sort((a, b) => (a.index || 99) - (b.index || 99));
      for (const page of pages) {
        const imgUrl = page?.thumbnail?.source || page?.original?.source;
        if (imgUrl && isSafePublicHttpUrl(imgUrl) && !seen.has(imgUrl)) {
          if (/\.svg$/i.test(imgUrl) && !/thumbnail/i.test(imgUrl) && !/\.png$/i.test(imgUrl)) {
            // Prefer rendered PNG thumb when available
          }
          seen.add(imgUrl);
          results.push({
            url: imgUrl,
            thumb: page?.thumbnail?.source || imgUrl,
            title: page.title || query,
            source: 'Wikipedia',
            sourceDomain: 'en.wikipedia.org',
            pageUrl: page.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title || '')}`,
            attribution: `Image via Wikipedia (${page.title || query})`
          });
        }
      }
    }
  } catch {
    // Continue to Wikimedia Commons
  }

  // 2B. Wikimedia Commons file search (diagrams, photos, illustrations)
  if (results.length < limit) {
    try {
      const commonsUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=${Math.min(limit + 4, 15)}&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=800&format=json&origin=*`;
      const res = await fetchWithTimeout(commonsUrl);
      if (res.ok) {
        const data = await res.json();
        const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
        for (const page of pages) {
          const info = page?.imageinfo?.[0];
          if (!info) continue;
          const mime = (info.mime || '').toLowerCase();
          if (!mime.startsWith('image/') || mime.includes('tiff') || mime.includes('djvu')) continue;
          const imgUrl = info.thumburl || info.url;
          if (!imgUrl || !isSafePublicHttpUrl(imgUrl) || seen.has(imgUrl)) continue;
          seen.add(imgUrl);
          const cleanTitle = (page.title || query).replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ');
          results.push({
            url: imgUrl,
            thumb: info.thumburl || imgUrl,
            title: cleanTitle,
            source: 'Wikimedia Commons',
            sourceDomain: 'commons.wikimedia.org',
            pageUrl: info.descriptionurl || imgUrl,
            attribution: `Wikimedia Commons — ${cleanTitle}`
          });
        }
      }
    } catch {
      // Ignore network failure and proceed
    }
  }

  return results.slice(0, limit);
}

/**
 * 3. Openverse Public Web Image API (Zero-Key, Creative Commons photos across the web)
 */
async function searchOpenverseImages(query, limit = 8) {
  try {
    const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=${Math.min(limit, 12)}&mature=false`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return [];
    const data = await res.json();
    const items = Array.isArray(data.results) ? data.results : [];

    return items
      .filter(it => it?.url && isSafePublicHttpUrl(it.url))
      .map(it => ({
        url: it.url,
        thumb: it.thumbnail || it.url,
        title: it.title || query,
        source: it.source ? `Openverse (${it.source})` : 'Openverse Web',
        sourceDomain: getSourceDomain(it.foreign_landing_url || it.url),
        pageUrl: it.foreign_landing_url || it.url,
        attribution: it.creator
          ? `${it.creator} via ${it.source || 'Openverse'} (${(it.license || 'CC').toUpperCase()})`
          : `Source: ${getSourceDomain(it.foreign_landing_url || it.url)}`
      }));
  } catch {
    return [];
  }
}

/**
 * Unified Web & Google Image Search
 */
export async function searchWebImages({
  query = '',
  limit = 8,
  source = 'auto',
  googleApiKey = '',
  googleCx = ''
} = {}) {
  const cleanQuery = String(query || '').trim();
  if (!cleanQuery) {
    return { query: '', images: [], providersUsed: [] };
  }

  const maxResults = Math.min(Math.max(parseInt(limit, 10) || 8, 1), 16);
  const providersUsed = [];
  const combined = [];
  const seenUrls = new Set();

  const pushUnique = (items, providerName) => {
    let added = 0;
    for (const item of items) {
      if (!item?.url || seenUrls.has(item.url)) continue;
      seenUrls.add(item.url);
      combined.push(item);
      added++;
      if (combined.length >= maxResults) break;
    }
    if (added > 0 && !providersUsed.includes(providerName)) {
      providersUsed.push(providerName);
    }
  };

  // Run Google CSE first if configured or specifically requested
  if ((source === 'google' || source === 'auto') && (googleApiKey || process.env.GOOGLE_CSE_KEY)) {
    const googleItems = await searchGoogleCustomImages(cleanQuery, maxResults, googleApiKey, googleCx);
    pushUnique(googleItems, 'Google Images');
  }

  // Run Wikimedia + Openverse in parallel for fast, rich web image results
  if (combined.length < maxResults) {
    const [wikiItems, openverseItems] = await Promise.all([
      source === 'openverse' ? Promise.resolve([]) : searchWikimediaImages(cleanQuery, maxResults),
      source === 'wikimedia' ? Promise.resolve([]) : searchOpenverseImages(cleanQuery, maxResults)
    ]);

    // Interleave Wikimedia (educational diagrams/wiki photos) and Openverse (broad web photography)
    const maxLen = Math.max(wikiItems.length, openverseItems.length);
    for (let i = 0; i < maxLen && combined.length < maxResults; i++) {
      if (wikiItems[i]) pushUnique([wikiItems[i]], 'Wikimedia');
      if (openverseItems[i] && combined.length < maxResults) pushUnique([openverseItems[i]], 'Openverse');
    }
  }

  return {
    query: cleanQuery,
    images: combined.slice(0, maxResults),
    providersUsed
  };
}

/**
 * Parse images (og:image, twitter:image, <img>) out of an HTML document string
 */
export function extractImagesFromHtml(html, baseUrl, limit = 12) {
  if (!html || typeof html !== 'string') return [];
  const results = [];
  const seen = new Set();
  const domain = getSourceDomain(baseUrl);

  const addCandidate = (rawSrc, title = '', priority = 'img') => {
    if (!rawSrc || rawSrc.startsWith('data:')) return;
    let absUrl;
    try {
      absUrl = new URL(rawSrc.trim(), baseUrl).href;
    } catch {
      return;
    }
    if (!isSafePublicHttpUrl(absUrl) || seen.has(absUrl)) return;
    // Skip obvious tiny icons, spacers, tracking pixels, favicons
    if (/favicon|sprite|spacer|pixel|1x1|blank\.gif|logo-small|icon-\d+x\d+/i.test(absUrl)) return;

    seen.add(absUrl);
    results.push({
      url: absUrl,
      thumb: absUrl,
      title: (title || `Image from ${domain}`).trim().slice(0, 120),
      source: priority === 'meta' ? `Featured on ${domain}` : domain,
      sourceDomain: domain,
      pageUrl: baseUrl,
      attribution: `Source: ${domain}`
    });
  };

  // 1. Open Graph & Twitter Card featured images (highest relevance)
  const metaPatterns = [
    /<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/gi,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["']/gi,
    /<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["']/gi,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image(?::src)?["']/gi
  ];

  const pageTitleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const pageTitle = pageTitleMatch ? pageTitleMatch[1].trim() : `Image from ${domain}`;

  for (const regex of metaPatterns) {
    let m;
    while ((m = regex.exec(html)) !== null) {
      addCandidate(m[1], pageTitle, 'meta');
    }
  }

  // 2. Standard <img> elements (src or data-src)
  const imgTagRegex = /<img\b[^>]*>/gi;
  let imgMatch;
  while ((imgMatch = imgTagRegex.exec(html)) !== null && results.length < limit) {
    const tag = imgMatch[0];
    const srcMatch = tag.match(/\b(?:data-src|src)=["']([^"']+)["']/i);
    if (!srcMatch) continue;
    const altMatch = tag.match(/\balt=["']([^"']*)["']/i);
    const widthMatch = tag.match(/\bwidth=["']?(\d+)/i);
    if (widthMatch && parseInt(widthMatch[1], 10) < 48) continue;
    addCandidate(srcMatch[1], altMatch?.[1] || pageTitle, 'img');
  }

  return results.slice(0, limit);
}

/**
 * Extract one or more images from ANY website URL (supports both direct image links and full web pages)
 */
export async function extractImagesFromWebsiteUrl(rawUrl, limit = 12) {
  const cleanUrl = String(rawUrl || '').trim();
  if (!isSafePublicHttpUrl(cleanUrl)) {
    throw new Error('Please enter a valid public http:// or https:// website or image URL.');
  }

  const domain = getSourceDomain(cleanUrl);

  // Fast path if URL ends in image extension — verify quickly or return directly
  if (looksLikeImageUrl(cleanUrl)) {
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

  const res = await fetchWithTimeout(cleanUrl, {
    redirect: 'follow',
    headers: {
      'Accept': 'text/html,application/xhtml+xml,image/*;q=0.9,*/*;q=0.8'
    }
  });

  if (!res.ok) {
    throw new Error(`Website responded with status ${res.status}. Try copying the direct image URL instead.`);
  }

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (contentType.startsWith('image/')) {
    return {
      url: res.url || cleanUrl,
      type: 'direct-image',
      images: [{
        url: res.url || cleanUrl,
        thumb: res.url || cleanUrl,
        title: `Web Image (${domain})`,
        source: domain,
        sourceDomain: domain,
        pageUrl: cleanUrl,
        attribution: `Source: ${domain}`
      }]
    };
  }

  const html = await res.text();
  const images = extractImagesFromHtml(html, res.url || cleanUrl, limit);

  return {
    url: res.url || cleanUrl,
    type: 'webpage',
    images
  };
}
