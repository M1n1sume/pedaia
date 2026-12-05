// PEDAIA Universal & Inclusive Instructional Design Engine
// Supports ALL learners: students with disabilities/additional learning needs AND
// students without diagnosed disabilities who have diverse preferences, academic levels, and paces.
// Grounded in Universal Design for Learning (UDL) without medical diagnosis or student labeling.

export const ADDITIONAL_LEARNING_NEEDS = [
  {
    id: 'adhd-executive',
    label: 'Attention & Executive Function (e.g., ADHD)',
    shortLabel: 'Attention & Executive Function',
    icon: '⏱️',
    desc: 'Micro-chunked tasks, step-by-step checklists, visual timers, movement/focus breaks, and clear transitions.',
    promptDirective: 'Break instruction into 10-15 minute focus sprints with explicit transition warnings, brief movement or reset cues, and a student-facing step-by-step checklist with estimated minutes per step.',
    verifyTerms: ['checklist', 'minute', 'min', 'chunk', 'break', 'transition', 'timer', 'step 1', 'sprint', 'focus']
  },
  {
    id: 'dyslexia-reading',
    label: 'Reading Accessibility & Decoding (e.g., Dyslexia)',
    shortLabel: 'Reading Accessibility',
    icon: '📖',
    desc: 'Plain-language directions, short bulleted sentences, bold key terms, pre-taught vocabulary, and audio/visual pairing.',
    promptDirective: 'Use clear, plain-language instructions with short sentences, bolded action verbs, pre-taught key vocabulary with everyday examples, and audio/read-aloud or visual pairing for dense text.',
    verifyTerms: ['vocabulary', 'glossary', 'plain', 'read-aloud', 'audio', 'key term', 'simplified', 'visual', 'bold']
  },
  {
    id: 'dyscalculia-math',
    label: 'Mathematical Processing & Visuals (e.g., Dyscalculia)',
    shortLabel: 'Math Visual Scaffolds',
    icon: '📐',
    desc: 'Concrete-Representational-Abstract (CRA) steps, color-coded worked examples, visual math models, and formula reference cards.',
    promptDirective: 'Provide step-by-step worked examples using Concrete-Representational-Abstract (CRA) progression, visual representations (number lines, bar/area models, diagrams), reference formula guides, and untimed conceptual practice alternatives.',
    verifyTerms: ['worked example', 'step-by-step', 'concrete', 'visual', 'number line', 'model', 'reference', 'formula', 'diagram']
  },
  {
    id: 'dysgraphia-writing',
    label: 'Written Expression & Low-Handwriting (e.g., Dysgraphia)',
    shortLabel: 'Flexible Written Expression',
    icon: '🎙️',
    desc: 'Reduced handwriting load, word banks, sentence frames, typing/speech-to-text, oral/visual alternatives, and content-focused rubrics.',
    promptDirective: 'Reduce handwriting barriers by offering sentence frames, word banks, graphic organizers, digital typing or speech-to-text options, oral/visual response alternatives, and rubric criteria that evaluate conceptual mastery separately from handwriting mechanics.',
    verifyTerms: ['word bank', 'sentence frame', 'oral', 'audio', 'speech-to-text', 'typing', 'choice', 'alternative', 'graphic organizer', 'diagram']
  },
  {
    id: 'asd-sensory',
    label: 'Predictability, Sensory & Communication (e.g., Autism/ASD)',
    shortLabel: 'Predictability & Sensory',
    icon: '🧭',
    desc: 'Literal unambiguous instructions, predictable visual agendas, advance transition cues, sensory/quiet options, and structured roles.',
    promptDirective: 'Use literal, unambiguous instructions free of confusing idioms; include a predictable visual lesson agenda with advance transition warnings, sensory/quiet workspace options, explicit "what finished looks like" exemplars, and structured solo or clearly scripted peer roles.',
    verifyTerms: ['agenda', 'schedule', 'transition', 'quiet', 'sensory', 'literal', 'explicit', 'role', 'individual', 'predictable', 'exemplar']
  },
  {
    id: 'other-diverse',
    label: 'Multilingual, Sensory, Mobility & Other Needs',
    shortLabel: 'Multilingual & Diverse Needs',
    icon: '🌍',
    desc: 'Bilingual/multilingual vocabulary bridges, captioned/visual cues, accessible physical participation, and flexible cultural entry points.',
    promptDirective: 'Incorporate culturally responsive examples, multilingual/ELL vocabulary bridges and cognates, captioned media or visual signaling, and accessible physical/digital participation options so every learner can engage equitably.',
    verifyTerms: ['multilingual', 'bilingual', 'caption', 'accessible', 'cultural', 'visual cue', 'flexible', 'accommodat']
  }
];

export const LEARNING_PREFERENCES = [
  {
    id: 'visual-diagrams',
    label: 'Visual Representations & Diagrams',
    icon: '🗺️',
    desc: 'Concept maps, flowcharts, color-coded charts, illustrations, and spatial organizers.',
    promptDirective: 'Pair core ideas with visual representations (concept maps, flowcharts, annotated diagrams, or graphic organizers).',
    verifyTerms: ['diagram', 'visual', 'chart', 'map', 'graphic organizer', 'illustrat', 'flowchart']
  },
  {
    id: 'written-reading',
    label: 'Written Explanations & Reading',
    icon: '📝',
    desc: 'Structured reading guides, annotated summaries, and clear text explanations.',
    promptDirective: 'Provide well-structured written explanations, key takeaways, and guided reading prompts with clear headings.',
    verifyTerms: ['summary', 'reading', 'explanation', 'guide', 'text', 'notes']
  },
  {
    id: 'audio-verbal',
    label: 'Audio & Verbal Explanations',
    icon: '🔊',
    desc: 'Read-aloud scripts, verbal think-alouds, podcast/audio options, and structured discussions.',
    promptDirective: 'Include teacher think-aloud scripts, audio/read-aloud cues, and structured verbal processing or recorded audio explanation options.',
    verifyTerms: ['audio', 'verbal', 'read-aloud', 'think-aloud', 'oral', 'discuss', 'speak', 'listen']
  },
  {
    id: 'hands-on',
    label: 'Hands-On & Experiential',
    icon: '🧪',
    desc: 'Manipulatives, simulations, physical models, labs, and kinesthetic practice.',
    promptDirective: 'Integrate tactile, hands-on, or experiential practice using manipulatives, physical demonstrations, or interactive simulations.',
    verifyTerms: ['hands-on', 'manipulative', 'model', 'simulation', 'experiment', 'tactile', 'kinesthetic', 'demonstrat']
  },
  {
    id: 'interactive-collab',
    label: 'Interactive & Collaborative',
    icon: '🤝',
    desc: 'Structured partner dialogue, cooperative roles, peer coaching, and active games.',
    promptDirective: 'Include interactive and collaborative learning routines with defined roles and equitable participation protocols.',
    verifyTerms: ['collaborat', 'partner', 'pair', 'group', 'peer', 'team', 'interactive']
  },
  {
    id: 'independent-self-paced',
    label: 'Independent & Self-Paced',
    icon: '🧭',
    desc: 'Self-guided pathways, autonomy milestones, quiet solo workspace, and self-checks.',
    promptDirective: 'Offer an independent, self-paced learning pathway with self-check milestones and optional quiet solo work.',
    verifyTerms: ['independent', 'self-paced', 'autonomous', 'self-check', 'solo', 'individual', 'milestone']
  }
];

export const ACADEMIC_LEVEL_SUPPORTS = [
  {
    id: 'scaffolding-guided',
    label: 'Scaffolding & Guided Practice',
    icon: '🪜',
    desc: 'Worked examples, gradual release (I Do / We Do / You Do), and guided hints.',
    promptDirective: 'Include explicit scaffolding, worked examples, and guided practice checkpoints before independent work.',
    verifyTerms: ['scaffold', 'guided', 'worked example', 'modeling', 'we do', 'checkpoint']
  },
  {
    id: 'remedial-reinforcement',
    label: 'Remedial & Reinforcement',
    icon: '🔁',
    desc: 'Prerequisite refreshers, foundational review loops, and low-stakes mastery practice.',
    promptDirective: 'Include a targeted prerequisite review / reinforcement pathway for learners building foundational readiness without lowering core goals.',
    verifyTerms: ['reinforcement', 'remedial', 'foundational', 'prerequisite', 'review', 'tier 1', 'targeted support']
  },
  {
    id: 'enrichment-extension',
    label: 'Enrichment & Extension',
    icon: '🚀',
    desc: 'Open-ended inquiry extensions, real-world synthesis challenges, and advanced depth.',
    promptDirective: 'Include meaningful enrichment and extension challenges (real-world synthesis, open inquiry, or interdisciplinary transfer) for learners ready to go deeper.',
    verifyTerms: ['enrichment', 'extension', 'advanced', 'challenge', 'tier 3', 'beyond', 'synthesis']
  },
  {
    id: 'flexible-pacing',
    label: 'Flexible Progression & Pacing',
    icon: '⏳',
    desc: 'Must-Do / Should-Do / Aspire-To-Do progression with buffer time for varied speeds.',
    promptDirective: 'Structure tasks with flexible pacing (e.g., Core Must-Do, Practice Should-Do, Extension Aspire-To-Do) so fast and deliberate learners stay meaningfully engaged.',
    verifyTerms: ['pacing', 'must-do', 'flexible', 'buffer', 'checkpoint', 'self-paced', 'progression']
  },
  {
    id: 'multi-complexity',
    label: 'Multiple Complexity Levels',
    icon: '🎚️',
    desc: 'Parallel entry points (Foundational, Grade-Level Core, Extended) aligned to one shared goal.',
    promptDirective: 'Provide parallel multi-level complexity entry points (Foundational, Core, Extended) unified by one common essential learning objective.',
    verifyTerms: ['foundational', 'core', 'extended', 'tier', 'complexity', 'pathway', 'level']
  }
];

export const UDL_ENGAGEMENT_OPTIONS = [
  { id: 'student-choice', label: 'Student Choice & Autonomy', desc: 'Choice of topics, examples, or order of tasks' },
  { id: 'interest-relevance', label: 'Real-World & Interest Hooks', desc: 'Connects concepts to diverse student interests and daily life' },
  { id: 'flexible-grouping', label: 'Flexible Grouping (Solo / Pair / Team)', desc: 'Students can collaborate or work independently without penalty' },
  { id: 'self-regulation', label: 'Goal-Setting & Self-Check Milestones', desc: 'Confidence checks, reflection prompts, and movement/reset breaks' }
];

export const UDL_REPRESENTATION_OPTIONS = [
  { id: 'multi-modal-media', label: 'Multi-Modal (Text + Visual + Audio/Demo)', desc: 'Presents core concepts through at least 2–3 complementary modalities' },
  { id: 'simplified-expanded', label: 'Simplified + Expanded Explanations', desc: 'Offers both plain-language essentials and deeper academic elaboration' },
  { id: 'visual-organizers', label: 'Visual Organizers & Structured Layout', desc: 'Concept maps, tables, chunked headings, and highlighted key terms' },
  { id: 'vocabulary-examples', label: 'Pre-Taught Vocabulary & Worked Examples', desc: 'Defines key terms upfront with concrete examples and non-examples' }
];

export const UDL_EXPRESSION_OPTIONS = [
  { id: 'choice-board-demos', label: 'Multi-Modal Choice Board (Written/Oral/Visual/Digital)', desc: 'Learners demonstrate mastery through their strongest expression format' },
  { id: 'alternative-assessments', label: 'Alternative & Authentic Assessments', desc: 'Practical demos, models, oral explanations, or visual portfolios' },
  { id: 'scaffolded-response', label: 'Flexible Response Tools (Frames / Organizers / Audio)', desc: 'Sentence starters, graphic organizers, speech-to-text, or checklists' },
  { id: 'equitable-rubric', label: 'Concept-Focused Equitable Rubrics', desc: 'Evaluates mastery of standards fairly across all response formats' }
];

export const COMPLEXITY_OPTIONS = [
  { id: 'foundational', label: 'Foundational & Accessible', desc: 'High scaffolding, concrete examples, step-by-step clarity' },
  { id: 'balanced', label: 'Grade-Level Core (Balanced)', desc: 'Standard grade expectations with built-in UDL flexibility' },
  { id: 'multi-level', label: 'Multi-Level (Tiered for All Paces)', desc: 'Foundational + Core + Enrichment pathways in one design' },
  { id: 'enriched', label: 'Enriched & Extended Rigor', desc: 'Higher-order synthesis, open inquiry, and advanced transfer' }
];

export const PACING_OPTIONS = [
  { id: 'flexible-chunked', label: 'Chunked Sprints & Flexible Buffer (10–15m)', desc: 'Short active blocks with transition cues and Must-Do/Aspire-To tiers' },
  { id: 'standard', label: 'Standard Balanced Pacing', desc: 'Steady phase progression aligned to allocated class duration' },
  { id: 'self-paced', label: 'Self-Paced / Station Progression', desc: 'Learners advance through milestones at their own rhythm' },
  { id: 'accelerated', label: 'Compact / Accelerated Flow', desc: 'Tight timing with rapid formative checks and extension tasks' }
];

export const EXPLANATION_DEPTH_OPTIONS = [
  { id: 'simplified', label: 'Simplified & Plain Language', desc: 'Short clear sentences, minimal jargon, concrete everyday examples' },
  { id: 'dual-simplified-expanded', label: 'Dual: Simplified + Expanded', desc: 'Provides both an accessible plain-language core and deeper academic detail' },
  { id: 'standard', label: 'Standard Academic', desc: 'Clear grade-appropriate discipline terminology and explanations' },
  { id: 'expanded', label: 'Expanded & Deep Analysis', desc: 'Comprehensive theoretical nuances, cross-links, and scholarly extensions' }
];

// One-click classroom presets (Strictly instructional support combinations — NEVER student diagnostic labels)
export const INCLUSIVE_QUICK_PRESETS = [
  {
    id: 'universal-all',
    name: 'Universal Inclusive Classroom (All Learners)',
    icon: '🌈',
    badge: 'Recommended',
    desc: 'Balances visual, verbal, and hands-on modalities, flexible pacing, scaffolding + enrichment, and student choice for every learner.',
    config: {
      enabled: true,
      learningNeeds: [],
      learningPreferences: ['visual-diagrams', 'written-reading', 'audio-verbal', 'hands-on', 'interactive-collab'],
      academicSupports: ['scaffolding-guided', 'enrichment-extension', 'flexible-pacing'],
      udlEngagement: ['student-choice', 'interest-relevance', 'flexible-grouping'],
      udlRepresentation: ['multi-modal-media', 'visual-organizers', 'vocabulary-examples'],
      udlExpression: ['choice-board-demos', 'equitable-rubric'],
      complexityLevel: 'multi-level',
      pacingStyle: 'flexible-chunked',
      explanationDepth: 'dual-simplified-expanded'
    }
  },
  {
    id: 'mixed-readiness-pace',
    name: 'Mixed Readiness & Diverse Paces',
    icon: '🎚️',
    badge: 'All Levels',
    desc: 'Designed for heterogeneous classes needing remedial reinforcement, grade-level mastery, and advanced enrichment simultaneously.',
    config: {
      enabled: true,
      learningNeeds: [],
      learningPreferences: ['visual-diagrams', 'hands-on', 'independent-self-paced'],
      academicSupports: ['scaffolding-guided', 'remedial-reinforcement', 'enrichment-extension', 'flexible-pacing', 'multi-complexity'],
      udlEngagement: ['student-choice', 'self-regulation'],
      udlRepresentation: ['simplified-expanded', 'vocabulary-examples'],
      udlExpression: ['choice-board-demos', 'equitable-rubric'],
      complexityLevel: 'multi-level',
      pacingStyle: 'self-paced',
      explanationDepth: 'dual-simplified-expanded'
    }
  },
  {
    id: 'focus-executive',
    name: 'Focus, Pacing & Executive Function',
    icon: '⏱️',
    badge: 'ADHD & All',
    desc: 'Adds 10–15 min active sprints, movement/transition cues, step-by-step student checklists, and clear visual focus anchors.',
    config: {
      enabled: true,
      learningNeeds: ['adhd-executive'],
      learningPreferences: ['visual-diagrams', 'hands-on', 'interactive-collab'],
      academicSupports: ['scaffolding-guided', 'flexible-pacing'],
      udlEngagement: ['student-choice', 'interest-relevance', 'self-regulation'],
      udlRepresentation: ['multi-modal-media', 'visual-organizers'],
      udlExpression: ['choice-board-demos', 'scaffolded-response'],
      complexityLevel: 'balanced',
      pacingStyle: 'flexible-chunked',
      explanationDepth: 'simplified'
    }
  },
  {
    id: 'reading-access',
    name: 'Reading Clarity & Multi-Modal Access',
    icon: '📖',
    badge: 'Dyslexia & ELL',
    desc: 'Plain-language directions, pre-taught visual vocabulary, read-aloud audio cues, and accessible spacious reading layouts.',
    config: {
      enabled: true,
      learningNeeds: ['dyslexia-reading', 'other-diverse'],
      learningPreferences: ['visual-diagrams', 'audio-verbal', 'written-reading'],
      academicSupports: ['scaffolding-guided', 'remedial-reinforcement'],
      udlEngagement: ['interest-relevance', 'flexible-grouping'],
      udlRepresentation: ['multi-modal-media', 'simplified-expanded', 'vocabulary-examples'],
      udlExpression: ['choice-board-demos', 'scaffolded-response'],
      complexityLevel: 'balanced',
      pacingStyle: 'flexible-chunked',
      explanationDepth: 'dual-simplified-expanded'
    }
  },
  {
    id: 'math-visual-cra',
    name: 'Step-by-Step Math & Visual Models',
    icon: '📐',
    badge: 'Dyscalculia & STEM',
    desc: 'Concrete-Representational-Abstract progression, worked examples, visual math models, and reference formula guides.',
    config: {
      enabled: true,
      learningNeeds: ['dyscalculia-math'],
      learningPreferences: ['visual-diagrams', 'hands-on', 'independent-self-paced'],
      academicSupports: ['scaffolding-guided', 'remedial-reinforcement', 'flexible-pacing'],
      udlEngagement: ['self-regulation', 'interest-relevance'],
      udlRepresentation: ['multi-modal-media', 'visual-organizers', 'vocabulary-examples'],
      udlExpression: ['alternative-assessments', 'scaffolded-response', 'equitable-rubric'],
      complexityLevel: 'multi-level',
      pacingStyle: 'flexible-chunked',
      explanationDepth: 'dual-simplified-expanded'
    }
  },
  {
    id: 'flexible-expression',
    name: 'Low-Writing & Flexible Expression',
    icon: '🎙️',
    badge: 'Dysgraphia & UDL',
    desc: 'Reduces handwriting barriers with oral, visual, digital, and hands-on demonstrations, word banks, and content-focused rubrics.',
    config: {
      enabled: true,
      learningNeeds: ['dysgraphia-writing'],
      learningPreferences: ['audio-verbal', 'visual-diagrams', 'hands-on'],
      academicSupports: ['scaffolding-guided', 'flexible-pacing'],
      udlEngagement: ['student-choice', 'flexible-grouping'],
      udlRepresentation: ['visual-organizers', 'vocabulary-examples'],
      udlExpression: ['choice-board-demos', 'alternative-assessments', 'scaffolded-response', 'equitable-rubric'],
      complexityLevel: 'balanced',
      pacingStyle: 'flexible-chunked',
      explanationDepth: 'standard'
    }
  },
  {
    id: 'predictable-sensory',
    name: 'Predictable Structure & Sensory-Aware',
    icon: '🧭',
    badge: 'Autism & Calm Flow',
    desc: 'Explicit literal directions, visual agendas, advance transition warnings, quiet/solo options, and clearly scripted roles.',
    config: {
      enabled: true,
      learningNeeds: ['asd-sensory'],
      learningPreferences: ['visual-diagrams', 'written-reading', 'independent-self-paced'],
      academicSupports: ['scaffolding-guided', 'flexible-pacing'],
      udlEngagement: ['flexible-grouping', 'self-regulation'],
      udlRepresentation: ['visual-organizers', 'vocabulary-examples'],
      udlExpression: ['choice-board-demos', 'scaffolded-response'],
      complexityLevel: 'balanced',
      pacingStyle: 'flexible-chunked',
      explanationDepth: 'simplified'
    }
  }
];

export function createDefaultInclusiveConfig(overrides = {}) {
  return {
    enabled: false,
    isExpanded: false,
    presetId: '',
    learningNeeds: [],
    learningPreferences: [],
    academicSupports: [],
    udlEngagement: [],
    udlRepresentation: [],
    udlExpression: [],
    complexityLevel: 'balanced',
    pacingStyle: 'standard',
    explanationDepth: 'standard',
    customRequirements: '',
    ...overrides
  };
}

export function normalizeInclusiveConfig(cfg) {
  const base = createDefaultInclusiveConfig();
  if (!cfg || typeof cfg !== 'object') return base;
  return {
    ...base,
    ...cfg,
    learningNeeds: Array.isArray(cfg.learningNeeds) ? [...cfg.learningNeeds] : [],
    learningPreferences: Array.isArray(cfg.learningPreferences) ? [...cfg.learningPreferences] : [],
    academicSupports: Array.isArray(cfg.academicSupports) ? [...cfg.academicSupports] : [],
    udlEngagement: Array.isArray(cfg.udlEngagement) ? [...cfg.udlEngagement] : [],
    udlRepresentation: Array.isArray(cfg.udlRepresentation) ? [...cfg.udlRepresentation] : [],
    udlExpression: Array.isArray(cfg.udlExpression) ? [...cfg.udlExpression] : [],
    complexityLevel: cfg.complexityLevel || 'balanced',
    pacingStyle: cfg.pacingStyle || 'standard',
    explanationDepth: cfg.explanationDepth || 'standard',
    customRequirements: cfg.customRequirements || ''
  };
}

export function hasActiveInclusiveConfig(cfg) {
  if (!cfg || typeof cfg !== 'object') return false;
  return Boolean(
    (cfg.learningNeeds && cfg.learningNeeds.length > 0) ||
    (cfg.learningPreferences && cfg.learningPreferences.length > 0) ||
    (cfg.academicSupports && cfg.academicSupports.length > 0) ||
    (cfg.udlEngagement && cfg.udlEngagement.length > 0) ||
    (cfg.udlRepresentation && cfg.udlRepresentation.length > 0) ||
    (cfg.udlExpression && cfg.udlExpression.length > 0) ||
    (cfg.complexityLevel && cfg.complexityLevel !== 'balanced') ||
    (cfg.pacingStyle && cfg.pacingStyle !== 'standard') ||
    (cfg.explanationDepth && cfg.explanationDepth !== 'standard') ||
    (cfg.customRequirements && cfg.customRequirements.trim().length > 0)
  );
}

export function countSelectedInclusiveItems(cfg) {
  if (!cfg) return 0;
  let total = 0;
  total += (cfg.learningNeeds || []).length;
  total += (cfg.learningPreferences || []).length;
  total += (cfg.academicSupports || []).length;
  total += (cfg.udlEngagement || []).length;
  total += (cfg.udlRepresentation || []).length;
  total += (cfg.udlExpression || []).length;
  if (cfg.complexityLevel && cfg.complexityLevel !== 'balanced') total += 1;
  if (cfg.pacingStyle && cfg.pacingStyle !== 'standard') total += 1;
  if (cfg.explanationDepth && cfg.explanationDepth !== 'standard') total += 1;
  if (cfg.customRequirements && cfg.customRequirements.trim()) total += 1;
  return total;
}

export function summarizeInclusiveConfig(cfg) {
  const c = normalizeInclusiveConfig(cfg);
  const tags = [];
  c.learningNeeds.forEach(id => {
    const item = ADDITIONAL_LEARNING_NEEDS.find(x => x.id === id);
    if (item) tags.push(`${item.icon} ${item.shortLabel}`);
  });
  c.learningPreferences.forEach(id => {
    const item = LEARNING_PREFERENCES.find(x => x.id === id);
    if (item) tags.push(`${item.icon} ${item.label}`);
  });
  c.academicSupports.forEach(id => {
    const item = ACADEMIC_LEVEL_SUPPORTS.find(x => x.id === id);
    if (item) tags.push(`${item.icon} ${item.label}`);
  });
  if (c.complexityLevel !== 'balanced') {
    const item = COMPLEXITY_OPTIONS.find(x => x.id === c.complexityLevel);
    if (item) tags.push(`🎚️ ${item.label}`);
  }
  if (c.pacingStyle !== 'standard') {
    const item = PACING_OPTIONS.find(x => x.id === c.pacingStyle);
    if (item) tags.push(`⏳ ${item.label}`);
  }
  if (c.explanationDepth !== 'standard') {
    const item = EXPLANATION_DEPTH_OPTIONS.find(x => x.id === c.explanationDepth);
    if (item) tags.push(`📝 ${item.label}`);
  }
  return tags;
}

/**
 * Compiles the structured Inclusive & UDL prompt block shared across all PEDAIA studios.
 * Returns empty string if no inclusive options are selected, keeping prompts clean when unused.
 */
export function buildInclusivePromptSection(rawConfig) {
  const cfg = normalizeInclusiveConfig(rawConfig);
  if (!hasActiveInclusiveConfig(cfg)) return '';

  const lines = [
    '[INCLUSIVE LEARNING & UDL DESIGN SPECIFICATIONS]',
    '- Core Inclusive Philosophy: Integrate Universal Design for Learning from the start so ALL learners (with and without diagnosed disabilities, across diverse preferences, academic levels, and paces) can access, participate, and demonstrate mastery equitably. Use asset-based, non-labeling instructional language.'
  ];

  if (cfg.learningNeeds.length > 0) {
    const items = cfg.learningNeeds
      .map(id => ADDITIONAL_LEARNING_NEEDS.find(x => x.id === id))
      .filter(Boolean);
    lines.push(`- Additional Learning Needs Supported (${items.map(i => i.id).join(', ')}): ${items.map(i => i.label).join('; ')}`);
    items.forEach(item => {
      lines.push(`  * [${item.shortLabel}]: ${item.promptDirective}`);
    });
  }

  if (cfg.learningPreferences.length > 0) {
    const items = cfg.learningPreferences
      .map(id => LEARNING_PREFERENCES.find(x => x.id === id))
      .filter(Boolean);
    lines.push(`- Learning Preferences & Modalities (${items.map(i => i.id).join(', ')}): ${items.map(i => i.label).join('; ')}`);
    items.forEach(item => {
      lines.push(`  * ${item.promptDirective}`);
    });
  }

  if (cfg.academicSupports.length > 0) {
    const items = cfg.academicSupports
      .map(id => ACADEMIC_LEVEL_SUPPORTS.find(x => x.id === id))
      .filter(Boolean);
    lines.push(`- Academic Levels & Progression (${items.map(i => i.id).join(', ')}): ${items.map(i => i.label).join('; ')}`);
    items.forEach(item => {
      lines.push(`  * ${item.promptDirective}`);
    });
  }

  if (cfg.udlEngagement.length > 0) {
    const labels = cfg.udlEngagement.map(id => UDL_ENGAGEMENT_OPTIONS.find(x => x.id === id)?.label || id);
    lines.push(`- UDL Multiple Means of Engagement: ${labels.join('; ')}`);
  }
  if (cfg.udlRepresentation.length > 0) {
    const labels = cfg.udlRepresentation.map(id => UDL_REPRESENTATION_OPTIONS.find(x => x.id === id)?.label || id);
    lines.push(`- UDL Multiple Means of Representation: ${labels.join('; ')}`);
  }
  if (cfg.udlExpression.length > 0) {
    const labels = cfg.udlExpression.map(id => UDL_EXPRESSION_OPTIONS.find(x => x.id === id)?.label || id);
    lines.push(`- UDL Multiple Means of Action & Expression: ${labels.join('; ')}`);
  }

  const complexityObj = COMPLEXITY_OPTIONS.find(x => x.id === cfg.complexityLevel);
  const pacingObj = PACING_OPTIONS.find(x => x.id === cfg.pacingStyle);
  const depthObj = EXPLANATION_DEPTH_OPTIONS.find(x => x.id === cfg.explanationDepth);

  if (cfg.complexityLevel !== 'balanced' && complexityObj) {
    lines.push(`- Instructional Complexity Level: ${complexityObj.label} (${cfg.complexityLevel}) — ${complexityObj.desc}`);
  }
  if (cfg.pacingStyle !== 'standard' && pacingObj) {
    lines.push(`- Pacing & Progression Style: ${pacingObj.label} (${cfg.pacingStyle}) — ${pacingObj.desc}`);
  }
  if (cfg.explanationDepth !== 'standard' && depthObj) {
    lines.push(`- Explanation Depth & Readability: ${depthObj.label} (${cfg.explanationDepth}) — ${depthObj.desc}`);
  }
  if (cfg.customRequirements && cfg.customRequirements.trim()) {
    lines.push(`- Custom Inclusive Classroom Requirements: ${cfg.customRequirements.trim()}`);
  }

  return lines.join('\n');
}

/**
 * Extracts structured inclusive flags back out of a compiled prompt so the built-in
 * offline synthesis engine honors every educator selection with parity.
 */
export function parseInclusiveDirectivesFromPrompt(prompt = '') {
  const p = String(prompt || '');
  const lower = p.toLowerCase();

  const extractIds = (regex) => {
    const m = p.match(regex);
    if (!m || !m[1]) return [];
    return m[1].split(',').map(s => s.trim()).filter(Boolean);
  };

  const learningNeeds = extractIds(/Additional Learning Needs Supported\s*\(([^)]+)\)/i);
  const learningPreferences = extractIds(/Learning Preferences & Modalities\s*\(([^)]+)\)/i);
  const academicSupports = extractIds(/Academic Levels & Progression\s*\(([^)]+)\)/i);

  // Also detect organic keyword signals from free-text learnerProfile / requirements
  const hasNeed = (id, fallbackRegex) => learningNeeds.includes(id) || (fallbackRegex && fallbackRegex.test(lower));
  const hasPref = (id, fallbackRegex) => learningPreferences.includes(id) || (fallbackRegex && fallbackRegex.test(lower));
  const hasAcad = (id, fallbackRegex) => academicSupports.includes(id) || (fallbackRegex && fallbackRegex.test(lower));

  const customReqMatch = p.match(/Custom Inclusive Classroom Requirements:\s*(.+)/i);
  const complexityMatch = p.match(/Instructional Complexity Level:[^(]*\(([^)]+)\)/i);
  const pacingMatch = p.match(/Pacing & Progression Style:[^(]*\(([^)]+)\)/i);
  const depthMatch = p.match(/Explanation Depth & Readability:[^(]*\(([^)]+)\)/i);

  const udlEngMatch = p.match(/UDL Multiple Means of Engagement:\s*(.+)/i);
  const udlRepMatch = p.match(/UDL Multiple Means of Representation:\s*(.+)/i);
  const udlExpMatch = p.match(/UDL Multiple Means of Action & Expression:\s*(.+)/i);

  const hasSection = p.includes('[INCLUSIVE LEARNING & UDL DESIGN SPECIFICATIONS]');

  return {
    hasInclusiveSpecs: hasSection || learningNeeds.length > 0 || learningPreferences.length > 0 || academicSupports.length > 0,
    learningNeeds,
    learningPreferences,
    academicSupports,
    adhdExecutive: hasNeed('adhd-executive', /\b(adhd|executive function|attention sprint|chunked checklist)\b/i),
    dyslexiaReading: hasNeed('dyslexia-reading', /\b(dyslexia|plain-language|reading accessibility|decoding)\b/i),
    dyscalculiaMath: hasNeed('dyscalculia-math', /\b(dyscalculia|concrete-representational-abstract|number line|worked math)\b/i),
    dysgraphiaWriting: hasNeed('dysgraphia-writing', /\b(dysgraphia|low-writing|speech-to-text|handwriting barrier|reduced writing)\b/i),
    asdSensory: hasNeed('asd-sensory', /\b(autism|\basd\b|sensory-aware|predictable agenda|literal wording)\b/i),
    otherDiverse: hasNeed('other-diverse', /\b(multilingual|\bell\b|bilingual|caption|mobility|hearing|vision)\b/i),
    visualPref: hasPref('visual-diagrams', /\b(visual organizer|concept map|dual-coding|diagram)\b/i),
    writtenPref: hasPref('written-reading', /\b(reading guide|written explanation)\b/i),
    audioPref: hasPref('audio-verbal', /\b(audio|read-aloud|think-aloud|verbal explanation)\b/i),
    handsOnPref: hasPref('hands-on', /\b(hands-on|manipulative|kinesthetic|experiential)\b/i),
    collabPref: hasPref('interactive-collab', /\b(collaborative|partner|cooperative)\b/i),
    selfPacedPref: hasPref('independent-self-paced', /\b(self-paced|independent pathway|autonomous)\b/i),
    scaffolding: hasAcad('scaffolding-guided', /\b(scaffolding|guided practice|worked example)\b/i),
    remedial: hasAcad('remedial-reinforcement', /\b(remedial|reinforcement|prerequisite review)\b/i),
    enrichment: hasAcad('enrichment-extension', /\b(enrichment|extension|advanced challenge)\b/i),
    flexiblePacing: hasAcad('flexible-pacing', /\b(flexible pacing|must-do|chunked sprint|attention sprint)\b/i),
    multiComplexity: hasAcad('multi-complexity', /\b(multi-level|multiple complexity|foundational.*extended)\b/i),
    complexityLevel: complexityMatch ? complexityMatch[1].trim() : (/\bmulti-level\b/i.test(lower) ? 'multi-level' : 'balanced'),
    pacingStyle: pacingMatch ? pacingMatch[1].trim() : (/\bflexible-chunked\b/i.test(lower) ? 'flexible-chunked' : 'standard'),
    explanationDepth: depthMatch ? depthMatch[1].trim() : (/dual:\s*simplified\s*\+\s*expanded/i.test(lower) ? 'dual-simplified-expanded' : (/simplified\s*&\s*plain/i.test(lower) ? 'simplified' : 'standard')),
    udlEngagementText: udlEngMatch ? udlEngMatch[1].trim() : '',
    udlRepresentationText: udlRepMatch ? udlRepMatch[1].trim() : '',
    udlExpressionText: udlExpMatch ? udlExpMatch[1].trim() : '',
    customRequirements: customReqMatch ? customReqMatch[1].trim() : ''
  };
}

/**
 * Authentic, non-hardcoded Pedagogical & Inclusive Quality Evaluator.
 * Replaces static hardcoded scores with real text-based analysis and
 * verifies whether educator-selected inclusive requirements appear in the output.
 */
export function evaluateInclusiveQuality(design = {}) {
  const rawOutput = String(design.output || '');
  const lower = rawOutput.toLowerCase();
  const plainText = rawOutput
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`|[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = plainText ? plainText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const sentences = plainText.split(/[.!?]+/).map(s => s.trim()).filter(s => s.split(/\s+/).length >= 3);
  const avgSentenceWords = sentences.length > 0
    ? Math.round((sentences.reduce((acc, s) => acc + s.split(/\s+/).length, 0) / sentences.length) * 10) / 10
    : 0;

  // 1. Real Bloom's Cognitive Verb Analysis
  const countMatches = (regex) => (lower.match(regex) || []).length;
  const locsHits = countMatches(/\b(define|recall|list|identify|label|state|summarize|explain|describe|paraphrase|classify|recognize)\b/g);
  const mocsHits = countMatches(/\b(apply|solve|demonstrate|calculate|use|illustrate|model|construct|practice|execute|compute|graph)\b/g);
  const hocsHits = countMatches(/\b(analyze|compare|contrast|differentiate|examine|evaluate|critique|justify|defend|synthesize|create|design|formulate|propose|investigate)\b/g);
  const totalBloomHits = locsHits + mocsHits + hocsHits;

  let locsPct = 0;
  let mocsPct = 0;
  let hocsPct = 0;
  if (totalBloomHits > 0) {
    locsPct = Math.round((locsHits / totalBloomHits) * 100);
    mocsPct = Math.round((mocsHits / totalBloomHits) * 100);
    hocsPct = Math.max(0, 100 - locsPct - mocsPct);
  }

  // 2. Real Structural & Readability Checks
  const headingCount = (rawOutput.match(/^#{1,4}\s+/gm) || []).length;
  const bulletCount = (rawOutput.match(/^\s*[-*+]\s+|^\s*\d+\.\s+/gm) || []).length;
  const checklistCount = (rawOutput.match(/-\s*\[\s*[x ]?\s*\]/gi) || []).length;
  const hasTables = /\|.+\|.+\|/.test(rawOutput);
  const hasTimeCues = /\b(\d+\s*(min|mins|minutes|m\b)|00:\d\d|timer|pacing|transition)\b/i.test(rawOutput);

  let clarityStatus = 'Clear & Structured';
  if (wordCount < 60) clarityStatus = 'Brief / Draft';
  else if (avgSentenceWords > 24 && bulletCount < 5) clarityStatus = 'Dense Prose (Consider Chunking)';
  else if (avgSentenceWords <= 18 && (bulletCount >= 6 || headingCount >= 3)) clarityStatus = 'Accessible & Well-Chunked';

  // 3. Multi-Evidence UDL Tri-Principle Evaluation (Requires multiple real signals)
  const checkSignals = (signalList) => {
    const matched = signalList.filter(s => s.pattern.test(lower)).map(s => s.label);
    const ratio = matched.length / signalList.length;
    const status = ratio >= 0.5 ? 'strong' : (matched.length >= 1 ? 'emerging' : 'missing');
    return { matched, total: signalList.length, pct: Math.round(ratio * 100), status };
  };

  const udlEngagement = checkSignals([
    { label: 'Student choice / autonomy', pattern: /\b(choice|choose|select|option a|option b|autonom|interest)\b/ },
    { label: 'Active / hands-on hook', pattern: /\b(hands-on|interactive|simulation|game|experiential|hook|kinesthetic|manipulative|movement)\b/ },
    { label: 'Flexible grouping (solo/pair/group)', pattern: /\b(solo|individual|pair|partner|small group|flexible grouping|collaborat)\b/ },
    { label: 'Self-regulation / pacing checks', pattern: /\b(check-in|self-check|self-assess|milestone|break|reset|reflection|goal|timer)\b/ }
  ]);

  const udlRepresentation = checkSignals([
    { label: 'Visual / diagram dual-coding', pattern: /\b(visual|diagram|chart|concept map|flowchart|graphic organizer|illustrat|number line|bar model)\b/ },
    { label: 'Simplified & accessible wording', pattern: /\b(plain[- ]language|simplified|everyday|step-by-step|chunked|key takeaway|bullet)\b/ },
    { label: 'Vocabulary / worked examples', pattern: /\b(vocabulary|glossary|key term|worked example|concrete|model|analog|mnemonic)\b/ },
    { label: 'Audio / verbal / multi-modal cues', pattern: /\b(audio|read-aloud|think-aloud|video|verbal|caption|multi-modal|demonstrat)\b/ }
  ]);

  const udlExpression = checkSignals([
    { label: 'Multi-modal demonstration choices', pattern: /\b(choice board|oral|audio|video|poster|visual model|performance|digital|practical demo|alternative)\b/ },
    { label: 'Writing / organization scaffolds', pattern: /\b(sentence frame|word bank|checklist|graphic organizer|speech-to-text|typing|template|hint)\b/ },
    { label: 'Flexible / alternative assessment', pattern: /\b(exit ticket|formative|portfolio|demonstration|matching|oral check|low-writing|untimed)\b/ },
    { label: 'Equitable concept-focused rubric', pattern: /\b(rubric|criteria|mastery|exemplary|proficient|concept.*mechanic|equitable)\b/ }
  ]);

  // 4. Differentiated Readiness / Pacing Coverage (Benefits ALL learners)
  const hasScaffolding = /\b(scaffold|guided practice|tier 1|targeted support|foundational|prerequisite|reinforcement)\b/i.test(rawOutput);
  const hasEnrichment = /\b(enrichment|extension|tier 3|advanced|challenge|aspire-to|beyond|interdisciplinary)\b/i.test(rawOutput);

  // 5. Verify Educator-Selected Inclusive Requirements Actually Appear in Output
  const cfg = normalizeInclusiveConfig(design.config?.inclusiveSupports || design.inclusiveSupports);
  const requirementChecks = [];

  cfg.learningNeeds.forEach(id => {
    const item = ADDITIONAL_LEARNING_NEEDS.find(x => x.id === id);
    if (!item) return;
    const hitCount = item.verifyTerms.filter(t => lower.includes(t)).length;
    requirementChecks.push({
      id: item.id,
      category: 'Learning Need',
      label: item.shortLabel,
      verified: hitCount >= 2,
      partial: hitCount === 1,
      refinementKey: id === 'adhd-executive' ? 'chunk-executive'
        : id === 'dyslexia-reading' ? 'plain-and-expanded'
        : id === 'dyscalculia-math' ? 'visual-step-scaffolds'
        : id === 'dysgraphia-writing' ? 'alternative-expression'
        : id === 'asd-sensory' ? 'sensory-predictable'
        : 'udl-enhance'
    });
  });

  cfg.learningPreferences.forEach(id => {
    const item = LEARNING_PREFERENCES.find(x => x.id === id);
    if (!item) return;
    const hitCount = item.verifyTerms.filter(t => lower.includes(t)).length;
    requirementChecks.push({
      id: item.id,
      category: 'Preference',
      label: item.label,
      verified: hitCount >= 1,
      partial: false,
      refinementKey: 'udl-enhance'
    });
  });

  cfg.academicSupports.forEach(id => {
    const item = ACADEMIC_LEVEL_SUPPORTS.find(x => x.id === id);
    if (!item) return;
    const hitCount = item.verifyTerms.filter(t => lower.includes(t)).length;
    requirementChecks.push({
      id: item.id,
      category: 'Academic Level',
      label: item.label,
      verified: hitCount >= 1,
      partial: false,
      refinementKey: id === 'enrichment-extension' || id === 'remedial-reinforcement' ? 'enrichment-reinforcement' : 'improve-differentiation'
    });
  });

  if (cfg.explanationDepth === 'dual-simplified-expanded') {
    const hasBoth = /(simplified|plain|essential)/i.test(lower) && /(expanded|deep|elaborat|extended)/i.test(lower);
    requirementChecks.push({
      id: 'dual-depth',
      category: 'Readability',
      label: 'Simplified + Expanded Explanations',
      verified: hasBoth,
      partial: false,
      refinementKey: 'plain-and-expanded'
    });
  }

  // Also check Activity Designer multi-outputs or Questioning alternative responses if configured
  if (Array.isArray(design.config?.studentOutputs) && design.config.studentOutputs.length > 1) {
    const matchedOuts = design.config.studentOutputs.filter(o => lower.includes(o.toLowerCase().split(' ')[0])).length;
    requirementChecks.push({
      id: 'multi-outputs',
      category: 'Expression',
      label: `Multiple Deliverables (${design.config.studentOutputs.length} choices)`,
      verified: matchedOuts >= 2 || /choice board|option a|option b/i.test(lower),
      partial: matchedOuts === 1,
      refinementKey: 'alternative-expression'
    });
  }

  // 6. Compute Honest Composite Inclusive Readiness Score (0–100, never hardcoded!)
  const udlAvg = (udlEngagement.pct + udlRepresentation.pct + udlExpression.pct) / 3;
  const structurePts = (headingCount >= 3 ? 10 : headingCount * 3) + (bulletCount >= 4 ? 10 : bulletCount * 2) + (hasTimeCues ? 5 : 0);
  const diffPts = (hasScaffolding ? 10 : 0) + (hasEnrichment ? 10 : 0);
  const bloomPts = totalBloomHits >= 6 ? 15 : Math.round((totalBloomHits / 6) * 15);
  const reqVerifiedCount = requirementChecks.filter(r => r.verified).length;
  const reqScore = requirementChecks.length > 0
    ? Math.round((reqVerifiedCount / requirementChecks.length) * 100)
    : null;

  let overallScore = Math.round((udlAvg * 0.45) + structurePts + diffPts + bloomPts);
  if (reqScore !== null) {
    overallScore = Math.round((overallScore * 0.7) + (reqScore * 0.3));
  }
  overallScore = Math.max(0, Math.min(100, wordCount < 40 ? Math.min(25, overallScore) : overallScore));

  let readinessBand = 'Needs Inclusive Enhancements';
  if (overallScore >= 80) readinessBand = 'Strong UDL & Inclusive Readiness';
  else if (overallScore >= 55) readinessBand = 'Moderate Inclusive Coverage';

  // 7. Actionable Improvement Suggestions (paired with 1-click refinement keys)
  const suggestions = [];
  if (udlEngagement.status !== 'strong') {
    suggestions.push({
      text: 'Add varied participation options, student choice, or short active/reset checkpoints (UDL Engagement).',
      actionLabel: 'Strengthen UDL Engagement',
      refinementKey: 'udl-enhance'
    });
  }
  if (udlRepresentation.status !== 'strong') {
    suggestions.push({
      text: 'Pair text with visual organizers, worked examples, or dual Simplified + Expanded explanations (UDL Representation).',
      actionLabel: 'Add Visual & Dual Explanations',
      refinementKey: 'plain-and-expanded'
    });
  }
  if (udlExpression.status !== 'strong') {
    suggestions.push({
      text: 'Include flexible ways to demonstrate learning (oral, visual, digital, or scaffolded response choices) (UDL Expression).',
      actionLabel: 'Add Flexible Expression Choices',
      refinementKey: 'alternative-expression'
    });
  }
  if (!hasTimeCues || checklistCount === 0) {
    suggestions.push({
      text: 'Add chunked time cues and a step-by-step student checklist to support pacing and executive functioning.',
      actionLabel: 'Chunk Pacing & Add Checklist',
      refinementKey: 'chunk-executive'
    });
  }
  if (!hasScaffolding || !hasEnrichment) {
    suggestions.push({
      text: !hasEnrichment && !hasScaffolding
        ? 'Add both guided scaffolding/reinforcement and enrichment extension pathways for varied academic levels.'
        : !hasEnrichment
          ? 'Add an enrichment & extension challenge for learners ready to go deeper.'
          : 'Add guided scaffolding & reinforcement support for learners building prerequisite readiness.',
      actionLabel: 'Add Scaffolding & Enrichment',
      refinementKey: 'enrichment-reinforcement'
    });
  }
  if (avgSentenceWords > 23) {
    suggestions.push({
      text: `Average sentence length is ${avgSentenceWords} words. Simplify instructions into concise bullets for higher reading accessibility.`,
      actionLabel: 'Simplify Reading Load',
      refinementKey: 'plain-and-expanded'
    });
  }

  // Add unverified selected requirements at top of suggestions
  requirementChecks.filter(r => !r.verified).forEach(missing => {
    if (!suggestions.some(s => s.refinementKey === missing.refinementKey)) {
      suggestions.unshift({
        text: `Selected requirement "${missing.label}" was not clearly detected in the generated output.`,
        actionLabel: `Integrate ${missing.label}`,
        refinementKey: missing.refinementKey
      });
    }
  });

  return {
    overallScore,
    readinessBand,
    wordCount,
    avgSentenceWords,
    clarityStatus,
    headingCount,
    bulletCount,
    checklistCount,
    hasTables,
    hasTimeCues,
    hasScaffolding,
    hasEnrichment,
    bloom: {
      locsPct,
      mocsPct,
      hocsPct,
      totalHits: totalBloomHits
    },
    udl: {
      engagement: udlEngagement,
      representation: udlRepresentation,
      expression: udlExpression
    },
    requirementChecks,
    reqVerifiedCount,
    suggestions: suggestions.slice(0, 4)
  };
}

/**
 * Browser Web Speech API Read-Aloud Helper (graceful fallback if unavailable)
 */
export function stripMarkdownForSpeech(md = '') {
  return String(md || '')
    .replace(/```[\s\S]*?```/g, ' Code or diagram block omitted. ')
    .replace(/\|[-:]+\|/g, ' ')
    .replace(/\|/g, ', ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_`~>#]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function speakTextAloud(text, { rate = 0.96, onEnd = () => {}, onError = () => {} } = {}) {
  if (!isSpeechSupported()) {
    onError('Browser audio read-aloud is not supported on this device.');
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const cleaned = stripMarkdownForSpeech(text).slice(0, 12000);
    if (!cleaned) return false;
    const utter = new SpeechSynthesisUtterance(cleaned);
    utter.rate = rate;
    utter.pitch = 1.0;
    utter.onend = () => onEnd();
    utter.onerror = () => onEnd();
    window.speechSynthesis.speak(utter);
    return true;
  } catch (err) {
    onError(err.message || 'Unable to start audio playback.');
    return false;
  }
}

export function stopSpeechAloud() {
  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
}
