// PEDAIA Shared Educator Context Components and Options
import { store } from '../state.js';
import { speakTextAloud, stopSpeechAloud, isSpeechSupported } from '../inclusiveDesign.js';
import { renderInclusiveSupportsPanel, setupInclusiveSupportsListeners } from './inclusiveSupportsPanel.js';

export function getInlineReadingAttrs() {
  const rp = store.getReadingPrefs ? store.getReadingPrefs() : { font: 'default', size: 'md', spacing: 'normal', warmTint: false };
  const fontCls = rp.font === 'lexend'
    ? 'pedaia-reading-lexend'
    : rp.font === 'atkinson'
      ? 'pedaia-reading-atkinson'
      : rp.font === 'sans'
        ? 'pedaia-reading-sans'
        : '';
  const spacingCls = rp.spacing === 'spacious' ? 'pedaia-reading-spacious' : '';
  const warmCls = rp.warmTint ? 'pedaia-reading-warm' : '';
  const styleAttr = rp.size === 'xl' ? 'font-size: 1.15rem;' : rp.size === 'lg' ? 'font-size: 1.06rem;' : '';
  return {
    prefs: rp,
    classNames: [fontCls, spacingCls, warmCls].filter(Boolean).join(' '),
    styleAttr
  };
}

export function renderInlineReadingBar(prefix) {
  const { prefs } = getInlineReadingAttrs();
  const isAccessibleFont = prefs.font === 'lexend' || prefs.font === 'atkinson';
  const fontLabel = prefs.font === 'atkinson' ? 'Atkinson' : 'Lexend';
  const isWide = prefs.spacing === 'spacious';
  const isWarm = Boolean(prefs.warmTint);

  return `
    <div class="px-4 py-1.5 bg-slate-50/90 dark:bg-slate-850/90 border-b border-slate-200/80 dark:border-slate-750 flex flex-wrap items-center justify-between gap-2 text-[11px]" role="toolbar" aria-label="Accessible reading controls">
      <span class="font-semibold text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
        <svg class="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
        <span>Reading Access</span>
      </span>
      <div class="flex flex-wrap items-center gap-1">
        <button type="button" id="${prefix}-inline-lexend-btn" aria-pressed="${isAccessibleFont}" class="px-2 py-0.5 rounded-md font-semibold border transition-colors cursor-pointer ${isAccessibleFont ? 'bg-teal-600 text-white border-teal-600' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'}" title="Toggle accessible Lexend font">
          ${fontLabel}
        </button>
        <button type="button" id="${prefix}-inline-spacing-btn" aria-pressed="${isWide}" class="px-2 py-0.5 rounded-md font-semibold border transition-colors cursor-pointer ${isWide ? 'bg-teal-600 text-white border-teal-600' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'}" title="Toggle generous line & letter spacing">
          Wide Space
        </button>
        <button type="button" id="${prefix}-inline-warm-btn" aria-pressed="${isWarm}" class="px-2 py-0.5 rounded-md font-semibold border transition-colors cursor-pointer inline-flex items-center gap-1 ${isWarm ? 'bg-amber-600 text-white border-amber-600' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'}" title="Toggle low-glare warm reading tint">
          <svg class="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
          <span>Warm</span>
        </button>
        ${isSpeechSupported() ? `
          <button type="button" id="${prefix}-inline-read-aloud-btn" class="px-2 py-0.5 rounded-md font-semibold bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 transition-colors cursor-pointer inline-flex items-center gap-1" title="Listen with browser Read Aloud">
            <svg class="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
            <span>Listen</span>
          </button>
          <button type="button" id="${prefix}-inline-stop-aloud-btn" class="hidden px-2 py-0.5 rounded-md font-semibold bg-rose-600 hover:bg-rose-700 text-white border border-rose-600 transition-colors cursor-pointer inline-flex items-center gap-1" title="Stop Read Aloud">
            <svg class="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
            <span>Stop</span>
          </button>
        ` : ''}
      </div>
    </div>
  `;
}

export function setupInlineReadingBarListeners(container, prefix, getTextFn, showToast) {
  if (!container) return;

  const syncInlineReadingSurface = () => {
    const proseEl = container.querySelector(`#${prefix}-output-prose`);
    const { prefs } = getInlineReadingAttrs();
    if (proseEl) {
      proseEl.classList.remove('pedaia-reading-lexend', 'pedaia-reading-atkinson', 'pedaia-reading-sans', 'pedaia-reading-spacious', 'pedaia-reading-warm');
      if (prefs.font === 'lexend') proseEl.classList.add('pedaia-reading-lexend');
      else if (prefs.font === 'atkinson') proseEl.classList.add('pedaia-reading-atkinson');
      else if (prefs.font === 'sans') proseEl.classList.add('pedaia-reading-sans');
      if (prefs.spacing === 'spacious') proseEl.classList.add('pedaia-reading-spacious');
      if (prefs.warmTint) proseEl.classList.add('pedaia-reading-warm');
      proseEl.style.fontSize = prefs.size === 'xl' ? '1.15rem' : prefs.size === 'lg' ? '1.06rem' : '';
    }

    const lexBtn = container.querySelector(`#${prefix}-inline-lexend-btn`);
    if (lexBtn) {
      const active = prefs.font === 'lexend' || prefs.font === 'atkinson';
      lexBtn.setAttribute('aria-pressed', String(active));
      lexBtn.textContent = prefs.font === 'atkinson' ? 'Atkinson' : 'Lexend';
      lexBtn.className = `px-2 py-0.5 rounded-md font-semibold border transition-colors cursor-pointer ${
        active
          ? 'bg-teal-600 text-white border-teal-600'
          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
      }`;
    }

    const spaceBtn = container.querySelector(`#${prefix}-inline-spacing-btn`);
    if (spaceBtn) {
      const active = prefs.spacing === 'spacious';
      spaceBtn.setAttribute('aria-pressed', String(active));
      spaceBtn.className = `px-2 py-0.5 rounded-md font-semibold border transition-colors cursor-pointer ${
        active
          ? 'bg-teal-600 text-white border-teal-600'
          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
      }`;
    }

    const warmBtn = container.querySelector(`#${prefix}-inline-warm-btn`);
    if (warmBtn) {
      const active = Boolean(prefs.warmTint);
      warmBtn.setAttribute('aria-pressed', String(active));
      warmBtn.className = `px-2 py-0.5 rounded-md font-semibold border transition-colors cursor-pointer inline-flex items-center gap-1 ${
        active
          ? 'bg-amber-600 text-white border-amber-600'
          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
      }`;
    }
  };

  container.querySelector(`#${prefix}-inline-lexend-btn`)?.addEventListener('click', () => {
    const cur = store.getReadingPrefs ? store.getReadingPrefs().font : 'default';
    const next = (cur === 'lexend' || cur === 'atkinson') ? 'default' : 'lexend';
    if (store.setReadingPrefs) store.setReadingPrefs({ font: next });
    syncInlineReadingSurface();
  });

  container.querySelector(`#${prefix}-inline-spacing-btn`)?.addEventListener('click', () => {
    const cur = store.getReadingPrefs ? store.getReadingPrefs().spacing : 'normal';
    if (store.setReadingPrefs) store.setReadingPrefs({ spacing: cur === 'spacious' ? 'normal' : 'spacious' });
    syncInlineReadingSurface();
  });

  container.querySelector(`#${prefix}-inline-warm-btn`)?.addEventListener('click', () => {
    const cur = store.getReadingPrefs ? store.getReadingPrefs().warmTint : false;
    if (store.setReadingPrefs) store.setReadingPrefs({ warmTint: !cur });
    syncInlineReadingSurface();
  });

  container.querySelector(`#${prefix}-inline-read-aloud-btn`)?.addEventListener('click', () => {
    const stopBtn = container.querySelector(`#${prefix}-inline-stop-aloud-btn`);
    const text = typeof getTextFn === 'function' ? getTextFn() : '';
    if (!text) return;
    const started = speakTextAloud(text, {
      onEnd: () => stopBtn?.classList.add('hidden'),
      onError: (msg) => showToast?.(msg, 'warning')
    });
    if (started) {
      stopBtn?.classList.remove('hidden');
      showToast?.('Reading generated output aloud...', 'info');
    }
  });

  container.querySelector(`#${prefix}-inline-stop-aloud-btn`)?.addEventListener('click', () => {
    stopSpeechAloud();
    container.querySelector(`#${prefix}-inline-stop-aloud-btn`)?.classList.add('hidden');
  });
}

export const SUBJECT_OPTIONS = [
  'Science',
  'Mathematics',
  'English',
  'Filipino',
  'Social Studies',
  'History',
  'Literature',
  'Language Education',
  'Physical Education',
  'Music',
  'Arts',
  'Technology and Livelihood Education',
  'Computer Science',
  'Business Education',
  'Psychology',
  'Higher Education',
  'Professional Training',
  'Interdisciplinary',
  'Other'
];

export const EDUCATIONAL_LEVEL_OPTIONS = [
  'Kindergarten',
  'Elementary',
  'Junior High School',
  'Senior High School',
  'Undergraduate',
  'Graduate Studies',
  'Adult Education',
  'Professional Development',
  'Other'
];

export const DURATION_OPTIONS = [
  '5 minutes',
  '10 minutes',
  '15 minutes',
  '30 minutes',
  '45 minutes',
  '60 minutes',
  '90 minutes',
  'Custom'
];

export const MODALITY_OPTIONS = [
  { id: 'Face-to-Face', label: 'Face-to-Face', icon: 'users', desc: 'Physical classroom interaction' },
  { id: 'Online Synchronous', label: 'Online Sync', icon: 'video', desc: 'Real-time virtual live session' },
  { id: 'Online Asynchronous', label: 'Online Async', icon: 'clock', desc: 'Self-paced LMS delivery' },
  { id: 'Hybrid', label: 'Hybrid', icon: 'shuffle', desc: 'Concurrent in-person & online' },
  { id: 'Blended Learning', label: 'Blended', icon: 'layers', desc: 'Combined classroom & digital tasks' }
];

export const RESOURCE_OPTIONS = [
  'Projector',
  'Computer',
  'Internet Access',
  'Printed Materials',
  'Whiteboard',
  'Laboratory Equipment',
  'Mobile Devices',
  'Learning Management System',
  'Educational Videos',
  'Graphic Organizers',
  'Hands-On Manipulatives',
  'Visual Timer',
  'Audio / Text-to-Speech',
  'Speech-to-Text / Typing',
  'Reference / Formula Cards',
  'Quiet / Flexible Seating',
  'None'
];

export function renderGlobalContextForm(state, prefix = 'ctx') {
  const isOtherSubject = state.subject === 'Other';
  const isCustomDuration = state.duration === 'Custom' || !DURATION_OPTIONS.slice(0, -1).includes(state.duration);

  return `
    <div class="space-y-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs transition-colors">
      <div class="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-2xs shrink-0">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div class="min-w-0">
            <h3 class="text-sm font-bold text-slate-900 dark:text-white leading-snug">Educator & Classroom Context</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Universal pedagogical parameters across teaching designs</p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" id="${prefix}-import-source-btn" class="text-[11px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold flex items-center gap-1 transition-colors shadow-2xs whitespace-nowrap shrink-0 cursor-pointer" title="Import syllabus, curriculum standards, or reference text from any file">
            <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <span>Import Source File</span>
          </button>
          <span class="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold whitespace-nowrap shrink-0">Step 1 of 3</span>
        </div>
      </div>

      <!-- Subject & Educational Level -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Subject or Discipline <span class="text-rose-500">*</span></label>
          <select id="${prefix}-subject" class="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-colors">
            ${SUBJECT_OPTIONS.map(s => `<option value="${s}" ${state.subject === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
          <input type="text" id="${prefix}-customSubject" class="mt-2 w-full text-xs p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:border-indigo-500 outline-none ${isOtherSubject ? '' : 'hidden'}" placeholder="Enter custom subject..." value="${escapeHtml(state.customSubject || '')}">
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Educational Level <span class="text-rose-500">*</span></label>
          <select id="${prefix}-educationalLevel" class="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-colors">
            ${EDUCATIONAL_LEVEL_OPTIONS.map(l => `<option value="${l}" ${state.educationalLevel === l ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- Grade Level / Course & Topic -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Grade Level or Course Name</label>
          <input type="text" id="${prefix}-gradeLevel" class="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:border-indigo-500 outline-none transition-colors" placeholder="e.g. Grade 8, Grade 10, BS Biology 2nd Year" value="${escapeHtml(state.gradeLevel || '')}">
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Lesson / Activity Topic <span class="text-rose-500">*</span></label>
          <input type="text" id="${prefix}-topic" class="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:border-indigo-500 outline-none transition-colors" placeholder="e.g. Photosynthesis, Linear Equations, World War II" value="${escapeHtml(state.topic || '')}">
        </div>
      </div>

      <!-- Curriculum Competency / Learning Standard -->
      <div>
        <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Curriculum Competency / Standard / Course Outcome</label>
        <textarea id="${prefix}-competency" rows="2" class="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:border-indigo-500 outline-none transition-colors" placeholder="Enter the curriculum competency, course outcome, or intended learning standard...">${escapeHtml(state.competency || '')}</textarea>
      </div>

      <!-- Learner Profile -->
      <div>
        <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Learner Profile & Classroom Characteristics</label>
        <input type="text" id="${prefix}-learnerProfile" class="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:border-indigo-500 outline-none transition-colors" placeholder="e.g. 35 students, mixed reading readiness, 4 multilingual learners, high enthusiasm" value="${escapeHtml(state.learnerProfile || '')}">
      </div>

      <!-- Duration Selection Buttons -->
      <div>
        <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Class / Instructional Duration</label>
        <div class="flex flex-wrap gap-1.5" id="${prefix}-duration-group">
          ${DURATION_OPTIONS.map(d => {
            const isSelected = state.duration === d || (d === 'Custom' && isCustomDuration);
            return `
              <button type="button" data-val="${d}" class="duration-btn text-xs px-3 py-1.5 rounded-xl border font-medium transition-all ${isSelected ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'}">
                ${d}
              </button>
            `;
          }).join('')}
        </div>
        <input type="text" id="${prefix}-customDuration" class="mt-2 w-48 text-xs p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:border-indigo-500 outline-none ${isCustomDuration ? '' : 'hidden'}" placeholder="e.g. 75 minutes, 2 hours" value="${escapeHtml(state.customDuration || state.duration || '')}">
      </div>

      <!-- Teaching Modality (Cards) -->
      <div>
        <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Teaching Modality</label>
        <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2" id="${prefix}-modality-group">
          ${MODALITY_OPTIONS.map(m => {
            const isSelected = state.modality === m.id;
            return `
              <button type="button" data-val="${m.id}" class="modality-card p-2.5 text-left rounded-xl border transition-all cursor-pointer ${isSelected ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200 shadow-2xs ring-1 ring-indigo-500' : 'border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-850 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-650'}">
                <div class="text-xs font-bold">${m.label}</div>
                <div class="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">${m.desc}</div>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Available Resources (Multi-select Chips) -->
      <div>
        <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Available Classroom Resources</label>
        <div class="flex flex-wrap gap-1.5" id="${prefix}-resources-group">
          ${RESOURCE_OPTIONS.map(r => {
            const isSelected = (state.resources || []).includes(r);
            return `
              <button type="button" data-val="${r}" class="resource-chip text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer ${isSelected ? 'bg-indigo-600 text-white border-indigo-600 font-medium' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'}">
                ${isSelected ? '✓ ' : '+ '}${r}
              </button>
            `;
          }).join('')}
        </div>
        <input type="text" id="${prefix}-customResources" class="mt-2 w-full text-xs p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:border-indigo-500 outline-none" placeholder="Additional specific resources (e.g. 10 iPads, microscope sets, butcher paper)..." value="${escapeHtml(state.customResources || '')}">
      </div>
    </div>

    <!-- Optional Reusable Inclusive Learning Supports & UDL Panel (For All Learners) -->
    ${renderInclusiveSupportsPanel(state, prefix)}
  `;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function setupGlobalContextListeners(container, state, prefix, onStateChange = () => {}) {
  if (!container || !state) return;

  // Duration buttons
  const durationBtns = container.querySelectorAll(`#${prefix}-duration-group .duration-btn`);
  const customDurationInput = container.querySelector(`#${prefix}-customDuration`);

  durationBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const val = btn.getAttribute('data-val');
      state.duration = val;

      durationBtns.forEach(b => {
        const isCurrent = b === btn;
        b.className = `duration-btn text-xs px-3 py-1.5 rounded-xl border font-medium transition-all cursor-pointer ${
          isCurrent
            ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs font-semibold'
            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
        }`;
      });

      if (customDurationInput) {
        if (val === 'Custom') {
          customDurationInput.classList.remove('hidden');
          customDurationInput.focus();
        } else {
          customDurationInput.classList.add('hidden');
        }
      }

      onStateChange();
    });
  });

  // Custom duration input
  customDurationInput?.addEventListener('input', (e) => {
    state.customDuration = e.target.value;
    state.duration = e.target.value || 'Custom';
    onStateChange();
  });

  // Modality cards
  const modalityCards = container.querySelectorAll(`#${prefix}-modality-group .modality-card`);
  modalityCards.forEach(card => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      const val = card.getAttribute('data-val');
      state.modality = val;

      modalityCards.forEach(c => {
        const isCurrent = c === card;
        c.className = `modality-card p-2.5 text-left rounded-xl border transition-all cursor-pointer ${
          isCurrent
            ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200 shadow-2xs ring-1 ring-indigo-500'
            : 'border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-850 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-650'
        }`;
      });

      onStateChange();
    });
  });

  // Resource chips (Multi-select)
  const resourceChips = container.querySelectorAll(`#${prefix}-resources-group .resource-chip`);
  resourceChips.forEach(chip => {
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      const val = chip.getAttribute('data-val');
      if (!Array.isArray(state.resources)) state.resources = [];

      const exists = state.resources.includes(val);
      if (exists) {
        state.resources = state.resources.filter(r => r !== val);
      } else {
        state.resources.push(val);
      }

      const isSelected = state.resources.includes(val);
      chip.textContent = `${isSelected ? '✓ ' : '+ '}${val}`;
      chip.className = `resource-chip text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
        isSelected
          ? 'bg-indigo-600 text-white border-indigo-600 font-medium'
          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'
      }`;

      onStateChange();
    });
  });

  // Custom resources input
  container.querySelector(`#${prefix}-customResources`)?.addEventListener('input', (e) => {
    state.customResources = e.target.value;
    onStateChange();
  });

  // Subject select & custom subject
  const subjectSelect = container.querySelector(`#${prefix}-subject`);
  const customSubjectInput = container.querySelector(`#${prefix}-customSubject`);
  subjectSelect?.addEventListener('change', (e) => {
    state.subject = e.target.value;
    if (customSubjectInput) {
      if (e.target.value === 'Other') {
        customSubjectInput.classList.remove('hidden');
        customSubjectInput.focus();
      } else {
        customSubjectInput.classList.add('hidden');
      }
    }
    onStateChange();
  });

  customSubjectInput?.addEventListener('input', (e) => {
    state.customSubject = e.target.value;
    onStateChange();
  });

  // Educational level
  container.querySelector(`#${prefix}-educationalLevel`)?.addEventListener('change', (e) => {
    state.educationalLevel = e.target.value;
    onStateChange();
  });

  // Grade level
  container.querySelector(`#${prefix}-gradeLevel`)?.addEventListener('input', (e) => {
    state.gradeLevel = e.target.value;
    onStateChange();
  });

  // Topic, Competency, Learner Profile text inputs
  const bindText = (id, prop) => {
    const el = container.querySelector(`#${id}`);
    if (el) {
      el.addEventListener('input', (e) => {
        state[prop] = e.target.value;
        onStateChange();
      });
      el.addEventListener('change', (e) => {
        state[prop] = e.target.value;
        onStateChange();
      });
    }
  };

  bindText(`${prefix}-topic`, 'topic');
  bindText(`${prefix}-competency`, 'competency');
  bindText(`${prefix}-learnerProfile`, 'learnerProfile');

  // Wire Reusable Inclusive Learning Supports & UDL Panel
  setupInclusiveSupportsListeners(container, state, prefix, onStateChange);
}

