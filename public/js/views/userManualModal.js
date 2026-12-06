// PEDAIA Concise Quick-Start User Manual Modal & Per-Tab Contextual Guide Strips
// Short, scannable interactive guide covering startup onboarding, per-tab steps, SVG header icons, Reading Access, and AI/export tools.

const STARTUP_HIDE_KEY = 'pedaia_hide_startup_manual_v1';
const TAB_GUIDE_PREFIX = 'pedaia_tab_guide_hidden_';

const ICON_PATHS = {
  manualBook: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />',
  dashboard: '<path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />',
  lessonPlanning: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />',
  activityDesign: '<path stroke-linecap="round" stroke-linejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />',
  questioning: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />',
  differentiation: '<path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />',
  aiOutputStudio: '<path stroke-linecap="round" stroke-linejoin="round" d="M4.098 19.902a3.75 3.75 0 005.304 0l6.401-6.402M6.75 21A3.75 3.75 0 013 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 003.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008z" />',
  search: '<path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />',
  bolt: '<path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />',
  uploadHub: '<path stroke-linecap="round" stroke-linejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />',
  readingAccess: '<path stroke-linecap="round" stroke-linejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />',
  screenFit: '<path stroke-linecap="round" stroke-linejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />',
  settings: '<path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />',
  user: '<path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />',
  printer: '<path stroke-linecap="round" stroke-linejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5zm-3 0h.008v.008H15V10.5z" />',
  infoCircle: '<path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />'
};

function renderIcon(key, className = 'w-4 h-4', px = 16) {
  const path = ICON_PATHS[key] || ICON_PATHS.manualBook;
  return `<svg class="${className} shrink-0" width="${px}" height="${px}" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" aria-hidden="true">${path}</svg>`;
}

export function shouldShowStartupManual() {
  try {
    return localStorage.getItem(STARTUP_HIDE_KEY) !== 'true';
  } catch (e) {
    return true;
  }
}

export function setHideStartupManual(hide) {
  try {
    if (hide) localStorage.setItem(STARTUP_HIDE_KEY, 'true');
    else localStorage.removeItem(STARTUP_HIDE_KEY);
  } catch (e) {
    // Ignore storage errors in restricted environments
  }
}

export function isTabGuideHidden(tabId) {
  try {
    return localStorage.getItem(`${TAB_GUIDE_PREFIX}${tabId}`) === 'true';
  } catch (e) {
    return false;
  }
}

export function setTabGuideHidden(tabId, hidden) {
  try {
    if (hidden) localStorage.setItem(`${TAB_GUIDE_PREFIX}${tabId}`, 'true');
    else localStorage.removeItem(`${TAB_GUIDE_PREFIX}${tabId}`);
  } catch (e) {
    // Ignore storage errors
  }
}

// Concise, scannable 3-step instructions for every studio/tab
export const TAB_INSTRUCTIONS = {
  'lesson-planning': {
    label: 'Lesson Planner',
    accent: 'indigo',
    steps: [
      'Enter Subject, Grade & Topic',
      'Pick a Model & Tune Phase Minutes',
      'Generate, Export, or Create Material'
    ],
    tip: 'Watch the live phase-minute total or click Create Material in Output Studio.'
  },
  'activity-design': {
    label: 'Activity Designer',
    accent: 'teal',
    steps: [
      'Enter Subject, Level & Topic',
      'Choose Activity Type & Cognitive Goal',
      'Generate Task, Rubric, or Student Handout'
    ],
    tip: 'Click Create Material in Output Studio to format printable sheets.'
  },
  'questioning': {
    label: 'Questioning Studio',
    accent: 'amber',
    steps: [
      'Set Subject, Level & Core Topic',
      'Pick Scaffolded, Balanced, or Rigor-Heavy',
      'Generate Question Bank & Answer Key'
    ],
    tip: 'Includes diagnostic distractors and Reading Access controls.'
  },
  'differentiation': {
    label: 'Differentiation Studio',
    accent: 'purple',
    steps: [
      'Define One Essential Learning Goal',
      'Select Learner Profiles & UDL Supports',
      'Generate 3 Tiers & Export Materials'
    ],
    tip: 'Never enter real student names (zero-PII).'
  },
  'ai-output-studio': {
    label: 'AI Output Studio',
    accent: 'violet',
    steps: [
      'Pick Format (Slides .pptx, Poster, Cards)',
      'Add Topic, Theme & Inclusive Preset',
      'Generate, Customize Visuals & Export'
    ],
    tip: 'Includes Reading Access typography, Audio Read-Aloud, and Student HTML.'
  },
  'designs': {
    label: 'My Designs',
    accent: 'indigo',
    steps: [
      'Search or Filter by Status & Visibility',
      'Open Any Design to Edit or Create Material',
      'Duplicate, Archive, Export, or Share Link'
    ],
    tip: 'Use Import Document to load .docx, .pdf, .md, or JSON files.'
  },
  'prompt-library': {
    label: 'Prompt Library',
    accent: 'indigo',
    steps: [
      'Browse or Filter Blueprints',
      'Click Use Template (or Customize)',
      'Adjust Fields in the Studio & Generate'
    ],
    tip: 'Also searchable anytime via Quick Search (Ctrl + K).'
  },
  'settings': {
    label: 'Settings',
    accent: 'indigo',
    steps: [
      'Built-in AI Works Out of the Box',
      '(Optional) Add Key & Test Connection',
      'Tune Temperature, Prompt Defaults & Theme'
    ],
    tip: 'Keys stay stored locally in your browser.'
  }
};

const ACCENT_STYLES = {
  indigo: {
    bar: 'bg-indigo-50/75 dark:bg-indigo-950/35 border-indigo-200/80 dark:border-indigo-800/70',
    badge: 'bg-indigo-600 text-white',
    label: 'text-indigo-800 dark:text-indigo-300',
    link: 'text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100/80 dark:hover:bg-indigo-900/50'
  },
  teal: {
    bar: 'bg-teal-50/75 dark:bg-teal-950/35 border-teal-200/80 dark:border-teal-800/70',
    badge: 'bg-teal-600 text-white',
    label: 'text-teal-800 dark:text-teal-300',
    link: 'text-teal-700 dark:text-teal-300 hover:bg-teal-100/80 dark:hover:bg-teal-900/50'
  },
  amber: {
    bar: 'bg-amber-50/75 dark:bg-amber-950/35 border-amber-200/80 dark:border-amber-800/70',
    badge: 'bg-amber-600 text-white',
    label: 'text-amber-800 dark:text-amber-300',
    link: 'text-amber-700 dark:text-amber-300 hover:bg-amber-100/80 dark:hover:bg-amber-900/50'
  },
  purple: {
    bar: 'bg-purple-50/75 dark:bg-purple-950/35 border-purple-200/80 dark:border-purple-800/70',
    badge: 'bg-purple-600 text-white',
    label: 'text-purple-800 dark:text-purple-300',
    link: 'text-purple-700 dark:text-purple-300 hover:bg-purple-100/80 dark:hover:bg-purple-900/50'
  },
  violet: {
    bar: 'bg-violet-50/75 dark:bg-violet-950/35 border-violet-200/80 dark:border-violet-800/70',
    badge: 'bg-violet-600 text-white',
    label: 'text-violet-800 dark:text-violet-300',
    link: 'text-violet-700 dark:text-violet-300 hover:bg-violet-100/80 dark:hover:bg-violet-900/50'
  }
};

/**
 * Renders a compact, single-row dismissible quick instruction strip for any studio/tab.
 * Toggled in-place via global click delegation in app.js (preserves active form inputs).
 */
export function renderTabGuideBanner(tabId) {
  const cfg = TAB_INSTRUCTIONS[tabId];
  if (!cfg) return '';

  const style = ACCENT_STYLES[cfg.accent] || ACCENT_STYLES.indigo;
  const hidden = isTabGuideHidden(tabId);

  return `
    <div class="tab-guide-wrapper" data-tab-guide="${tabId}">
      <!-- Expanded Compact Step Strip -->
      <div class="tab-guide-expanded ${hidden ? 'hidden' : ''} px-3.5 py-2.5 rounded-xl border ${style.bar} flex flex-wrap items-center justify-between gap-2.5 text-xs transition-all">
        <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 min-w-0">
          <span class="font-bold ${style.label} inline-flex items-center gap-1.5 shrink-0">
            ${renderIcon('manualBook', 'w-3.5 h-3.5', 14)}
            <span>How to use:</span>
          </span>
          ${cfg.steps.map((step, i) => `
            <span class="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-medium">
              <span class="w-4 h-4 rounded-full ${style.badge} text-[10px] font-mono font-bold inline-flex items-center justify-center shrink-0">${i + 1}</span>
              <span>${step}</span>
            </span>
            ${i < cfg.steps.length - 1 ? '<span class="text-slate-400 dark:text-slate-500 hidden sm:inline" aria-hidden="true">→</span>' : ''}
          `).join('')}
        </div>

        <div class="flex items-center gap-1.5 shrink-0 ml-auto">
          <button type="button" data-tab-guide-open-manual class="px-2 py-1 rounded-lg text-[11px] font-semibold ${style.link} transition-colors cursor-pointer" title="Open Full Quick-Start Manual">
            Full Guide
          </button>
          <button type="button" data-tab-guide-toggle="${tabId}" data-target-state="hide" class="px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800/70 transition-colors cursor-pointer" title="Hide this instruction bar">
            Hide
          </button>
        </div>
      </div>

      <!-- Collapsed Minimal Restore Chip -->
      <div class="tab-guide-collapsed ${hidden ? '' : 'hidden'} flex items-center justify-end">
        <button type="button" data-tab-guide-toggle="${tabId}" data-target-state="show" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 transition-colors cursor-pointer" title="Show quick instructions for ${cfg.label}">
          ${renderIcon('manualBook', 'w-3.5 h-3.5', 14)}
          <span>Show ${cfg.label} steps</span>
        </button>
      </div>
    </div>
  `;
}

export function openUserManualModal({ navigateTo, showToast, defaultTab = 'quickstart', isStartup = false } = {}) {
  const existing = document.getElementById('user-manual-modal');
  if (existing) existing.remove();

  let activeTab = defaultTab;
  const isStartupHidden = !shouldShowStartupManual();

  const studios = [
    {
      route: 'dashboard',
      iconKey: 'dashboard',
      iconColor: 'text-indigo-600 dark:text-indigo-400',
      name: 'Dashboard',
      desc: 'Home hub with studio cards, recent drafts, and quick access to saved designs.'
    },
    {
      route: 'lesson-planning',
      iconKey: 'lessonPlanning',
      iconColor: 'text-indigo-600 dark:text-indigo-400',
      name: 'Lesson Planner',
      desc: 'Build structured lesson plans (5E, UbD, 4A\'s, Direct Instruction, Gradual Release) with live phase-minute totals.'
    },
    {
      route: 'activity-design',
      iconKey: 'activityDesign',
      iconColor: 'text-teal-600 dark:text-teal-400',
      name: 'Activity Designer',
      desc: 'Design hands-on inquiry labs, Socratic seminars, PBL tasks, and group rotations with rubrics.'
    },
    {
      route: 'questioning',
      iconKey: 'questioning',
      iconColor: 'text-amber-600 dark:text-amber-400',
      name: 'Questioning Studio',
      desc: 'Generate Bloom\'s Taxonomy question banks with Scaffolded, Balanced, and Rigor-Heavy presets plus answer keys.'
    },
    {
      route: 'differentiation',
      iconKey: 'differentiation',
      iconColor: 'text-purple-600 dark:text-purple-400',
      name: 'Differentiation Studio',
      desc: 'Create Tomlinson-model tiered scaffolds (Tier 1–3), learner profiles, and UDL accommodations.'
    },
    {
      route: 'ai-output-studio',
      iconKey: 'aiOutputStudio',
      iconColor: 'text-violet-600 dark:text-violet-400',
      name: 'AI Output Studio',
      desc: 'Produce Slide Decks (.pptx), Posters, Worksheets, Diagrams (.svg), Tests, Flashcards, and Covers.'
    }
  ];

  const steps = [
    {
      num: '1',
      title: 'Pick a Studio',
      color: 'bg-indigo-600',
      desc: 'Choose a studio card on the Dashboard or click its SVG icon in the centered top navigation bar.'
    },
    {
      num: '2',
      title: 'Add Lesson Details',
      color: 'bg-violet-600',
      desc: 'Set Subject, Grade Level, Topic, and Inclusive Supports—or click Import to load a .docx, .pdf, .txt, or .md file.'
    },
    {
      num: '3',
      title: 'Generate, Adapt & Export',
      color: 'bg-teal-600',
      desc: 'Click Generate, adjust outputs with Reading Access or Create Material, then export (.pptx, .docx, PDF, Student HTML, LMS).'
    }
  ];

  const tools = [
    {
      iconKey: 'search',
      badge: 'Ctrl + K',
      title: 'Quick Search (Command Palette)',
      desc: 'Jump to any studio, reopen saved designs, or load Prompt Library blueprints straight into a studio.'
    },
    {
      iconKey: 'bolt',
      badge: '● AI',
      title: 'AI Engine, Keys & Prompt Preferences',
      desc: 'Runs out of the box with Built-in AI. Optionally add API keys in Settings, verify via Test Connection, and tune Temperature or default frameworks.'
    },
    {
      iconKey: 'readingAccess',
      badge: 'Accessibility',
      title: 'Reading Access & Output Handoff',
      desc: 'Every output includes inline Lexend / Atkinson font, Wide Space, Warm tint, and Listen read-aloud controls, plus Create Material handoff to AI Output Studio.'
    },
    {
      iconKey: 'uploadHub',
      badge: 'Import / Export',
      title: 'Universal File Hub',
      desc: 'Import .docx, .pdf, .md, .txt, CSV, or JSON files. Export as .pptx, .docx, PDF, Accessible Student HTML, .svg, .md, or to Canvas & Google Classroom.'
    },
    {
      iconKey: 'screenFit',
      badge: 'Theme & Fit',
      title: 'Appearance & Screen Fit',
      desc: 'Use the utility dock theme dot for Light, Dark, or System mode and the monitor icon to tune alignment or zoom.'
    },
    {
      iconKey: 'user',
      badge: 'Account',
      title: 'Save & Sync Your Work',
      desc: 'Create an account or log in to keep your saved designs, educator profile, and AI Output Studio deliverables.'
    }
  ];

  const renderTabContent = (tab) => {
    if (tab === 'studios') {
      return `
        <div class="space-y-2.5">
          <p class="text-xs text-slate-500 dark:text-slate-400">
            Hover over any icon in the top navigation bar to see its name, or select a studio below to open it right away:
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${studios.map(s => `
              <button type="button" class="manual-studio-jump flex items-start gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/40 text-left transition-all cursor-pointer group" data-route="${s.route}">
                <span class="w-9 h-9 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center ${s.iconColor} shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                  ${renderIcon(s.iconKey, 'w-4 h-4', 16)}
                </span>
                <div class="min-w-0">
                  <div class="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 flex items-center gap-1">
                    <span>${s.name}</span>
                    <span class="opacity-0 group-hover:opacity-100 transition-opacity text-[10px]" aria-hidden="true">→</span>
                  </div>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">${s.desc}</p>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    if (tab === 'tools') {
      return `
        <div class="space-y-2">
          ${tools.map(t => `
            <div class="flex items-start gap-3 p-3 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/60">
              <span class="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                ${renderIcon(t.iconKey, 'w-3.5 h-3.5', 14)}
              </span>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-xs font-bold text-slate-900 dark:text-white">${t.title}</span>
                  <span class="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700">${t.badge}</span>
                </div>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">${t.desc}</p>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // Default: Quick Start
    return `
      <div class="space-y-4">
        <div class="p-3.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/70 text-xs text-indigo-950 dark:text-indigo-200 leading-relaxed">
          <strong>Welcome to PEDAIA!</strong> Design curriculum-aligned lesson plans, classroom activities, assessments, and visual deliverables in minutes—no prompt engineering or API key required.
        </div>

        <div class="space-y-2.5">
          <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">How It Works (3 Simple Steps)</div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            ${steps.map(step => `
              <div class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 flex flex-col gap-2">
                <div class="flex items-center gap-2">
                  <span class="w-6 h-6 rounded-full ${step.color} text-white text-xs font-mono font-bold flex items-center justify-center shrink-0">${step.num}</span>
                  <span class="text-xs font-bold text-slate-900 dark:text-white">${step.title}</span>
                </div>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">${step.desc}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="p-3 rounded-xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-800/70 flex items-start gap-2.5 text-[11px] text-teal-900 dark:text-teal-200">
          <span class="text-teal-700 dark:text-teal-300 shrink-0 mt-0.5">${renderIcon('infoCircle', 'w-4 h-4', 16)}</span>
          <span><strong>Tip:</strong> Every tab includes a collapsible <strong>How to use</strong> bar at the top, and every output includes a <strong>Reading Access</strong> toolbar. Reopen this manual anytime via <strong>?</strong> in the top-right dock or <strong>User Manual</strong> on the Dashboard.</span>
        </div>
      </div>
    `;
  };

  const modalHtml = `
    <div id="user-manual-modal" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in" role="dialog" aria-modal="true" aria-labelledby="user-manual-modal-title" data-startup="${isStartup ? 'true' : 'false'}">
      <div class="bg-white dark:bg-slate-850 rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-750 flex flex-col transition-colors max-h-[86dvh] text-slate-800 dark:text-slate-100">
        
        <!-- Modal Header -->
        <div class="flex items-start justify-between gap-2 pb-3.5 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-2xs shrink-0">
              ${renderIcon('manualBook', 'w-5 h-5', 20)}
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <h3 id="user-manual-modal-title" class="text-base font-bold font-scholarly text-slate-900 dark:text-white">PEDAIA Quick-Start Manual</h3>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  Quick Guide
                </span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Everything you need to start designing in under 2 minutes.</p>
            </div>
          </div>

          <button id="close-user-manual-btn" class="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0" title="Close Manual" aria-label="Close Manual">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Concise Section Tabs -->
        <div class="flex flex-wrap items-center gap-1.5 py-3 border-b border-slate-100 dark:border-slate-800 shrink-0" role="tablist">
          <button type="button" role="tab" data-manual-tab="quickstart" class="manual-tab-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer">
            ${renderIcon('bolt', 'w-3.5 h-3.5', 14)}
            <span>Quick Start</span>
          </button>
          <button type="button" role="tab" data-manual-tab="studios" class="manual-tab-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer">
            ${renderIcon('dashboard', 'w-3.5 h-3.5', 14)}
            <span>Studio Directory</span>
          </button>
          <button type="button" role="tab" data-manual-tab="tools" class="manual-tab-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer">
            ${renderIcon('settings', 'w-3.5 h-3.5', 14)}
            <span>Tools &amp; Shortcuts</span>
          </button>
        </div>

        <!-- Tab Body -->
        <div id="user-manual-body" class="py-4 overflow-y-auto flex-1 min-h-0">
          ${renderTabContent(activeTab)}
        </div>

        <!-- Footer Actions -->
        <div class="pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <label class="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 cursor-pointer select-none">
            <input type="checkbox" id="manual-dont-show-startup" class="rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500 cursor-pointer" ${isStartupHidden ? 'checked' : ''}>
            <span>Don't show automatically on startup</span>
          </label>
          <div class="flex items-center gap-2">
            <button type="button" id="print-user-manual-btn" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer">
              ${renderIcon('printer', 'w-3.5 h-3.5', 14)}
              <span>Print Guide</span>
            </button>
            <button type="button" id="done-user-manual-btn" class="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-xs cursor-pointer">
              Start Designing
            </button>
          </div>
        </div>

      </div>
    </div>
  `;

  const wrapper = document.createElement('div');
  wrapper.innerHTML = modalHtml;
  document.body.appendChild(wrapper.firstElementChild);

  const modal = document.getElementById('user-manual-modal');
  const bodyEl = document.getElementById('user-manual-body');
  const tabBtns = modal.querySelectorAll('.manual-tab-btn');
  const startupCheckbox = document.getElementById('manual-dont-show-startup');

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

  const bindStudioJumps = () => {
    modal.querySelectorAll('.manual-studio-jump').forEach(btn => {
      btn.addEventListener('click', () => {
        const route = btn.getAttribute('data-route');
        close();
        if (route && typeof navigateTo === 'function') {
          navigateTo(route);
        }
      });
    });
  };

  const updateTabs = (tab) => {
    activeTab = tab;
    tabBtns.forEach(btn => {
      const isSelected = btn.getAttribute('data-manual-tab') === tab;
      btn.setAttribute('aria-selected', String(isSelected));
      if (isSelected) {
        btn.className = 'manual-tab-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white shadow-2xs transition-all cursor-pointer';
      } else {
        btn.className = 'manual-tab-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer';
      }
    });
    if (bodyEl) {
      bodyEl.innerHTML = renderTabContent(tab);
      bindStudioJumps();
    }
  };

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      updateTabs(btn.getAttribute('data-manual-tab'));
    });
  });

  startupCheckbox?.addEventListener('change', () => {
    setHideStartupManual(startupCheckbox.checked);
  });

  updateTabs(activeTab);

  document.getElementById('close-user-manual-btn')?.addEventListener('click', close);
  document.getElementById('done-user-manual-btn')?.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  window.addEventListener('keydown', onKeyDown);

  document.getElementById('print-user-manual-btn')?.addEventListener('click', () => {
    openPrintableManual(steps, studios, tools, showToast);
  });
}

function openPrintableManual(steps, studios, tools, showToast) {
  const win = window.open('', '_blank');
  if (!win) {
    if (showToast) showToast('Allow pop-ups to print the quick-start guide.', 'info');
    return;
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>PEDAIA — Quick-Start User Manual</title>
  <style>
    @page { size: letter portrait; margin: 1.4cm; }
    body { font-family: 'Segoe UI', Inter, system-ui, sans-serif; color: #0F172A; line-height: 1.5; max-width: 760px; margin: 0 auto; padding: 20px; }
    h1 { color: #312E81; font-size: 20pt; margin: 0 0 4px; }
    .sub { color: #475569; font-size: 10.5pt; margin: 0 0 18px; border-bottom: 2px solid #4F46E5; padding-bottom: 10px; }
    h2 { color: #4F46E5; font-size: 11.5pt; text-transform: uppercase; letter-spacing: 0.05em; margin: 18px 0 8px; }
    .steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .card { border: 1px solid #CBD5E1; border-radius: 8px; padding: 10px 12px; background: #F8FAFC; }
    .card strong { display: block; font-size: 10.5pt; margin-bottom: 4px; }
    .card p { margin: 0; font-size: 9.5pt; color: #334155; }
    table { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
    th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #E2E8F0; vertical-align: top; }
    th { background: #EEF2FF; color: #312E81; }
    .label-cell { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; color: #1E293B; }
    .label-cell svg { color: #4F46E5; flex-shrink: 0; }
    .actions { margin-bottom: 16px; display: flex; gap: 8px; }
    button { background: #4F46E5; color: #FFF; border: none; padding: 8px 14px; border-radius: 6px; font-weight: 600; cursor: pointer; }
    button.sec { background: #E2E8F0; color: #334155; }
    @media print { .actions { display: none; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="actions">
    <button onclick="window.print()">Print / Save as PDF</button>
    <button class="sec" onclick="window.close()">Close</button>
  </div>
  <h1>PEDAIA — Quick-Start User Manual</h1>
  <p class="sub">AI-Powered Instructional Design Studio • Quick Reference Guide</p>

  <h2>1. Get Started in 3 Steps</h2>
  <div class="steps">
    ${steps.map(s => `<div class="card"><strong>${s.num}. ${s.title}</strong><p>${s.desc}</p></div>`).join('')}
  </div>

  <h2>2. Studio Directory</h2>
  <table>
    <thead><tr><th>Studio</th><th>What It Does</th></tr></thead>
    <tbody>
      ${studios.map(s => `<tr><td><span class="label-cell">${renderIcon(s.iconKey, '', 14)}<span>${s.name}</span></span></td><td>${s.desc}</td></tr>`).join('')}
    </tbody>
  </table>

  <h2>3. Essential Tools & Shortcuts</h2>
  <table>
    <thead><tr><th>Tool</th><th>How to Use It</th></tr></thead>
    <tbody>
      ${tools.map(t => `<tr><td><span class="label-cell">${renderIcon(t.iconKey, '', 14)}<span>${t.title}</span></span> <small>(${t.badge})</small></td><td>${t.desc}</td></tr>`).join('')}
    </tbody>
  </table>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
