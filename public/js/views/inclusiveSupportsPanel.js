// PEDAIA Reusable Inclusive Learning Supports & UDL Panel
// Embedded optionally across Lesson Planner, Activity Designer, Questioning Studio,
// Differentiation Studio, and AI Output Studio.
// Designed for ALL learners (with and without disabilities) — strictly non-labeling.

import { store } from '../state.js';
import {
  ADDITIONAL_LEARNING_NEEDS,
  LEARNING_PREFERENCES,
  ACADEMIC_LEVEL_SUPPORTS,
  UDL_ENGAGEMENT_OPTIONS,
  UDL_REPRESENTATION_OPTIONS,
  UDL_EXPRESSION_OPTIONS,
  COMPLEXITY_OPTIONS,
  PACING_OPTIONS,
  EXPLANATION_DEPTH_OPTIONS,
  INCLUSIVE_QUICK_PRESETS,
  createDefaultInclusiveConfig,
  normalizeInclusiveConfig,
  countSelectedInclusiveItems,
  summarizeInclusiveConfig
} from '../inclusiveDesign.js';

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function ensureInclusiveState(state) {
  if (!state.inclusiveSupports) {
    const savedDefault = store.getActiveInclusiveDefault ? store.getActiveInclusiveDefault() : null;
    state.inclusiveSupports = savedDefault
      ? normalizeInclusiveConfig({ ...savedDefault, isExpanded: false })
      : createDefaultInclusiveConfig();
  } else {
    state.inclusiveSupports = normalizeInclusiveConfig(state.inclusiveSupports);
  }
  return state.inclusiveSupports;
}

export function renderInclusiveSupportsPanel(state, prefix = 'ctx') {
  const cfg = ensureInclusiveState(state);
  const selectedCount = countSelectedInclusiveItems(cfg);
  const summaryTags = summarizeInclusiveConfig(cfg);
  const savedPresets = store.getInclusivePresets ? store.getInclusivePresets() : [];
  const isExpanded = Boolean(cfg.isExpanded);

  return `
    <div id="${prefix}-inclusive-panel" class="rounded-2xl border ${selectedCount > 0 ? 'border-teal-300/90 dark:border-teal-800/80 bg-gradient-to-br from-teal-50/50 via-white to-indigo-50/40 dark:from-teal-950/25 dark:via-slate-900 dark:to-indigo-950/25' : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900'} shadow-2xs transition-colors overflow-hidden">
      
      <!-- Collapsible Header Bar -->
      <div class="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer select-none" id="${prefix}-inc-toggle-header" role="button" tabindex="0" aria-expanded="${isExpanded}">
        <div class="flex items-start sm:items-center gap-3 min-w-0">
          <div class="w-9 h-9 rounded-xl bg-teal-600 dark:bg-teal-600 text-white flex items-center justify-center shadow-xs shrink-0" aria-hidden="true">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5a1.5 1.5 0 110 3 1.5 1.5 0 010-3zm-6.5 5.25h13m-9.5 0l1 9.75m4-9.75l1 9.75m-5-5h4" />
            </svg>
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <h3 class="text-sm font-bold text-slate-900 dark:text-white">Inclusive Learning Supports & UDL</h3>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${selectedCount > 0 ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}">
                ${selectedCount > 0 ? `${selectedCount} Active` : 'Optional • For All Learners'}
              </span>
            </div>
            <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
              Design proactively for diverse abilities, preferences, pacing, and learning needs — never auto-labeling students.
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          ${selectedCount > 0 ? `
            <button type="button" id="${prefix}-inc-clear-btn" class="px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer">
              Clear
            </button>
          ` : ''}
          <button type="button" id="${prefix}-inc-expand-btn" class="px-3 py-1.5 rounded-xl text-xs font-semibold border border-teal-200 dark:border-teal-800 bg-teal-50/80 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 hover:bg-teal-100 dark:hover:bg-teal-900/60 transition-colors flex items-center gap-1.5 cursor-pointer">
            <span>${isExpanded ? 'Hide Options' : 'Customize Supports'}</span>
            <svg class="w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Collapsed Active Summary Pills -->
      ${!isExpanded && summaryTags.length > 0 ? `
        <div class="px-4 sm:px-5 pb-3.5 flex flex-wrap gap-1.5 border-t border-slate-100 dark:border-slate-800/80 pt-2.5">
          ${summaryTags.slice(0, 8).map(tag => `
            <span class="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-teal-200/80 dark:border-teal-800/70 text-teal-800 dark:text-teal-200">
              ${escapeHtml(tag)}
            </span>
          `).join('')}
          ${summaryTags.length > 8 ? `<span class="text-[10.5px] font-semibold text-slate-500 px-1.5 py-0.5">+${summaryTags.length - 8} more</span>` : ''}
        </div>
      ` : ''}

      <!-- Expanded Inclusive Configuration Body -->
      <div id="${prefix}-inc-body" class="${isExpanded ? '' : 'hidden'} px-4 sm:px-5 pb-5 pt-4 border-t border-slate-200/70 dark:border-slate-800 space-y-5 animate-fade-in">
        
        <!-- Non-Labeling Inclusive Principle Notice + Saved Config Bar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50">
          <div class="text-[11px] text-indigo-950 dark:text-indigo-200 leading-relaxed">
            <strong>Universal Design Principle:</strong> Combine any supports below to design flexible instruction that benefits both students with additional learning needs and students with varied strengths, preferences, and paces.
          </div>
          <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
            <button type="button" id="${prefix}-inc-save-preset-btn" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors cursor-pointer inline-flex items-center gap-1.5">
              <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
              <span>Save Config</span>
            </button>
            <button type="button" id="${prefix}-inc-set-default-btn" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-teal-600 hover:bg-teal-700 text-white transition-colors cursor-pointer" title="Reuse this inclusive setup automatically across studios">
              ✓ Use Across Studios
            </button>
          </div>
        </div>

        <!-- Saved User Configurations (if any) -->
        ${savedPresets.length > 0 ? `
          <div class="space-y-1.5">
            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Your Saved Inclusive Configurations</label>
            <div class="flex flex-wrap gap-1.5">
              ${savedPresets.map(p => `
                <div class="inline-flex items-center rounded-full border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-850 overflow-hidden shadow-2xs">
                  <button type="button" class="inc-load-saved-btn px-2.5 py-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors cursor-pointer inline-flex items-center gap-1" data-preset-id="${escapeHtml(p.id)}">
                    <svg class="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>
                    <span>${escapeHtml(p.name)}</span>
                  </button>
                  <button type="button" class="inc-delete-saved-btn px-1.5 py-1 text-[10px] text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border-l border-slate-200 dark:border-slate-700 cursor-pointer" data-preset-id="${escapeHtml(p.id)}" title="Delete saved configuration">
                    ✕
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Quick Starter Combinations -->
        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <label class="block text-xs font-bold text-slate-800 dark:text-slate-200">Quick Starter Combinations (Customizable)</label>
            <span class="text-[10.5px] text-slate-500 dark:text-slate-400">Click to apply, then tailor any option below</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${INCLUSIVE_QUICK_PRESETS.map(preset => {
              const isSelected = cfg.presetId === preset.id;
              return `
                <button type="button" data-quick-preset="${preset.id}" class="inc-quick-preset-btn p-2.5 rounded-xl border text-left transition-all cursor-pointer ${isSelected ? 'border-teal-600 bg-teal-50/80 dark:bg-teal-950/50 ring-1 ring-teal-500/40' : 'border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-850 hover:border-teal-300 dark:hover:border-teal-700'}">
                  <div class="flex items-center justify-between gap-1.5">
                    <span class="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                      <span>${preset.icon}</span>
                      <span class="truncate">${preset.name}</span>
                    </span>
                    <span class="text-[9.5px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">${preset.badge}</span>
                  </div>
                  <p class="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1 leading-snug line-clamp-2">${preset.desc}</p>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Group A: Additional Learning Needs & Functional Supports -->
        <div class="space-y-2">
          <div>
            <label class="block text-xs font-bold text-slate-800 dark:text-slate-200">A. Additional Learning Needs & Accessibility Supports</label>
            <p class="text-[10.5px] text-slate-500 dark:text-slate-400">Select functional classroom supports (combine freely; applies universally without labeling students)</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${ADDITIONAL_LEARNING_NEEDS.map(item => {
              const active = cfg.learningNeeds.includes(item.id);
              return `
                <button type="button" data-field="learningNeeds" data-val="${item.id}" aria-pressed="${active}" class="inc-toggle-card p-2.5 rounded-xl border text-left transition-all cursor-pointer ${active ? 'border-teal-600 bg-teal-50/80 dark:bg-teal-950/50 text-teal-950 dark:text-teal-100 ring-1 ring-teal-500/40' : 'border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-850 text-slate-700 dark:text-slate-200 hover:border-slate-300'}">
                  <div class="flex items-center justify-between gap-1.5">
                    <span class="text-xs font-bold flex items-center gap-1.5"><span>${item.icon}</span><span>${item.label}</span></span>
                    <span class="text-xs font-bold ${active ? 'text-teal-600 dark:text-teal-400' : 'text-slate-300 dark:text-slate-600'}">${active ? '✓' : '+'}</span>
                  </div>
                  <p class="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">${item.desc}</p>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Group B: Learning Preferences & Modalities (For All Learners) -->
        <div class="space-y-2">
          <div>
            <label class="block text-xs font-bold text-slate-800 dark:text-slate-200">B. Learning Preferences & Modalities (For Every Learner)</label>
            <p class="text-[10.5px] text-slate-500 dark:text-slate-400">Combine multiple instructional approaches to engage varied strengths and learning styles</p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${LEARNING_PREFERENCES.map(item => {
              const active = cfg.learningPreferences.includes(item.id);
              return `
                <button type="button" data-field="learningPreferences" data-val="${item.id}" aria-pressed="${active}" title="${escapeHtml(item.desc)}" class="inc-toggle-chip text-xs px-2.5 py-1.5 rounded-full border transition-all cursor-pointer ${active ? 'bg-indigo-600 text-white border-indigo-600 font-semibold shadow-2xs' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'}">
                  ${active ? '✓ ' : '+ '}${item.icon} ${item.label}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Group C: Academic Levels, Readiness & Pacing (For All Learners) -->
        <div class="space-y-2">
          <div>
            <label class="block text-xs font-bold text-slate-800 dark:text-slate-200">C. Academic Levels, Progression & Pacing</label>
            <p class="text-[10.5px] text-slate-500 dark:text-slate-400">Support learners building foundations, mastering grade standards, and pursuing advanced enrichment</p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${ACADEMIC_LEVEL_SUPPORTS.map(item => {
              const active = cfg.academicSupports.includes(item.id);
              return `
                <button type="button" data-field="academicSupports" data-val="${item.id}" aria-pressed="${active}" title="${escapeHtml(item.desc)}" class="inc-toggle-chip text-xs px-2.5 py-1.5 rounded-full border transition-all cursor-pointer ${active ? 'bg-purple-600 text-white border-purple-600 font-semibold shadow-2xs' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'}">
                  ${active ? '✓ ' : '+ '}${item.icon} ${item.label}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Group D: UDL Tri-Principle Controls -->
        <div class="space-y-2.5 pt-1 border-t border-slate-100 dark:border-slate-800">
          <label class="block text-xs font-bold text-slate-800 dark:text-slate-200">D. Universal Design for Learning (UDL) Principles</label>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            
            <!-- Engagement -->
            <div class="p-3 rounded-xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/50 space-y-1.5">
              <span class="text-[11px] font-bold text-amber-900 dark:text-amber-300 block">1. Engagement (The "Why")</span>
              ${UDL_ENGAGEMENT_OPTIONS.map(opt => `
                <label class="flex items-start gap-2 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input type="checkbox" data-field="udlEngagement" data-val="${opt.id}" class="inc-udl-cb mt-0.5 rounded text-amber-600 focus:ring-amber-500" ${cfg.udlEngagement.includes(opt.id) ? 'checked' : ''}>
                  <span><strong class="block">${opt.label}</strong><span class="text-[10px] text-slate-500 dark:text-slate-400">${opt.desc}</span></span>
                </label>
              `).join('')}
            </div>

            <!-- Representation -->
            <div class="p-3 rounded-xl bg-sky-50/40 dark:bg-sky-950/20 border border-sky-200/70 dark:border-sky-900/50 space-y-1.5">
              <span class="text-[11px] font-bold text-sky-900 dark:text-sky-300 block">2. Representation (The "What")</span>
              ${UDL_REPRESENTATION_OPTIONS.map(opt => `
                <label class="flex items-start gap-2 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input type="checkbox" data-field="udlRepresentation" data-val="${opt.id}" class="inc-udl-cb mt-0.5 rounded text-sky-600 focus:ring-sky-500" ${cfg.udlRepresentation.includes(opt.id) ? 'checked' : ''}>
                  <span><strong class="block">${opt.label}</strong><span class="text-[10px] text-slate-500 dark:text-slate-400">${opt.desc}</span></span>
                </label>
              `).join('')}
            </div>

            <!-- Action & Expression -->
            <div class="p-3 rounded-xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50 space-y-1.5">
              <span class="text-[11px] font-bold text-emerald-900 dark:text-emerald-300 block">3. Action & Expression (The "How")</span>
              ${UDL_EXPRESSION_OPTIONS.map(opt => `
                <label class="flex items-start gap-2 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input type="checkbox" data-field="udlExpression" data-val="${opt.id}" class="inc-udl-cb mt-0.5 rounded text-emerald-600 focus:ring-emerald-500" ${cfg.udlExpression.includes(opt.id) ? 'checked' : ''}>
                  <span><strong class="block">${opt.label}</strong><span class="text-[10px] text-slate-500 dark:text-slate-400">${opt.desc}</span></span>
                </label>
              `).join('')}
            </div>

          </div>
        </div>

        <!-- Complexity, Pacing & Explanation Depth Selectors -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label class="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Instructional Complexity</label>
            <select id="${prefix}-inc-complexity" class="w-full text-xs p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 outline-none focus:border-teal-500">
              ${COMPLEXITY_OPTIONS.map(o => `<option value="${o.id}" ${cfg.complexityLevel === o.id ? 'selected' : ''}>${o.label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Pacing & Progression</label>
            <select id="${prefix}-inc-pacing" class="w-full text-xs p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 outline-none focus:border-teal-500">
              ${PACING_OPTIONS.map(o => `<option value="${o.id}" ${cfg.pacingStyle === o.id ? 'selected' : ''}>${o.label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Explanation Depth</label>
            <select id="${prefix}-inc-depth" class="w-full text-xs p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 outline-none focus:border-teal-500">
              ${EXPLANATION_DEPTH_OPTIONS.map(o => `<option value="${o.id}" ${cfg.explanationDepth === o.id ? 'selected' : ''}>${o.label}</option>`).join('')}
            </select>
          </div>
        </div>

        <!-- Custom Requirements -->
        <div>
          <label class="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Custom Inclusive Notes & Classroom Accommodations</label>
          <textarea id="${prefix}-inc-custom" rows="2" class="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:border-teal-500 outline-none" placeholder="Add any custom supports (e.g., provide bilingual glossary in Tagalog/Spanish, allow recorded audio exit ticket, include early-finisher design challenge)...">${escapeHtml(cfg.customRequirements || '')}</textarea>
        </div>

      </div>
    </div>
  `;
}

/**
 * Wires all interactive controls for the Inclusive Learning Supports Panel in-place,
 * re-rendering only the panel DOM node so outer studio inputs never lose focus or scroll position.
 */
export function setupInclusiveSupportsListeners(container, state, prefix = 'ctx', onStateChange = () => {}, showToast = null) {
  if (!container || !state) return;
  const panelEl = container.querySelector(`#${prefix}-inclusive-panel`);
  if (!panelEl) return;

  const toast = showToast || (typeof window !== 'undefined' ? window.showToast : null) || (() => {});
  const cfg = ensureInclusiveState(state);

  const rerenderPanel = () => {
    const currentPanel = container.querySelector(`#${prefix}-inclusive-panel`);
    if (!currentPanel) return;
    const temp = document.createElement('div');
    temp.innerHTML = renderInclusiveSupportsPanel(state, prefix);
    const nextPanel = temp.firstElementChild;
    currentPanel.replaceWith(nextPanel);
    setupInclusiveSupportsListeners(container, state, prefix, onStateChange, showToast);
  };

  // Expand / Collapse
  const toggleExpand = () => {
    cfg.isExpanded = !cfg.isExpanded;
    rerenderPanel();
  };

  panelEl.querySelector(`#${prefix}-inc-toggle-header`)?.addEventListener('click', (e) => {
    if (e.target.closest(`#${prefix}-inc-clear-btn`)) return;
    toggleExpand();
  });

  // Clear All
  panelEl.querySelector(`#${prefix}-inc-clear-btn`)?.addEventListener('click', (e) => {
    e.stopPropagation();
    const wasExpanded = cfg.isExpanded;
    state.inclusiveSupports = createDefaultInclusiveConfig({ isExpanded: wasExpanded });
    rerenderPanel();
    onStateChange();
    toast('Inclusive learning supports cleared.', 'info');
  });

  // Quick Presets
  panelEl.querySelectorAll('.inc-quick-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const presetId = btn.getAttribute('data-quick-preset');
      const preset = INCLUSIVE_QUICK_PRESETS.find(p => p.id === presetId);
      if (!preset) return;
      state.inclusiveSupports = normalizeInclusiveConfig({
        ...preset.config,
        presetId: preset.id,
        isExpanded: true,
        customRequirements: cfg.customRequirements || ''
      });
      rerenderPanel();
      onStateChange();
      toast(`Applied inclusive setup: "${preset.name}"`, 'success');
    });
  });

  // Toggle Cards & Chips (learningNeeds, learningPreferences, academicSupports)
  panelEl.querySelectorAll('.inc-toggle-card, .inc-toggle-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const field = btn.getAttribute('data-field');
      const val = btn.getAttribute('data-val');
      if (!field || !val) return;
      const arr = Array.isArray(cfg[field]) ? cfg[field] : [];
      cfg[field] = arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val];
      cfg.enabled = countSelectedInclusiveItems(cfg) > 0;
      cfg.presetId = '';
      rerenderPanel();
      onStateChange();
    });
  });

  // UDL Checkboxes
  panelEl.querySelectorAll('.inc-udl-cb').forEach(cb => {
    cb.addEventListener('change', () => {
      const field = cb.getAttribute('data-field');
      const val = cb.getAttribute('data-val');
      const arr = Array.isArray(cfg[field]) ? cfg[field] : [];
      if (cb.checked && !arr.includes(val)) cfg[field] = [...arr, val];
      else if (!cb.checked) cfg[field] = arr.filter(x => x !== val);
      cfg.enabled = countSelectedInclusiveItems(cfg) > 0;
      cfg.presetId = '';
      onStateChange();
    });
  });

  // Dropdowns
  panelEl.querySelector(`#${prefix}-inc-complexity`)?.addEventListener('change', (e) => {
    cfg.complexityLevel = e.target.value;
    cfg.enabled = countSelectedInclusiveItems(cfg) > 0;
    onStateChange();
  });
  panelEl.querySelector(`#${prefix}-inc-pacing`)?.addEventListener('change', (e) => {
    cfg.pacingStyle = e.target.value;
    cfg.enabled = countSelectedInclusiveItems(cfg) > 0;
    onStateChange();
  });
  panelEl.querySelector(`#${prefix}-inc-depth`)?.addEventListener('change', (e) => {
    cfg.explanationDepth = e.target.value;
    cfg.enabled = countSelectedInclusiveItems(cfg) > 0;
    onStateChange();
  });

  // Custom Requirements Textarea
  panelEl.querySelector(`#${prefix}-inc-custom`)?.addEventListener('input', (e) => {
    cfg.customRequirements = e.target.value;
    cfg.enabled = countSelectedInclusiveItems(cfg) > 0;
    onStateChange();
  });

  // Save Configuration Preset
  panelEl.querySelector(`#${prefix}-inc-save-preset-btn`)?.addEventListener('click', () => {
    const name = window.prompt('Name this inclusive support configuration for reuse:', 'My Inclusive Classroom Setup');
    if (!name || !name.trim()) return;
    if (store.saveInclusivePreset) {
      store.saveInclusivePreset({
        name: name.trim(),
        config: normalizeInclusiveConfig({ ...cfg, isExpanded: false })
      });
      rerenderPanel();
      toast(`Saved inclusive configuration "${name.trim()}".`, 'success');
    }
  });

  // Use Across Studios (Set Default)
  panelEl.querySelector(`#${prefix}-inc-set-default-btn`)?.addEventListener('click', () => {
    if (store.setActiveInclusiveDefault) {
      store.setActiveInclusiveDefault(normalizeInclusiveConfig({ ...cfg, isExpanded: false }));
      toast('Saved as default inclusive setup across PEDAIA studios!', 'success');
    }
  });

  // Load Saved Configuration
  panelEl.querySelectorAll('.inc-load-saved-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-preset-id');
      const all = store.getInclusivePresets ? store.getInclusivePresets() : [];
      const found = all.find(p => p.id === id);
      if (found && found.config) {
        state.inclusiveSupports = normalizeInclusiveConfig({ ...found.config, isExpanded: true });
        rerenderPanel();
        onStateChange();
        toast(`Loaded "${found.name}" configuration.`, 'success');
      }
    });
  });

  // Delete Saved Configuration
  panelEl.querySelectorAll('.inc-delete-saved-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-preset-id');
      if (store.deleteInclusivePreset) {
        store.deleteInclusivePreset(id);
        rerenderPanel();
        toast('Removed saved inclusive configuration.', 'info');
      }
    });
  });
}
