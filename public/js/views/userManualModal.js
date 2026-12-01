// PEDAIA Concise Quick-Start User Manual Modal
// Short, scannable interactive guide for new users covering workflow, studio icons, and key tools.

export function openUserManualModal({ navigateTo, showToast, defaultTab = 'quickstart' } = {}) {
  const existing = document.getElementById('user-manual-modal');
  if (existing) existing.remove();

  let activeTab = defaultTab;

  const studios = [
    {
      route: 'dashboard',
      icon: '🏠',
      name: 'Dashboard',
      desc: 'Your home hub with quick-launch cards, recent drafts, and saved materials.'
    },
    {
      route: 'lesson-planning',
      icon: '📖',
      name: 'Lesson Planner',
      desc: 'Build structured lesson plans using 5E, UbD, 4A\'s, Direct Instruction, or Gradual Release.'
    },
    {
      route: 'activity-design',
      icon: '🔬',
      name: 'Activity Designer',
      desc: 'Design hands-on inquiry labs, Socratic seminars, PBL tasks, and group rotations.'
    },
    {
      route: 'questioning',
      icon: '💡',
      name: 'Questioning Studio',
      desc: 'Generate Bloom\'s Taxonomy question banks with diagnostic distractors and answer keys.'
    },
    {
      route: 'differentiation',
      icon: '⚖️',
      name: 'Differentiation Studio',
      desc: 'Create Tomlinson-model tiered scaffolds (Tier 1–3) and ELL accommodations.'
    },
    {
      route: 'ai-output-studio',
      icon: '🎨',
      name: 'AI Output Studio',
      desc: 'Generate visual-first Slide Decks (.ppt), Posters, Worksheets, Diagrams & Flashcards.'
    }
  ];

  const steps = [
    {
      num: '1',
      title: 'Pick a Studio',
      color: 'bg-indigo-600',
      desc: 'Choose a studio card on the Dashboard or click its emoji icon (📖 🔬 💡 ⚖️ 🎨) in the top header.'
    },
    {
      num: '2',
      title: 'Add Lesson Details',
      color: 'bg-violet-600',
      desc: 'Fill in Subject, Grade Level, Topic, and framework—or click Import to load an existing syllabus or file.'
    },
    {
      num: '3',
      title: 'Generate & Export',
      color: 'bg-teal-600',
      desc: 'Click Generate (works instantly with Built-in AI), refine your result, then export to Word, PowerPoint, PDF, or LMS.'
    }
  ];

  const tools = [
    {
      icon: '🔎',
      badge: 'Ctrl + K',
      title: 'Quick Search (Command Palette)',
      desc: 'Jump instantly to any studio, saved design, template, or setting from anywhere.'
    },
    {
      icon: '⚡',
      badge: '● AI',
      title: 'AI Engine Switcher',
      desc: 'Works out-of-the-box with zero setup. Optionally add your own API key (Gemini, OpenAI, Claude, Ollama) in Settings.'
    },
    {
      icon: '📥',
      badge: 'Import / Export',
      title: 'Universal File Hub',
      desc: 'Import PDF, DOCX, TXT, CSV, or JSON files. Export outputs as .docx, .ppt, .pdf, .svg, .md, or to Canvas & Google Classroom.'
    },
    {
      icon: '🖥️',
      badge: 'Theme & Fit',
      title: 'Appearance & Screen Fit',
      desc: 'Switch Light, Dark, or System mode (●) and adjust alignment or zoom (🖥️) for laptops and wide monitors.'
    },
    {
      icon: '🔐',
      badge: 'Account',
      title: 'Save & Sync Your Work',
      desc: 'Create an account or log in to store your designs, educator profile, and AI Output Studio materials.'
    }
  ];

  const renderTabContent = (tab) => {
    if (tab === 'studios') {
      return `
        <div class="space-y-2.5">
          <p class="text-xs text-slate-500 dark:text-slate-400">
            Hover over any emoji in the top header to see its name, or click a studio below to open it right away:
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${studios.map(s => `
              <button type="button" class="manual-studio-jump flex items-start gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/40 text-left transition-all cursor-pointer group" data-route="${s.route}">
                <span class="w-9 h-9 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-lg shrink-0 shadow-2xs group-hover:scale-105 transition-transform">${s.icon}</span>
                <div class="min-w-0">
                  <div class="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 flex items-center gap-1">
                    <span>${s.name}</span>
                    <span class="opacity-0 group-hover:opacity-100 transition-opacity text-[10px]">→</span>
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
              <span class="text-base shrink-0 mt-0.5">${t.icon}</span>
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
          <strong>Welcome to PEDAIA!</strong> Design curriculum-aligned lesson plans, classroom activities, assessments, and visual slide decks in minutes—no prompt engineering or API key required.
        </div>

        <div class="space-y-2.5">
          <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">How It Works (3 Simple Steps)</div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            ${steps.map(step => `
              <div class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 flex flex-col gap-2">
                <div class="flex items-center gap-2">
                  <span class="w-6 h-6 rounded-full ${step.color} text-white text-xs font-bold flex items-center justify-center shrink-0">${step.num}</span>
                  <span class="text-xs font-bold text-slate-900 dark:text-white">${step.title}</span>
                </div>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">${step.desc}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="p-3 rounded-xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-800/70 flex items-start gap-2.5 text-[11px] text-teal-900 dark:text-teal-200">
          <span class="text-sm shrink-0">💡</span>
          <span><strong>Tip for New Users:</strong> Start with the <strong>📖 Lesson Planner</strong> or <strong>🎨 AI Output Studio</strong>. Your designs are saved under <strong>Designs</strong> and reusable blueprints are in <strong>Library</strong>.</span>
        </div>
      </div>
    `;
  };

  const modalHtml = `
    <div id="user-manual-modal" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in" role="dialog" aria-modal="true" aria-labelledby="user-manual-modal-title">
      <div class="bg-white dark:bg-slate-850 rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-750 flex flex-col transition-colors max-h-[90vh] text-slate-800 dark:text-slate-100">
        
        <!-- Modal Header -->
        <div class="flex items-start justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800/60 flex items-center justify-center text-lg shadow-2xs shrink-0">
              📘
            </div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h3 id="user-manual-modal-title" class="text-base font-bold font-scholarly text-slate-900 dark:text-white">PEDAIA Quick-Start Manual</h3>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  New User Guide
                </span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Everything you need to start designing in under 2 minutes.</p>
            </div>
          </div>

          <button id="close-user-manual-btn" class="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer" title="Close Manual" aria-label="Close Manual">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Concise Section Tabs -->
        <div class="flex items-center gap-1.5 py-3 border-b border-slate-100 dark:border-slate-800 shrink-0" role="tablist">
          <button type="button" role="tab" data-manual-tab="quickstart" class="manual-tab-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer">
            🚀 Quick Start
          </button>
          <button type="button" role="tab" data-manual-tab="studios" class="manual-tab-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer">
            🧭 Studio Icons
          </button>
          <button type="button" role="tab" data-manual-tab="tools" class="manual-tab-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer">
            🛠️ Tools & Shortcuts
          </button>
        </div>

        <!-- Tab Body -->
        <div id="user-manual-body" class="py-4 overflow-y-auto flex-1">
          ${renderTabContent(activeTab)}
        </div>

        <!-- Footer Actions -->
        <div class="pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <span class="text-[11px] text-slate-400 dark:text-slate-500">
            Press <kbd class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">Ctrl K</kbd> anytime for quick search
          </span>
          <div class="flex items-center gap-2">
            <button type="button" id="print-user-manual-btn" class="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer">
              🖨️ Print Guide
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
        btn.className = 'manual-tab-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white shadow-2xs transition-all cursor-pointer';
      } else {
        btn.className = 'manual-tab-btn px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer';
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
    h2 { color: #4F46E5; font-size: 12pt; text-transform: uppercase; letter-spacing: 0.05em; margin: 18px 0 8px; }
    .steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .card { border: 1px solid #CBD5E1; border-radius: 8px; padding: 10px 12px; background: #F8FAFC; }
    .card strong { display: block; font-size: 10.5pt; margin-bottom: 4px; }
    .card p { margin: 0; font-size: 9.5pt; color: #334155; }
    table { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
    th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #E2E8F0; }
    th { background: #EEF2FF; color: #312E81; }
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
  <p class="sub">AI-Powered Instructional Design Studio • Concise Guide for New Users</p>

  <h2>1. Get Started in 3 Steps</h2>
  <div class="steps">
    ${steps.map(s => `<div class="card"><strong>${s.num}. ${s.title}</strong><p>${s.desc}</p></div>`).join('')}
  </div>

  <h2>2. Studio Icons & Navigation</h2>
  <table>
    <thead><tr><th>Icon & Studio</th><th>What It Does</th></tr></thead>
    <tbody>
      ${studios.map(s => `<tr><td><strong>${s.icon} ${s.name}</strong></td><td>${s.desc}</td></tr>`).join('')}
    </tbody>
  </table>

  <h2>3. Essential Tools & Shortcuts</h2>
  <table>
    <thead><tr><th>Tool</th><th>How to Use It</th></tr></thead>
    <tbody>
      ${tools.map(t => `<tr><td><strong>${t.icon} ${t.title}</strong> (${t.badge})</td><td>${t.desc}</td></tr>`).join('')}
    </tbody>
  </table>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
