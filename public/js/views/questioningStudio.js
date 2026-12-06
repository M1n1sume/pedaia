// PEDAIA Module 3: AI Questioning Studio with Precision Question Distribution Builder & 5-State Workspace
import {
  renderGlobalContextForm,
  setupGlobalContextListeners,
  getInlineReadingAttrs,
  renderInlineReadingBar,
  setupInlineReadingBarListeners
} from './sharedContext.js';
import { buildQuestioningStudioPrompt } from '../promptEngine.js';
import { store } from '../state.js';
import { aiService } from '../aiService.js';
import { openUniversalImportModal } from '../importUtils.js';
import { openUniversalExportModal, renderMarkdownToHtml } from '../exportUtils.js';
import { openAiSwitcherModal } from './aiSwitcherModal.js';
import { renderTabGuideBanner } from './userManualModal.js';
import { preloadDesignIntoOutputStudio } from './aiOutputStudio.js';

export const QUESTION_PURPOSES = [
  'Conceptual Understanding',
  'Critical Thinking',
  'Formative Assessment',
  'Socratic Dialogue',
  'Recall & Fluency',
  'Application & Problem Solving',
  'Summative Evaluation',
  'Metacognitive Reflection'
];

export const BLOOM_LEVELS = [
  { id: 'Remember', label: 'Remember', desc: 'Recall facts, definitions, formulas', color: 'border-slate-300 dark:border-slate-700' },
  { id: 'Understand', label: 'Understand', desc: 'Explain ideas, summarize, interpret', color: 'border-sky-300 dark:border-sky-800' },
  { id: 'Apply', label: 'Apply', desc: 'Use knowledge in novel situations', color: 'border-emerald-300 dark:border-emerald-800' },
  { id: 'Analyze', label: 'Analyze', desc: 'Deconstruct components, error analysis', color: 'border-amber-300 dark:border-amber-800' },
  { id: 'Evaluate', label: 'Evaluate', desc: 'Justify decisions, critique evidence', color: 'border-orange-300 dark:border-orange-800' },
  { id: 'Create', label: 'Create', desc: 'Synthesize new designs or hypotheses', color: 'border-purple-300 dark:border-purple-800' }
];

export const QUESTION_TYPES = [
  'Multiple Choice',
  'Short Answer',
  'Scenario-Based',
  'Socratic Questions',
  'Problem-Based',
  'Open-Ended',
  'True or False',
  'Essay',
  'Matching / Visual Identification',
  'Worked Step-by-Step'
];

export const WORDING_CLARITY_MODES = [
  { id: 'Clear & Accessible Language', label: 'Clear & Accessible', desc: 'Concise, unambiguous stems with bold action verbs for all readers' },
  { id: 'Literal & Step-by-Step', label: 'Literal & Step-by-Step', desc: 'Concrete phrasing free of idioms, numbered sub-steps, explicit expectations' },
  { id: 'Dual: Simplified + Standard', label: 'Dual: Simplified + Academic', desc: 'Includes plain-language stem alongside grade-level academic wording' },
  { id: 'Standard Academic', label: 'Standard Academic', desc: 'Conventional discipline phrasing and formal assessment stems' }
];

export const ALTERNATIVE_RESPONSE_FORMATS = [
  'Written / Typed',
  'Oral / Audio Explanation',
  'Visual Diagram / Sketch',
  'Selection / Matching',
  'Worked Step-by-Step',
  'Student Choice'
];

export const DISTRACTOR_QUALITIES = [
  { id: 'Diagnostic Misconception-Driven', label: 'Diagnostic Misconceptions', desc: 'Every distractor targets a documented student error or misconception' },
  { id: 'Subtle Near-Miss Plausibility', label: 'Subtle Near-Misses', desc: 'Plausible distinctions that challenge high-achieving students' },
  { id: 'Procedural & Computational Traps', label: 'Procedural Traps', desc: 'Common calculation mistakes (sign errors, inverted operations)' },
  { id: 'Standard Academic Options', label: 'Standard Options', desc: 'Balanced plausible alternatives with distinct concepts' }
];

export function getInitialQuestioningStudioState() {
  return {
    subject: 'Mathematics',
    customSubject: '',
    educationalLevel: 'Junior High School',
    gradeLevel: 'Grade 8',
    topic: 'Linear Equations and Slope-Intercept Form (y = mx + b)',
    competency: 'Illustrate linear equations in two variables, find slope and intercepts, and solve real-world problems.',
    learnerProfile: 'Class of 30 students; some struggling with negative slopes and graphing fractional runs.',
    duration: '45 minutes',
    modality: 'Face-to-Face',
    resources: ['Whiteboard', 'Printed Materials'],
    customResources: 'Graph paper, coordinate grid whiteboards',
    questionPurposes: ['Conceptual Understanding', 'Critical Thinking', 'Formative Assessment', 'Socratic Dialogue'],
    questionTypes: ['Multiple Choice', 'Short Answer', 'Scenario-Based', 'Socratic Questions'],
    numQuestions: 10,
    bloomsDistribution: {
      Remember: 1,
      Understand: 2,
      Apply: 2,
      Analyze: 2,
      Evaluate: 2,
      Create: 1
    },
    difficultyDistribution: {
      easy: '20%',
      medium: '50%',
      challenging: '30%'
    },
    distractorQuality: 'Diagnostic Misconception-Driven',
    wordingClarity: 'Clear & Accessible Language',
    alternativeResponseFormats: ['Written / Typed', 'Oral / Audio Explanation', 'Visual Diagram / Sketch'],
    includeScaffoldingHints: true,
    includeEnrichmentPrompts: true,
    includeAnswerKey: true,
    includeFollowUps: true,
    formatting: 'Organized by Cognitive Level',
    additionalRequirements: 'For multiple choice items, explicitly explain why each incorrect distractor diagnoses a specific misconception (e.g. inverted run/rise or misplaced negative sign).'
  };
}

let currentState = getInitialQuestioningStudioState();
let isPromptEditable = false;
let userEditedPrompt = null;

// AI Workspace State: 'preview' | 'generating' | 'output' | 'editing' | 'error'
let workspaceState = 'preview';
let generatedOutput = '';
let activeGeneratedDesignId = null;
let lastErrorMessage = '';

export function setQuestioningStudioState(newState) {
  currentState = { ...currentState, ...newState };
  syncDifficultyFromBlooms(currentState);
}

export function computeDifficultyFromBlooms(dist = {}) {
  const remember = Math.max(0, parseInt(dist.Remember, 10) || 0);
  const understand = Math.max(0, parseInt(dist.Understand, 10) || 0);
  const apply = Math.max(0, parseInt(dist.Apply, 10) || 0);
  const analyze = Math.max(0, parseInt(dist.Analyze, 10) || 0);
  const evaluate = Math.max(0, parseInt(dist.Evaluate, 10) || 0);
  const create = Math.max(0, parseInt(dist.Create, 10) || 0);

  const easyCount = remember + understand;
  const medCount = apply;
  const chalCount = analyze + evaluate + create;
  const total = easyCount + medCount + chalCount;

  if (total <= 0) {
    return { easy: '0%', medium: '0%', challenging: '0%', easyCount: 0, medCount: 0, chalCount: 0, total: 0 };
  }
  const easyPct = Math.round((easyCount / total) * 100);
  const medPct = Math.round((medCount / total) * 100);
  const chalPct = Math.max(0, 100 - easyPct - medPct);
  return {
    easy: `${easyPct}%`,
    medium: `${medPct}%`,
    challenging: `${chalPct}%`,
    easyCount,
    medCount,
    chalCount,
    total
  };
}

function syncDifficultyFromBlooms(state = currentState) {
  const computed = computeDifficultyFromBlooms(state.bloomsDistribution || {});
  state.difficultyDistribution = {
    easy: computed.easy,
    medium: computed.medium,
    challenging: computed.challenging
  };
  return computed;
}

export function allocateBloomsByPreset(total, presetId) {
  const safeTotal = Math.max(1, parseInt(total, 10) || 10);
  const weightsMap = {
    scaffolded: [0.24, 0.28, 0.24, 0.12, 0.08, 0.04],
    balanced: [0.12, 0.18, 0.25, 0.20, 0.15, 0.10],
    rigor: [0.05, 0.10, 0.20, 0.25, 0.22, 0.18]
  };
  const weights = weightsMap[presetId] || weightsMap.balanced;
  const keys = BLOOM_LEVELS.map(l => l.id);
  const raw = weights.map(w => w * safeTotal);
  const counts = raw.map(v => Math.floor(v));
  let remainder = safeTotal - counts.reduce((a, b) => a + b, 0);
  const order = raw
    .map((v, i) => ({ i, frac: v - Math.floor(v) }))
    .sort((a, b) => b.frac - a.frac);
  for (let k = 0; k < remainder; k++) {
    counts[order[k % order.length].i] += 1;
  }
  const nextDist = {};
  keys.forEach((key, idx) => {
    nextDist[key] = counts[idx];
  });
  return nextDist;
}

function renderBalancePillMarkup(currentDistSum, totalRequested) {
  if (currentDistSum === totalRequested) {
    return `
      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
        <svg class="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
        <span>Balanced (${currentDistSum}/${totalRequested})</span>
      </span>
    `;
  }
  return `
    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
      <svg class="w-3.5 h-3.5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
      <span>Mismatch: ${currentDistSum} of ${totalRequested}</span>
    </span>
    <button type="button" id="q-auto-balance-btn" class="px-2.5 py-1 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-2xs transition-colors cursor-pointer">
      Auto-Balance
    </button>
  `;
}

export function renderQuestioningStudioView() {
  const diffStats = syncDifficultyFromBlooms(currentState);
  const generatedPrompt = userEditedPrompt !== null ? userEditedPrompt : buildQuestioningStudioPrompt(currentState);
  const activeAi = aiService.getActiveProviderStatus();
  
  // Calculate current sum of Bloom's distribution
  const dist = currentState.bloomsDistribution || {};
  const currentDistSum = diffStats.total;
  const totalRequested = parseInt(currentState.numQuestions, 10) || 10;

  return `
    <div class="space-y-6 animate-fade-in pb-12">
      
      <!-- Studio Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div class="flex items-center gap-2.5">
            <span class="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 text-amber-600 dark:text-amber-400">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
            <div>
              <h1 class="pedaia-page-title text-slate-900 dark:text-white">AI Questioning Studio</h1>
              <p class="pedaia-helper text-slate-500 dark:text-slate-400">Precision Question Distribution Builder across Bloom's levels, difficulty, and diagnostic distractors</p>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button id="q-reset-btn" class="px-3.5 py-1.5 pedaia-label text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer">
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Reset Studio</span>
          </button>
        </div>
      </div>

      ${renderTabGuideBanner('questioning')}

      <!-- Main Two-Column Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        
        <!-- ================================================================= -->
        <!-- LEFT PANEL: QUESTION BUILDER (7 Cols)                             -->
        <!-- ================================================================= -->
        <div class="lg:col-span-7 space-y-6">
          
          <!-- Shared Context Form -->
          ${renderGlobalContextForm(currentState, 'q')}

          <!-- Section 2: QUESTION DISTRIBUTION BUILDER -->
          <div class="space-y-5 bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs transition-colors">
            
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-2xs shrink-0">
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <h3 class="pedaia-section-heading text-slate-900 dark:text-white">Question Distribution Builder</h3>
                  <p class="pedaia-helper text-slate-500 dark:text-slate-400">Total count must equal the sum of Bloom's cognitive levels</p>
                </div>
              </div>
              
              <!-- Total Questions Counter Input -->
              <div class="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0">
                <label class="text-xs font-semibold text-slate-700 dark:text-slate-300">Total Count:</label>
                <input type="number" id="q-total-count-input" min="3" max="50" class="w-14 text-xs font-bold text-center p-1 rounded-lg border border-slate-300 dark:border-slate-650 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:border-amber-500 outline-none" value="${totalRequested}">
              </div>
            </div>

            <!-- Bloom's Cognitive Level Distribution Matrix -->
            <div class="space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <label class="pedaia-label text-slate-700 dark:text-slate-300">Bloom's Revised Taxonomy Allocation</label>
                
                <!-- Live Validation Pill -->
                <div id="q-balance-status-wrap" class="flex flex-wrap items-center gap-2">
                  ${renderBalancePillMarkup(currentDistSum, totalRequested)}
                </div>
              </div>

              <!-- 6 Bloom Level Sliders / Numerical Steppers -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4" id="q-blooms-inputs-container">
                ${BLOOM_LEVELS.map(lvl => {
                  const count = dist[lvl.id] !== undefined ? dist[lvl.id] : 1;
                  return `
                    <div class="p-3.5 sm:p-4 rounded-xl border ${lvl.color} bg-slate-50/60 dark:bg-slate-850/60 flex items-center justify-between gap-3 shadow-2xs">
                      <div class="min-w-0">
                        <div class="text-xs font-bold text-slate-900 dark:text-white">${lvl.label}</div>
                        <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${lvl.desc}</div>
                      </div>
                      <div class="flex items-center gap-1.5 shrink-0">
                        <button type="button" class="bloom-dec-btn w-6 h-6 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 flex items-center justify-center text-xs cursor-pointer" data-level="${lvl.id}">
                          -
                        </button>
                        <input type="number" min="0" max="30" class="bloom-count-input w-10 text-xs font-bold text-center p-1 rounded-lg border border-slate-300 dark:border-slate-650 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none" data-level="${lvl.id}" value="${count}">
                        <button type="button" class="bloom-inc-btn w-6 h-6 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 flex items-center justify-center text-xs cursor-pointer" data-level="${lvl.id}">
                          +
                        </button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Difficulty Distribution (Live-Synced from Bloom's Allocation + Quick Presets) -->
            <div class="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label class="pedaia-label block text-slate-700 dark:text-slate-300">Cognitive Difficulty Breakdown</label>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400">Live-computed from Bloom's allocation • Click a preset to redistribute</p>
                </div>
                <div class="flex flex-wrap items-center gap-1.5" id="q-difficulty-presets-bar">
                  <button type="button" data-diff-preset="scaffolded" class="q-diff-preset-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors cursor-pointer" title="Emphasize Remember & Understand foundational mastery">
                    Scaffolded
                  </button>
                  <button type="button" data-diff-preset="balanced" class="q-diff-preset-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-sky-200 dark:border-sky-800/70 bg-sky-50/70 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/50 transition-colors cursor-pointer" title="Balanced progression across recall, application, and analysis">
                    Balanced
                  </button>
                  <button type="button" data-diff-preset="rigor" class="q-diff-preset-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-purple-200 dark:border-purple-800/70 bg-purple-50/70 dark:bg-purple-950/40 text-purple-800 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors cursor-pointer" title="Prioritize Analyze, Evaluate, and Create synthesis">
                    Rigor-Heavy
                  </button>
                </div>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center text-xs">
                <div class="p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/50 dark:bg-emerald-950/30">
                  <span class="block font-bold text-emerald-800 dark:text-emerald-300">Easy / Foundational</span>
                  <span class="text-[10px] text-slate-500 dark:text-slate-400 block">Remember + Understand</span>
                  <span id="q-diff-easy-val" class="text-xs text-slate-700 dark:text-slate-200 font-mono font-semibold mt-0.5 block">${diffStats.easy} (${diffStats.easyCount})</span>
                </div>
                <div class="p-2.5 rounded-xl border border-sky-200 dark:border-sky-800/60 bg-sky-50/50 dark:bg-sky-950/30">
                  <span class="block font-bold text-sky-800 dark:text-sky-300">Grade-Level Intermediate</span>
                  <span class="text-[10px] text-slate-500 dark:text-slate-400 block">Apply</span>
                  <span id="q-diff-medium-val" class="text-xs text-slate-700 dark:text-slate-200 font-mono font-semibold mt-0.5 block">${diffStats.medium} (${diffStats.medCount})</span>
                </div>
                <div class="p-2.5 rounded-xl border border-purple-200 dark:border-purple-800/60 bg-purple-50/50 dark:bg-purple-950/30">
                  <span class="block font-bold text-purple-800 dark:text-purple-300">Challenging / Advanced</span>
                  <span class="text-[10px] text-slate-500 dark:text-slate-400 block">Analyze + Evaluate + Create</span>
                  <span id="q-diff-challenging-val" class="text-xs text-slate-700 dark:text-slate-200 font-mono font-semibold mt-0.5 block">${diffStats.challenging} (${diffStats.chalCount})</span>
                </div>
              </div>
            </div>

            <!-- Question Formats Selection (Chips) -->
            <div>
              <label class="pedaia-label block text-slate-700 dark:text-slate-300 mb-1.5">Question Formats to Include</label>
              <div class="flex flex-wrap gap-1.5" id="q-types-group">
                ${QUESTION_TYPES.map(t => {
                  const isSelected = (currentState.questionTypes || []).includes(t);
                  return `
                    <button type="button" data-val="${t}" class="q-type-chip text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer ${isSelected ? 'bg-amber-600 text-white border-amber-600 font-semibold' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'}">
                      ${isSelected ? '✓ ' : '+ '}${t}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Distractor Quality Specifications -->
            <div>
              <label class="pedaia-label block text-slate-700 dark:text-slate-300 mb-1.5">Distractor Quality Specification</label>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2" id="q-distractor-group">
                ${DISTRACTOR_QUALITIES.map(d => {
                  const isSelected = currentState.distractorQuality === d.id;
                  return `
                    <button type="button" data-val="${d.id}" class="distractor-card p-2.5 text-left rounded-xl border transition-all cursor-pointer ${isSelected ? 'border-amber-600 bg-amber-50/70 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 ring-2 ring-amber-500' : 'border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-850 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-650'}">
                      <div class="text-xs font-bold">${d.label}</div>
                      <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">${d.desc}</div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Accessible Wording & Alternative Response Options (For All Learners) -->
            <div class="p-3.5 rounded-xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/50 space-y-3">
              <div>
                <label class="pedaia-label block text-slate-900 dark:text-white mb-1.5">Wording Clarity & Accessibility Mode</label>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2" id="q-clarity-group">
                  ${WORDING_CLARITY_MODES.map(m => {
                    const isSelected = (currentState.wordingClarity || WORDING_CLARITY_MODES[0].id) === m.id;
                    return `
                      <button type="button" data-val="${m.id}" class="clarity-card p-2.5 text-left rounded-xl border transition-all cursor-pointer ${isSelected ? 'border-amber-600 bg-white dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 ring-1 ring-amber-500' : 'border-slate-200 dark:border-slate-750 bg-white/80 dark:bg-slate-850 text-slate-700 dark:text-slate-200 hover:border-amber-300'}">
                        <div class="text-xs font-bold">${m.label}</div>
                        <div class="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">${m.desc}</div>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>

              <div>
                <label class="pedaia-label block text-slate-900 dark:text-white mb-1.5">Allowed Alternative Response Formats</label>
                <div class="flex flex-wrap gap-1.5" id="q-response-formats-group">
                  ${ALTERNATIVE_RESPONSE_FORMATS.map(fmt => {
                    const selectedList = Array.isArray(currentState.alternativeResponseFormats) ? currentState.alternativeResponseFormats : ['Written / Typed'];
                    const isSelected = selectedList.includes(fmt);
                    return `
                      <button type="button" data-val="${fmt}" class="q-response-chip text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer ${isSelected ? 'bg-amber-600 text-white border-amber-600 font-semibold' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'}">
                        ${isSelected ? '✓ ' : '+ '}${fmt}
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>

            <!-- Rigor Options (Answer Key, Probing Follow-ups, Scaffolds & Enrichment) -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label class="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-750 cursor-pointer">
                <input type="checkbox" id="q-includeAnswerKey" class="rounded text-amber-600 focus:ring-amber-500" ${currentState.includeAnswerKey ? 'checked' : ''}>
                <div>
                  <span class="text-xs font-semibold text-slate-800 dark:text-slate-200 block">Provide Model Answer Key</span>
                  <span class="text-[11px] text-slate-500 dark:text-slate-400">Includes pedagogical rationales</span>
                </div>
              </label>

              <label class="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-750 cursor-pointer">
                <input type="checkbox" id="q-includeFollowUps" class="rounded text-amber-600 focus:ring-amber-500" ${currentState.includeFollowUps ? 'checked' : ''}>
                <div>
                  <span class="text-xs font-semibold text-slate-800 dark:text-slate-200 block">Probing Metacognitive Follow-ups</span>
                  <span class="text-[11px] text-slate-500 dark:text-slate-400">Scripted teacher follow-up questions</span>
                </div>
              </label>

              <label class="flex items-center gap-2 p-2.5 rounded-xl border border-teal-200/80 dark:border-teal-800/60 bg-teal-50/30 dark:bg-teal-950/20 cursor-pointer">
                <input type="checkbox" id="q-includeScaffoldingHints" class="rounded text-teal-600 focus:ring-teal-500" ${currentState.includeScaffoldingHints !== false ? 'checked' : ''}>
                <div>
                  <span class="text-xs font-semibold text-slate-800 dark:text-slate-200 block">Scaffolding Hints & Worked Example</span>
                  <span class="text-[11px] text-slate-500 dark:text-slate-400">Step-by-step starters and sentence frames</span>
                </div>
              </label>

              <label class="flex items-center gap-2 p-2.5 rounded-xl border border-indigo-200/80 dark:border-indigo-800/60 bg-indigo-50/30 dark:bg-indigo-950/20 cursor-pointer">
                <input type="checkbox" id="q-includeEnrichmentPrompts" class="rounded text-indigo-600 focus:ring-indigo-500" ${currentState.includeEnrichmentPrompts !== false ? 'checked' : ''}>
                <div>
                  <span class="text-xs font-semibold text-slate-800 dark:text-slate-200 block">Enrichment & Extension Prompts</span>
                  <span class="text-[11px] text-slate-500 dark:text-slate-400">Open-ended challenges for advanced mastery</span>
                </div>
              </label>
            </div>

            <!-- Additional Requirements -->
            <div>
              <label class="pedaia-label block text-slate-700 dark:text-slate-300 mb-1">Additional Assessment Preferences</label>
              <textarea id="q-additionalRequirements" rows="2" class="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:border-amber-500 outline-none transition-colors" placeholder="e.g. Include word problems with real-world budget constraints, avoid calculator-dependent numbers...">${escapeHtml(currentState.additionalRequirements || '')}</textarea>
            </div>

          </div>

        </div>

        <!-- ================================================================= -->
        <!-- RIGHT PANEL: AI WORKSPACE (5 Distinct States) (5 Cols Sticky)      -->
        <!-- ================================================================= -->
        <div class="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs overflow-hidden flex flex-col transition-colors">
            
            <!-- Panel Header with State Pill -->
            <div class="p-4 bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                ${getWorkspaceStateBadge(workspaceState)}
              </div>
              
              <!-- Tab Switcher (Segmented Capsule with Breathing Room) -->
              <div class="flex items-center p-1 bg-slate-100/90 dark:bg-slate-800/90 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs gap-1">
                ${generatedOutput ? `
                  <button id="q-tab-output-btn" class="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${workspaceState === 'output' || workspaceState === 'editing' ? 'bg-amber-600 text-white shadow-2xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'}">
                    Output
                  </button>
                  <button id="q-tab-preview-btn" class="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${workspaceState === 'preview' ? 'bg-amber-600 text-white shadow-2xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'}">
                    Prompt
                  </button>
                ` : `
                  <button id="q-toggle-edit-prompt-btn" class="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-slate-750 border border-slate-200/80 dark:border-slate-700 rounded-lg shadow-2xs hover:bg-slate-50 transition-all cursor-pointer">
                    ${isPromptEditable ? 'Done Editing' : 'Edit Prompt'}
                  </button>
                  <button id="q-copy-prompt-btn" class="px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 hover:text-amber-900 bg-amber-50 dark:bg-amber-950/60 rounded-lg hover:bg-amber-100 transition-all flex items-center gap-1.5 cursor-pointer">
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <span>Copy</span>
                  </button>
                `}
              </div>
            </div>

            <!-- Workspace Body according to State -->
            ${renderQuestioningWorkspaceBody(workspaceState, generatedPrompt, generatedOutput, activeAi)}

            <!-- Panel Actions Footer -->
            <div class="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 space-y-3 transition-colors">
              
              <!-- Active AI Engine Indicator & Quick Switcher -->
              <div class="flex items-center justify-between text-xs py-1.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80">
                <div class="flex items-center gap-1.5 truncate">
                  <span class="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
                  <span class="text-slate-600 dark:text-slate-300 truncate">AI Engine: <strong>${activeAi.name}</strong> <span class="font-mono text-[11px] text-slate-400">(${activeAi.model})</span> • <span class="text-amber-600 dark:text-amber-400 font-semibold">Ready</span></span>
                </div>
                <button type="button" id="q-switch-ai-engine-btn" class="text-amber-600 dark:text-amber-400 font-semibold hover:underline shrink-0 text-xs cursor-pointer">
                  <span>Switch AI</span>
                </button>
              </div>

              <!-- Main Generation Action Button -->
              <div class="flex items-center gap-2">
                <button id="q-generate-output-btn" class="flex-1 py-3 px-4 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer" ${workspaceState === 'generating' ? 'disabled' : ''}>
                  ${workspaceState === 'generating' ? `
                    <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Synthesizing Question Matrix...</span>
                  ` : `
                    <svg class="w-4 h-4 text-amber-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span>${generatedOutput ? 'Re-Synthesize Questions' : 'Generate Questioning Matrix'}</span>
                  `}
                </button>
              </div>

              <!-- Secondary Actions -->
              <div class="flex flex-wrap items-center gap-2 pt-1">
                <button id="q-save-template-btn" class="flex-1 min-w-[120px] py-2 px-3 text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 rounded-xl font-medium text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
                  <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                  <span>Save to Library</span>
                </button>

                ${activeGeneratedDesignId ? `
                  <button id="q-open-canvas-btn" class="flex-1 min-w-[110px] py-2 px-3 text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 border border-amber-200 dark:border-amber-800/60 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    <span>Full Canvas</span>
                  </button>
                ` : `
                  <button id="q-refresh-prompt-btn" title="Re-compile prompt from form" class="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                `}

                ${generatedOutput ? `
                  <button id="q-create-material-btn" class="w-full py-2 px-3 text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/50 hover:bg-violet-100 dark:hover:bg-violet-900/60 border border-violet-200 dark:border-violet-800/60 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer" title="Turn this question bank into a printable test paper or rubric in AI Output Studio">
                    <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                    </svg>
                    <span>Create Material in Output Studio</span>
                  </button>
                ` : ''}
              </div>

            </div>

          </div>
        </div>

      </div>
    </div>
  `;
}

function getWorkspaceStateBadge(state) {
  switch (state) {
    case 'generating':
      return `
        <span class="ws-state-pill generating">
          <span class="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
          <span>Synthesizing</span>
        </span>
      `;
    case 'output':
      return `
        <span class="ws-state-pill generated-output">
          <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>Question Matrix Generated</span>
        </span>
      `;
    case 'editing':
      return `
        <span class="ws-state-pill editing">
          <span class="w-2 h-2 rounded-full bg-purple-500"></span>
          <span>Editing Matrix</span>
        </span>
      `;
    case 'error':
      return `
        <span class="ws-state-pill error-state">
          <span class="w-2 h-2 rounded-full bg-rose-500"></span>
          <span>Setup Required</span>
        </span>
      `;
    case 'preview':
    default:
      return `
        <span class="ws-state-pill prompt-preview">
          <span class="w-2 h-2 rounded-full bg-amber-500"></span>
          <span>Prompt Preview</span>
        </span>
      `;
  }
}

function renderQuestioningWorkspaceBody(state, prompt, output, activeAi) {
  if (state === 'generating') {
    return `
      <div class="p-8 bg-slate-50 dark:bg-[#0B1120] text-slate-800 dark:text-slate-200 text-center space-y-4 min-h-[420px] flex flex-col items-center justify-center border-t border-slate-200/80 dark:border-slate-800 transition-colors">
        <div class="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400 mx-auto animate-pulse">
          <svg class="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <h4 class="text-sm font-bold text-slate-900 dark:text-white mb-1">Synthesizing Question Matrix...</h4>
          <p class="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">Calibrating ${currentState.numQuestions} items across 6 Bloom cognitive levels and diagnostic distractor rationales</p>
        </div>
        <div class="w-48 bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden mx-auto mt-2">
          <div class="bg-amber-600 dark:bg-amber-500 h-1.5 rounded-full animate-pulse" style="width: 80%"></div>
        </div>
      </div>
    `;
  }

  if (state === 'output') {
    const reading = getInlineReadingAttrs();
    return `
      <div class="flex flex-col">
        <!-- Output Toolbar -->
        <div class="px-4 py-2 bg-slate-100 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-750 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span class="font-semibold text-slate-600 dark:text-slate-300">Generated Assessment Items</span>
          <div class="flex flex-wrap items-center gap-1.5">
            <button id="q-edit-output-btn" class="px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer">
              Edit Markdown
            </button>
            <button id="q-copy-output-btn" class="px-2 py-1 text-xs font-medium text-amber-700 dark:text-amber-400 hover:text-amber-900 rounded hover:bg-amber-50 dark:hover:bg-amber-950/60 transition-colors cursor-pointer">
              Copy
            </button>
            <button id="q-export-output-btn" class="px-2 py-1 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded transition-colors cursor-pointer">
              Export File
            </button>
          </div>
        </div>

        ${renderInlineReadingBar('q')}

        <div id="q-output-prose" class="p-5 sm:p-6 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 max-h-[520px] overflow-y-auto prose-academic leading-relaxed ${reading.classNames}" style="${reading.styleAttr}">
          ${renderMarkdownToHtml(output)}
        </div>
      </div>
    `;
  }

  if (state === 'editing') {
    return `
      <div class="flex flex-col">
        <div class="px-4 py-2 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800 flex items-center justify-between text-xs">
          <span class="font-semibold text-amber-800 dark:text-amber-300">Markdown Editor</span>
          <div class="flex items-center gap-1.5">
            <button id="q-cancel-edit-output-btn" class="px-2 py-1 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white">
              Cancel
            </button>
            <button id="q-save-output-edits-btn" class="px-2.5 py-1 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded">
              Save Edits
            </button>
          </div>
        </div>
        <div class="p-3 bg-slate-50 dark:bg-[#0B1120] border-t border-slate-200/80 dark:border-slate-800 transition-colors">
          <textarea id="q-output-markdown-textarea" class="w-full h-[460px] bg-transparent text-slate-800 dark:text-slate-100 font-mono text-xs border-0 outline-none resize-none leading-relaxed">${escapeHtml(output)}</textarea>
        </div>
      </div>
    `;
  }

  if (state === 'error') {
    return `
      <div class="p-6 bg-white dark:bg-slate-900 text-center min-h-[420px] flex flex-col items-center justify-center space-y-3">
        <div class="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 mx-auto">
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h4 class="text-sm font-bold text-slate-900 dark:text-white">AI Engine Configuration Required</h4>
        <p class="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
          ${lastErrorMessage || `Your current active engine (<strong>${escapeHtml(activeAi.name)}</strong>) requires an active connection. You can switch to free local Ollama or copy the compiled prompt.`}
        </p>
        <div class="flex items-center gap-2 pt-2">
          <button id="q-error-switch-ai-btn" class="px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950 hover:bg-amber-100 rounded-lg">
            Switch AI Engine
          </button>
          <button id="q-error-copy-prompt-btn" class="px-3 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg">
            Copy Prompt
          </button>
        </div>
      </div>
    `;
  }

  // Default: State 1 - Prompt Preview / Review
  return `
    <div class="p-4 bg-slate-50 dark:bg-[#0B1120] border-t border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 font-mono text-[13.5px] leading-relaxed min-h-[420px] max-h-[500px] overflow-y-auto transition-colors">
      ${isPromptEditable ? `
        <textarea id="q-editable-prompt-text" class="w-full h-96 bg-transparent text-slate-900 dark:text-slate-100 font-mono text-[13.5px] border-0 focus:outline-none resize-none leading-relaxed selection:bg-amber-100 dark:selection:bg-amber-900/60">${escapeHtml(prompt)}</textarea>
      ` : `
        <pre class="whitespace-pre-wrap font-mono text-slate-800 dark:text-slate-200 select-all selection:bg-amber-100 dark:selection:bg-amber-900/60">${escapeHtml(prompt)}</pre>
      `}
    </div>
  `;
}

export function setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings) {
  const applyAutoBalance = () => {
    const total = parseInt(currentState.numQuestions, 10) || 10;
    const levels = BLOOM_LEVELS.map(l => l.id);
    const basePerLevel = Math.floor(total / levels.length);
    const remainder = total % levels.length;

    const newDist = {};
    levels.forEach((lvl, i) => {
      newDist[lvl] = basePerLevel + (i < remainder ? 1 : 0);
    });
    currentState.bloomsDistribution = newDist;
    syncDifficultyFromBlooms(currentState);
    container.innerHTML = renderQuestioningStudioView();
    setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);
    showToast(`Balanced ${total} questions evenly across 6 Bloom levels.`, 'success');
  };

  const updateDistributionIndicators = () => {
    const diffStats = syncDifficultyFromBlooms(currentState);
    const totalRequested = parseInt(currentState.numQuestions, 10) || 10;

    const easyEl = container.querySelector('#q-diff-easy-val');
    if (easyEl) easyEl.textContent = `${diffStats.easy} (${diffStats.easyCount})`;
    const medEl = container.querySelector('#q-diff-medium-val');
    if (medEl) medEl.textContent = `${diffStats.medium} (${diffStats.medCount})`;
    const chalEl = container.querySelector('#q-diff-challenging-val');
    if (chalEl) chalEl.textContent = `${diffStats.challenging} (${diffStats.chalCount})`;

    const balanceWrap = container.querySelector('#q-balance-status-wrap');
    if (balanceWrap) {
      balanceWrap.innerHTML = renderBalancePillMarkup(diffStats.total, totalRequested);
      balanceWrap.querySelector('#q-auto-balance-btn')?.addEventListener('click', applyAutoBalance);
    }
  };

  const updatePromptDisplay = () => {
    userEditedPrompt = null;
    updateDistributionIndicators();
    const prompt = buildQuestioningStudioPrompt(currentState);
    const pre = container.querySelector('pre');
    if (pre) pre.textContent = prompt;
    const textarea = container.querySelector('#q-editable-prompt-text');
    if (textarea) textarea.value = prompt;
  };

  setupInlineReadingBarListeners(container, 'q', () => generatedOutput, showToast);

  // Tab buttons: Prompt vs Output
  container.querySelector('#q-tab-preview-btn')?.addEventListener('click', () => {
    workspaceState = 'preview';
    container.innerHTML = renderQuestioningStudioView();
    setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);
  });

  container.querySelector('#q-tab-output-btn')?.addEventListener('click', () => {
    workspaceState = 'output';
    container.innerHTML = renderQuestioningStudioView();
    setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);
  });

  // Edit raw output markdown
  container.querySelector('#q-edit-output-btn')?.addEventListener('click', () => {
    workspaceState = 'editing';
    container.innerHTML = renderQuestioningStudioView();
    setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);
  });

  container.querySelector('#q-cancel-edit-output-btn')?.addEventListener('click', () => {
    workspaceState = 'output';
    container.innerHTML = renderQuestioningStudioView();
    setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);
  });

  container.querySelector('#q-save-output-edits-btn')?.addEventListener('click', () => {
    const textarea = container.querySelector('#q-output-markdown-textarea');
    if (textarea) {
      generatedOutput = textarea.value;
      if (activeGeneratedDesignId) {
        store.updateDesign(activeGeneratedDesignId, {
          output: generatedOutput,
          refinementNote: 'Manual edits saved in questioning studio'
        });
      }
      showToast('Output edits saved successfully!', 'success');
      workspaceState = 'output';
      container.innerHTML = renderQuestioningStudioView();
      setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);
    }
  });

  // Copy output
  container.querySelector('#q-copy-output-btn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(generatedOutput);
      showToast('Questions copied to clipboard!', 'success');
    } catch (e) {
      showToast('Failed to copy output.', 'error');
    }
  });

  // Export output
  container.querySelector('#q-export-output-btn')?.addEventListener('click', () => {
    openUniversalExportModal({
      title: `Questioning Bank: ${currentState.topic || 'Curriculum Assessment'}`,
      markdown: generatedOutput,
      subject: currentState.subject,
      gradeLevel: currentState.gradeLevel,
      showToast
    });
  });

  // Open full Refinement Canvas
  container.querySelector('#q-open-canvas-btn')?.addEventListener('click', () => {
    if (activeGeneratedDesignId) {
      navigateToWorkspace(activeGeneratedDesignId);
    }
  });

  // Create Assessment Material directly in AI Output Studio
  container.querySelector('#q-create-material-btn')?.addEventListener('click', () => {
    const saved = activeGeneratedDesignId ? store.getDesignById?.(activeGeneratedDesignId) : null;
    const designPayload = saved || {
      id: activeGeneratedDesignId,
      title: `Questioning Bank: ${currentState.topic || 'Curriculum Assessment'}`,
      subject: currentState.subject,
      educationalLevel: currentState.educationalLevel,
      gradeLevel: currentState.gradeLevel,
      topic: currentState.topic,
      competency: currentState.competency,
      output: generatedOutput,
      config: JSON.parse(JSON.stringify(currentState))
    };
    preloadDesignIntoOutputStudio(designPayload, {
      categoryId: 'assessment',
      typeId: 'test-paper',
      purpose: 'Printable Test Paper, Answer Key & Cognitive Alignment'
    });
    showToast('Preloaded questioning matrix into AI Output Studio!', 'success');
    navigateToWorkspace('ai-output-studio');
  });

  // Switch Active AI Engine
  container.querySelector('#q-switch-ai-engine-btn')?.addEventListener('click', () => {
    openAiSwitcherModal({
      showToast,
      openSettings,
      onSwitch: () => {
        container.innerHTML = renderQuestioningStudioView();
        setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);
      }
    });
  });

  // Error state buttons
  container.querySelector('#q-error-switch-ai-btn')?.addEventListener('click', () => {
    openAiSwitcherModal({
      showToast,
      openSettings,
      onSwitch: () => {
        workspaceState = 'preview';
        container.innerHTML = renderQuestioningStudioView();
        setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);
      }
    });
  });

  container.querySelector('#q-error-copy-prompt-btn')?.addEventListener('click', async () => {
    const prompt = userEditedPrompt !== null ? userEditedPrompt : buildQuestioningStudioPrompt(currentState);
    try {
      await navigator.clipboard.writeText(prompt);
      showToast('Compiled prompt copied! Paste into any AI model.', 'success');
    } catch (e) {
      showToast('Failed to copy prompt.', 'error');
    }
  });

  // Reset Studio Button
  container.querySelector('#q-reset-btn')?.addEventListener('click', () => {
    if (confirm('Reset the Questioning Studio to default inputs?')) {
      currentState = getInitialQuestioningStudioState();
      workspaceState = 'preview';
      generatedOutput = '';
      activeGeneratedDesignId = null;
      container.innerHTML = renderQuestioningStudioView();
      setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);
      showToast('Questioning Studio reset to defaults.', 'info');
    }
  });

  // Import Source File (Syllabus, Quiz Source, Text, etc.)
  container.querySelector('#q-import-source-btn')?.addEventListener('click', () => {
    openUniversalImportModal({
      showToast,
      onAction: (action, data) => {
        if (action === 'save-to-designs' || action === 'open-workspace') {
          navigateToWorkspace('workspace', data.designId);
        } else {
          if (data.title) currentState.topic = data.title;
          if (data.subject && data.subject !== 'Interdisciplinary') currentState.subject = data.subject;
          if (data.text) {
            currentState.competency = `Questions derived from: ${data.filename || data.title}`;
          }
          container.innerHTML = renderQuestioningStudioView();
          setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);
          showToast(`Loaded "${data.filename || data.title}" into Questioning Studio!`, 'success');
        }
      }
    });
  });

  // Total Question Count Input
  container.querySelector('#q-total-count-input')?.addEventListener('input', (e) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 1) {
      currentState.numQuestions = val;
      updatePromptDisplay();
    }
  });

  container.querySelector('#q-total-count-input')?.addEventListener('change', () => {
    container.innerHTML = renderQuestioningStudioView();
    setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);
  });

  // Auto-Balance Button
  container.querySelector('#q-auto-balance-btn')?.addEventListener('click', applyAutoBalance);

  // Quick Cognitive Difficulty Presets
  container.querySelectorAll('#q-difficulty-presets-bar .q-diff-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const presetId = btn.getAttribute('data-diff-preset');
      const total = parseInt(currentState.numQuestions, 10) || 10;
      currentState.bloomsDistribution = allocateBloomsByPreset(total, presetId);
      syncDifficultyFromBlooms(currentState);
      container.innerHTML = renderQuestioningStudioView();
      setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);
      const label = presetId === 'scaffolded' ? 'Scaffolded' : presetId === 'rigor' ? 'Rigor-Heavy' : 'Balanced';
      showToast(`Applied ${label} cognitive distribution across ${total} questions.`, 'success');
    });
  });

  // Steppers for Bloom Levels (In-place numeric adjustment)
  container.querySelectorAll('#q-blooms-inputs-container .bloom-inc-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const lvl = btn.getAttribute('data-level');
      const cur = parseInt(currentState.bloomsDistribution[lvl], 10) || 0;
      currentState.bloomsDistribution[lvl] = cur + 1;
      const input = container.querySelector(`#q-blooms-inputs-container .bloom-count-input[data-level="${lvl}"]`);
      if (input) input.value = currentState.bloomsDistribution[lvl];
      updatePromptDisplay();
    });
  });

  container.querySelectorAll('#q-blooms-inputs-container .bloom-dec-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const lvl = btn.getAttribute('data-level');
      const cur = parseInt(currentState.bloomsDistribution[lvl], 10) || 0;
      if (cur > 0) {
        currentState.bloomsDistribution[lvl] = cur - 1;
        const input = container.querySelector(`#q-blooms-inputs-container .bloom-count-input[data-level="${lvl}"]`);
        if (input) input.value = currentState.bloomsDistribution[lvl];
        updatePromptDisplay();
      }
    });
  });

  container.querySelectorAll('#q-blooms-inputs-container .bloom-count-input').forEach(input => {
    input.addEventListener('change', (e) => {
      const lvl = e.target.getAttribute('data-level');
      const val = Math.max(0, parseInt(e.target.value, 10) || 0);
      currentState.bloomsDistribution[lvl] = val;
      updatePromptDisplay();
    });
  });

  // Question Types Chips (In-place multi-select)
  container.querySelectorAll('#q-types-group .q-type-chip').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const val = btn.getAttribute('data-val');
      const list = currentState.questionTypes || [];
      if (list.includes(val)) {
        currentState.questionTypes = list.filter(x => x !== val);
      } else {
        currentState.questionTypes = [...list, val];
      }
      const isSelected = (currentState.questionTypes || []).includes(val);
      btn.textContent = `${isSelected ? '✓ ' : '+ '}${val}`;
      btn.className = `q-type-chip text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
        isSelected
          ? 'bg-amber-600 text-white border-amber-600 font-semibold'
          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'
      }`;
      updatePromptDisplay();
    });
  });

  // Distractor Quality Selection (In-place single select)
  container.querySelectorAll('#q-distractor-group .distractor-card').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      currentState.distractorQuality = btn.getAttribute('data-val');
      container.querySelectorAll('#q-distractor-group .distractor-card').forEach(b => {
        const isCurrent = b === btn;
        b.className = `distractor-card p-2.5 text-left rounded-xl border transition-all cursor-pointer ${
          isCurrent
            ? 'border-amber-600 bg-amber-50/70 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 ring-2 ring-amber-500'
            : 'border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-850 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-650'
        }`;
      });
      updatePromptDisplay();
    });
  });

  // Wording Clarity Mode Cards
  container.querySelectorAll('#q-clarity-group .clarity-card').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      currentState.wordingClarity = btn.getAttribute('data-val');
      container.querySelectorAll('#q-clarity-group .clarity-card').forEach(b => {
        const isCurrent = b === btn;
        b.className = `clarity-card p-2.5 text-left rounded-xl border transition-all cursor-pointer ${
          isCurrent
            ? 'border-amber-600 bg-white dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 ring-1 ring-amber-500'
            : 'border-slate-200 dark:border-slate-750 bg-white/80 dark:bg-slate-850 text-slate-700 dark:text-slate-200 hover:border-amber-300'
        }`;
      });
      updatePromptDisplay();
    });
  });

  // Alternative Response Formats Chips
  container.querySelectorAll('#q-response-formats-group .q-response-chip').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const val = btn.getAttribute('data-val');
      const list = Array.isArray(currentState.alternativeResponseFormats) ? currentState.alternativeResponseFormats : ['Written / Typed'];
      if (list.includes(val)) {
        currentState.alternativeResponseFormats = list.length > 1 ? list.filter(x => x !== val) : list;
      } else {
        currentState.alternativeResponseFormats = [...list, val];
      }
      const isSelected = currentState.alternativeResponseFormats.includes(val);
      btn.textContent = `${isSelected ? '✓ ' : '+ '}${val}`;
      btn.className = `q-response-chip text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
        isSelected
          ? 'bg-amber-600 text-white border-amber-600 font-semibold'
          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
      }`;
      updatePromptDisplay();
    });
  });

  // Answer Key, Follow-up, Scaffolding & Enrichment Toggles
  container.querySelector('#q-includeAnswerKey')?.addEventListener('change', (e) => {
    currentState.includeAnswerKey = e.target.checked;
    updatePromptDisplay();
  });

  container.querySelector('#q-includeFollowUps')?.addEventListener('change', (e) => {
    currentState.includeFollowUps = e.target.checked;
    updatePromptDisplay();
  });

  container.querySelector('#q-includeScaffoldingHints')?.addEventListener('change', (e) => {
    currentState.includeScaffoldingHints = e.target.checked;
    updatePromptDisplay();
  });

  container.querySelector('#q-includeEnrichmentPrompts')?.addEventListener('change', (e) => {
    currentState.includeEnrichmentPrompts = e.target.checked;
    updatePromptDisplay();
  });

  // Additional Requirements
  container.querySelector('#q-additionalRequirements')?.addEventListener('input', (e) => {
    currentState.additionalRequirements = e.target.value;
    updatePromptDisplay();
  });

  // Shared Global Context Listeners (Duration buttons, Modality cards, Resource chips, Inputs)
  setupGlobalContextListeners(container, currentState, 'q', updatePromptDisplay);

  // Toggle Edit Prompt
  container.querySelector('#q-toggle-edit-prompt-btn')?.addEventListener('click', () => {
    if (isPromptEditable) {
      const textarea = container.querySelector('#q-editable-prompt-text');
      if (textarea) userEditedPrompt = textarea.value;
      isPromptEditable = false;
    } else {
      isPromptEditable = true;
    }
    container.innerHTML = renderQuestioningStudioView();
    setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);
  });

  // Copy Prompt Button
  container.querySelector('#q-copy-prompt-btn')?.addEventListener('click', async () => {
    const prompt = userEditedPrompt !== null ? userEditedPrompt : buildQuestioningStudioPrompt(currentState);
    try {
      await navigator.clipboard.writeText(prompt);
      showToast('Structured assessment prompt copied to clipboard!', 'success');
    } catch (e) {
      showToast('Failed to copy prompt.', 'error');
    }
  });

  // Save to Prompt Library Button
  container.querySelector('#q-save-template-btn')?.addEventListener('click', () => {
    const prompt = userEditedPrompt !== null ? userEditedPrompt : buildQuestioningStudioPrompt(currentState);
    const name = window.prompt('Enter a title for this assessment template:', `Question Bank: ${currentState.topic || 'Subject Assessment'}`);
    if (name) {
      store.saveTemplate({
        name,
        title: name,
        category: 'Questioning',
        categoryKey: 'questioning',
        description: `Taxonomy question bank for ${currentState.subject} with ${currentState.distractorQuality} distractors.`,
        educationalLevels: currentState.educationalLevel,
        subjectApplicability: currentState.subject,
        previewText: prompt.slice(0, 150) + '...',
        defaultConfig: JSON.parse(JSON.stringify(currentState)),
        promptText: prompt
      });
      showToast('Template saved to Prompt Library!', 'success');
    }
  });

  // Re-compile prompt button
  container.querySelector('#q-refresh-prompt-btn')?.addEventListener('click', () => {
    userEditedPrompt = null;
    updatePromptDisplay();
    showToast('Prompt re-compiled from inputs.', 'info');
  });

  // Generate Output Button
  container.querySelector('#q-generate-output-btn')?.addEventListener('click', async () => {
    // Validate distribution before generation
    const dist = currentState.bloomsDistribution || {};
    const sum = Object.values(dist).reduce((acc, v) => acc + (parseInt(v, 10) || 0), 0);
    const total = parseInt(currentState.numQuestions, 10) || 10;
    if (sum !== total) {
      if (confirm(`Bloom's question distribution (${sum}) does not match requested total (${total}). Would you like to auto-balance the questions across the 6 levels before generating?`)) {
        const levels = BLOOM_LEVELS.map(l => l.id);
        const base = Math.floor(total / levels.length);
        const rem = total % levels.length;
        const newDist = {};
        levels.forEach((l, i) => { newDist[l] = base + (i < rem ? 1 : 0); });
        currentState.bloomsDistribution = newDist;
      }
    }

    const prompt = userEditedPrompt !== null ? userEditedPrompt : buildQuestioningStudioPrompt(currentState);

    // Direct generation with built-in AI synthesis (zero required keys)
    workspaceState = 'generating';
    container.innerHTML = renderQuestioningStudioView();
    setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);

    try {
      const result = await aiService.generate({ prompt });
      generatedOutput = result.output;

      const newDesign = {
        id: 'design-' + Date.now(),
        title: `Question Matrix: ${currentState.topic || 'Assessment Matrix'}`,
        category: 'questioning',
        categoryLabel: 'Questioning Studio',
        subject: currentState.subject,
        educationalLevel: currentState.educationalLevel,
        gradeLevel: currentState.gradeLevel,
        topic: currentState.topic,
        competency: currentState.competency,
        duration: currentState.duration,
        modality: currentState.modality,
        config: JSON.parse(JSON.stringify(currentState)),
        output: result.output,
        status: 'Output Generated',
        reviewScore: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      store.saveDesign(newDesign);
      activeGeneratedDesignId = newDesign.id;
      workspaceState = 'output';
      showToast('Questioning matrix synthesized successfully!', 'success');
      container.innerHTML = renderQuestioningStudioView();
      setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);
    } catch (err) {
      workspaceState = 'error';
      lastErrorMessage = err.message || 'Generation failed.';
      showToast(lastErrorMessage, 'error');
      container.innerHTML = renderQuestioningStudioView();
      setupQuestioningStudioListeners(container, navigateToWorkspace, showToast, openSettings);
    }
  });
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
