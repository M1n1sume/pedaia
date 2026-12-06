// PEDAIA Dedicated AI Output Studio
// Transforms pedagogical concepts, lesson plans, and competencies into usable, editable, and downloadable educational materials.
import { store } from '../state.js';
import { aiService } from '../aiService.js';
import { exportToDocx, exportToMarkdown, openPrintableWindow, exportToAccessibleStudentHtml } from '../exportUtils.js';
import { buildAiOutputStudioPrompt } from '../promptEngine.js';
import { openShareLinkModal } from './shareLinkModal.js';
import { openUniversalImportModal } from '../importUtils.js';
import { generateEducationalVisual, getVisualCaption, svgToDataUri } from '../visualGenerator.js';
import { renderTabGuideBanner } from './userManualModal.js';
import { renderInclusiveSupportsPanel, setupInclusiveSupportsListeners } from './inclusiveSupportsPanel.js';
import { speakTextAloud, stopSpeechAloud, isSpeechSupported } from '../inclusiveDesign.js';
import {
  fetchWebImages,
  parseCustomImageUrls,
  resolveCustomUrlList,
  renderWebImageWithFallback,
  getSafeDomainLabel
} from '../webImageClient.js';
import { openWebImagePickerModal } from './webImagePickerModal.js';

export function formatInlineMarkdown(text) {
  if (!text) return '';
  const cleaned = String(text).replace(/^\s*\*\*\s+(?!\*)/, '');
  return escapeHtml(cleaned)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

export function formatBulletWithBold(text) {
  if (!text) return '';
  if (text.includes('**') || text.includes('<strong>')) {
    return text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }
  if (text.includes(':')) {
    const parts = text.split(':');
    return `<strong>${parts[0]}:</strong>${parts.slice(1).join(':')}`;
  }
  const words = text.split(' ');
  if (words.length > 2) {
    return `<strong>${words.slice(0, 2).join(' ')}</strong> ${words.slice(2).join(' ')}`;
  }
  return text;
}

// --- Compiled Pedagogical Prompt Engine Adapter ---
export function buildAiOutputPrompt(state = activeStudioState) {
  const cat = OUTPUT_CATEGORIES.find(c => c.id === state.activeCategoryId) || OUTPUT_CATEGORIES[0];
  const typeObj = cat?.types?.find(t => t.id === state.activeTypeId) || cat?.types?.[0] || { id: 'output', label: 'Educational Deliverable' };
  return buildAiOutputStudioPrompt({
    ...state,
    typeLabel: typeObj.label
  });
}

// --- Universal Pedagogical Visual Design & Color Theme Resolver ---
export function resolveDesignTheme(options = {}) {
  const theme = options.theme || 'academic-indigo';
  const customPrimary = options.customPrimaryColor || '#4F46E5';
  const customSecondary = options.customSecondaryColor || '#06B6D4';
  const customBg = options.customBackgroundColor || 'light';
  const customBgHex = options.customBgHex || '#F8FAFC';
  const typography = options.typographyStyle || 'scholarly-serif';
  const density = options.layoutDensity || 'balanced';
  const visualStyle = options.visualStyle || 'modern-flat';

  let fontFamily = "'Inter', system-ui, -apple-system, sans-serif";
  if (typography === 'scholarly-serif') fontFamily = "'Newsreader', Georgia, serif";
  else if (typography === 'lexend-accessible') fontFamily = "'Lexend', 'Inter', Arial, Verdana, sans-serif";
  else if (typography === 'atkinson-hyperlegible') fontFamily = "'Atkinson Hyperlegible', 'Inter', Arial, sans-serif";
  else if (typography === 'technical-mono') fontFamily = "'JetBrains Mono', 'Courier New', monospace";
  else if (typography === 'friendly-humanist') fontFamily = "'Calibri', 'Segoe UI', system-ui, sans-serif";
  else if (typography === 'classic-editorial') fontFamily = "'Merriweather', Georgia, serif";
  else if (typography === 'bold-minimalist') fontFamily = "'Impact', 'Arial Black', sans-serif";

  const presets = {
    'academic-indigo': {
      name: 'Academic Indigo',
      primary: '#4F46E5',
      secondary: '#06B6D4',
      bgDark: '#0F172A',
      cardDark: '#1E293B',
      bgLight: '#F8FAFC',
      cardLight: '#FFFFFF',
      gradient: 'linear-gradient(135deg, #1E1B4B 0%, #0F172A 50%, #1E1B4B 100%)',
      accentText: '#818CF8',
      secondaryText: '#22D3EE',
      textColor: '#FFFFFF',
      mutedTextColor: '#CBD5E1',
      isDark: true
    },
    'modern-stem': {
      name: 'Modern STEM',
      primary: '#0D9488',
      secondary: '#10B981',
      bgDark: '#022C22',
      cardDark: '#064E3B',
      bgLight: '#F0FDF4',
      cardLight: '#FFFFFF',
      gradient: 'linear-gradient(135deg, #022C22 0%, #064E3B 50%, #042F2E 100%)',
      accentText: '#2DD4BF',
      secondaryText: '#34D399',
      textColor: '#FFFFFF',
      mutedTextColor: '#A7F3D0',
      isDark: true
    },
    'humanities-serif': {
      name: 'Warm Humanities',
      primary: '#B45309',
      secondary: '#C2410C',
      bgDark: '#1C1917',
      cardDark: '#292524',
      bgLight: '#FDFBF7',
      cardLight: '#FFFFFF',
      gradient: 'linear-gradient(135deg, #292524 0%, #1C1917 50%, #44403C 100%)',
      accentText: '#FBBF24',
      secondaryText: '#FB923C',
      textColor: '#FFFFFF',
      mutedTextColor: '#E7E5E4',
      isDark: true
    },
    'clean-minimal': {
      name: 'Clean Minimalist',
      primary: '#0F172A',
      secondary: '#475569',
      bgDark: '#1E293B',
      cardDark: '#334155',
      bgLight: '#F8FAFC',
      cardLight: '#FFFFFF',
      gradient: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 50%, #E2E8F0 100%)',
      accentText: '#0F172A',
      secondaryText: '#475569',
      textColor: '#0F172A',
      mutedTextColor: '#334155',
      isDark: false
    },
    'vibrant-primary': {
      name: 'Vibrant Primary',
      primary: '#2563EB',
      secondary: '#EA580C',
      bgDark: '#0B192C',
      cardDark: '#1E3E62',
      bgLight: '#EFF6FF',
      cardLight: '#FFFFFF',
      gradient: 'linear-gradient(135deg, #1E3E62 0%, #0B192C 100%)',
      accentText: '#60A5FA',
      secondaryText: '#FB923C',
      textColor: '#FFFFFF',
      mutedTextColor: '#DBEAFE',
      isDark: true
    },
    'botanical-sage': {
      name: 'Botanical Sage',
      primary: '#059669',
      secondary: '#65A30D',
      bgDark: '#064E3B',
      cardDark: '#022C22',
      bgLight: '#ECFDF5',
      cardLight: '#FFFFFF',
      gradient: 'linear-gradient(135deg, #064E3B 0%, #042F2E 100%)',
      accentText: '#6EE7B7',
      secondaryText: '#A3E635',
      textColor: '#FFFFFF',
      mutedTextColor: '#D1FAE5',
      isDark: true
    },
    'cyber-midnight': {
      name: 'Cyber Midnight',
      primary: '#8B5CF6',
      secondary: '#06B6D4',
      bgDark: '#090D16',
      cardDark: '#131B2E',
      bgLight: '#F5F3FF',
      cardLight: '#FFFFFF',
      gradient: 'linear-gradient(135deg, #090D16 0%, #1E1B4B 50%, #050B14 100%)',
      accentText: '#A78BFA',
      secondaryText: '#22D3EE',
      textColor: '#FFFFFF',
      mutedTextColor: '#EDE9FE',
      isDark: true
    },
    'sunset-terracotta': {
      name: 'Sunset Terracotta',
      primary: '#E11D48',
      secondary: '#F59E0B',
      bgDark: '#4C0519',
      cardDark: '#881337',
      bgLight: '#FFF1F2',
      cardLight: '#FFFFFF',
      gradient: 'linear-gradient(135deg, #881337 0%, #4C0519 100%)',
      accentText: '#FB7185',
      secondaryText: '#FCD34D',
      textColor: '#FFFFFF',
      mutedTextColor: '#FFE4E6',
      isDark: true
    },
    'nordic-frost': {
      name: 'Nordic Frost',
      primary: '#0284C7',
      secondary: '#6366F1',
      bgDark: '#082F49',
      cardDark: '#0C4A6E',
      bgLight: '#F0F9FF',
      cardLight: '#FFFFFF',
      gradient: 'linear-gradient(135deg, #0C4A6E 0%, #082F49 100%)',
      accentText: '#38BDF8',
      secondaryText: '#818CF8',
      textColor: '#FFFFFF',
      mutedTextColor: '#E0F2FE',
      isDark: true
    },
    'corporate-executive': {
      name: 'Corporate Executive',
      primary: '#1E3A8A',
      secondary: '#475569',
      bgDark: '#0F172A',
      cardDark: '#1E293B',
      bgLight: '#F8FAFC',
      cardLight: '#FFFFFF',
      gradient: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)',
      accentText: '#60A5FA',
      secondaryText: '#94A3B8',
      textColor: '#FFFFFF',
      mutedTextColor: '#E2E8F0',
      isDark: true
    }
  };

  // Resolve real density and editorial visual-style tokens so every teacher selection visibly shapes output layout
  const densitySpecs = {
    spacious: {
      slidePad: 'p-6 sm:p-8',
      posterPad: 'p-8 sm:p-12',
      sheetPad: 'p-8 sm:p-12',
      bodyLeading: 'leading-loose',
      listGap: 'space-y-3',
      sectionGap: 'space-y-7'
    },
    dense: {
      slidePad: 'p-4 sm:p-5',
      posterPad: 'p-5 sm:p-7',
      sheetPad: 'p-5 sm:p-7',
      bodyLeading: 'leading-snug',
      listGap: 'space-y-1.5',
      sectionGap: 'space-y-4'
    },
    balanced: {
      slidePad: 'p-5 sm:p-7',
      posterPad: 'p-7 sm:p-10',
      sheetPad: 'p-7 sm:p-10',
      bodyLeading: 'leading-relaxed',
      listGap: 'space-y-2.5',
      sectionGap: 'space-y-6'
    }
  };

  const styleSpecs = {
    'minimalist-swiss': {
      outerRadius: 'rounded-sm',
      innerRadius: 'rounded-xs',
      shadow: 'shadow-sm',
      headerRule: 'border-b-2',
      cardChrome: 'border-t-2 border-x-0 border-b-0',
      surfaceTexture: ''
    },
    'editorial-journal': {
      outerRadius: 'rounded-lg',
      innerRadius: 'rounded-md',
      shadow: 'shadow-md',
      headerRule: 'border-b-2 border-double',
      cardChrome: 'border-t-2 border-x-0 border-b-0',
      surfaceTexture: ''
    },
    'technical-blueprint': {
      outerRadius: 'rounded-md',
      innerRadius: 'rounded-sm',
      shadow: 'shadow-md',
      headerRule: 'border-b',
      cardChrome: 'border',
      surfaceTexture: 'background-image: linear-gradient(rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.08) 1px, transparent 1px); background-size: 24px 24px;'
    },
    'illustrated-card': {
      outerRadius: 'rounded-2xl',
      innerRadius: 'rounded-xl',
      shadow: 'shadow-xl',
      headerRule: 'border-b',
      cardChrome: 'border',
      surfaceTexture: ''
    },
    'modern-flat': {
      outerRadius: 'rounded-xl',
      innerRadius: 'rounded-lg',
      shadow: 'shadow-lg',
      headerRule: 'border-b',
      cardChrome: 'border',
      surfaceTexture: ''
    }
  };

  const densitySpec = densitySpecs[density] || densitySpecs.balanced;
  const styleSpec = styleSpecs[visualStyle] || styleSpecs['modern-flat'];

  if (theme === 'custom') {
    let isDark = customBg === 'dark-slate';
    let bg = '#0F172A';
    let cardBg = '#1E293B';
    let text = '#FFFFFF';
    let mutedText = '#CBD5E1';

    if (customBg === 'light') {
      isDark = false;
      bg = '#F8FAFC';
      cardBg = '#FFFFFF';
      text = '#0F172A';
      mutedText = '#475569';
    } else if (customBg === 'warm-parchment') {
      isDark = false;
      bg = '#FDFBF7';
      cardBg = '#FAF7F2';
      text = '#1E293B';
      mutedText = '#64748B';
    } else if (customBg === 'soft-pastel') {
      isDark = false;
      bg = '#F0FDF4';
      cardBg = '#FFFFFF';
      text = '#064E3B';
      mutedText = '#047857';
    } else if (customBg === 'custom-hex') {
      bg = customBgHex || '#0F172A';
      cardBg = customBgHex || '#1E293B';
      const hex = (customBgHex || '#0F172A').replace('#', '');
      const r = parseInt(hex.substr(0, 2), 16) || 0;
      const g = parseInt(hex.substr(2, 2), 16) || 0;
      const b = parseInt(hex.substr(4, 2), 16) || 0;
      const lum = (0.299 * r + 0.587 * g + 0.114 * b);
      isDark = lum < 140;
      text = isDark ? '#FFFFFF' : '#0F172A';
      mutedText = isDark ? '#CBD5E1' : '#475569';
    }

    const grad = isDark
      ? `linear-gradient(155deg, ${bg} 0%, ${cardBg} 100%)`
      : `linear-gradient(180deg, ${bg} 0%, #FFFFFF 100%)`;

    return {
      name: 'Custom Palette',
      primary: customPrimary,
      secondary: customSecondary,
      bgDark: bg,
      cardDark: cardBg,
      bgLight: bg,
      cardLight: cardBg,
      textColor: text,
      mutedTextColor: mutedText,
      gradient: grad,
      accentText: customPrimary,
      secondaryText: customSecondary,
      isDark,
      fontFamily,
      density,
      visualStyle,
      densitySpec,
      styleSpec
    };
  }

  const p = presets[theme] || presets['academic-indigo'];
  return {
    ...p,
    fontFamily,
    density,
    visualStyle,
    densitySpec,
    styleSpec
  };
}

// --- Output Categories Definition ---
export const OUTPUT_CATEGORIES = [
  {
    id: 'presentation',
    name: 'Presentations & PowerPoint',
    icon: '🖥️',
    badge: 'Slide Decks',
    color: 'indigo',
    desc: 'PowerPoint presentations, classroom lecture decks, lesson slides, and speaker notes.',
    types: [
      { id: 'powerpoint', label: 'PowerPoint Presentation', desc: 'Standard classroom slide deck with speaker notes and visuals' },
      { id: 'lecture-slides', label: 'Lecture Slide Deck', desc: 'High-density theoretical and conceptual lecture slides' },
      { id: 'lesson-slides', label: '5E / Inquiry Lesson Slides', desc: 'Step-by-step instructional flow mapped to active learning phases' },
      { id: 'slide-outline', label: 'Slide Deck Outline & Notes', desc: 'Narrative script and bullet points for slide development' }
    ],
    defaultOptions: {
      slideCount: 8,
      theme: 'academic-indigo',
      aspectRatio: '16:9',
      speakerNotes: true
    }
  },
  {
    id: 'poster',
    name: 'Posters & Infographics',
    icon: '🖼️',
    badge: 'Visual Posters',
    color: 'teal',
    desc: 'Classroom educational posters, science visualizers, concept infographics, and summary sheets.',
    types: [
      { id: 'classroom-poster', label: 'Classroom Educational Poster', desc: 'Large-format high-contrast reference poster for classroom walls' },
      { id: 'concept-infographic', label: 'Concept Infographic', desc: 'Visual breakdown of abstract definitions and principles' },
      { id: 'process-infographic', label: 'Process & Cycle Infographic', desc: 'Step-by-step chronological or cyclical mechanism flowchart' },
      { id: 'summary-poster', label: 'Visual Summary Poster', desc: 'End-of-unit synthesis cheat sheet for student study walls' }
    ],
    defaultOptions: {
      orientation: 'portrait',
      layout: '3-column-grid',
      pageSize: 'letter',
      colorMood: 'vivid-academic'
    }
  },
  {
    id: 'worksheet',
    name: 'Documents & Learning Materials',
    icon: '📄',
    badge: 'Worksheets & Handouts',
    color: 'blue',
    desc: 'Student worksheets, guided handouts, exam study guides, review sheets, and teacher guides.',
    types: [
      { id: 'student-worksheet', label: 'Guided Student Worksheet', desc: 'Fill-in-the-blank, open response, and graphic analysis tasks' },
      { id: 'student-checklist-guide', label: 'Structured Step-by-Step Student Guide', desc: 'Chunked task checklist with time cues, clear steps, and self-checks for all learners' },
      { id: 'choice-board-worksheet', label: 'Differentiated & Choice-Board Worksheet', desc: 'Flexible response options (written, visual, matching, oral/audio) + reinforcement & extension' },
      { id: 'dual-level-study-guide', label: 'Dual-Level Study Guide (Simplified + Expanded)', desc: 'Plain-language essential overview paired with deeper academic elaboration and vocabulary' },
      { id: 'study-guide', label: 'Comprehensive Study Guide', desc: 'Key terms, core concepts, practice questions, and memory aids' },
      { id: 'handout', label: 'Student Handout & Reference Card', desc: 'Concise 1-2 page summary of essential formulas and procedures' },
      { id: 'las', label: 'Learning Activity Sheet (LAS)', desc: 'Competency-anchored self-directed learner activity sheet' }
    ],
    defaultOptions: {
      includeAnswerKey: true,
      spacing: 'spacious',
      density: 'standard',
      includeRubricCheck: true
    }
  },
  {
    id: 'diagram',
    name: 'Visual Learning Resources',
    icon: '📊',
    badge: 'Mind Maps & Diagrams',
    color: 'purple',
    desc: 'Concept maps, mind maps, Socratic flowcharts, system diagrams, and comparison charts.',
    types: [
      { id: 'concept-map', label: 'Hierarchical Concept Map', desc: 'Linked nodes showing relationships between central and secondary ideas' },
      { id: 'flowchart', label: 'Socratic Decision Flowchart', desc: 'Diagnostic logic tree with conditional paths and checks' },
      { id: 'timeline', label: 'Chronological Timeline', desc: 'Sequential milestone organizer with annotated historical/scientific eras' },
      { id: 'comparison-matrix', label: 'Comparative Venn / Matrix', desc: 'Side-by-side contrast of competing theories, mechanisms, or models' }
    ],
    defaultOptions: {
      diagramType: 'concept-map',
      nodeComplexity: 'intermediate',
      outputEngine: 'svg-flow'
    }
  },
  {
    id: 'assessment',
    name: 'Assessment Materials',
    icon: '📝',
    badge: 'Tests & Rubrics',
    color: 'amber',
    desc: 'Quiz papers, test papers with Table of Specifications (TOS), analytic rubrics, and answer keys.',
    types: [
      { id: 'test-paper', label: 'Printable Test Paper & Answer Key', desc: 'Multiple choice, matching, short answer, and cognitive analysis items' },
      { id: 'flexible-multimodal-assessment', label: 'Flexible Multi-Modal Assessment & Choice Menu', desc: 'Alternative ways to demonstrate mastery (written, oral, visual, hands-on, digital) with equitable rubric' },
      { id: 'tos', label: 'Table of Specifications (TOS)', desc: 'Curriculum alignment matrix mapping test items to Bloom cognitive levels' },
      { id: 'analytic-rubric', label: '4-Level Analytic Rubric Matrix', desc: 'Exemplary, Proficient, Developing, Beginning criteria grid' },
      { id: 'performance-task', label: 'Authentic Performance Task Sheet', desc: 'GRASPS-model authentic challenge with scoring criteria' }
    ],
    defaultOptions: {
      itemCount: 15,
      cognitiveLevels: 'blooms-all',
      includeTOS: true
    }
  },
  {
    id: 'flashcards',
    name: 'Classroom Resources',
    icon: '📇',
    badge: 'Cards & Visual Aids',
    color: 'emerald',
    desc: 'Flashcards, task cards, learning station cards, vocabulary cards, and classroom visual aids.',
    types: [
      { id: 'vocabulary-flashcards', label: 'Vocabulary Flashcard Deck', desc: 'Term, definition, sentence context, and visual memory cue' },
      { id: 'task-cards', label: 'Collaborative Task Cards', desc: 'Numbered station problem cards for group rotations and inquiry labs' },
      { id: 'visual-schedule-cards', label: 'Visual Lesson Schedule & Transition Cards', desc: 'Predictable sequence cards with time blocks, "First-Then" cues, and smooth transitions' },
      { id: 'socratic-cards', label: 'Socratic Dialogue Question Cards', desc: 'Higher-order discussion prompts for student-led fishbowl seminars' }
    ],
    defaultOptions: {
      cardCount: 12,
      layoutFormat: '2-sided-printable'
    }
  },
  {
    id: 'banner',
    name: 'Digital Creative Assets',
    icon: '🎨',
    badge: 'Covers & Banners',
    color: 'rose',
    desc: 'Educational course banners, learning resource covers, slide thumbnails, and digital visuals.',
    types: [
      { id: 'course-banner', label: 'LMS / Classroom Course Banner', desc: 'Header banner for Canvas, Google Classroom, or Moodle' },
      { id: 'resource-cover', label: 'Instructional Module Cover Page', desc: 'Academic front cover with title, competency badge, and institution' },
      { id: 'learning-badge', label: 'Achievement Badge & Visual Aid', desc: 'Digital mastery icon and certificate header' }
    ],
    defaultOptions: {
      aspectRatio: 'banner-3-1',
      style: 'modern-academic'
    }
  },
  {
    id: 'custom',
    name: 'Custom Output',
    icon: '⚡',
    badge: 'Custom Specification',
    color: 'slate',
    desc: 'Design any unique instructional resource, game board, checklist, or facilitator tool from scratch.',
    types: [
      { id: 'custom-format', label: 'Custom Instructional Artifact', desc: 'Describe your exact pedagogical format, constraints, and target deliverables' }
    ],
    defaultOptions: {
      format: 'custom-markdown-doc'
    }
  }
];

// Pre-Configured Educational Output Templates (Ready to load directly)
export const OUTPUT_TEMPLATES = [
  {
    id: 'tpl-pres-5e',
    title: '5E Science Inquiry Lecture Deck',
    categoryId: 'presentation',
    typeId: 'powerpoint',
    subject: 'Science / Biology',
    educationalLevel: 'Junior High School',
    gradeLevel: 'Grade 8',
    topic: 'Cellular Respiration & Energy Transformation',
    objectives: '1. Model glucose oxidation pathways.\n2. Contrast aerobic ATP yield with fermentation.\n3. Formulate conclusions from respiration lab data.',
    competency: 'Explain energy transformations in cellular metabolism',
    targetAudience: 'Grade 8 Science Learners',
    purpose: 'Direct Interactive Lecture with Speaker Notes',
    contentRequirements: 'Include mitochondria diagrams, equation breakdowns, and 2 check-for-understanding slides.',
    desc: '8-slide classroom deck structured through Engage, Explore, Explain, Elaborate, and Evaluate phases.'
  },
  {
    id: 'tpl-poster-blooms',
    title: "Bloom's Cognitive Taxonomy Classroom Poster",
    categoryId: 'poster',
    typeId: 'concept-infographic',
    subject: 'General Pedagogy',
    educationalLevel: 'Senior High School',
    gradeLevel: 'Grade 11',
    topic: "Bloom's Revised Taxonomy Cognitive Dimensions",
    objectives: '1. Distinguish lower-order from higher-order cognitive domains.\n2. Apply action verbs to assess understanding.\n3. Formulate analytical inquiry questions.',
    competency: 'Integrate cognitive rigor across instructional tasks',
    targetAudience: 'Educators & High School Scholars',
    purpose: 'Classroom Reference & Study Wall Poster',
    contentRequirements: 'Color-coded levels from Remember to Create with indicative active verbs.',
    desc: 'High-contrast visual poster mapping 6 cognitive domains with active classroom action verbs.'
  },
  {
    id: 'tpl-sheet-socratic',
    title: 'Socratic Dialogue Guided Discussion Worksheet',
    categoryId: 'worksheet',
    typeId: 'student-worksheet',
    subject: 'English & Humanities',
    educationalLevel: 'Junior High School',
    gradeLevel: 'Grade 9',
    topic: 'Textual Evidence, Symbolism & Ethical Themes in Literature',
    objectives: '1. Cite textual evidence supporting thematic claims.\n2. Evaluate speaker motivations and rhetorical choices.\n3. Participate in active peer inquiry.',
    competency: 'Analyze literary themes using explicit textual evidence',
    targetAudience: 'Grade 9 English Language Arts',
    purpose: 'Guided Student Worksheet with Teacher Scoring Rubric',
    contentRequirements: 'Include quote analysis organizer, paired discussion prompts, and teacher exemplar answers.',
    desc: 'Guided worksheet featuring open prompts, quote analysis matrix, and teacher answer key.'
  },
  {
    id: 'tpl-diag-flowchart',
    title: 'Biochemical Synthesis Mechanism Flowchart',
    categoryId: 'diagram',
    typeId: 'concept-map',
    subject: 'Chemistry & Biology',
    educationalLevel: 'Senior High School',
    gradeLevel: 'Grade 11',
    topic: 'Light-Dependent Reactions to Calvin Cycle',
    objectives: '1. Trace electron transport in thylakoid membranes.\n2. Map ATP and NADPH utilization in stroma.\n3. Predict impacts of light intensity on glucose synthesis.',
    competency: 'Demonstrate molecular energy transfer in living systems',
    targetAudience: 'Advanced Biology Students',
    purpose: 'Visual Learning Concept Map & Socratic Flowchart',
    contentRequirements: 'Step-by-step chemical intermediate nodes and inputs/outputs.',
    desc: 'Connected conceptual diagram mapping reactants, electron transport carriers, and high-energy glucose products.'
  },
  {
    id: 'tpl-assess-matrix',
    title: 'Mendelian Genetics Formative Test & TOS Matrix',
    categoryId: 'assessment',
    typeId: 'tos',
    subject: 'Life Science',
    educationalLevel: 'Senior High School',
    gradeLevel: 'Grade 10',
    topic: 'Monohybrid Crosses & Punnett Square Probabilities',
    objectives: '1. Calculate phenotypic and genotypic ratios.\n2. Differentiate dominant, recessive, and codominant alleles.\n3. Solve real-world pedigree puzzle problems.',
    competency: 'Predict genotypic and phenotypic inheritance outcomes',
    targetAudience: 'Grade 10 Biology Students',
    purpose: '15-Item Test Paper with Table of Specifications & 4-Level Rubric',
    contentRequirements: 'Multiple choice, Punnett square problems, short response, and complete answer key.',
    desc: 'Table of Specifications aligned across 15 test items with an analytic 4-level scoring rubric.'
  },
  {
    id: 'tpl-cards-vocab',
    title: 'Academic STEM Vocabulary Flashcards (12 Cards)',
    categoryId: 'flashcards',
    typeId: 'vocabulary-flashcards',
    subject: 'Integrated STEM',
    educationalLevel: 'Junior High School',
    gradeLevel: 'Grade 8',
    topic: 'Thermodynamics & Kinetic Molecular Theory',
    objectives: '1. Define thermal equilibrium, entropy, and convection.\n2. Connect macroscopic heat phenomena to particulate motion.\n3. Use academic STEM terms in scientific explanations.',
    competency: 'Communicate scientific ideas using precise domain terminology',
    targetAudience: 'Middle School STEM Learners',
    purpose: 'Interactive 3D Study Cards & Printable Cutouts',
    contentRequirements: '12 cards with term, definition, contextual sentence, and mnemonic visual cue.',
    desc: '12 interactive 3D flip cards with definitions, formula contexts, and double-sided printable cutout layout.'
  },
  {
    id: 'tpl-banner-lms',
    title: 'Digital LMS Course Cover & Classroom Banner',
    categoryId: 'banner',
    typeId: 'course-banner',
    subject: 'Mathematics',
    educationalLevel: 'Senior High School',
    gradeLevel: 'Grade 11',
    topic: 'Pre-Calculus & Trigonometric Functions',
    objectives: '1. Introduce course roadmap and unit milestones.\n2. Establish academic tone and discipline identity.',
    competency: 'Engage with digital curriculum resources and learning pathways',
    targetAudience: 'Pre-Calculus Scholars',
    purpose: 'Canvas / Google Classroom Course Banner & Syllabus Header',
    contentRequirements: 'Modern academic typography with unit icon, course code, and institution tag.',
    desc: 'Modern scholarly LMS header banner optimized for Canvas, Google Classroom, and syllabus covers.'
  },
  {
    id: 'tpl-custom-pbl',
    title: 'Problem-Based Learning Multi-Phase Deliverable Rubric',
    categoryId: 'custom',
    typeId: 'custom-format',
    subject: 'Social Studies',
    educationalLevel: 'College / Undergraduate',
    gradeLevel: 'Year 1-2',
    topic: 'Urban Environmental Sustainability Simulation',
    objectives: '1. Formulate policy proposals addressing urban heat islands.\n2. Evaluate ecological trade-offs in city planning.\n3. Present findings in collaborative public hearing simulation.',
    competency: 'Apply multidisciplinary inquiry to complex civic challenges',
    targetAudience: 'Undergraduate Environmental Policy Students',
    purpose: 'PBL Project Guide & Authentic Defense Rubric',
    contentRequirements: 'Milestone checklists, team roles, evaluation criteria, and reflection questions.',
    desc: 'Authentic multi-stage inquiry project guide with research milestones and oral defense evaluation criteria.'
  },
  {
    id: 'tpl-udl-slides',
    title: 'UDL Multi-Modal Inquiry Presentation (All Learners)',
    categoryId: 'presentation',
    typeId: 'lesson-slides',
    subject: 'Interdisciplinary / Science',
    educationalLevel: 'Junior High School',
    gradeLevel: 'Grade 7–9',
    topic: 'Ecosystem Balance & Human Impact',
    objectives: '1. Explain core concept in plain and academic terms.\n2. Interpret visual models and hands-on data.\n3. Demonstrate mastery via written, oral, or visual choice.',
    competency: 'Analyze interactions within systems using multiple representations',
    targetAudience: 'Diverse Inclusive Classroom (All Learners & Paces)',
    purpose: 'Visual-First Accessible Lesson Deck with Think-Aloud Script & Transition Cues',
    contentRequirements: 'Include simplified + expanded explanations, visual agenda slide, 10-min focus sprint cues, vocabulary cards, and choice-based exit ticket.',
    desc: 'Accessible UDL slide deck designed for diverse learning preferences, pacing, and reading clarity.'
  },
  {
    id: 'tpl-step-guide',
    title: 'Structured Step-by-Step Student Guide & Focus Checklist',
    categoryId: 'worksheet',
    typeId: 'student-checklist-guide',
    subject: 'All Subjects',
    educationalLevel: 'Junior High School',
    gradeLevel: 'Grade 6–10',
    topic: 'Planning & Completing a Research Explanation',
    objectives: '1. Follow chunked step-by-step milestones.\n2. Self-monitor progress with clear time estimates.\n3. Choose a preferred response format.',
    competency: 'Organize ideas clearly and communicate evidence-based explanations',
    targetAudience: 'All Learners (Supports Executive Function & Independent Pacing)',
    purpose: 'Chunked Student Action Checklist with Must-Do / Aspire-To Milestones',
    contentRequirements: 'Include numbered checkboxes with estimated minutes, sentence frames, word bank, and optional enrichment extension.',
    desc: 'Clear step-by-step student workflow guide reducing overwhelm for executive functioning and self-paced learning.'
  },
  {
    id: 'tpl-cra-math',
    title: 'Visual Math CRA Worked-Example & Practice Sheet',
    categoryId: 'worksheet',
    typeId: 'choice-board-worksheet',
    subject: 'Mathematics',
    educationalLevel: 'Junior High School',
    gradeLevel: 'Grade 7–8',
    topic: 'Solving Linear Equations & Equivalent Fractions',
    objectives: '1. Represent problems using visual bar/number-line models.\n2. Follow color-coded step-by-step worked examples.\n3. Solve problems at Foundational, Core, or Extended level.',
    competency: 'Solve mathematical relationships using concrete, visual, and symbolic representations',
    targetAudience: 'Mixed-Readiness Math Class (Visual & Step-by-Step Scaffolds)',
    purpose: 'Concrete-Representational-Abstract Guided Practice & Reference Card',
    contentRequirements: 'Include reference formula box, fully worked step-by-step example, visual models, untimed practice, and error-analysis challenge.',
    desc: 'Accessible math guide combining visual models, worked examples, formula reference cards, and tiered practice.'
  },
  {
    id: 'tpl-choice-assess',
    title: 'Flexible Multi-Modal Assessment & Choice Menu',
    categoryId: 'assessment',
    typeId: 'flexible-multimodal-assessment',
    subject: 'Social Studies / Humanities',
    educationalLevel: 'Senior High School',
    gradeLevel: 'Grade 9–11',
    topic: 'Evaluating Historical Turning Points & Civic Change',
    objectives: '1. Synthesize primary evidence.\n2. Demonstrate understanding via chosen format (written, oral/audio, visual infographic, or model).\n3. Meet shared mastery standards.',
    competency: 'Evaluate causes and effects of historical developments using valid evidence',
    targetAudience: 'All Learners (Flexible Expression & Equitable Rubric)',
    purpose: 'Alternative Assessment Choice Board & Concept-Focused Rubric',
    contentRequirements: 'Provide 4 equally rigorous demonstration choices, plain-language criteria, sentence/organizer starters, and a rubric scoring concepts separately from mechanics.',
    desc: 'UDL Action & Expression assessment allowing learners to prove mastery through written, oral, visual, or practical pathways.'
  }
];

// Active State in Memory
let activeStudioState = {
  viewMode: 'creator', // 'creator' or 'library'
  activeCategoryId: 'presentation',
  activeTypeId: 'powerpoint',
  selectedSourceDesignId: null,
  formData: {
    subject: 'Science',
    educationalLevel: 'Junior High School',
    gradeLevel: 'Grade 8',
    topic: 'Photosynthesis & Cellular Energetics',
    objectives: '1. Differentiate light-dependent reactions from the Calvin cycle.\n2. Model the chemical equation for glucose synthesis.\n3. Analyze factors affecting photosynthetic rate.',
    competency: 'Explain how photosynthetic organisms produce their own food through solar energy transformation',
    targetAudience: 'Grade 8 Science Learners (Mixed Readiness)',
    purpose: 'Classroom Lecture & Guided Inquiry Presentation',
    contentRequirements: 'Include real-world examples, chloroplast diagrams, chemical equations, and 2 formative check-in questions.',
    additionalInstructions: 'Use clear academic language with bold terms for core vocabulary.'
  },
  designOptions: {
    theme: 'academic-indigo',
    customPrimaryColor: '#4F46E5',
    customSecondaryColor: '#06B6D4',
    customBackgroundColor: 'light',
    customBgHex: '#F8FAFC',
    typographyStyle: 'scholarly-serif',
    layoutDensity: 'balanced',
    visualStyle: 'modern-flat',
    imageSource: 'web-auto',
    customImageUrls: '',
    customVisualDirectives: '',
    slideCount: 8,
    orientation: 'portrait',
    aspectRatio: '16:9',
    speakerNotes: true,
    includeAnswerKey: true,
    pageSize: 'letter',
    layout: '3-column-grid',
    diagramType: 'concept-map',
    cardCount: 12,
    spacing: 'spacious',
    rubric: 'included'
  },
  activeOutput: null,
  activeSlideIndex: 0,
  activeTab: 'preview', // 'preview' or 'editor'
  searchQuery: '',
  isPromptEditable: false,
  userCustomPrompt: null,
  workspaceTab: 'deliverable' // 'deliverable' or 'prompt'
};

export function setAiOutputStudioViewMode(mode) {
  if (mode === 'library' || mode === 'creator' || mode === 'templates') {
    activeStudioState.viewMode = mode;
  }
}

export function preloadDesignIntoOutputStudio(design, options = {}) {
  if (!design) return;
  const catId = options.categoryId;
  const typeId = options.typeId;
  if (catId) {
    const matchedCat = OUTPUT_CATEGORIES.find(c => c.id === catId);
    if (matchedCat) {
      activeStudioState.activeCategoryId = matchedCat.id;
      const matchedType = typeId && matchedCat.types.find(t => t.id === typeId);
      activeStudioState.activeTypeId = matchedType ? matchedType.id : (matchedCat.types[0]?.id || activeStudioState.activeTypeId);
    }
  }

  activeStudioState.selectedSourceDesignId = design.id || null;
  activeStudioState.formData.subject = design.subject || activeStudioState.formData.subject;
  activeStudioState.formData.educationalLevel = design.educationalLevel || activeStudioState.formData.educationalLevel;
  activeStudioState.formData.gradeLevel = design.gradeLevel || activeStudioState.formData.gradeLevel;
  activeStudioState.formData.topic = design.topic || design.title || activeStudioState.formData.topic;
  if (design.competency) {
    activeStudioState.formData.competency = design.competency;
  }
  if (design.objectives) {
    activeStudioState.formData.objectives = design.objectives;
  }
  const audienceParts = [design.gradeLevel, design.subject, 'Learners'].filter(Boolean);
  if (audienceParts.length > 1) {
    activeStudioState.formData.targetAudience = audienceParts.join(' ');
  }
  if (options.purpose) {
    activeStudioState.formData.purpose = options.purpose;
  }
  if (design.output) {
    const snippet = String(design.output).trim().slice(0, 900);
    activeStudioState.formData.contentRequirements = `Adapted directly from ${design.title || 'Studio Design'}:\n${snippet}${design.output.length > 900 ? '...' : ''}`;
  }
  const inclusiveCfg = design.config?.inclusiveSupports || design.inclusiveSupports;
  if (inclusiveCfg) {
    activeStudioState.inclusiveSupports = JSON.parse(JSON.stringify(inclusiveCfg));
  }
  activeStudioState.activeOutput = null;
  activeStudioState.activeSlideIndex = 0;
  activeStudioState.userCustomPrompt = null;
  activeStudioState.isPromptEditable = false;
  activeStudioState.viewMode = 'creator';
}

export function renderAiOutputStudioView() {
  const isLibrary = activeStudioState.viewMode === 'library';
  const isTemplates = activeStudioState.viewMode === 'templates';
  const savedOutputs = store.getOutputs ? store.getOutputs() : [];
  const activeCat = OUTPUT_CATEGORIES.find(c => c.id === activeStudioState.activeCategoryId) || OUTPUT_CATEGORIES[0];

  return `
    <div class="space-y-6 animate-fade-in pb-16">
      
      <!-- Studio Header & Mode Navigation -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-violet-50 dark:bg-violet-950/80 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold">
              <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>AI Output Studio</span>
            </span>
            <span class="text-xs text-slate-500 dark:text-slate-400 font-medium hidden sm:inline">Deliverable Creation Workspace • Multi-Format Engine</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-bold font-scholarly text-slate-900 dark:text-white tracking-tight">
            AI Output Studio
          </h1>
          <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl mt-0.5">
            Transform your lesson ideas into engaging educational materials.
          </p>
        </div>

        <!-- Prominent Create Button & Repertoire Mode Switcher -->
        <div class="flex items-center gap-2.5 flex-wrap shrink-0">
          <button id="output-studio-create-btn" class="px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-all flex items-center gap-1.5 active:scale-95">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            <span>+ Create New Output</span>
          </button>

          <div class="flex items-center p-1.5 rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs gap-1.5 shrink-0">
            <button id="mode-creator-btn" class="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${!isLibrary && !isTemplates ? 'bg-indigo-600 text-white shadow-xs font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white'}">
              <span>✨ Workspace</span>
            </button>
            <button id="mode-library-btn" class="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${isLibrary ? 'bg-indigo-600 text-white shadow-xs font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white'}">
              <span>🗃️ My Saved Outputs (${savedOutputs.length})</span>
            </button>
            <button id="mode-templates-btn" class="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${isTemplates ? 'bg-indigo-600 text-white shadow-xs font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white'}">
              <span>📋 Output Templates</span>
            </button>
          </div>
        </div>
      </div>

      ${renderTabGuideBanner('ai-output-studio')}

      <!-- MAIN CONTAINER: Creator Workspace, Saved Library, or Templates -->
      ${isLibrary ? renderOutputLibraryView(savedOutputs) : isTemplates ? renderOutputTemplatesView() : renderCreatorWorkspaceView(activeCat, savedOutputs)}

    </div>
  `;
}

// =========================================================================
// 1. CREATOR WORKSPACE VIEW (Steps 1 to 6)
// =========================================================================
function renderCreatorWorkspaceView(activeCat, savedOutputs = []) {
  const hasOutput = Boolean(activeStudioState.activeOutput);
  const designs = store.getDesigns ? store.getDesigns() : [];
  const dOpts = activeStudioState.designOptions || {};
  const currentPrompt = activeStudioState.userCustomPrompt !== null
    ? activeStudioState.userCustomPrompt
    : buildAiOutputPrompt(activeStudioState);

  return `
    <div class="space-y-8">
      
      <!-- ================================================================= -->
      <!-- STEP 1: OUTPUT CATEGORY SELECTION CARDS                           -->
      <!-- ================================================================= -->
      <section id="step-1-category-section" class="bg-white dark:bg-slate-850 rounded-2xl border border-slate-200/90 dark:border-slate-750 p-6 sm:p-8 shadow-sm space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div class="flex items-center gap-2.5">
              <span class="w-7 h-7 rounded-xl bg-indigo-600 text-white font-mono text-xs font-bold flex items-center justify-center shadow-2xs">1</span>
              <h2 class="text-base sm:text-lg font-bold font-scholarly text-slate-900 dark:text-white">Choose Educational Output Type</h2>
            </div>
            <p class="text-xs text-slate-500 dark:text-slate-400 ml-9 mt-0.5">Select from 8 specialized educational artifact categories</p>
          </div>

          <!-- Fast Search Filter for Categories -->
          <div class="relative w-full sm:w-64">
            <input type="text" id="category-search-input" value="${escapeHtml(activeStudioState.searchQuery)}" placeholder="Search outputs (e.g. PowerPoint, Poster)..." class="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none">
            <svg class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        <!-- 8 Category Cards Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          ${OUTPUT_CATEGORIES.filter(cat => {
            if (!activeStudioState.searchQuery) return true;
            const q = activeStudioState.searchQuery.toLowerCase();
            return cat.name.toLowerCase().includes(q) || cat.desc.toLowerCase().includes(q) || cat.types.some(t => t.label.toLowerCase().includes(q));
          }).map(cat => {
            const isSelected = cat.id === activeStudioState.activeCategoryId;
            return `
              <div data-category-id="${cat.id}" class="category-card p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between shadow-2xs hover:shadow-xs hover:-translate-y-0.5 ${isSelected ? 'bg-indigo-50/90 dark:bg-indigo-950/70 border-indigo-500 ring-2 ring-indigo-500/30' : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700'}">
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <span class="text-3xl">${cat.icon}</span>
                    <span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full ${isSelected ? 'bg-indigo-600 text-white shadow-2xs' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}">
                      ${cat.badge}
                    </span>
                  </div>
                  <h3 class="text-sm font-bold text-slate-900 dark:text-white mb-1.5">${escapeHtml(cat.name)}</h3>
                  <p class="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-4">${escapeHtml(cat.desc)}</p>
                </div>
                <div class="pt-3 border-t border-slate-100 dark:border-slate-750 flex items-center justify-between text-xs">
                  <span class="text-indigo-600 dark:text-indigo-400 font-semibold">${cat.types.length} Formats</span>
                  <span class="${isSelected ? 'text-indigo-600 font-bold' : 'text-slate-400'}">${isSelected ? '✓ Selected' : 'Select →'}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Subtype Specific Selector -->
        <div class="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2.5">
          <span class="text-xs font-bold text-slate-700 dark:text-slate-300 mr-1.5">Specific Deliverable:</span>
          ${activeCat.types.map(t => {
            const isSubSelected = t.id === activeStudioState.activeTypeId;
            return `
              <button data-type-id="${t.id}" class="type-pill px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${isSubSelected ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs font-bold' : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'}">
                ${escapeHtml(t.label)}
              </button>
            `;
          }).join('')}
        </div>
      </section>

      <!-- ================================================================= -->
      <!-- STEP 2 & 3: CONTENT DEFINITION & DESIGN CUSTOMIZATION (2 Columns) -->
      <!-- ================================================================= -->
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        
        <!-- Column 1: Pedagogical Content (7 Cols) -->
        <div id="step-2-content-section" class="lg:col-span-7 bg-white dark:bg-slate-850 rounded-2xl border border-slate-200/90 dark:border-slate-750 p-6 sm:p-8 shadow-sm space-y-6">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div class="flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-indigo-600 text-white font-mono text-xs font-bold flex items-center justify-center">2</span>
              <h2 class="text-base font-bold font-scholarly text-slate-900 dark:text-white">Define Educational Content</h2>
            </div>

            <!-- Import from Existing PEDAIA Design Selector & File Importer -->
            <div class="flex items-center gap-1.5 flex-wrap">
              ${designs.length > 0 ? `
                <span class="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">Import Design:</span>
                <select id="import-design-select" class="text-xs py-1 px-2 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200 outline-none">
                  <option value="">⚡ Autofill from Saved Design...</option>
                  ${designs.map(d => `<option value="${d.id}" ${d.id === activeStudioState.selectedSourceDesignId ? 'selected' : ''}>${escapeHtml(d.title.slice(0, 32))} (${escapeHtml(d.subject || '')})</option>`).join('')}
                </select>
              ` : ''}
              <button type="button" id="output-import-file-btn" class="px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900 border border-indigo-200 dark:border-indigo-800 rounded-lg transition-colors flex items-center gap-1 cursor-pointer" title="Import syllabus, presentation outline, or document from any file">
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <span>Import File</span>
              </button>
            </div>
          </div>

          <!-- Contextual Quick Action Suggestions -->
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1">
              <span>💡 Contextual Conversion Shortcuts:</span>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <button class="shortcut-btn px-2.5 py-1 text-[11px] font-medium bg-white dark:bg-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-950 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-200 transition-colors" data-cat="presentation" data-type="powerpoint">
                Convert Lesson to PowerPoint
              </button>
              <button class="shortcut-btn px-2.5 py-1 text-[11px] font-medium bg-white dark:bg-slate-700 hover:bg-teal-50 dark:hover:bg-teal-950 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-200 transition-colors" data-cat="poster" data-type="concept-infographic">
                Convert Topic to Infographic
              </button>
              <button class="shortcut-btn px-2.5 py-1 text-[11px] font-medium bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-blue-950 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-200 transition-colors" data-cat="worksheet" data-type="student-worksheet">
                Convert Content to Worksheet
              </button>
              <button class="shortcut-btn px-2.5 py-1 text-[11px] font-medium bg-white dark:bg-slate-700 hover:bg-purple-50 dark:hover:bg-purple-950 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-200 transition-colors" data-cat="diagram" data-type="concept-map">
                Convert Concept to Mind Map
              </button>
              <button class="shortcut-btn px-2.5 py-1 text-[11px] font-medium bg-white dark:bg-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-200 transition-colors" data-cat="flashcards" data-type="vocabulary-flashcards">
                Convert Objectives to Flashcards
              </button>
            </div>
          </div>

          <!-- Structured Form Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Subject Area</label>
              <input type="text" id="form-subject" value="${escapeHtml(activeStudioState.formData.subject)}" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Educational & Grade Level</label>
              <div class="grid grid-cols-2 gap-2">
                <select id="form-ed-level" class="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
                  <option value="Elementary" ${activeStudioState.formData.educationalLevel === 'Elementary' ? 'selected' : ''}>Elementary</option>
                  <option value="Junior High School" ${activeStudioState.formData.educationalLevel === 'Junior High School' ? 'selected' : ''}>Junior High</option>
                  <option value="Senior High School" ${activeStudioState.formData.educationalLevel === 'Senior High School' ? 'selected' : ''}>Senior High</option>
                  <option value="Higher Education / College" ${activeStudioState.formData.educationalLevel.includes('Higher') ? 'selected' : ''}>Higher Ed / College</option>
                </select>
                <input type="text" id="form-grade-level" value="${escapeHtml(activeStudioState.formData.gradeLevel)}" placeholder="e.g. Grade 8" class="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
              </div>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Topic / Lesson Title</label>
            <input type="text" id="form-topic" value="${escapeHtml(activeStudioState.formData.topic)}" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium outline-none focus:ring-2 focus:ring-indigo-500">
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Target Learning Objectives (Bloom's-aligned)</label>
            <textarea id="form-objectives" rows="2" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed">${escapeHtml(activeStudioState.formData.objectives)}</textarea>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Curriculum Competency / Standard</label>
            <input type="text" id="form-competency" value="${escapeHtml(activeStudioState.formData.competency)}" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500">
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Specific Content Requirements</label>
              <textarea id="form-content-req" rows="2" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none leading-relaxed">${escapeHtml(activeStudioState.formData.contentRequirements)}</textarea>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Additional Instructions / Pedagogy Notes</label>
              <textarea id="form-add-notes" rows="2" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none leading-relaxed">${escapeHtml(activeStudioState.formData.additionalInstructions)}</textarea>
            </div>
          </div>

          <!-- Optional Reusable Inclusive Learning Supports & UDL Panel -->
          ${renderInclusiveSupportsPanel(activeStudioState, 'out')}
        </div>

        <!-- Column 2: Design Customization & Generation Trigger (5 Cols) -->
        <div class="lg:col-span-5 bg-white dark:bg-slate-850 rounded-2xl border border-slate-200/90 dark:border-slate-750 p-6 shadow-sm flex flex-col justify-between space-y-5">
          <div>
            <div class="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <span class="w-6 h-6 rounded-full bg-indigo-600 text-white font-mono text-xs font-bold flex items-center justify-center">3</span>
              <h2 class="text-base font-bold font-scholarly text-slate-900 dark:text-white">Customize Visual Design</h2>
            </div>

            <!-- Dynamic Design Controls based on active Category -->
            <div class="space-y-4">
              
              <!-- 1. Universal Visual Theme & Color Palette -->
              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-300">Visual Theme & Color Palette</label>
                  <span class="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold font-mono">10 Presets + Custom</span>
                </div>
                <select id="opt-theme" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
                  <option value="academic-indigo" ${dOpts.theme === 'academic-indigo' ? 'selected' : ''}>Academic Indigo (Scholarly & Professional)</option>
                  <option value="modern-stem" ${dOpts.theme === 'modern-stem' ? 'selected' : ''}>Modern STEM Teal (High-Tech & Empirical)</option>
                  <option value="humanities-serif" ${dOpts.theme === 'humanities-serif' ? 'selected' : ''}>Warm Humanities (Classic Editorial Amber)</option>
                  <option value="clean-minimal" ${dOpts.theme === 'clean-minimal' ? 'selected' : ''}>Clean Minimalist (High Legibility & Modern Slate)</option>
                  <option value="vibrant-primary" ${dOpts.theme === 'vibrant-primary' ? 'selected' : ''}>Vibrant Primary (Active Elementary & Youth Engagement)</option>
                  <option value="botanical-sage" ${dOpts.theme === 'botanical-sage' ? 'selected' : ''}>Botanical Sage (Calm Nature & Life Sciences)</option>
                  <option value="cyber-dark" ${dOpts.theme === 'cyber-dark' ? 'selected' : ''}>Cyber Midnight (Dark High-Contrast & Computer Science)</option>
                  <option value="sunset-coral" ${dOpts.theme === 'sunset-coral' ? 'selected' : ''}>Sunset Terracotta (Creative Arts & Social Studies)</option>
                  <option value="nordic-frost" ${dOpts.theme === 'nordic-frost' ? 'selected' : ''}>Nordic Frost (Crisp Cyan & Arctic Clean)</option>
                  <option value="corporate-executive" ${dOpts.theme === 'corporate-executive' ? 'selected' : ''}>Corporate Executive (Navy & Gold Formal)</option>
                  <option value="custom" ${dOpts.theme === 'custom' ? 'selected' : ''}>🎨 Custom Color Palette & Visual Theme...</option>
                </select>
              </div>

              <!-- 2. Custom Palette Configuration (Revealed when theme is 'custom' or toggled) -->
              <div id="custom-palette-controls" class="${dOpts.theme === 'custom' ? '' : 'hidden'} p-3.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/30 space-y-3 animate-fade-in">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-indigo-950 dark:text-indigo-200 flex items-center gap-1.5">
                    <span>🎨</span> Custom Palette & Contrast
                  </span>
                  <span class="text-[10px] text-slate-500 font-mono">Hex & Swatch</span>
                </div>

                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Primary Color</label>
                    <div class="flex items-center gap-2">
                      <input type="color" id="opt-custom-primary" value="${dOpts.customPrimaryColor || '#4F46E5'}" class="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 bg-transparent shrink-0">
                      <input type="text" id="opt-custom-primary-text" value="${dOpts.customPrimaryColor || '#4F46E5'}" class="w-full px-2 py-1 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none">
                    </div>
                  </div>

                  <div>
                    <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Accent Color</label>
                    <div class="flex items-center gap-2">
                      <input type="color" id="opt-custom-secondary" value="${dOpts.customSecondaryColor || '#06B6D4'}" class="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 bg-transparent shrink-0">
                      <input type="text" id="opt-custom-secondary-text" value="${dOpts.customSecondaryColor || '#06B6D4'}" class="w-full px-2 py-1 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none">
                    </div>
                  </div>
                </div>

                <div>
                  <label class="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Canvas / Background Tone</label>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select id="opt-custom-bg" class="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none">
                      <option value="light" ${dOpts.customBackgroundColor === 'light' ? 'selected' : ''}>Light Clean Paper (#FFFFFF)</option>
                      <option value="warm-parchment" ${dOpts.customBackgroundColor === 'warm-parchment' ? 'selected' : ''}>Warm Parchment / Cream (#FDFBF7)</option>
                      <option value="dark-slate" ${dOpts.customBackgroundColor === 'dark-slate' ? 'selected' : ''}>Deep Midnight Slate (#0F172A)</option>
                      <option value="soft-pastel" ${dOpts.customBackgroundColor === 'soft-pastel' ? 'selected' : ''}>Soft Pastel Tint (#F0FDF4)</option>
                      <option value="custom-hex" ${dOpts.customBackgroundColor === 'custom-hex' ? 'selected' : ''}>Custom Hex Color</option>
                    </select>
                    <div class="flex items-center gap-1.5 ${dOpts.customBackgroundColor === 'custom-hex' ? '' : 'hidden'}" id="custom-bg-hex-wrapper">
                      <input type="color" id="opt-custom-bg-color" value="${dOpts.customBgHex || '#F8FAFC'}" class="w-7 h-7 rounded cursor-pointer border-0 p-0 bg-transparent shrink-0">
                      <input type="text" id="opt-custom-bg-hex" value="${dOpts.customBgHex || '#F8FAFC'}" class="w-full px-2 py-1 text-xs font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none">
                    </div>
                  </div>
                </div>

                <!-- Live Swatch Preview Pill -->
                <div class="p-2.5 rounded-xl border border-slate-200 dark:border-slate-750 flex items-center justify-between text-xs transition-colors shadow-2xs" id="live-swatch-preview" style="background-color: ${dOpts.customBackgroundColor === 'dark-slate' ? '#0F172A' : (dOpts.customBackgroundColor === 'warm-parchment' ? '#FDFBF7' : (dOpts.customBackgroundColor === 'custom-hex' ? (dOpts.customBgHex || '#F8FAFC') : '#FFFFFF'))}; color: ${dOpts.customBackgroundColor === 'dark-slate' ? '#FFFFFF' : '#0F172A'};">
                  <div class="flex items-center gap-2">
                    <span class="w-4 h-4 rounded-full shadow-2xs shrink-0" style="background-color: ${dOpts.customPrimaryColor || '#4F46E5'};"></span>
                    <span class="w-4 h-4 rounded-full shadow-2xs shrink-0" style="background-color: ${dOpts.customSecondaryColor || '#06B6D4'};"></span>
                    <span class="text-[11px] font-bold">Palette Harmony Preview</span>
                  </div>
                  <span class="text-[10px] font-mono px-2 py-0.5 rounded shadow-2xs font-bold" style="background-color: ${dOpts.customPrimaryColor || '#4F46E5'}; color: #FFFFFF;">
                    Primary Pill
                  </span>
                </div>
              </div>

              <!-- 3. Typography & Density Controls -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Typography Pairing</label>
                  <select id="opt-typography" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
                    <option value="scholarly-serif" ${dOpts.typographyStyle === 'scholarly-serif' ? 'selected' : ''}>Scholarly Serif (Newsreader / Inter)</option>
                    <option value="lexend-accessible" ${dOpts.typographyStyle === 'lexend-accessible' ? 'selected' : ''}>Accessible Reading (Lexend — Low Visual Crowding)</option>
                    <option value="atkinson-hyperlegible" ${dOpts.typographyStyle === 'atkinson-hyperlegible' ? 'selected' : ''}>Hyperlegible Sans (Atkinson — High Character Clarity)</option>
                    <option value="modern-sans" ${dOpts.typographyStyle === 'modern-sans' ? 'selected' : ''}>Modern Clean Sans (Plus Jakarta / Inter)</option>
                    <option value="technical-mono" ${dOpts.typographyStyle === 'technical-mono' ? 'selected' : ''}>Technical Monospace & Code</option>
                    <option value="friendly-humanist" ${dOpts.typographyStyle === 'friendly-humanist' ? 'selected' : ''}>Friendly Humanist (Calibri / Segoe UI)</option>
                    <option value="classic-editorial" ${dOpts.typographyStyle === 'classic-editorial' ? 'selected' : ''}>Classic Editorial (Merriweather)</option>
                    <option value="bold-minimalist" ${dOpts.typographyStyle === 'bold-minimalist' ? 'selected' : ''}>Bold Swiss Minimalist</option>
                  </select>
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Layout Spacing & Density</label>
                  <select id="opt-layout-density" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
                    <option value="balanced" ${dOpts.layoutDensity === 'balanced' ? 'selected' : ''}>Balanced & Harmonious (Standard)</option>
                    <option value="spacious" ${dOpts.layoutDensity === 'spacious' ? 'selected' : ''}>Spacious & Airy (Low Cognitive Load)</option>
                    <option value="dense" ${dOpts.layoutDensity === 'dense' ? 'selected' : ''}>Dense & Information-Rich (Summary)</option>
                  </select>
                </div>
              </div>

              <!-- 4. Visual Container & Graphic Style -->
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Graphic Element & Container Style</label>
                <select id="opt-visual-style" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
                  <option value="modern-flat" ${dOpts.visualStyle === 'modern-flat' ? 'selected' : ''}>Modern Flat Cards & Clean Vector Badges</option>
                  <option value="illustrated-card" ${dOpts.visualStyle === 'illustrated-card' ? 'selected' : ''}>Illustrated Infographic & Soft Glow Containers</option>
                  <option value="technical-blueprint" ${dOpts.visualStyle === 'technical-blueprint' ? 'selected' : ''}>Technical Blueprint & Mathematical Grid</option>
                  <option value="minimalist-swiss" ${dOpts.visualStyle === 'minimalist-swiss' ? 'selected' : ''}>Minimalist Swiss Typography & Geometric Dividers</option>
                  <option value="editorial-journal" ${dOpts.visualStyle === 'editorial-journal' ? 'selected' : ''}>Editorial Journal & Formal Ruled Lines</option>
                </select>
              </div>

              <!-- 4B. Picture & Image Source (Google / Web / Any Website / Diagrams) -->
              <div class="p-3.5 rounded-xl border border-violet-200/80 dark:border-violet-800/70 bg-violet-50/40 dark:bg-violet-950/25 space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <label for="opt-image-source" class="block text-xs font-bold text-violet-950 dark:text-violet-200 flex items-center gap-1.5">
                    <span>🌐</span>
                    <span>Picture & Image Source</span>
                  </label>
                  <span class="text-[10px] font-mono text-violet-600 dark:text-violet-300 font-semibold">Google • Web • Any Site</span>
                </div>
                <select id="opt-image-source" class="w-full px-3 py-2 text-xs rounded-xl border border-violet-200 dark:border-violet-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
                  <option value="web-auto" ${(dOpts.imageSource || 'web-auto') === 'web-auto' ? 'selected' : ''}>🌐 Auto Web / Google Photos + Diagrams (Recommended)</option>
                  <option value="web-search" ${dOpts.imageSource === 'web-search' ? 'selected' : ''}>🔍 Web & Google Images Search</option>
                  <option value="custom-urls" ${dOpts.imageSource === 'custom-urls' ? 'selected' : ''}>🔗 Paste Image / Website URLs (Google, Wikipedia, Any Site)</option>
                  <option value="svg-diagrams" ${dOpts.imageSource === 'svg-diagrams' ? 'selected' : ''}>📐 Built-in Vector Diagrams Only (Offline)</option>
                </select>

                <div id="custom-image-urls-box" class="${dOpts.imageSource === 'custom-urls' ? '' : 'hidden'} space-y-2 pt-1">
                  <div class="flex items-center justify-between">
                    <label for="opt-custom-image-urls" class="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Image or Website Links (1 per line)</label>
                    <button type="button" id="browse-web-images-preset-btn" class="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer">
                      + Search Google / Web
                    </button>
                  </div>
                  <textarea id="opt-custom-image-urls" rows="3" class="w-full p-2.5 text-[11px] font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none leading-relaxed" placeholder="Paste direct image addresses from Google Images or any webpage URL (1 per line):&#10;https://upload.wikimedia.org/.../image.jpg&#10;https://en.wikipedia.org/wiki/Photosynthesis">${escapeHtml(dOpts.customImageUrls || '')}</textarea>
                </div>
                <p class="text-[10.5px] text-slate-500 dark:text-slate-400 leading-snug">
                  You can also click <strong>🌐 Google / Web Image</strong> on any generated slide, poster, worksheet figure, or flashcard to swap pictures anytime.
                </p>
              </div>

              <!-- 5. Freeform Custom Visual Directives Textarea -->
              <div>
                <div class="flex items-center justify-between mb-1">
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-300">Custom Visual Directives & Art Direction</label>
                  <span class="text-[10px] text-slate-400">Optional Aesthetic Prompt</span>
                </div>
                <textarea id="opt-custom-visual-directives" rows="2" class="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:border-indigo-500 outline-none leading-relaxed resize-y" placeholder="Describe your exact visual vision (e.g. Bauhaus geometric layout, pastel tones, hand-drawn sketch icons, dark high-contrast with neon cyan highlights, or vintage 1970s science manual)...">${escapeHtml(dOpts.customVisualDirectives || '')}</textarea>
              </div>

              <!-- Category-Specific Delivery Controls -->
              ${activeCat.id === 'presentation' ? `
                <div class="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <span class="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">Slide Deck Specifications</span>
                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Slide Count</label>
                      <select id="opt-slide-count" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
                        <option value="5" ${dOpts.slideCount == 5 ? 'selected' : ''}>5 Slides (Quick Spark)</option>
                        <option value="8" ${dOpts.slideCount == 8 ? 'selected' : ''}>8 Slides (Standard Lesson)</option>
                        <option value="10" ${dOpts.slideCount == 10 ? 'selected' : ''}>10 Slides (Deep Dive)</option>
                        <option value="12" ${dOpts.slideCount == 12 ? 'selected' : ''}>12 Slides (Full Lecture)</option>
                      </select>
                    </div>
                    <div>
                      <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Aspect Ratio</label>
                      <select id="opt-aspect" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
                        <option value="16:9" ${dOpts.aspectRatio === '16:9' ? 'selected' : ''}>16:9 Widescreen</option>
                        <option value="4:3" ${dOpts.aspectRatio === '4:3' ? 'selected' : ''}>4:3 Standard</option>
                      </select>
                    </div>
                  </div>

                  <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <div>
                      <span class="text-xs font-bold text-slate-800 dark:text-slate-200 block">Include Speaker Notes</span>
                      <span class="text-[11px] text-slate-500 dark:text-slate-400">Teacher verbal script for each slide</span>
                    </div>
                    <input type="checkbox" id="opt-speaker-notes" ${dOpts.speakerNotes !== false ? 'checked' : ''} class="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer">
                  </div>
                </div>
              ` : ''}

              ${activeCat.id === 'poster' ? `
                <div class="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <span class="text-[11px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 block">Poster Layout Specifications</span>
                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Orientation</label>
                      <select id="opt-orientation" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
                        <option value="portrait" ${dOpts.orientation === 'portrait' ? 'selected' : ''}>Portrait (Vertical Wall Poster)</option>
                        <option value="landscape" ${dOpts.orientation === 'landscape' ? 'selected' : ''}>Landscape (Horizontal Display)</option>
                      </select>
                    </div>
                    <div>
                      <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Layout Structure</label>
                      <select id="opt-layout" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
                        <option value="3-column-grid" ${dOpts.layout === '3-column-grid' ? 'selected' : ''}>3-Column Infographic Grid</option>
                        <option value="focal-hero" ${dOpts.layout === 'focal-hero' ? 'selected' : ''}>Focal Hero & Key Takeaways</option>
                        <option value="process-flow" ${dOpts.layout === 'process-flow' ? 'selected' : ''}>Sequential Process Flow</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Page Dimension</label>
                    <select id="opt-page-size" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
                      <option value="letter" ${dOpts.pageSize === 'letter' ? 'selected' : ''}>Letter (8.5 × 11 in) — Standard Printer</option>
                      <option value="a4" ${dOpts.pageSize === 'a4' ? 'selected' : ''}>A4 (210 × 297 mm)</option>
                      <option value="poster-large" ${dOpts.pageSize === 'poster-large' ? 'selected' : ''}>Large Poster (18 × 24 in) — Wall Print</option>
                    </select>
                  </div>
                </div>
              ` : ''}

              ${activeCat.id === 'worksheet' || activeCat.id === 'assessment' ? `
                <div class="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <span class="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block">Document Specifications</span>
                  <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <div>
                      <span class="text-xs font-bold text-slate-800 dark:text-slate-200 block">Teacher Answer Key</span>
                      <span class="text-[11px] text-slate-500 dark:text-slate-400">Generate full answers & grading criteria</span>
                    </div>
                    <input type="checkbox" id="opt-answer-key" ${dOpts.includeAnswerKey !== false ? 'checked' : ''} class="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer">
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Spacing / Layout</label>
                      <select id="opt-spacing" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
                        <option value="spacious" ${dOpts.spacing === 'spacious' ? 'selected' : ''}>Spacious (Ample Student Space)</option>
                        <option value="compact" ${dOpts.spacing === 'compact' ? 'selected' : ''}>Compact (Paper-Saving)</option>
                      </select>
                    </div>
                    <div>
                      <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Cognitive Rubric</label>
                      <select id="opt-rubric" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
                        <option value="included" ${dOpts.rubric === 'included' ? 'selected' : ''}>Include 4-Level Matrix</option>
                        <option value="none" ${dOpts.rubric === 'none' ? 'selected' : ''}>Points Only</option>
                      </select>
                    </div>
                  </div>
                </div>
              ` : ''}

              ${activeCat.id === 'flashcards' ? `
                <div class="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">Flashcard Deck Count</span>
                  <select id="opt-card-count" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
                    <option value="8" ${dOpts.cardCount == 8 ? 'selected' : ''}>8 Essential Concept Cards</option>
                    <option value="12" ${dOpts.cardCount == 12 ? 'selected' : ''}>12 Standard Study Cards</option>
                    <option value="16" ${dOpts.cardCount == 16 ? 'selected' : ''}>16 Deep Review Cards</option>
                  </select>
                </div>
              ` : ''}

              ${activeCat.id === 'diagram' ? `
                <div class="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <span class="text-[11px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 block">Diagram Architecture</span>
                  <select id="opt-diagram-type" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none">
                    <option value="concept-map" ${dOpts.diagramType === 'concept-map' ? 'selected' : ''}>Concept Map (Hierarchical Network)</option>
                    <option value="flowchart" ${dOpts.diagramType === 'flowchart' ? 'selected' : ''}>Decision Logic Flowchart</option>
                    <option value="timeline" ${dOpts.diagramType === 'timeline' ? 'selected' : ''}>Chronological Timeline</option>
                    <option value="comparison" ${dOpts.diagramType === 'comparison' ? 'selected' : ''}>Comparative Venn / Matrix</option>
                  </select>
                </div>
              ` : ''}

              <!-- AI Synthesis Readiness Badge -->
              <div class="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-800/60 text-xs">
                <div class="flex items-center gap-2 mb-1">
                  <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span class="font-bold text-indigo-950 dark:text-indigo-200">Custom Design Synthesis Ready</span>
                </div>
                <p class="text-[11px] text-slate-600 dark:text-slate-400">
                  Synthesizes custom visual styling, art direction, and pedagogical layouts using connected AI models or built-in offline engine.
                </p>
              </div>

            </div>
          </div>

          <!-- STEP 4: PEDAGOGICAL PROMPT PREVIEW -->
          <div class="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="w-5 h-5 rounded-full bg-indigo-600 text-white font-mono text-[10px] font-bold flex items-center justify-center">4</span>
                <h3 class="text-xs font-bold font-scholarly text-slate-900 dark:text-white">Prompt Preview</h3>
                ${activeStudioState.userCustomPrompt !== null ? `
                  <span class="ws-state-pill editing">
                    <span class="w-2 h-2 rounded-full bg-purple-500"></span>
                    <span>Customized Prompt</span>
                  </span>
                ` : `
                  <span class="ws-state-pill prompt-preview">
                    <span class="w-2 h-2 rounded-full bg-indigo-500"></span>
                    <span>Live Prompt Preview</span>
                  </span>
                `}
              </div>

              <!-- Action Controls -->
              <div class="flex items-center gap-1.5 self-end sm:self-auto">
                ${activeStudioState.userCustomPrompt !== null ? `
                  <button id="output-reset-prompt-btn" type="button" class="px-2 py-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors flex items-center gap-1" title="Reset to auto-compiled prompt">
                    <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                    <span>Reset</span>
                  </button>
                ` : ''}

                <button id="output-toggle-edit-prompt-btn" type="button" class="px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-750 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-1">
                  <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                  <span>${activeStudioState.isPromptEditable ? 'Done Editing' : 'Edit Prompt'}</span>
                </button>

                <button id="output-copy-prompt-btn" type="button" class="px-2.5 py-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900 rounded-lg transition-colors flex items-center gap-1">
                  <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
                  <span>Copy</span>
                </button>
              </div>
            </div>

            <!-- Monospace Prompt Display Box -->
            <div class="relative rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-[#0B1120] overflow-hidden transition-colors">
              ${activeStudioState.isPromptEditable ? `
                <textarea id="output-editable-prompt-text" class="w-full h-56 p-3 bg-transparent font-mono text-[11.5px] text-slate-800 dark:text-slate-100 border-0 outline-none resize-y leading-relaxed focus:ring-1 focus:ring-indigo-500/50" placeholder="Customize pedagogical prompt...">${escapeHtml(currentPrompt)}</textarea>
              ` : `
                <pre id="output-prompt-pre" class="whitespace-pre-wrap font-mono text-[11.5px] text-slate-700 dark:text-slate-300 select-all p-3 max-h-56 overflow-y-auto leading-relaxed selection:bg-indigo-100 dark:selection:bg-indigo-900/60">${escapeHtml(currentPrompt)}</pre>
              `}
            </div>

            <div class="flex items-center justify-between text-[10.5px] text-slate-500 dark:text-slate-400 px-0.5">
              <span>💡 Live prompt for pedagogical engine.</span>
              <span id="output-prompt-stats" class="font-mono">${currentPrompt.length} chars • ~${Math.round(currentPrompt.split(/\s+/).filter(Boolean).length)} words</span>
            </div>
          </div>

          <!-- STEP 5: GENERATE BUTTON -->
          <div class="pt-3 border-t border-slate-100 dark:border-slate-800">
            <button id="generate-output-btn" class="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 group">
              <span class="text-base group-hover:rotate-12 transition-transform">✨</span>
              <span>Generate Educational Output</span>
            </button>
          </div>
        </div>

      </section>

      <!-- ================================================================= -->
      <!-- STEP 5 & 6: DEDICATED OUTPUT WORKSPACE & PREVIEW/EDITOR           -->
      <!-- ================================================================= -->
      <section id="output-workspace-container" class="scroll-mt-20 ${hasOutput ? '' : 'hidden'}">
        ${hasOutput ? renderActiveOutputWorkspace(activeStudioState.activeOutput) : ''}
      </section>

      <!-- ================================================================= -->
      <!-- RECENT GENERATED OUTPUTS (Deliverables Created in this Atelier)   -->
      <!-- ================================================================= -->
      ${renderRecentOutputsSection(savedOutputs)}

      <!-- ================================================================= -->
      <!-- OUTPUT TEMPLATES REPERTOIRE (Curated Educational Deliverables)    -->
      <!-- ================================================================= -->
      ${renderOutputTemplatesSection()}

    </div>
  `;
}

// =========================================================================
// 2. ACTIVE OUTPUT WORKSPACE (Specialized Preview, Editor & Real Exports)
// =========================================================================
function renderActiveOutputWorkspace(output) {
  const isPresentation = output.category === 'presentation';
  const isPoster = output.category === 'poster';
  const isWorksheet = output.category === 'worksheet';
  const isDiagram = output.category === 'diagram';
  const isFlashcards = output.category === 'flashcards';
  const isAssessment = output.category === 'assessment';
  const isBanner = output.category === 'banner';
  const isPromptTab = activeStudioState.workspaceTab === 'prompt';

  return `
    <div class="bg-white dark:bg-slate-850 rounded-2xl border border-slate-200/90 dark:border-slate-750 shadow-md overflow-hidden transition-all">
      
      <!-- Workspace Top Toolbar -->
      <div class="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="text-2xl shrink-0">${output.icon || '📄'}</span>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-base font-bold font-scholarly text-slate-900 dark:text-white leading-snug" id="workspace-output-title">
                ${escapeHtml(output.title)}
              </h3>
              <span class="text-[10px] font-bold px-2.5 py-0.5 rounded-md leading-normal whitespace-nowrap shrink-0 bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                ${escapeHtml(output.typeLabel || output.category)}
              </span>
            </div>
            <p class="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
              ${escapeHtml(output.subject || 'General')} • ${escapeHtml(output.gradeLevel || output.educationalLevel || '')} • Ready to Edit & Export
            </p>
          </div>
        </div>

        <!-- Action Controls & Real Exports (Restrained Hierarchy with Unified SVGs) -->
        <div class="flex items-center gap-2 shrink-0 flex-wrap">
          <button id="save-to-library-btn" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer">
            <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" /></svg>
            <span>Save to Library</span>
          </button>

          <button id="output-share-link-btn" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer" title="Share direct link to this output">
            <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
            <span>Share Link</span>
          </button>

          <!-- Real Export Controls -->
          ${isPresentation ? `
            <button id="export-pptx-btn" class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer">
              <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
              <span>Download PowerPoint (.pptx)</span>
            </button>
            <button id="export-html-slides-btn" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer">
              <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5" /></svg>
              <span>Projector View</span>
            </button>
          ` : ''}

          ${isPoster || isDiagram || isBanner ? `
            <button id="export-pdf-poster-btn" class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer">
              <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5z" /></svg>
              <span>High-Res Poster Print (PDF)</span>
            </button>
            <button id="export-svg-btn" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer">
              <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
              <span>Download SVG</span>
            </button>
          ` : ''}

          ${isWorksheet || isAssessment ? `
            <button id="export-docx-btn" class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer">
              <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
              <span>Download Word (.docx)</span>
            </button>
            <button id="print-worksheet-btn" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer">
              <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5z" /></svg>
              <span>Print Handout</span>
            </button>
          ` : ''}

          <button id="export-accessible-html-btn" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer" title="Export interactive accessible student handout with font/spacing controls, audio read-aloud, and fillable typing boxes">
            <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5a1.5 1.5 0 110 3 1.5 1.5 0 010-3zM4.5 9.75h15m-7.5 0v9.75m0-5.25l-3.75 5.25m3.75-5.25l3.75 5.25" /></svg>
            <span>Accessible Handout (.html)</span>
          </button>

          ${isFlashcards ? `
            <button id="print-flashcards-btn" class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer">
              <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5z" /></svg>
              <span>Print 2-Sided Cards</span>
            </button>
          ` : ''}

          <button id="export-markdown-btn" class="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer" title="Export Markdown" aria-label="Export Markdown">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
          </button>
        </div>
      </div>

      <!-- Workspace View Switcher (Deliverable vs Prompt Preview) -->
      <div class="px-5 sm:px-6 py-2.5 bg-slate-100/80 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div class="flex items-center gap-1.5">
          <button id="ws-tab-deliverable-btn" class="px-3 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer ${!isPromptTab ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'}">
            <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 7.125C2.25 6.504 2.754 6 3.375 6h6c.621 0 1.125.504 1.125 1.125v3.75c0 .621-.504 1.125-1.125 1.125h-6a1.125 1.125 0 01-1.125-1.125v-3.75zM14.25 8.625c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v8.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 01-1.125-1.125v-8.25zM3.75 16.125c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v2.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 01-1.125-1.125v-2.25z" /></svg>
            <span>Deliverable View</span>
          </button>
          <button id="ws-tab-prompt-btn" class="px-3 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center gap-1.5 ${isPromptTab ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'}">
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg>
            <span>Prompt Preview</span>
            <span class="text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${isPromptTab ? 'bg-indigo-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}">AI Source</span>
          </button>
        </div>

        ${isPromptTab ? `
          <div class="flex items-center gap-1.5 self-end sm:self-auto">
            <button id="ws-copy-prompt-btn" class="px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-white dark:bg-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 border border-slate-200 dark:border-slate-600 rounded-lg transition-colors flex items-center gap-1">
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
              <span>Copy Prompt</span>
            </button>
            <button id="ws-edit-prompt-btn" class="px-2.5 py-1 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center gap-1 shadow-2xs" title="Edit this prompt in the creator above">
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
              <span>Edit in Creator</span>
            </button>
          </div>
        ` : `
          <!-- Live Accessible Reading, Spacing & Audio Read-Aloud Controls -->
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-[10.5px] font-bold text-slate-500 dark:text-slate-400 mr-0.5">Reading Access:</span>
            <select id="out-reading-font" class="text-[11px] px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 outline-none" title="Reading font">
              <option value="default" ${(store.getReadingPrefs?.().font || 'default') === 'default' ? 'selected' : ''}>Theme Font</option>
              <option value="lexend" ${store.getReadingPrefs?.().font === 'lexend' ? 'selected' : ''}>Lexend (Accessible)</option>
              <option value="atkinson" ${store.getReadingPrefs?.().font === 'atkinson' ? 'selected' : ''}>Atkinson Hyperlegible</option>
              <option value="sans" ${store.getReadingPrefs?.().font === 'sans' ? 'selected' : ''}>Clean Sans</option>
            </select>
            <select id="out-reading-size" class="text-[11px] px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 outline-none" title="Text size">
              <option value="md" ${(store.getReadingPrefs?.().size || 'md') === 'md' ? 'selected' : ''}>Size: M</option>
              <option value="lg" ${store.getReadingPrefs?.().size === 'lg' ? 'selected' : ''}>Size: L</option>
              <option value="xl" ${store.getReadingPrefs?.().size === 'xl' ? 'selected' : ''}>Size: XL</option>
            </select>
            <button type="button" id="out-reading-spacing-btn" class="px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${store.getReadingPrefs?.().spacing === 'spacious' ? 'bg-teal-600 text-white border-teal-600' : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600'}" title="Toggle wide line & letter spacing">
              ↔ Wide Spacing
            </button>
            <button type="button" id="out-reading-warm-btn" class="px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${store.getReadingPrefs?.().warmTint ? 'bg-amber-600 text-white border-amber-600' : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600'}" title="Toggle low-glare warm tint">
              🌤️ Low-Glare
            </button>
            ${isSpeechSupported() ? `
              <button type="button" id="out-read-aloud-btn" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 transition-colors cursor-pointer" title="Listen to generated material read aloud">
                🔊 Read Aloud
              </button>
              <button type="button" id="out-stop-aloud-btn" class="hidden px-2 py-1 rounded-lg text-[11px] font-bold bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer">
                ⏹ Stop
              </button>
            ` : ''}
          </div>
        `}
      </div>

      <!-- Specialized Workspace Layout -->
      ${(() => {
        const rp = store.getReadingPrefs ? store.getReadingPrefs() : { font: 'default', size: 'md', spacing: 'normal', warmTint: false };
        const fontCls = rp.font === 'lexend' ? 'pedaia-reading-lexend' : rp.font === 'atkinson' ? 'pedaia-reading-atkinson' : rp.font === 'sans' ? 'pedaia-reading-sans' : '';
        const spacingCls = rp.spacing === 'spacious' ? 'pedaia-reading-spacious' : '';
        const warmCls = rp.warmTint ? 'pedaia-reading-warm' : '';
        const sizeStyle = rp.size === 'xl' ? 'font-size: 1.18rem;' : rp.size === 'lg' ? 'font-size: 1.07rem;' : '';
        return `
      <div class="p-6 ${fontCls} ${spacingCls} ${warmCls}" style="${sizeStyle}">
        ${isPromptTab ? renderOutputPromptWorkspace(output) : `
          ${isPresentation ? renderSlideWorkspace(output) : ''}
          ${isPoster ? renderPosterWorkspace(output) : ''}
          ${isWorksheet ? renderWorksheetWorkspace(output) : ''}
          ${isDiagram ? renderDiagramWorkspace(output) : ''}
          ${isFlashcards ? renderFlashcardsWorkspace(output) : ''}
          ${isAssessment ? renderAssessmentWorkspace(output) : ''}
          ${isBanner ? renderBannerWorkspace(output) : ''}
          ${!isPresentation && !isPoster && !isWorksheet && !isDiagram && !isFlashcards && !isAssessment && !isBanner ? renderGenericWorkspace(output) : ''}
        `}
      </div>`;
      })()}

    </div>
  `;
}

function renderOutputPromptWorkspace(output) {
  const promptText = output.prompt || buildAiOutputPrompt({
    activeCategoryId: output.category,
    activeTypeId: output.typeId,
    typeLabel: output.typeLabel,
    formData: {
      subject: output.subject,
      educationalLevel: output.educationalLevel,
      gradeLevel: output.gradeLevel,
      topic: output.topic,
      objectives: output.objectives || '',
      competency: output.competency || '',
      targetAudience: output.targetAudience || '',
      contentRequirements: output.contentRequirements || ''
    },
    designOptions: activeStudioState.designOptions
  });

  const charCount = promptText.length;
  const wordCount = promptText.split(/\s+/).filter(Boolean).length;

  return `
    <div class="space-y-4 animate-fade-in">
      <div class="p-4 bg-slate-50 dark:bg-[#0B1120] rounded-xl border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 font-mono text-xs leading-relaxed max-h-[560px] overflow-y-auto selection:bg-indigo-100 dark:selection:bg-indigo-900/60">
        <pre class="whitespace-pre-wrap select-all font-mono">${escapeHtml(promptText)}</pre>
      </div>

      <div class="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2 px-1">
        <div class="flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>Source Pedagogical Prompt Used for Generation</span>
        </div>
        <div class="flex items-center gap-3 font-mono text-[11px]">
          <span>${charCount} characters</span>
          <span>•</span>
          <span>~${wordCount} words</span>
          <span>•</span>
          <span>${escapeHtml(output.typeLabel || output.category)}</span>
        </div>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------------------
// Presentation Slide Deck Editor Workspace
// -------------------------------------------------------------------------
function renderSlideWorkspace(output) {
  const slides = output.slides || [];
  const currentIdx = Math.min(activeStudioState.activeSlideIndex, Math.max(0, slides.length - 1));
  const activeSlide = slides[currentIdx] || { title: 'Slide Title', bullets: [], speakerNotes: '' };
  const theme = resolveDesignTheme(output.designOptions || activeStudioState.designOptions);

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      <!-- Slide Thumbnails Strip (3 cols) -->
      <div class="lg:col-span-3 space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
        <div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
          <span class="text-xs font-bold text-slate-700 dark:text-slate-300">Slide Deck (${slides.length})</span>
          <button id="add-slide-btn" class="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
            <span>+ Add Slide</span>
          </button>
        </div>

        <div class="space-y-2">
          ${slides.map((s, idx) => `
            <div data-slide-index="${idx}" class="slide-thumb p-3 rounded-xl border cursor-pointer transition-all ${idx === currentIdx ? 'ring-2 ring-indigo-500/30' : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-750 hover:border-slate-300'}"
                 style="${idx === currentIdx ? `background: ${theme.primary}15; border-color: ${theme.primary};` : ''}">
              <div class="flex items-center justify-between text-[10px] font-bold mb-1">
                <span style="color: ${theme.primary};">SLIDE ${idx + 1}</span>
                <span class="px-1.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">${escapeHtml(s.slideType || 'Content')}</span>
              </div>
              <h4 class="text-xs font-bold text-slate-800 dark:text-slate-200 truncate" style="font-family: ${theme.fontFamily};">${escapeHtml(s.title || `Slide ${idx + 1}`)}</h4>
              <p class="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">${escapeHtml(((s.bullets && s.bullets[0]) || (idx === 0 ? 'Title & Overview' : 'Slide Content')).replace(/\*\*/g, ''))}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Slide Preview Canvas (6 cols) -->
      <div class="lg:col-span-6 flex flex-col justify-between">
        
        <!-- Editorial Slide Canvas (Role-Aware Title vs Content Architecture, Zero Redundant Slop) -->
        ${(() => {
          const isTitleSlide = currentIdx === 0;
          const ds = theme.densitySpec || { slidePad: 'p-5 sm:p-7', bodyLeading: 'leading-relaxed', listGap: 'space-y-2.5' };
          const ss = theme.styleSpec || { outerRadius: 'rounded-xl', innerRadius: 'rounded-lg', shadow: 'shadow-lg', headerRule: 'border-b', surfaceTexture: '' };
          const slideNumPadded = String(currentIdx + 1).padStart(2, '0');
          const totalPadded = String(slides.length).padStart(2, '0');
          const slideBullets = (activeSlide.bullets || []).slice(0, 3);
          const surfaceBg = theme.isDark ? theme.bgDark : theme.bgLight;
          const subtleRule = theme.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.12)';
          const fallbackSvg = activeSlide.visualSvg || generateEducationalVisual({
            topic: output.topic || activeSlide.title,
            subject: output.subject,
            slideType: activeSlide.slideType,
            slideIndex: currentIdx,
            theme
          });
          const visualHtml = activeSlide.customImage
            ? renderWebImageWithFallback({
                src: activeSlide.customImage,
                alt: activeSlide.visualCaption || activeSlide.title || 'Slide Picture',
                fallbackSvg
              })
            : fallbackSvg;
          const sourceLabel = activeSlide.customImage
            ? (activeSlide.imageSourceDomain || getSafeDomainLabel(activeSlide.customImage))
            : `Fig. ${currentIdx + 1}`;
          return `
        <div class="w-full min-h-[345px] sm:min-h-[370px] ${ss.outerRadius} ${ds.slidePad} flex flex-col justify-between ${ss.shadow} relative overflow-hidden border"
             style="background-color: ${surfaceBg}; background-image: ${theme.gradient}; ${ss.surfaceTexture} border-color: ${subtleRule}; color: ${theme.textColor}; font-family: ${theme.fontFamily};">
          
          <!-- Restrained Top Editorial Accent Strip -->
          <div class="absolute top-0 left-0 right-0 h-1" style="background: linear-gradient(90deg, ${theme.primary}, ${theme.secondary});"></div>

          <!-- Top Slide Eyebrow Bar -->
          <div class="flex items-center justify-between pb-2.5 ${ss.headerRule}" style="border-color: ${subtleRule};">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-[10px] font-mono uppercase tracking-[0.14em] font-bold truncate" style="color: ${theme.secondaryText};">
                ${escapeHtml(output.subject || 'Instructional Deck')}
              </span>
              <span class="opacity-40 text-[10px]" style="color: ${theme.mutedTextColor};">/</span>
              <span class="text-[10px] font-medium truncate" style="color: ${theme.mutedTextColor};">
                ${escapeHtml(activeSlide.slideType || (isTitleSlide ? 'Overview' : 'Concept'))}${output.gradeLevel ? ` • ${escapeHtml(output.gradeLevel)}` : ''}
              </span>
            </div>
            <span class="text-[10.5px] font-mono font-semibold tracking-wider shrink-0" style="color: ${theme.accentText};">
              ${slideNumPadded} / ${totalPadded}
            </span>
          </div>

          <!-- Role-Aware Slide Body (Editorial Title Hero on Slide 1 vs Structured Dual-Coded Split on Content Slides) -->
          <div class="grid grid-cols-1 md:grid-cols-12 gap-5 my-auto items-center py-2">
            
            <!-- Text Column -->
            <div class="${isTitleSlide ? 'md:col-span-7' : 'md:col-span-6'} ${ds.listGap} min-w-0">
              ${isTitleSlide ? `
                <div class="w-10 h-0.5 rounded-full" style="background: ${theme.secondary};"></div>
                <h2 class="text-xl sm:text-2xl font-bold leading-tight tracking-tight"
                    style="color: ${theme.textColor}; font-family: ${theme.fontFamily};">
                  ${escapeHtml(activeSlide.title || 'Slide Title')}
                </h2>
                ${slideBullets.length > 0 ? `
                  <div class="space-y-1.5 pt-1 border-l-2 pl-3" style="border-color: ${theme.secondary}88;">
                    ${slideBullets.slice(0, 2).map(b => `
                      <p class="text-xs sm:text-[13px] ${ds.bodyLeading}" style="color: ${theme.mutedTextColor};">
                        ${formatBulletWithBold(escapeHtml(b))}
                      </p>
                    `).join('')}
                  </div>
                ` : ''}
              ` : `
                <div class="border-l-[3px] pl-3" style="border-color: ${theme.secondary};">
                  <h2 class="text-base sm:text-lg font-bold leading-snug tracking-tight"
                      style="color: ${theme.textColor}; font-family: ${theme.fontFamily};">
                    ${escapeHtml(activeSlide.title || 'Slide Title')}
                  </h2>
                </div>

                <ul class="${ds.listGap} pt-1">
                  ${slideBullets.map((b, bIdx) => `
                    <li class="flex items-start gap-2.5 text-xs sm:text-[13px] ${ds.bodyLeading}" style="color: ${theme.mutedTextColor};">
                      <span class="text-[10px] font-mono font-bold shrink-0 mt-1 opacity-90" style="color: ${theme.secondaryText};">0${bIdx + 1}</span>
                      <span class="min-w-0">${formatBulletWithBold(escapeHtml(b))}</span>
                    </li>
                  `).join('')}
                </ul>
              `}
            </div>

            <!-- Visual / Picture / Diagram Column -->
            <div class="${isTitleSlide ? 'md:col-span-5' : 'md:col-span-6'} flex flex-col items-center justify-center min-w-0">
              <div class="w-full aspect-[5/3] ${ss.innerRadius} overflow-hidden shadow-sm border relative group"
                   style="border-color: ${subtleRule}; background: ${theme.bgDark};">
                ${visualHtml}
                <div class="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded text-[8.5px] font-mono font-semibold bg-slate-950/75 text-slate-100 backdrop-blur-xs max-w-[85%] truncate">
                  ${escapeHtml(sourceLabel)}
                </div>
              </div>
              <span class="text-[10px] mt-1.5 font-medium text-center truncate max-w-full opacity-85" style="color: ${theme.mutedTextColor};">
                ${escapeHtml(activeSlide.visualCaption || getVisualCaption(output.topic || activeSlide.title, activeSlide.slideType, currentIdx + 1))}
              </span>
            </div>

          </div>

          <!-- Clean Classroom-Ready Slide Footer (Zero Internal Theme Metadata) -->
          <div class="pt-2 border-t flex items-center justify-between text-[10px] gap-3"
               style="border-color: ${subtleRule}; color: ${theme.mutedTextColor};">
            <span class="font-semibold truncate" style="color: ${theme.accentText};">${escapeHtml(output.topic || output.title || '')}</span>
            <span class="shrink-0 opacity-80">${escapeHtml(output.educationalLevel || 'Instructional Material')}</span>
          </div>

        </div>`;
        })()}

        <!-- Carousel & Visual Toolbar Controls -->
        <div class="space-y-2.5 pt-4">
          <div class="flex items-center justify-between">
            <button id="prev-slide-btn" class="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-40" ${currentIdx === 0 ? 'disabled' : ''}>
              ← Previous Slide
            </button>
            <span class="text-xs font-mono text-slate-500">Slide ${currentIdx + 1} of ${slides.length}</span>
            <button id="next-slide-btn" class="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-40" ${currentIdx >= slides.length - 1 ? 'disabled' : ''}>
              Next Slide →
            </button>
          </div>

          <!-- Visual Controls Row (Clean SVG Icons) -->
          <div class="flex items-center justify-center flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button id="upload-slide-image-btn" class="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer" title="Search Google / Web images or paste a link from any website">
              <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" /></svg>
              <span>Google / Web Image</span>
            </button>
            <button id="regenerate-slide-visual-btn" class="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer" title="Switch to / regenerate a built-in vector diagram">
              <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" /></svg>
              <span>Vector Diagram</span>
            </button>
            <button id="download-slide-svg-btn" class="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer" title="Download vector graphic of this slide's visual">
              <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
              <span>Download (.svg)</span>
            </button>
          </div>
        </div>

      </div>

      <!-- Active Slide Inline Editor (3 cols) -->
      <div class="lg:col-span-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700/80 space-y-3.5">
        <div class="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
          <span class="text-xs font-bold text-slate-800 dark:text-slate-200">Edit Slide ${currentIdx + 1}</span>
          <button id="delete-slide-btn" class="text-[11px] font-semibold text-rose-600 hover:underline" ${slides.length <= 1 ? 'disabled style="display:none;"' : ''}>
            Delete Slide
          </button>
        </div>

        <div>
          <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">Slide Title</label>
          <input type="text" id="edit-slide-title" value="${escapeHtml(activeSlide.title || '')}" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-900 dark:text-white font-medium outline-none">
        </div>

        <div>
          <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">Concise Bullets (Max 3, 1 per line)</label>
          <textarea id="edit-slide-bullets" rows="4" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-900 dark:text-white outline-none leading-relaxed">${escapeHtml((activeSlide.bullets || []).join('\n'))}</textarea>
        </div>

        <div>
          <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">Visual Figure Caption</label>
          <input type="text" id="edit-slide-visual-caption" value="${escapeHtml(activeSlide.visualCaption || '')}" placeholder="e.g. Fig 1: Mechanism Flow" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-900 dark:text-white outline-none">
        </div>

        <div>
          <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">Speaker Notes (Facilitator Script)</label>
          <textarea id="edit-slide-notes" rows="2" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-900 dark:text-white outline-none leading-relaxed text-[11px]">${escapeHtml(activeSlide.speakerNotes || '')}</textarea>
        </div>

        <button id="apply-slide-edit-btn" class="w-full py-2 px-3 rounded-lg text-white font-semibold text-xs transition-colors shadow-2xs"
                style="background: ${theme.primary};">
          Update Active Slide
        </button>
      </div>

    </div>
  `;
}

// -------------------------------------------------------------------------
// Educational Poster / Infographic Canvas Workspace
// -------------------------------------------------------------------------
function renderPosterWorkspace(output) {
  const theme = resolveDesignTheme(output.designOptions || activeStudioState.designOptions);
  const p = output.posterData || parsePosterData(output.output, output);
  const ds = theme.densitySpec || { posterPad: 'p-7 sm:p-10', bodyLeading: 'leading-relaxed', sectionGap: 'space-y-6' };
  const ss = theme.styleSpec || { outerRadius: 'rounded-xl', innerRadius: 'rounded-lg', shadow: 'shadow-lg', headerRule: 'border-b', cardChrome: 'border', surfaceTexture: '' };
  const subtleRule = theme.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)';
  const cardSurface = theme.isDark ? `${theme.cardDark}dd` : theme.cardLight;
  const surfaceBg = theme.isDark ? theme.bgDark : theme.bgLight;

  return `
    <div class="max-w-3xl mx-auto ${ss.outerRadius} ${ds.posterPad} ${ss.shadow} border relative overflow-hidden ${ds.sectionGap}"
         style="background-color: ${surfaceBg}; background-image: ${theme.gradient}; ${ss.surfaceTexture} border-color: ${subtleRule}; color: ${theme.textColor}; font-family: ${theme.fontFamily};">
      
      <!-- Top Editorial Accent Rule -->
      <div class="absolute top-0 left-0 right-0 h-1.5" style="background: linear-gradient(90deg, ${theme.primary}, ${theme.secondary});"></div>

      <!-- Editorial Publication Masthead -->
      <div class="pb-5 ${ss.headerRule} flex flex-col gap-2" style="border-color: ${subtleRule};">
        <div class="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono uppercase tracking-[0.14em] font-bold">
          <span style="color: ${theme.secondaryText};">
            ${escapeHtml(output.subject || 'Instructional Reference')}
          </span>
          <span class="opacity-80" style="color: ${theme.mutedTextColor};">
            ${escapeHtml(output.gradeLevel || output.educationalLevel || 'Classroom Poster')}
          </span>
        </div>
        <h1 class="text-2xl sm:text-3xl font-bold tracking-tight leading-tight"
            style="color: ${theme.textColor}; font-family: ${theme.fontFamily};">
          ${escapeHtml(p.headline)}
        </h1>
        <p class="text-xs sm:text-sm max-w-2xl ${ds.bodyLeading}" style="color: ${theme.mutedTextColor};">
          ${formatInlineMarkdown(p.subtitle)}
        </p>
      </div>

      <!-- Prominent Hero Infographic Visual Banner -->
      <div class="${ss.innerRadius} overflow-hidden border shadow-sm relative group"
           style="background: ${theme.bgDark}; border-color: ${subtleRule};">
        <div class="w-full h-44 sm:h-56 relative">
          ${(() => {
            const heroFallbackSvg = p.heroVisualSvg || generateEducationalVisual({
              topic: output.topic || p.headline,
              subject: output.subject,
              slideType: 'infographic',
              slideIndex: 0,
              theme,
              width: 700,
              height: 220
            });
            return p.heroImageUrl
              ? renderWebImageWithFallback({
                  src: p.heroImageUrl,
                  alt: p.headline || output.topic || 'Poster Hero Image',
                  fallbackSvg: heroFallbackSvg
                })
              : heroFallbackSvg;
          })()}
        </div>
        <div class="px-4 py-2 border-t flex flex-wrap items-center justify-between gap-2 text-[11px]"
             style="background: ${theme.isDark ? theme.cardDark : '#F8FAFC'}; border-color: ${subtleRule}; color: ${theme.isDark ? theme.mutedTextColor : '#475569'};">
          <span class="font-medium flex items-center gap-1.5 min-w-0 truncate" style="color: ${theme.isDark ? theme.textColor : '#0F172A'};">
            <span class="font-mono text-[10px] uppercase tracking-wider font-bold shrink-0" style="color: ${theme.secondary};">Fig. 1</span>
            <span class="truncate">${escapeHtml(p.heroImageAttribution || getVisualCaption(output.topic || p.headline, 'infographic', 1))}</span>
          </span>
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" id="poster-pick-hero-image-btn" class="px-2.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer transition-colors" title="Choose picture from Google or any website">
              Change Picture
            </button>
            <span class="text-[9.5px] font-mono font-semibold opacity-80">
              ${escapeHtml(p.heroImageUrl ? (p.heroImageDomain || getSafeDomainLabel(p.heroImageUrl)) : 'Concept Model')}
            </span>
          </div>
        </div>
      </div>

      <!-- Main Infographic 3-Column Editorial Pillars -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        ${p.cards.map((c, i) => `
          <div class="p-4 ${ss.innerRadius} ${ss.cardChrome} flex flex-col justify-between"
               style="background: ${cardSurface}; border-color: ${subtleRule}; border-top: 2px solid ${i === 1 ? theme.secondary : theme.primary};">
            <div>
              <div class="flex items-center justify-between mb-2.5">
                <span class="font-mono font-bold text-sm tracking-tight" style="color: ${i === 1 ? theme.secondaryText : theme.accentText};">
                  0${i+1}
                </span>
                <button type="button" data-poster-card-img-idx="${i}" class="poster-card-img-btn text-[10px] font-semibold px-2 py-0.5 rounded cursor-pointer hover:opacity-90 transition-opacity"
                        style="background: ${theme.secondary}18; color: ${theme.secondaryText}; border: 1px solid ${theme.secondary}44;"
                        title="Pick Google / Web Image for Pillar ${i+1}">
                  Swap Image
                </button>
              </div>

              <!-- Pillar Mini-Visual Diagram or Web Photo -->
              <div class="w-full h-24 ${ss.innerRadius} overflow-hidden mb-3 border relative"
                   style="background: ${theme.bgDark}; border-color: ${subtleRule};">
                ${(() => {
                  const cardFallbackSvg = c.visualSvg || generateEducationalVisual({
                    topic: c.title || output.topic,
                    subject: output.subject,
                    slideType: 'pillar',
                    slideIndex: i + 1,
                    theme,
                    width: 220,
                    height: 96
                  });
                  return c.customImage
                    ? renderWebImageWithFallback({
                        src: c.customImage,
                        alt: c.title || 'Pillar Image',
                        fallbackSvg: cardFallbackSvg
                      })
                    : cardFallbackSvg;
                })()}
              </div>

              <h3 class="text-sm font-bold mb-1.5 leading-snug" style="color: ${theme.textColor}; font-family: ${theme.fontFamily};">${escapeHtml(c.title)}</h3>
              <p class="text-xs ${ds.bodyLeading}" style="color: ${theme.mutedTextColor};">${formatInlineMarkdown(c.desc)}</p>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Editorial Synthesis Band: Governing Principle & Classroom Takeaway -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 border-t" style="border-color: ${subtleRule};">
        <div class="md:col-span-5 pl-3.5 border-l-[3px]" style="border-color: ${theme.secondary};">
          <span class="text-[10px] font-mono uppercase tracking-[0.14em] font-bold block mb-1"
                style="color: ${theme.secondaryText};">
            Governing Principle
          </span>
          <div class="text-xs sm:text-sm font-mono font-bold leading-snug" style="color: ${theme.textColor};">
            ${escapeHtml((p.statistics && p.statistics[0]) || `${output.topic}: Core Principle`)}
          </div>
        </div>
        <div class="md:col-span-7 pl-3.5 border-l-[3px]" style="border-color: ${theme.primary};">
          <span class="text-[10px] font-mono uppercase tracking-[0.14em] font-bold block mb-1"
                style="color: ${theme.accentText};">
            Key Instructional Takeaway
          </span>
          <p class="text-xs ${ds.bodyLeading}" style="color: ${theme.mutedTextColor};">
            ${formatInlineMarkdown(p.takeaways)}
          </p>
        </div>
      </div>

      <!-- Clean Classroom-Ready Footer -->
      <div class="pt-4 border-t flex items-center justify-between text-[10px] gap-3"
           style="border-color: ${subtleRule}; color: ${theme.mutedTextColor};">
        <span class="font-semibold">${escapeHtml(output.subject || 'Academic Poster')}${output.gradeLevel ? ` • ${escapeHtml(output.gradeLevel)}` : ''}</span>
        <span class="truncate opacity-85">${escapeHtml(output.topic || '')}</span>
      </div>

    </div>
  `;
}

// -------------------------------------------------------------------------
// Document / Worksheet Workspace (Student vs Teacher Answer Key)
// -------------------------------------------------------------------------
function renderWorksheetWorkspace(output) {
  const isAnswerKey = activeStudioState.activeTab === 'editor';
  const theme = resolveDesignTheme(output.designOptions || activeStudioState.designOptions);
  const ds = theme.densitySpec || { sheetPad: 'p-7 sm:p-10', bodyLeading: 'leading-relaxed', sectionGap: 'space-y-6' };
  const ss = theme.styleSpec || { outerRadius: 'rounded-xl', innerRadius: 'rounded-lg', headerRule: 'border-b-2' };

  return `
    <div class="space-y-4">
      
      <!-- Sub-tabs: Student Edition vs Teacher Answer Key -->
      <div class="flex items-center justify-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
        <button id="worksheet-student-tab" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${!isAnswerKey ? 'text-white shadow-xs' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-750'}"
                style="${!isAnswerKey ? `background: ${theme.primary};` : ''}">
          <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          <span>Student Worksheet Edition</span>
        </button>
        <button id="worksheet-teacher-tab" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${isAnswerKey ? 'text-white shadow-xs' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-750'}"
                style="${isAnswerKey ? `background: ${theme.primary};` : ''}">
          <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/></svg>
          <span>Teacher Key & Rubric Edition</span>
        </button>
      </div>

      <!-- Formatted Publication-Grade Paper Canvas -->
      <div class="max-w-3xl mx-auto bg-white dark:bg-slate-900 border border-slate-300/90 dark:border-slate-750 ${ds.sheetPad} ${ss.outerRadius} shadow-sm text-slate-900 dark:text-slate-100 ${ds.sectionGap}"
           style="font-family: ${theme.fontFamily};">
        
        <!-- Worksheet Header Block -->
        <div class="pb-4" style="border-bottom: 2px solid ${theme.primary};">
          <div class="flex flex-wrap justify-between items-start gap-2 mb-3">
            <div class="min-w-0">
              <span class="text-[11px] font-mono font-bold uppercase tracking-[0.12em]" style="color: ${theme.primary};">
                ${escapeHtml(output.subject || 'General')}${output.gradeLevel || output.educationalLevel ? ` • ${escapeHtml(output.gradeLevel || output.educationalLevel)}` : ''}
              </span>
              <h1 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug mt-0.5" style="font-family: ${theme.fontFamily};">
                ${escapeHtml(output.title)}
              </h1>
            </div>
            ${isAnswerKey ? `
              <span class="px-2.5 py-1 rounded font-mono text-[10.5px] font-bold tracking-wider border shrink-0"
                    style="background: ${theme.secondary}18; color: ${theme.secondary}; border-color: ${theme.secondary}55;">
                TEACHER KEY
              </span>
            ` : ''}
          </div>

          <!-- Typeset Fillable Student / Date / Score Header (Clean Horizontal Rules, Zero Awkward Wrapping) -->
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 text-xs border-t border-slate-200 dark:border-slate-800">
            <div class="sm:col-span-6 flex items-baseline gap-2">
              <strong class="shrink-0 text-slate-700 dark:text-slate-300">Student:</strong>
              <span class="flex-1 border-b border-slate-400/80 dark:border-slate-600 h-3.5"></span>
            </div>
            <div class="sm:col-span-3 flex items-baseline gap-2">
              <strong class="shrink-0 text-slate-700 dark:text-slate-300">Date:</strong>
              <span class="flex-1 border-b border-slate-400/80 dark:border-slate-600 h-3.5"></span>
            </div>
            <div class="sm:col-span-3 flex items-baseline gap-1.5">
              <strong class="shrink-0 text-slate-700 dark:text-slate-300">Score:</strong>
              <span class="flex-1 border-b border-slate-400/80 dark:border-slate-600 h-3.5"></span>
              <span class="shrink-0 font-mono text-slate-500 dark:text-slate-400">/ 30</span>
            </div>
          </div>
        </div>

        <!-- Educational Visual Stimulus Section (Figure 1 & Figure 2 Analysis Diagrams / Web Photos) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 ${ss.innerRadius} border bg-slate-50/80 dark:bg-slate-850/60"
             style="border-color: ${theme.primary}2e;">
          <!-- Figure 1 -->
          <div class="space-y-1.5 text-center">
            <div class="w-full h-36 ${ss.innerRadius} overflow-hidden border shadow-2xs relative"
                 style="background: ${theme.bgDark}; border-color: ${theme.primary}3d;">
              ${(() => {
                const fig1Svg = generateEducationalVisual({
                  topic: output.topic || output.title,
                  subject: output.subject,
                  slideType: 'Explanation',
                  slideIndex: 0,
                  theme,
                  width: 320,
                  height: 144
                });
                const img1 = output.worksheetImages?.[0];
                return img1?.url
                  ? renderWebImageWithFallback({
                      src: img1.url,
                      alt: img1.title || output.topic || 'Figure 1',
                      fallbackSvg: fig1Svg
                    })
                  : fig1Svg;
              })()}
              <button type="button" data-worksheet-fig-idx="0" class="worksheet-fig-img-btn absolute top-1.5 right-1.5 px-2 py-0.5 rounded bg-slate-950/75 hover:bg-indigo-600 text-white text-[9.5px] font-semibold backdrop-blur-xs cursor-pointer transition-colors" title="Choose picture from Google or any website">
                Swap Image
              </button>
            </div>
            <span class="text-[10.5px] font-bold block" style="color: ${theme.primary};">
              Figure 1: ${escapeHtml(output.worksheetImages?.[0]?.title || `${output.topic || 'System'} Structural Model`)}
            </span>
            <span class="text-[9.5px] text-slate-500 dark:text-slate-400 block">
              ${escapeHtml(output.worksheetImages?.[0]?.attribution || 'Reference for Part I & Part II Analytical Questions')}
            </span>
          </div>

          <!-- Figure 2 -->
          <div class="space-y-1.5 text-center">
            <div class="w-full h-36 ${ss.innerRadius} overflow-hidden border shadow-2xs relative"
                 style="background: ${theme.bgDark}; border-color: ${theme.secondary}3d;">
              ${(() => {
                const fig2Svg = generateEducationalVisual({
                  topic: output.topic || output.title,
                  subject: output.subject,
                  slideType: 'Mechanism',
                  slideIndex: 1,
                  theme,
                  width: 320,
                  height: 144
                });
                const img2 = output.worksheetImages?.[1];
                return img2?.url
                  ? renderWebImageWithFallback({
                      src: img2.url,
                      alt: img2.title || output.topic || 'Figure 2',
                      fallbackSvg: fig2Svg
                    })
                  : fig2Svg;
              })()}
              <button type="button" data-worksheet-fig-idx="1" class="worksheet-fig-img-btn absolute top-1.5 right-1.5 px-2 py-0.5 rounded bg-slate-950/75 hover:bg-indigo-600 text-white text-[9.5px] font-semibold backdrop-blur-xs cursor-pointer transition-colors" title="Choose picture from Google or any website">
                Swap Image
              </button>
            </div>
            <span class="text-[10.5px] font-bold block" style="color: ${theme.secondary};">
              Figure 2: ${escapeHtml(output.worksheetImages?.[1]?.title || 'Empirical Mechanism & System Dynamics')}
            </span>
            <span class="text-[9.5px] text-slate-500 dark:text-slate-400 block">
              ${escapeHtml(output.worksheetImages?.[1]?.attribution || 'Reference for Critical Thinking & Problem Solving')}
            </span>
          </div>
        </div>

        <!-- Rendered Document Prose -->
        <div class="prose-academic text-xs sm:text-sm ${ds.bodyLeading} space-y-4">
          ${isAnswerKey && output.answerKeyOutput ? `
            <div class="pl-3.5 py-2 pr-3 ${ss.innerRadius} border-l-[3px] text-xs font-medium mb-4"
                 style="background: ${theme.secondary}12; border-color: ${theme.secondary}; color: ${theme.secondary};">
              <strong>Teacher Answer Key:</strong> Model solutions, grading criteria, and common misconceptions for ${escapeHtml(output.topic || 'this unit')} are provided below.
            </div>
            ${renderMarkdownToHtml(output.answerKeyOutput)}
          ` : `
            ${renderMarkdownToHtml((output.studentOutput || output.output || '').replace(/^\s*(?:\*\*)?(?:Student\s+Name|Name)\s*:?\s*(?:\*\*)?\s*:?\s*_{3,}.*$/gim, ''))}
          `}
        </div>

        <!-- Clean Print-Ready Handout Footer (Zero Theme Metadata Leakage) -->
        <div class="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>${escapeHtml(output.subject || 'Instructional Material')}${output.gradeLevel || output.educationalLevel ? ` • ${escapeHtml(output.gradeLevel || output.educationalLevel)}` : ''}</span>
          <span>${isAnswerKey ? 'Teacher Key & Rubric Edition' : 'Student Learning Handout'}</span>
        </div>

      </div>

    </div>
  `;
}

// -------------------------------------------------------------------------
// Visual Learning Diagram / Mindmap Workspace
// -------------------------------------------------------------------------
function renderDiagramWorkspace(output) {
  const theme = resolveDesignTheme(output.designOptions || activeStudioState.designOptions);
  const d = output.diagramData || parseDiagramData(output.output, output);
  const ds = theme.densitySpec || { sheetPad: 'p-7 sm:p-10', bodyLeading: 'leading-relaxed', sectionGap: 'space-y-6' };
  const ss = theme.styleSpec || { outerRadius: 'rounded-xl', innerRadius: 'rounded-lg', headerRule: 'border-b' };
  const subtleRule = theme.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.12)';
  const surfaceBg = theme.isDark ? theme.bgDark : theme.bgLight;
  const cardSurface = theme.isDark ? theme.cardDark : theme.cardLight;

  return `
    <div class="max-w-4xl mx-auto ${ds.sectionGap}">
      
      <!-- Responsive Editorial System Flow Canvas (Wraps Long Labels Cleanly Without Clipping) -->
      <div class="bg-white dark:bg-slate-900 ${ds.sheetPad} ${ss.outerRadius} border border-slate-200 dark:border-slate-750 shadow-sm">
        <div class="pb-4 mb-6 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-end justify-between gap-2">
          <div class="min-w-0">
            <span class="text-[10.5px] font-mono uppercase tracking-[0.14em] font-bold block mb-1" style="color: ${theme.primary};">
              ${escapeHtml(output.subject || 'Visual Concept Model')}${output.gradeLevel ? ` • ${escapeHtml(output.gradeLevel)}` : ''}
            </span>
            <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug" style="font-family: ${theme.fontFamily};">${escapeHtml(output.title)}</h2>
          </div>
          <span class="text-[10.5px] font-mono text-slate-500 dark:text-slate-400">System Flow Architecture</span>
        </div>

        <div class="p-5 sm:p-7 ${ss.innerRadius} border relative overflow-hidden"
             style="background-color: ${surfaceBg}; background-image: ${theme.gradient}; ${ss.surfaceTexture || ''} border-color: ${subtleRule}; color: ${theme.textColor}; font-family: ${theme.fontFamily};">
          <div class="grid grid-cols-1 md:grid-cols-11 gap-3.5 items-stretch">
            <!-- Stage 01: Primary Input -->
            <div class="md:col-span-3 p-4 ${ss.innerRadius} border flex flex-col justify-between"
                 style="background: ${cardSurface}; border-color: ${subtleRule}; border-top: 3px solid ${theme.primary};">
              <div>
                <span class="text-[10px] font-mono uppercase tracking-wider font-bold block mb-1" style="color: ${theme.accentText};">01 • Input</span>
                <h3 class="text-sm font-bold leading-snug mb-1.5" style="color: ${theme.textColor};">${escapeHtml(d.node1.title)}</h3>
                <p class="text-xs ${ds.bodyLeading}" style="color: ${theme.mutedTextColor};">${formatInlineMarkdown(d.node1.desc)}</p>
              </div>
            </div>

            <!-- Connector 1 -> 2 -->
            <div class="md:col-span-1 flex items-center justify-center py-1 md:py-0" style="color: ${theme.secondaryText};" aria-hidden="true">
              <svg class="w-5 h-5 rotate-90 md:rotate-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
            </div>

            <!-- Stage 02: Core Mechanism -->
            <div class="md:col-span-3 p-4 ${ss.innerRadius} border flex flex-col justify-between shadow-sm"
                 style="background: ${cardSurface}; border-color: ${theme.secondary}66; border-top: 3px solid ${theme.secondary};">
              <div>
                <span class="text-[10px] font-mono uppercase tracking-wider font-bold block mb-1" style="color: ${theme.secondaryText};">02 • Process</span>
                <h3 class="text-sm font-bold leading-snug mb-1.5" style="color: ${theme.textColor};">${escapeHtml(d.node2.title)}</h3>
                <p class="text-xs ${ds.bodyLeading}" style="color: ${theme.mutedTextColor};">${formatInlineMarkdown(d.node2.desc)}</p>
              </div>
              <div class="mt-3 pt-2 border-t text-[10px] font-mono font-semibold" style="border-color: ${subtleRule}; color: ${theme.secondaryText};">
                ${escapeHtml(d.node2.note || 'Active Mechanism')}
              </div>
            </div>

            <!-- Connector 2 -> 3 -->
            <div class="md:col-span-1 flex items-center justify-center py-1 md:py-0" style="color: ${theme.secondaryText};" aria-hidden="true">
              <svg class="w-5 h-5 rotate-90 md:rotate-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
            </div>

            <!-- Stage 03: Resultant Output -->
            <div class="md:col-span-3 p-4 ${ss.innerRadius} border flex flex-col justify-between"
                 style="background: ${cardSurface}; border-color: ${subtleRule}; border-top: 3px solid ${theme.primary};">
              <div>
                <span class="text-[10px] font-mono uppercase tracking-wider font-bold block mb-1" style="color: ${theme.accentText};">03 • Outcome</span>
                <h3 class="text-sm font-bold leading-snug mb-1.5" style="color: ${theme.textColor};">${escapeHtml(d.node3.title)}</h3>
                <p class="text-xs ${ds.bodyLeading}" style="color: ${theme.mutedTextColor};">${formatInlineMarkdown(d.node3.desc)}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-4 text-xs text-slate-500 dark:text-slate-400">
          Use <strong>Download SVG</strong> above to export a crisp vector diagram for worksheets, posters, or slides.
        </div>
      </div>

      <!-- Explanatory Node Breakdown -->
      <div class="bg-white dark:bg-slate-850 p-6 ${ss.outerRadius} border border-slate-200 dark:border-slate-750">
        <h3 class="text-[11px] font-mono font-bold uppercase tracking-[0.12em] mb-3" style="color: ${theme.primary};">Pedagogical Node Breakdown</h3>
        <div class="prose-academic text-xs sm:text-sm ${ds.bodyLeading}">
          ${renderMarkdownToHtml(output.output || '')}
        </div>
      </div>

    </div>
  `;
}

// -------------------------------------------------------------------------
// Classroom Flashcards Workspace (Interactive Flip & Print Sheet)
// -------------------------------------------------------------------------
function renderFlashcardsWorkspace(output) {
  const cards = output.cards || parseFlashcards(output.output, output);
  const theme = resolveDesignTheme(output.designOptions || activeStudioState.designOptions);
  const ds = theme.densitySpec || { bodyLeading: 'leading-relaxed', sectionGap: 'space-y-6' };
  const ss = theme.styleSpec || { outerRadius: 'rounded-xl', innerRadius: 'rounded-lg' };

  return `
    <div class="max-w-3xl mx-auto ${ds.sectionGap}">
      
      <!-- Editorial Study Deck Header -->
      <div class="pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-end justify-between gap-2">
        <div class="min-w-0">
          <span class="text-[10.5px] font-mono uppercase tracking-[0.14em] font-bold block mb-1" style="color: ${theme.primary};">
            ${escapeHtml(output.subject || 'Study Deck')}${output.gradeLevel ? ` • ${escapeHtml(output.gradeLevel)}` : ''}
          </span>
          <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug" style="font-family: ${theme.fontFamily};">${escapeHtml(output.title)}</h2>
        </div>
        <span class="text-xs text-slate-500 dark:text-slate-400">${cards.length} Cards • Click any card to flip</span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        ${cards.map((c, idx) => `
          <div data-card-index="${idx}" class="flashcard-item min-h-[225px] ${ss.outerRadius} border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-850 p-5 shadow-xs hover:shadow-md cursor-pointer transition-all flex flex-col justify-between group"
               style="border-top: 3px solid ${idx % 2 === 0 ? theme.primary : theme.secondary};">
            <div class="flex items-center justify-between text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400">
              <span style="color: ${theme.primary};">CARD ${String(idx + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}</span>
              <div class="flex items-center gap-2">
                <button type="button" data-flashcard-img-idx="${idx}" class="flashcard-img-btn px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-600 dark:text-slate-300 text-[9.5px] font-sans font-semibold transition-colors cursor-pointer" title="Pick Google / Web Image for this card">
                  Swap Image
                </button>
                <span class="font-sans group-hover:underline" style="color: ${theme.secondary};">Flip ↻</span>
              </div>
            </div>
            
            <div class="card-content-area text-center my-auto w-full py-2">
              <!-- Visual Illustration or Web Photo Thumbnail for Card -->
              <div class="w-full h-24 ${ss.innerRadius} overflow-hidden border mb-2.5 shadow-2xs mx-auto max-w-[220px] flex items-center justify-center relative"
                   style="background: ${theme.bgDark}; border-color: ${theme.primary}33;">
                ${(() => {
                  const cardFallback = c.visualSvg || generateEducationalVisual({
                    topic: c.front || output.topic,
                    subject: output.subject,
                    slideType: 'flashcard',
                    slideIndex: idx,
                    theme,
                    width: 210,
                    height: 80
                  });
                  return c.customImage
                    ? renderWebImageWithFallback({
                        src: c.customImage,
                        alt: c.front || output.topic || 'Flashcard Picture',
                        fallbackSvg: cardFallback
                      })
                    : cardFallback;
                })()}
              </div>
              <span class="card-label text-[10px] font-mono uppercase tracking-[0.12em] font-bold block mb-0.5" style="color: ${theme.secondary};">Concept Term</span>
              <h3 class="card-text text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug ${ds.bodyLeading}" style="font-family: ${theme.fontFamily};">
                ${escapeHtml(c.front)}
              </h3>
            </div>

            <div class="text-[10px] text-slate-400 text-center pt-2 border-t border-slate-100 dark:border-slate-800 truncate">
              ${escapeHtml(output.subject || 'Academic')} • ${escapeHtml(output.topic || '')}
            </div>
          </div>
        `).join('')}
      </div>

      <div class="pl-4 py-2.5 pr-4 ${ss.innerRadius} border-l-[3px] bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-750"
           style="border-left-color: ${theme.primary};">
        <p class="text-xs text-slate-600 dark:text-slate-300">
          Need physical study decks? Use <strong>Print 2-Sided Cards</strong> above to generate aligned cuttable sheets.
        </p>
      </div>

    </div>
  `;
}

// -------------------------------------------------------------------------
// Assessment & Table of Specifications (TOS) Workspace
// -------------------------------------------------------------------------
function renderAssessmentWorkspace(output) {
  const theme = resolveDesignTheme(output.designOptions || activeStudioState.designOptions);
  const ds = theme.densitySpec || { sheetPad: 'p-7 sm:p-10', bodyLeading: 'leading-relaxed', sectionGap: 'space-y-6' };
  const ss = theme.styleSpec || { outerRadius: 'rounded-xl', innerRadius: 'rounded-lg' };

  return `
    <div class="max-w-3xl mx-auto ${ds.sectionGap}">
      <div class="bg-white dark:bg-slate-900 border border-slate-300/90 dark:border-slate-750 ${ds.sheetPad} ${ss.outerRadius} shadow-sm text-slate-900 dark:text-slate-100 ${ds.sectionGap}"
           style="font-family: ${theme.fontFamily};">
        
        <div class="pb-4" style="border-bottom: 2px solid ${theme.primary};">
          <div class="flex flex-wrap items-start justify-between gap-2 mb-3">
            <div class="min-w-0">
              <span class="text-[11px] font-mono font-bold uppercase tracking-[0.12em] block" style="color: ${theme.primary};">
                ${escapeHtml(output.subject || 'Assessment')}${output.gradeLevel || output.educationalLevel ? ` • ${escapeHtml(output.gradeLevel || output.educationalLevel)}` : ''}
              </span>
              <h1 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug mt-0.5" style="font-family: ${theme.fontFamily};">
                ${escapeHtml(output.title)}
              </h1>
            </div>
            <span class="px-2.5 py-1 rounded font-mono text-[10px] font-bold uppercase tracking-wider border shrink-0"
                  style="background: ${theme.secondary}15; color: ${theme.secondary}; border-color: ${theme.secondary}44;">
              Assessment & TOS
            </span>
          </div>

          <!-- Typeset Fillable Student / Date / Score Header -->
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 text-xs border-t border-slate-200 dark:border-slate-800">
            <div class="sm:col-span-6 flex items-baseline gap-2">
              <strong class="shrink-0 text-slate-700 dark:text-slate-300">Student:</strong>
              <span class="flex-1 border-b border-slate-400/80 dark:border-slate-600 h-3.5"></span>
            </div>
            <div class="sm:col-span-3 flex items-baseline gap-2">
              <strong class="shrink-0 text-slate-700 dark:text-slate-300">Date:</strong>
              <span class="flex-1 border-b border-slate-400/80 dark:border-slate-600 h-3.5"></span>
            </div>
            <div class="sm:col-span-3 flex items-baseline gap-1.5">
              <strong class="shrink-0 text-slate-700 dark:text-slate-300">Score:</strong>
              <span class="flex-1 border-b border-slate-400/80 dark:border-slate-600 h-3.5"></span>
            </div>
          </div>
        </div>

        <div class="prose-academic text-xs sm:text-sm ${ds.bodyLeading}">
          ${renderMarkdownToHtml((output.output || '').replace(/^\s*(?:\*\*)?(?:Student\s+Name|Name)\s*:?\s*(?:\*\*)?\s*:?\s*_{3,}.*$/gim, ''))}
        </div>

        <div class="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>${escapeHtml(output.subject || 'Curriculum Assessment')}${output.gradeLevel || output.educationalLevel ? ` • ${escapeHtml(output.gradeLevel || output.educationalLevel)}` : ''}</span>
          <span>Equitable Assessment & Scoring Blueprint</span>
        </div>

      </div>
    </div>
  `;
}

function renderBannerWorkspace(output) {
  const theme = resolveDesignTheme(output.designOptions || activeStudioState.designOptions);
  const ds = theme.densitySpec || { bodyLeading: 'leading-relaxed', sectionGap: 'space-y-6' };
  const ss = theme.styleSpec || { outerRadius: 'rounded-xl', innerRadius: 'rounded-lg', shadow: 'shadow-lg', surfaceTexture: '' };
  const surfaceBg = theme.isDark ? theme.bgDark : theme.bgLight;
  const subtleRule = theme.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)';
  const fallbackSvg = output.bannerVisualSvg || generateEducationalVisual({
    topic: output.topic || output.title,
    subject: output.subject,
    slideType: 'infographic',
    slideIndex: 0,
    theme,
    width: 420,
    height: 180
  });
  const visualHtml = output.bannerImageUrl
    ? renderWebImageWithFallback({
        src: output.bannerImageUrl,
        alt: output.title || 'Course Banner Visual',
        fallbackSvg
      })
    : fallbackSvg;

  return `
    <div class="max-w-4xl mx-auto ${ds.sectionGap}">
      
      <!-- Widescreen 3:1 LMS / Classroom Course Banner Stage -->
      <div class="${ss.outerRadius} ${ss.shadow} border overflow-hidden relative"
           style="background-color: ${surfaceBg}; background-image: ${theme.gradient}; ${ss.surfaceTexture || ''} border-color: ${subtleRule}; color: ${theme.textColor}; font-family: ${theme.fontFamily};">
        <div class="absolute top-0 left-0 right-0 h-1.5" style="background: linear-gradient(90deg, ${theme.primary}, ${theme.secondary});"></div>

        <div class="p-6 sm:p-9 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div class="md:col-span-7 space-y-2.5 min-w-0">
            <div class="flex flex-wrap items-center gap-2 text-[10.5px] font-mono uppercase tracking-[0.14em] font-bold">
              <span style="color: ${theme.secondaryText};">${escapeHtml(output.subject || 'Course Header')}</span>
              <span class="opacity-40" style="color: ${theme.mutedTextColor};">/</span>
              <span style="color: ${theme.mutedTextColor};">${escapeHtml(output.gradeLevel || output.educationalLevel || 'All Levels')}</span>
            </div>
            <div class="w-10 h-0.5 rounded-full" style="background: ${theme.secondary};"></div>
            <h1 class="text-2xl sm:text-3xl font-bold tracking-tight leading-tight" style="color: ${theme.textColor}; font-family: ${theme.fontFamily};">
              ${escapeHtml(output.topic || output.title)}
            </h1>
            <p class="text-xs sm:text-sm ${ds.bodyLeading} max-w-xl" style="color: ${theme.mutedTextColor};">
              ${escapeHtml(output.competency || 'Inclusive Learning Hub • Course Welcome, Visual Schedule & Key Resources')}
            </p>
          </div>

          <div class="md:col-span-5 flex flex-col gap-2 min-w-0">
            <div class="w-full aspect-[16/9] ${ss.innerRadius} overflow-hidden border shadow-sm relative"
                 style="background: ${theme.bgDark}; border-color: ${subtleRule};">
              ${visualHtml}
              <button type="button" id="banner-pick-image-btn" class="absolute top-2 right-2 px-2.5 py-1 rounded bg-slate-950/75 hover:bg-indigo-600 text-white text-[10px] font-semibold backdrop-blur-xs cursor-pointer transition-colors" title="Choose picture from Google or any website">
                Change Picture
              </button>
            </div>
            <div class="flex items-center justify-between text-[10px] opacity-80" style="color: ${theme.mutedTextColor};">
              <span>LMS 3:1 Header Ready</span>
              <span class="truncate">${escapeHtml(output.bannerImageDomain || 'Canvas • Google Classroom • Moodle')}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Companion Course Overview & Welcome Guide -->
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-750 p-6 sm:p-8 ${ss.outerRadius} shadow-sm">
        <h3 class="text-[11px] font-mono font-bold uppercase tracking-[0.12em] mb-3" style="color: ${theme.primary};">
          Course Banner Copy & Syllabus Companion
        </h3>
        <div class="prose-academic text-xs sm:text-sm ${ds.bodyLeading}">
          ${renderMarkdownToHtml(output.output || '')}
        </div>
      </div>

    </div>
  `;
}

function renderGenericWorkspace(output) {
  return `
    <div class="max-w-3xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-750 p-8 rounded-2xl shadow-sm">
      <h2 class="text-xl font-bold font-scholarly text-slate-900 dark:text-white mb-4">${escapeHtml(output.title)}</h2>
      <div class="prose-academic text-xs sm:text-sm leading-relaxed">
        ${renderMarkdownToHtml(output.output || '')}
      </div>
    </div>
  `;
}

// =========================================================================
// 2.5 RECENT OUTPUTS & OUTPUT TEMPLATES SHOWCASE
// =========================================================================
function renderRecentOutputsSection(outputs) {
  const recent = (outputs || []).slice(0, 4);
  return `
    <section class="rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/90 dark:border-slate-750 p-6 shadow-sm transition-colors">
      <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 class="text-base font-bold font-scholarly text-slate-900 dark:text-white">Recent Generated Outputs</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400">Classroom-ready deliverables created in this atelier</p>
        </div>
        ${outputs && outputs.length > 0 ? `
          <button id="see-all-outputs-btn" class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
            <span>View All Saved (${outputs.length})</span>
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
          </button>
        ` : ''}
      </div>

      ${recent.length === 0 ? `
        <div class="py-10 px-6 text-center">
          <div class="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-950/60 border border-violet-100 dark:border-violet-800/60 flex items-center justify-center text-xl text-violet-600 dark:text-violet-400 mx-auto mb-3">
            🎨
          </div>
          <h4 class="text-sm font-bold text-slate-800 dark:text-white mb-1">No outputs created yet.</h4>
          <p class="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-4">
            Start creating your first educational material using AI Output Studio.
          </p>
          <button class="scroll-to-create-btn px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors inline-flex items-center gap-1.5">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            <span>+ Create New Output</span>
          </button>
        </div>
      ` : `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
          ${recent.map(out => `
            <div class="p-4 rounded-xl border border-slate-200/90 dark:border-slate-750 bg-slate-50/50 dark:bg-slate-900/40 hover:border-violet-400 dark:hover:border-violet-600 transition-all flex flex-col justify-between group cursor-pointer open-output-card" data-output-id="${out.id}">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <span class="text-lg">${out.icon || '📄'}</span>
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-950/80 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800">
                    ${escapeHtml(out.typeLabel || out.category)}
                  </span>
                </div>
                <h4 class="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-2 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                  ${escapeHtml(out.title)}
                </h4>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                  ${escapeHtml(out.topic || out.prompt || 'Classroom Deliverable')}
                </p>
              </div>
              <div class="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                <span class="text-[10.5px] text-slate-400">${formatDate(out.updatedAt || out.createdAt)}</span>
                <span class="text-xs font-semibold text-violet-600 dark:text-violet-400 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  Open in Workspace →
                </span>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </section>
  `;
}

function renderOutputTemplatesSection() {
  return `
    <section class="rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/90 dark:border-slate-750 p-6 shadow-sm transition-colors">
      <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 class="text-base font-bold font-scholarly text-slate-900 dark:text-white">Output Templates</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400">Curated starting points configured for immediate deliverable generation</p>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
        ${OUTPUT_TEMPLATES.map(tpl => `
          <div class="p-4 rounded-xl border border-slate-200/90 dark:border-slate-750 hover:border-indigo-400 dark:hover:border-indigo-600 bg-slate-50/50 dark:bg-slate-900/40 transition-all flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  ${escapeHtml(tpl.subject)}
                </span>
                <span class="text-[10.5px] text-slate-400">${escapeHtml(tpl.gradeLevel || tpl.educationalLevel)}</span>
              </div>
              <h4 class="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 mb-1 leading-snug">
                ${escapeHtml(tpl.title)}
              </h4>
              <p class="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
                ${escapeHtml(tpl.desc)}
              </p>
            </div>
            <button class="load-output-template-btn w-full py-2 px-3 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/80 rounded-xl transition-colors border border-indigo-200 dark:border-indigo-800 flex items-center justify-center gap-1.5" data-template-id="${tpl.id}">
              <span>Use Template</span>
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
            </button>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

function renderOutputTemplatesView() {
  return `
    <div class="space-y-6 animate-fade-in">
      <div class="bg-white dark:bg-slate-850 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-750 shadow-sm flex items-center justify-between">
        <div>
          <h2 class="text-base font-bold font-scholarly text-slate-900 dark:text-white">Curated Output Repertoire</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400">Pre-configured pedagogical templates that populate the creation workspace</p>
        </div>
        <button id="templates-back-to-workspace-btn" class="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors flex items-center gap-1.5 shadow-2xs">
          <span>← Back to Workspace</span>
        </button>
      </div>

      ${renderOutputTemplatesSection()}
    </div>
  `;
}

// =========================================================================
// 3. OUTPUT LIBRARY VIEW (Saved Materials Management)
// =========================================================================
function renderOutputLibraryView(outputs) {
  return `
    <div class="space-y-6">
      
      <!-- Library Filter & Search Bar -->
      <div class="bg-white dark:bg-slate-850 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-750 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <span class="text-xs font-bold text-slate-700 dark:text-slate-300">Filter By Category:</span>
          <select id="lib-category-filter" class="text-xs px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none">
            <option value="all">All Educational Artifacts (${outputs.length})</option>
            ${OUTPUT_CATEGORIES.map(c => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('')}
          </select>
        </div>

        <button id="create-new-output-shortcut-btn" class="px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-xs flex items-center gap-1.5 self-start sm:self-auto">
          <span>+ Create New Output</span>
        </button>
      </div>

      <!-- Outputs Grid -->
      ${outputs.length === 0 ? `
        <div class="bg-white dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-750 p-12 text-center max-w-md mx-auto shadow-2xs">
          <div class="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-950/60 border border-violet-100 dark:border-violet-800/60 flex items-center justify-center text-violet-600 dark:text-violet-400 mx-auto mb-3 text-2xl">
            🎨
          </div>
          <h3 class="text-base font-bold font-scholarly text-slate-800 dark:text-white mb-1">No outputs created yet.</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Start creating your first educational material using AI Output Studio.
          </p>
          <button id="library-get-started-btn" class="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs transition-colors inline-flex items-center gap-1.5">
            <span>+ Create New Output</span>
          </button>
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          ${outputs.map(out => `
            <div class="bg-white dark:bg-slate-850 rounded-2xl border border-slate-200/90 dark:border-slate-750 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group">
              <div>
                <div class="flex items-center justify-between mb-2.5">
                  <span class="text-xl">${out.icon || '📄'}</span>
                  <span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800">
                    ${escapeHtml(out.typeLabel || out.category)}
                  </span>
                </div>

                <h3 class="text-sm font-bold text-slate-900 dark:text-white line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors cursor-pointer open-output-card" data-output-id="${out.id}">
                  ${escapeHtml(out.title)}
                </h3>

                <p class="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 mb-3">
                  ${escapeHtml(out.topic || out.subject || 'Educational material')}
                </p>

                <div class="text-[11px] text-slate-400 space-y-1 mb-4 pb-3 border-b border-slate-100 dark:border-slate-750">
                  <div class="flex justify-between">
                    <span>Subject / Level:</span>
                    <span class="font-medium text-slate-700 dark:text-slate-300">${escapeHtml(out.subject || 'General')} (${escapeHtml(out.gradeLevel || '')})</span>
                  </div>
                  <div class="flex justify-between">
                    <span>Created:</span>
                    <span>${new Date(out.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <!-- Functional Action Buttons -->
              <div class="flex items-center justify-between pt-1">
                <button class="open-output-card px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 transition-colors" data-output-id="${out.id}">
                  Open Workspace →
                </button>
                <div class="flex items-center gap-1">
                  <button class="duplicate-output-btn p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg" data-output-id="${out.id}" title="Duplicate">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" /></svg>
                  </button>
                  <button class="delete-output-btn p-1.5 text-rose-400 hover:text-rose-600 rounded-lg" data-output-id="${out.id}" title="Delete">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `}

    </div>
  `;
}

// =========================================================================
// 4. EVENT LISTENERS & INTERACTION WIRING
// =========================================================================
export function setupAiOutputStudioListeners(container, navigateTo, showToast) {
  if (!container) return;
  try {
    // Prominent Header & Empty State Create Output Buttons
    const triggerCreateFlow = () => {
      activeStudioState.viewMode = 'creator';
      refreshView(container, navigateTo, showToast);
      setTimeout(() => {
        const target = container.querySelector('#step-1-category-section') || container.querySelector('#step-2-content-section');
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    };

    container.querySelector('#output-studio-create-btn')?.addEventListener('click', triggerCreateFlow);
    container.querySelectorAll('.scroll-to-create-btn').forEach(btn => btn.addEventListener('click', triggerCreateFlow));
    container.querySelector('#library-get-started-btn')?.addEventListener('click', triggerCreateFlow);
    container.querySelector('#create-new-output-shortcut-btn')?.addEventListener('click', triggerCreateFlow);

    // Mode Tabs (Creative Workspace vs Library vs Templates)
    container.querySelector('#mode-creator-btn')?.addEventListener('click', () => {
      activeStudioState.viewMode = 'creator';
      refreshView(container, navigateTo, showToast);
    });

    container.querySelector('#mode-library-btn')?.addEventListener('click', () => {
      activeStudioState.viewMode = 'library';
      refreshView(container, navigateTo, showToast);
    });

    container.querySelector('#mode-templates-btn')?.addEventListener('click', () => {
      activeStudioState.viewMode = 'templates';
      refreshView(container, navigateTo, showToast);
    });

    container.querySelector('#templates-back-to-workspace-btn')?.addEventListener('click', () => {
      activeStudioState.viewMode = 'creator';
      refreshView(container, navigateTo, showToast);
    });

    container.querySelector('#see-all-outputs-btn')?.addEventListener('click', () => {
      activeStudioState.viewMode = 'library';
      refreshView(container, navigateTo, showToast);
    });

    // Load Template Buttons
    container.querySelectorAll('.load-output-template-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tplId = btn.getAttribute('data-template-id');
        const tpl = OUTPUT_TEMPLATES.find(t => t.id === tplId);
        if (tpl) {
          activeStudioState.activeCategoryId = tpl.categoryId;
          activeStudioState.activeTypeId = tpl.typeId;
          activeStudioState.formData.subject = tpl.subject;
          activeStudioState.formData.educationalLevel = tpl.educationalLevel;
          activeStudioState.formData.gradeLevel = tpl.gradeLevel;
          activeStudioState.formData.topic = tpl.topic;
          activeStudioState.formData.objectives = tpl.objectives;
          activeStudioState.formData.competency = tpl.competency;
          activeStudioState.formData.targetAudience = tpl.targetAudience;
          activeStudioState.formData.purpose = tpl.purpose;
          activeStudioState.formData.contentRequirements = tpl.contentRequirements;
          activeStudioState.viewMode = 'creator';
          activeStudioState.userCustomPrompt = null;
          activeStudioState.isPromptEditable = false;
          refreshView(container, navigateTo, showToast);
          if (showToast) showToast(`Loaded template: "${tpl.title}"`, 'success');
          setTimeout(() => {
            const formSec = container.querySelector('#step-2-content-section');
            formSec?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
        }
      });
    });

    // Category Selection
    container.querySelectorAll('.category-card').forEach(card => {
      card.addEventListener('click', () => {
        const catId = card.getAttribute('data-category-id');
        const cat = OUTPUT_CATEGORIES.find(c => c.id === catId);
        if (cat) {
          activeStudioState.activeCategoryId = catId;
          activeStudioState.activeTypeId = cat.types[0]?.id || '';
          activeStudioState.userCustomPrompt = null;
          activeStudioState.isPromptEditable = false;
          refreshView(container, navigateTo, showToast);
        }
      });
    });

    // Subtype Selection
    container.querySelectorAll('.type-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const typeId = pill.getAttribute('data-type-id');
        activeStudioState.activeTypeId = typeId;
        activeStudioState.userCustomPrompt = null;
        activeStudioState.isPromptEditable = false;
        refreshView(container, navigateTo, showToast);
      });
    });

    // Search Input Filter (preserves focus and caret position across re-render)
    container.querySelector('#category-search-input')?.addEventListener('input', (e) => {
      const selStart = e.target.selectionStart ?? e.target.value.length;
      const selEnd = e.target.selectionEnd ?? e.target.value.length;
      activeStudioState.searchQuery = e.target.value;
      refreshView(container, navigateTo, showToast);
      const nextInput = container.querySelector('#category-search-input');
      if (nextInput) {
        nextInput.focus();
        try { nextInput.setSelectionRange(selStart, selEnd); } catch (_) {}
      }
    });

    // Import from Design Dropdown
    container.querySelector('#import-design-select')?.addEventListener('change', (e) => {
      const designId = e.target.value;
      if (designId) {
        const design = store.getDesignById(designId);
        if (design) {
          activeStudioState.selectedSourceDesignId = designId;
          activeStudioState.formData.subject = design.subject || activeStudioState.formData.subject;
          activeStudioState.formData.educationalLevel = design.educationalLevel || activeStudioState.formData.educationalLevel;
          activeStudioState.formData.gradeLevel = design.gradeLevel || activeStudioState.formData.gradeLevel;
          activeStudioState.formData.topic = design.topic || design.title;
          activeStudioState.formData.competency = design.competency || activeStudioState.formData.competency;
          if (design.output) {
            activeStudioState.formData.contentRequirements = `Inherited from ${design.title}:\n` + design.output.slice(0, 300) + '...';
          }
          if (design.config?.inclusiveSupports) {
            activeStudioState.inclusiveSupports = JSON.parse(JSON.stringify(design.config.inclusiveSupports));
          }
          activeStudioState.userCustomPrompt = null;
          activeStudioState.isPromptEditable = false;
          showToast(`Imported context from "${design.title}".`, 'success');
          refreshView(container, navigateTo, showToast);
        }
      }
    });

    // Import from Any File into AI Output Studio
    container.querySelector('#output-import-file-btn')?.addEventListener('click', () => {
      openUniversalImportModal({
        showToast,
        onAction: (action, data) => {
          if (data.title) activeStudioState.formData.topic = data.title;
          if (data.subject && data.subject !== 'Interdisciplinary') activeStudioState.formData.subject = data.subject;
          if (data.text) {
            activeStudioState.formData.contentRequirements = data.text.slice(0, 1500);
            activeStudioState.formData.competency = `Source document: ${data.filename || data.title}`;
          }
          activeStudioState.userCustomPrompt = null;
          activeStudioState.isPromptEditable = false;
          showToast(`Loaded "${data.filename || data.title}" into AI Output Studio!`, 'success');
          refreshView(container, navigateTo, showToast);
        }
      });
    });

    // Contextual Conversion Shortcuts
    container.querySelectorAll('.shortcut-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-cat');
        const type = btn.getAttribute('data-type');
        activeStudioState.activeCategoryId = cat;
        activeStudioState.activeTypeId = type;
        activeStudioState.userCustomPrompt = null;
        activeStudioState.isPromptEditable = false;
        showToast(`Switched deliverable to ${btn.textContent.trim()}`, 'info');
        refreshView(container, navigateTo, showToast);
      });
    });

    // Prompt Preview Controls & Direct Editing
    container.querySelector('#output-toggle-edit-prompt-btn')?.addEventListener('click', () => {
      if (activeStudioState.isPromptEditable) {
        const textarea = container.querySelector('#output-editable-prompt-text');
        if (textarea) {
          activeStudioState.userCustomPrompt = textarea.value;
        }
        activeStudioState.isPromptEditable = false;
        showToast('Saved customized pedagogical prompt.', 'info');
      } else {
        if (activeStudioState.userCustomPrompt === null) {
          activeStudioState.userCustomPrompt = buildAiOutputPrompt(activeStudioState);
        }
        activeStudioState.isPromptEditable = true;
      }
      refreshView(container, navigateTo, showToast);
    });

    container.querySelector('#output-editable-prompt-text')?.addEventListener('input', (e) => {
      activeStudioState.userCustomPrompt = e.target.value;
      const stats = container.querySelector('#output-prompt-stats');
      if (stats) {
        const chars = e.target.value.length;
        const words = e.target.value.split(/\s+/).filter(Boolean).length;
        stats.textContent = `${chars} chars • ~${words} words`;
      }
    });

    container.querySelector('#output-copy-prompt-btn')?.addEventListener('click', async () => {
      const promptToCopy = activeStudioState.userCustomPrompt !== null
        ? activeStudioState.userCustomPrompt
        : buildAiOutputPrompt(activeStudioState);
      try {
        await navigator.clipboard.writeText(promptToCopy);
        showToast('✓ Copied pedagogical prompt to clipboard!', 'success');
      } catch (err) {
        showToast('Could not access clipboard: ' + err.message, 'error');
      }
    });

    container.querySelector('#output-reset-prompt-btn')?.addEventListener('click', () => {
      activeStudioState.userCustomPrompt = null;
      activeStudioState.isPromptEditable = false;
      showToast('Reset prompt to live auto-compiled specification.', 'info');
      refreshView(container, navigateTo, showToast);
    });

    // Sync Form Input Data
    bindFormSync(container, showToast);

    // Generate Output Action
    container.querySelector('#generate-output-btn')?.addEventListener('click', async () => {
      await executeOutputGeneration(container, navigateTo, showToast);
    });

    // Workspace Actions
    setupWorkspaceListeners(container, navigateTo, showToast);
  } catch (err) {
    console.warn('[AI Output Studio] setup listeners caught exception:', err);
  }
}

function updatePromptPreviewDisplay(container) {
  if (activeStudioState.userCustomPrompt !== null || activeStudioState.isPromptEditable) {
    return;
  }
  const prompt = buildAiOutputPrompt(activeStudioState);
  const pre = container.querySelector('#output-prompt-pre');
  if (pre) {
    pre.textContent = prompt;
  }
  const stats = container.querySelector('#output-prompt-stats');
  if (stats) {
    const chars = prompt.length;
    const words = prompt.split(/\s+/).filter(Boolean).length;
    stats.textContent = `${chars} chars • ~${words} words`;
  }
}

function bindFormSync(container, showToast) {
  const syncInput = (id, key) => {
    const el = container.querySelector(`#${id}`);
    if (el) {
      el.addEventListener('input', (e) => {
        activeStudioState.formData[key] = e.target.value;
        updatePromptPreviewDisplay(container);
      });
      el.addEventListener('change', (e) => {
        activeStudioState.formData[key] = e.target.value;
        updatePromptPreviewDisplay(container);
      });
    }
  };

  syncInput('form-subject', 'subject');
  syncInput('form-ed-level', 'educationalLevel');
  syncInput('form-grade-level', 'gradeLevel');
  syncInput('form-topic', 'topic');
  syncInput('form-objectives', 'objectives');
  syncInput('form-competency', 'competency');
  syncInput('form-content-req', 'contentRequirements');
  syncInput('form-add-notes', 'additionalInstructions');

  // Sync design options
  const syncOpt = (id, key, isBool = false) => {
    const el = container.querySelector(`#${id}`);
    if (el) {
      el.addEventListener('change', (e) => {
        activeStudioState.designOptions[key] = isBool ? e.target.checked : e.target.value;
        updatePromptPreviewDisplay(container);
      });
    }
  };

  syncOpt('opt-theme', 'theme');
  syncOpt('opt-typography', 'typographyStyle');
  syncOpt('opt-layout-density', 'layoutDensity');
  syncOpt('opt-visual-style', 'visualStyle');
  syncOpt('opt-slide-count', 'slideCount');
  syncOpt('opt-aspect', 'aspectRatio');
  syncOpt('opt-speaker-notes', 'speakerNotes', true);
  syncOpt('opt-orientation', 'orientation');
  syncOpt('opt-layout', 'layout');
  syncOpt('opt-page-size', 'pageSize');
  syncOpt('opt-answer-key', 'includeAnswerKey', true);
  syncOpt('opt-spacing', 'spacing');
  syncOpt('opt-rubric', 'rubric');
  syncOpt('opt-card-count', 'cardCount');
  syncOpt('opt-diagram-type', 'diagramType');

  // Custom Palette Controls & Real-Time Swatch Harmony Sync
  const themeSelect = container.querySelector('#opt-theme');
  const customPaletteControls = container.querySelector('#custom-palette-controls');

  const updateLiveSwatchPreview = () => {
    const swatch = container.querySelector('#live-swatch-preview');
    if (!swatch) return;
    const p = activeStudioState.designOptions.customPrimaryColor || '#4F46E5';
    const s = activeStudioState.designOptions.customSecondaryColor || '#06B6D4';
    const bgMode = activeStudioState.designOptions.customBackgroundColor || 'light';
    const bgHex = activeStudioState.designOptions.customBgHex || '#F8FAFC';

    let bg = '#FFFFFF';
    let text = '#0F172A';
    if (bgMode === 'dark-slate') {
      bg = '#0F172A';
      text = '#FFFFFF';
    } else if (bgMode === 'warm-parchment') {
      bg = '#FDFBF7';
      text = '#1E293B';
    } else if (bgMode === 'soft-pastel') {
      bg = '#F0FDF4';
      text = '#064E3B';
    } else if (bgMode === 'custom-hex') {
      bg = bgHex;
      text = '#0F172A';
    }

    swatch.style.backgroundColor = bg;
    swatch.style.color = text;
    const dots = swatch.querySelectorAll('span.rounded-full');
    if (dots[0]) dots[0].style.backgroundColor = p;
    if (dots[1]) dots[1].style.backgroundColor = s;
    const pill = swatch.querySelector('span.font-mono');
    if (pill) {
      pill.style.backgroundColor = p;
      pill.style.color = '#FFFFFF';
    }
  };

  themeSelect?.addEventListener('change', (e) => {
    activeStudioState.designOptions.theme = e.target.value;
    if (e.target.value === 'custom') {
      customPaletteControls?.classList.remove('hidden');
    } else {
      customPaletteControls?.classList.add('hidden');
    }
    updateLiveSwatchPreview();
    updatePromptPreviewDisplay(container);
  });

  // Custom Primary Color Sync (Color Picker <-> Hex Textbox)
  const primaryColor = container.querySelector('#opt-custom-primary');
  const primaryText = container.querySelector('#opt-custom-primary-text');
  primaryColor?.addEventListener('input', (e) => {
    activeStudioState.designOptions.customPrimaryColor = e.target.value;
    if (primaryText) primaryText.value = e.target.value;
    updateLiveSwatchPreview();
    updatePromptPreviewDisplay(container);
  });
  primaryText?.addEventListener('input', (e) => {
    activeStudioState.designOptions.customPrimaryColor = e.target.value;
    if (primaryColor) primaryColor.value = e.target.value;
    updateLiveSwatchPreview();
    updatePromptPreviewDisplay(container);
  });

  // Custom Secondary Color Sync (Color Picker <-> Hex Textbox)
  const secondaryColor = container.querySelector('#opt-custom-secondary');
  const secondaryText = container.querySelector('#opt-custom-secondary-text');
  secondaryColor?.addEventListener('input', (e) => {
    activeStudioState.designOptions.customSecondaryColor = e.target.value;
    if (secondaryText) secondaryText.value = e.target.value;
    updateLiveSwatchPreview();
    updatePromptPreviewDisplay(container);
  });
  secondaryText?.addEventListener('input', (e) => {
    activeStudioState.designOptions.customSecondaryColor = e.target.value;
    if (secondaryColor) secondaryColor.value = e.target.value;
    updateLiveSwatchPreview();
    updatePromptPreviewDisplay(container);
  });

  // Background Tone & Hex Color Sync
  const bgSelect = container.querySelector('#opt-custom-bg');
  const bgHexWrapper = container.querySelector('#custom-bg-hex-wrapper');
  const bgColor = container.querySelector('#opt-custom-bg-color');
  const bgHexText = container.querySelector('#opt-custom-bg-hex');

  bgSelect?.addEventListener('change', (e) => {
    activeStudioState.designOptions.customBackgroundColor = e.target.value;
    if (e.target.value === 'custom-hex') {
      bgHexWrapper?.classList.remove('hidden');
    } else {
      bgHexWrapper?.classList.add('hidden');
    }
    updateLiveSwatchPreview();
    updatePromptPreviewDisplay(container);
  });

  bgColor?.addEventListener('input', (e) => {
    activeStudioState.designOptions.customBgHex = e.target.value;
    if (bgHexText) bgHexText.value = e.target.value;
    updateLiveSwatchPreview();
    updatePromptPreviewDisplay(container);
  });
  bgHexText?.addEventListener('input', (e) => {
    activeStudioState.designOptions.customBgHex = e.target.value;
    if (bgColor) bgColor.value = e.target.value;
    updateLiveSwatchPreview();
    updatePromptPreviewDisplay(container);
  });

  // Custom Visual Directives Freeform Textarea
  container.querySelector('#opt-custom-visual-directives')?.addEventListener('input', (e) => {
    activeStudioState.designOptions.customVisualDirectives = e.target.value;
    updatePromptPreviewDisplay(container);
  });

  // Picture & Image Source Selector (Google / Web / Custom URLs / Diagrams)
  const imageSourceSelect = container.querySelector('#opt-image-source');
  const customUrlsBox = container.querySelector('#custom-image-urls-box');
  imageSourceSelect?.addEventListener('change', (e) => {
    activeStudioState.designOptions.imageSource = e.target.value;
    if (customUrlsBox) {
      customUrlsBox.classList.toggle('hidden', e.target.value !== 'custom-urls');
    }
    updatePromptPreviewDisplay(container);
  });

  container.querySelector('#opt-custom-image-urls')?.addEventListener('input', (e) => {
    activeStudioState.designOptions.customImageUrls = e.target.value;
  });

  container.querySelector('#browse-web-images-preset-btn')?.addEventListener('click', () => {
    const q = `${activeStudioState.formData.topic || ''} ${activeStudioState.formData.subject || ''}`.trim();
    openWebImagePickerModal({
      initialQuery: q,
      targetLabel: 'Add to Image URLs',
      showToast,
      onSelect: ({ url }) => {
        const current = (activeStudioState.designOptions.customImageUrls || '').trim();
        const updated = current ? `${current}\n${url}` : url;
        activeStudioState.designOptions.customImageUrls = updated;
        const ta = container.querySelector('#opt-custom-image-urls');
        if (ta) ta.value = updated;
        if (showToast) showToast('✓ Added web image link to your visual list!', 'success');
      }
    });
  });

  // Wire Reusable Inclusive Learning Supports & UDL Panel inside AI Output Studio
  setupInclusiveSupportsListeners(container, activeStudioState, 'out', () => {
    updatePromptPreviewDisplay(container);
  }, showToast);
}

// -------------------------------------------------------------------------
// Hydrate Generated Deliverable with Real Google / Web / Custom Website Images
// -------------------------------------------------------------------------
export async function hydrateOutputWithWebImages(output, formData = {}, designOptions = {}) {
  const mode = designOptions.imageSource || 'web-auto';
  if (mode === 'svg-diagrams') return 0;

  let webImages = [];

  if (mode === 'custom-urls') {
    const rawUrls = parseCustomImageUrls(designOptions.customImageUrls || '');
    if (rawUrls.length > 0) {
      webImages = await resolveCustomUrlList(rawUrls);
    }
  } else {
    const query = `${formData.topic || output.topic || ''} ${formData.subject || output.subject || ''}`.trim();
    if (query) {
      const needed = output.category === 'presentation'
        ? Math.max((output.slides || []).length, 6)
        : output.category === 'flashcards'
          ? Math.max((output.cards || []).length, 6)
          : 6;
      const res = await fetchWebImages({ query, limit: Math.min(needed + 2, 12), source: 'auto' });
      webImages = res.images || [];
    }
  }

  if (!webImages.length) return 0;

  let applied = 0;

  if (output.category === 'presentation' && Array.isArray(output.slides)) {
    output.slides.forEach((slide, idx) => {
      const img = webImages[idx % webImages.length];
      if (img?.url) {
        slide.customImage = img.url;
        slide.imageSourceDomain = img.sourceDomain || getSafeDomainLabel(img.url);
        slide.imageAttribution = img.attribution || `Source: ${slide.imageSourceDomain}`;
        applied++;
      }
    });
  } else if (output.category === 'poster' && output.posterData) {
    const hero = webImages[0];
    if (hero?.url) {
      output.posterData.heroImageUrl = hero.url;
      output.posterData.heroImageDomain = hero.sourceDomain || getSafeDomainLabel(hero.url);
      output.posterData.heroImageAttribution = hero.attribution || `Source: ${output.posterData.heroImageDomain}`;
      applied++;
    }
    (output.posterData.cards || []).forEach((c, idx) => {
      const img = webImages[(idx + 1) % webImages.length];
      if (img?.url) {
        c.customImage = img.url;
        c.imageSourceDomain = img.sourceDomain || getSafeDomainLabel(img.url);
        applied++;
      }
    });
  } else if (output.category === 'worksheet') {
    output.worksheetImages = [webImages[0], webImages[1 % webImages.length]].filter(Boolean);
    applied += output.worksheetImages.length;
  } else if (output.category === 'flashcards' && Array.isArray(output.cards)) {
    output.cards.forEach((c, idx) => {
      const img = webImages[idx % webImages.length];
      if (img?.url) {
        c.customImage = img.url;
        c.imageSourceDomain = img.sourceDomain || getSafeDomainLabel(img.url);
        applied++;
      }
    });
  }

  return applied;
}

// -------------------------------------------------------------------------
// Execute Real Generation Pipeline
// -------------------------------------------------------------------------
async function executeOutputGeneration(container, navigateTo, showToast) {
  const btn = container.querySelector('#generate-output-btn');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="animate-spin text-lg">⏳</span><span>Synthesizing Educational Deliverable...</span>`;
  }

  showToast('Generating educational artifact with pedagogical engine...', 'info');

  try {
    const cat = OUTPUT_CATEGORIES.find(c => c.id === activeStudioState.activeCategoryId) || OUTPUT_CATEGORIES[0];
    const typeObj = cat.types.find(t => t.id === activeStudioState.activeTypeId) || cat.types[0];
    const f = activeStudioState.formData;

    // Structured Prompt for Generation
    const prompt = activeStudioState.userCustomPrompt || buildAiOutputPrompt(activeStudioState);

    const systemInstruction = `You are PEDAIA, an educational materials and slide generation specialist. Create structured, rigorous learning materials.`;

    // Real AI Service Call (seamlessly engages pedagogical synthesis if no key)
    const result = await (aiService.generate ? aiService.generate({
      prompt,
      systemInstruction,
      temperature: 0.7
    }) : aiService.generateContent({
      prompt,
      systemInstruction,
      temperature: 0.7
    }));

    const outputText = result.output || '';

    // Create Structured Output Entity
    const newOutput = {
      id: 'out-' + Date.now(),
      title: `${f.topic || 'Educational'}: ${typeObj.label}`,
      category: cat.id,
      typeId: typeObj.id,
      typeLabel: typeObj.label,
      icon: cat.icon,
      subject: f.subject || 'General Studies',
      educationalLevel: f.educationalLevel || 'Junior High School',
      gradeLevel: f.gradeLevel || '',
      topic: f.topic || 'Core Concept',
      output: outputText,
      prompt: prompt,
      designOptions: JSON.parse(JSON.stringify(activeStudioState.designOptions || {})),
      inclusiveSupports: activeStudioState.inclusiveSupports ? JSON.parse(JSON.stringify(activeStudioState.inclusiveSupports)) : null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Category Specific Parsing
    if (cat.id === 'presentation') {
      newOutput.slides = parsePresentationSlides(outputText, f);
    } else if (cat.id === 'poster') {
      newOutput.posterData = parsePosterData(outputText, f);
    } else if (cat.id === 'worksheet') {
      if (outputText.includes('## [TEACHER ANSWER KEY')) {
        const parts = outputText.split('## [TEACHER ANSWER KEY');
        newOutput.studentOutput = parts[0].trim();
        newOutput.answerKeyOutput = '## [TEACHER ANSWER KEY' + parts[1];
      } else {
        newOutput.studentOutput = outputText;
        newOutput.answerKeyOutput = generateTeacherAnswerKey(outputText, f);
      }
    } else if (cat.id === 'flashcards') {
      newOutput.cards = parseFlashcards(outputText, f);
    } else if (cat.id === 'diagram') {
      newOutput.diagramData = parseDiagramData(outputText, f);
    }

    // Hydrate with real Google / Web / Custom Website images (if enabled)
    let webImageCount = 0;
    try {
      if ((activeStudioState.designOptions.imageSource || 'web-auto') !== 'svg-diagrams') {
        if (btn) {
          btn.innerHTML = `<span class="animate-spin text-lg">🌐</span><span>Fetching Web / Google Pictures...</span>`;
        }
        webImageCount = await hydrateOutputWithWebImages(newOutput, f, activeStudioState.designOptions);
      }
    } catch (imgErr) {
      console.warn('[AI Output Studio] Web image hydration skipped:', imgErr.message);
    }

    activeStudioState.activeOutput = newOutput;
    activeStudioState.activeSlideIndex = 0;

    showToast(
      webImageCount > 0
        ? `✓ Generated ${typeObj.label} with ${webImageCount} web picture${webImageCount > 1 ? 's' : ''}!`
        : `✓ Generated ${typeObj.label} successfully!`,
      'success'
    );

    // Auto save to state
    store.saveOutput(newOutput);

    // Re-render and smoothly scroll down to output workspace
    refreshView(container, navigateTo, showToast);
    setTimeout(() => {
      document.getElementById('output-workspace-container')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);

  } catch (err) {
    showToast(`Generation failed: ${err.message}`, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<span class="text-base">✨</span><span>Generate Educational Output</span>`;
    }
  }
}

// -------------------------------------------------------------------------
// Workspace Specialized Interactive Listeners
// -------------------------------------------------------------------------
function setupWorkspaceListeners(container, navigateTo, showToast) {
  // Workspace Tab Switcher (Deliverable vs Prompt Preview)
  container.querySelector('#ws-tab-deliverable-btn')?.addEventListener('click', () => {
    activeStudioState.workspaceTab = 'deliverable';
    refreshView(container, navigateTo, showToast);
  });

  container.querySelector('#ws-tab-prompt-btn')?.addEventListener('click', () => {
    activeStudioState.workspaceTab = 'prompt';
    refreshView(container, navigateTo, showToast);
  });

  // Live Accessible Reading, Spacing, Warm Tint & Read-Aloud Listeners
  container.querySelector('#out-reading-font')?.addEventListener('change', (e) => {
    if (store.setReadingPrefs) store.setReadingPrefs({ font: e.target.value });
    refreshView(container, navigateTo, showToast);
  });
  container.querySelector('#out-reading-size')?.addEventListener('change', (e) => {
    if (store.setReadingPrefs) store.setReadingPrefs({ size: e.target.value });
    refreshView(container, navigateTo, showToast);
  });
  container.querySelector('#out-reading-spacing-btn')?.addEventListener('click', () => {
    const cur = store.getReadingPrefs ? store.getReadingPrefs().spacing : 'normal';
    if (store.setReadingPrefs) store.setReadingPrefs({ spacing: cur === 'spacious' ? 'normal' : 'spacious' });
    refreshView(container, navigateTo, showToast);
  });
  container.querySelector('#out-reading-warm-btn')?.addEventListener('click', () => {
    const cur = store.getReadingPrefs ? store.getReadingPrefs().warmTint : false;
    if (store.setReadingPrefs) store.setReadingPrefs({ warmTint: !cur });
    refreshView(container, navigateTo, showToast);
  });
  container.querySelector('#out-read-aloud-btn')?.addEventListener('click', () => {
    const out = activeStudioState.activeOutput;
    if (!out) return;
    const stopBtn = container.querySelector('#out-stop-aloud-btn');
    const started = speakTextAloud(out.studentOutput || out.output || out.title, {
      onEnd: () => stopBtn?.classList.add('hidden'),
      onError: (msg) => showToast(msg, 'warning')
    });
    if (started) {
      stopBtn?.classList.remove('hidden');
      showToast('🔊 Reading educational deliverable aloud...', 'info');
    }
  });
  container.querySelector('#out-stop-aloud-btn')?.addEventListener('click', () => {
    stopSpeechAloud();
    container.querySelector('#out-stop-aloud-btn')?.classList.add('hidden');
  });

  // Accessible Interactive Student Handout (.html) Export
  container.querySelector('#export-accessible-html-btn')?.addEventListener('click', () => {
    const out = activeStudioState.activeOutput;
    if (!out) return;
    exportToAccessibleStudentHtml({
      title: out.title,
      subject: out.subject,
      educationalLevel: out.educationalLevel,
      gradeLevel: out.gradeLevel,
      categoryLabel: out.typeLabel || out.category,
      output: out.studentOutput || out.output || ''
    });
    showToast('♿ Accessible Interactive Student Handout (.html) downloaded!', 'success');
  });

  // Prompt Copy in Workspace
  container.querySelector('#ws-copy-prompt-btn')?.addEventListener('click', async () => {
    const output = activeStudioState.activeOutput;
    if (!output) return;
    const promptText = output.prompt || buildAiOutputPrompt({
      activeCategoryId: output.category,
      activeTypeId: output.typeId,
      typeLabel: output.typeLabel,
      formData: {
        subject: output.subject,
        educationalLevel: output.educationalLevel,
        gradeLevel: output.gradeLevel,
        topic: output.topic,
        objectives: output.objectives || '',
        competency: output.competency || '',
        targetAudience: output.targetAudience || '',
        contentRequirements: output.contentRequirements || ''
      },
      designOptions: activeStudioState.designOptions
    });
    try {
      await navigator.clipboard.writeText(promptText);
      showToast('✓ Copied source prompt to clipboard!', 'success');
    } catch (err) {
      showToast('Could not access clipboard: ' + err.message, 'error');
    }
  });

  // Prompt Edit in Creator
  container.querySelector('#ws-edit-prompt-btn')?.addEventListener('click', () => {
    const output = activeStudioState.activeOutput;
    if (!output) return;
    const promptText = output.prompt || buildAiOutputPrompt({
      activeCategoryId: output.category,
      activeTypeId: output.typeId,
      typeLabel: output.typeLabel,
      formData: {
        subject: output.subject,
        educationalLevel: output.educationalLevel,
        gradeLevel: output.gradeLevel,
        topic: output.topic,
        objectives: output.objectives || '',
        competency: output.competency || '',
        targetAudience: output.targetAudience || '',
        contentRequirements: output.contentRequirements || ''
      },
      designOptions: activeStudioState.designOptions
    });

    activeStudioState.userCustomPrompt = promptText;
    activeStudioState.isPromptEditable = true;
    showToast('Loaded prompt into Creator for editing.', 'info');
    refreshView(container, navigateTo, showToast);

    setTimeout(() => {
      const textarea = document.querySelector('#output-editable-prompt-text');
      textarea?.focus();
      textarea?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  });

  // Slide Carousel Thumbnails
  container.querySelectorAll('.slide-thumb').forEach(thumb => {
    thumb.addEventListener('click', () => {
      const idx = parseInt(thumb.getAttribute('data-slide-index'), 10);
      activeStudioState.activeSlideIndex = idx;
      refreshView(container, navigateTo, showToast);
    });
  });

  // Prev / Next Slide
  container.querySelector('#prev-slide-btn')?.addEventListener('click', () => {
    if (activeStudioState.activeSlideIndex > 0) {
      activeStudioState.activeSlideIndex--;
      refreshView(container, navigateTo, showToast);
    }
  });

  container.querySelector('#next-slide-btn')?.addEventListener('click', () => {
    const slides = activeStudioState.activeOutput?.slides || [];
    if (activeStudioState.activeSlideIndex < slides.length - 1) {
      activeStudioState.activeSlideIndex++;
      refreshView(container, navigateTo, showToast);
    }
  });

  // Add Slide
  container.querySelector('#add-slide-btn')?.addEventListener('click', () => {
    if (activeStudioState.activeOutput?.slides) {
      const newSlide = {
        title: 'New Slide: Interactive Practice',
        slideType: 'Activity',
        bullets: [
          'Form collaborative student pairs (Think-Pair-Share)',
          'Solve the guided application challenge on your organizer',
          'Synthesize conclusions for whole-group debrief'
        ],
        speakerNotes: 'Prompt students to apply the core principle collaboratively.'
      };
      activeStudioState.activeOutput.slides.push(newSlide);
      activeStudioState.activeSlideIndex = activeStudioState.activeOutput.slides.length - 1;
      store.saveOutput(activeStudioState.activeOutput);
      showToast('Added new slide to deck.', 'info');
      refreshView(container, navigateTo, showToast);
    }
  });

  // Delete Slide
  container.querySelector('#delete-slide-btn')?.addEventListener('click', () => {
    if (activeStudioState.activeOutput?.slides && activeStudioState.activeOutput.slides.length > 1) {
      activeStudioState.activeOutput.slides.splice(activeStudioState.activeSlideIndex, 1);
      activeStudioState.activeSlideIndex = Math.max(0, activeStudioState.activeSlideIndex - 1);
      store.saveOutput(activeStudioState.activeOutput);
      showToast('Slide removed from deck.', 'info');
      refreshView(container, navigateTo, showToast);
    }
  });

  // Apply Slide Inline Edit
  container.querySelector('#apply-slide-edit-btn')?.addEventListener('click', () => {
    const titleVal = container.querySelector('#edit-slide-title')?.value;
    const bulletsVal = container.querySelector('#edit-slide-bullets')?.value;
    const notesVal = container.querySelector('#edit-slide-notes')?.value;
    const captionVal = container.querySelector('#edit-slide-visual-caption')?.value;

    if (activeStudioState.activeOutput?.slides) {
      const slide = activeStudioState.activeOutput.slides[activeStudioState.activeSlideIndex];
      if (slide) {
        slide.title = titleVal || slide.title;
        slide.bullets = (bulletsVal || '').split('\n').filter(b => b.trim().length > 0);
        slide.speakerNotes = notesVal || '';
        if (captionVal !== undefined) slide.visualCaption = captionVal;
        store.saveOutput(activeStudioState.activeOutput);
        showToast('Updated slide contents.', 'success');
        refreshView(container, navigateTo, showToast);
      }
    }
  });

  // Regenerate Slide Visual
  container.querySelector('#regenerate-slide-visual-btn')?.addEventListener('click', () => {
    const output = activeStudioState.activeOutput;
    const slides = output?.slides || [];
    const currentIdx = activeStudioState.activeSlideIndex || 0;
    const slide = slides[currentIdx];
    if (slide) {
      delete slide.customImage;
      const theme = resolveDesignTheme(output.designOptions || activeStudioState.designOptions);
      slide.visualSvg = generateEducationalVisual({
        topic: output.topic || slide.title,
        subject: output.subject,
        slideType: slide.slideType,
        slideIndex: currentIdx + Math.floor(Math.random() * 8) + 1,
        theme,
        width: 400,
        height: 240
      });
      slide.visualCaption = getVisualCaption(output.topic || slide.title, slide.slideType, currentIdx + 1);
      store.saveOutput(output);
      showToast('🔄 Generated fresh visual illustration!', 'success');
      refreshView(container, navigateTo, showToast);
    }
  });

  // Download Slide Visual SVG
  container.querySelector('#download-slide-svg-btn')?.addEventListener('click', () => {
    const output = activeStudioState.activeOutput;
    const slides = output?.slides || [];
    const currentIdx = activeStudioState.activeSlideIndex || 0;
    const slide = slides[currentIdx];
    if (slide) {
      const theme = resolveDesignTheme(output.designOptions || activeStudioState.designOptions);
      const svgContent = slide.visualSvg || generateEducationalVisual({
        topic: output.topic || slide.title,
        subject: output.subject,
        slideType: slide.slideType,
        slideIndex: currentIdx,
        theme,
        width: 400,
        height: 240
      });
      const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(output.topic || 'slide').replace(/[^a-z0-9_-]/gi, '_')}_slide_${currentIdx + 1}_visual.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('📥 Downloaded slide vector graphic (.svg)!', 'success');
    }
  });

  // Google / Web / Any Website Image Picker for Active Slide
  container.querySelector('#upload-slide-image-btn')?.addEventListener('click', () => {
    const output = activeStudioState.activeOutput;
    const slides = output?.slides || [];
    const currentIdx = activeStudioState.activeSlideIndex || 0;
    const slide = slides[currentIdx];
    if (!slide) return;

    openWebImagePickerModal({
      initialQuery: `${output.topic || ''} ${slide.title || ''}`.trim(),
      targetLabel: `Slide ${currentIdx + 1}`,
      showToast,
      onSelect: ({ url, caption, attribution, sourceDomain }) => {
        slide.customImage = url;
        slide.imageSourceDomain = sourceDomain;
        slide.imageAttribution = attribution;
        if (caption) slide.visualCaption = caption;
        store.saveOutput(output);
        showToast('🌐 Web picture applied to slide!', 'success');
        refreshView(container, navigateTo, showToast);
      }
    });
  });

  // Course Banner Image Picker
  container.querySelector('#banner-pick-image-btn')?.addEventListener('click', () => {
    const output = activeStudioState.activeOutput;
    if (!output) return;
    openWebImagePickerModal({
      initialQuery: `${output.topic || output.title || ''} ${output.subject || ''}`.trim(),
      targetLabel: 'LMS Course Banner',
      showToast,
      onSelect: ({ url, sourceDomain }) => {
        output.bannerImageUrl = url;
        output.bannerImageDomain = sourceDomain;
        store.saveOutput(output);
        showToast('Course banner image updated!', 'success');
        refreshView(container, navigateTo, showToast);
      }
    });
  });

  // Poster Hero Image Picker
  container.querySelector('#poster-pick-hero-image-btn')?.addEventListener('click', () => {
    const output = activeStudioState.activeOutput;
    if (!output) return;
    if (!output.posterData) output.posterData = parsePosterData(output.output, output);

    openWebImagePickerModal({
      initialQuery: `${output.topic || output.posterData.headline || ''} ${output.subject || ''}`.trim(),
      targetLabel: 'Poster Hero Banner',
      showToast,
      onSelect: ({ url, attribution, sourceDomain }) => {
        output.posterData.heroImageUrl = url;
        output.posterData.heroImageDomain = sourceDomain;
        output.posterData.heroImageAttribution = attribution;
        store.saveOutput(output);
        showToast('🌐 Poster hero picture updated!', 'success');
        refreshView(container, navigateTo, showToast);
      }
    });
  });

  // Poster Pillar Card Image Pickers
  container.querySelectorAll('.poster-card-img-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-poster-card-img-idx'), 10);
      const output = activeStudioState.activeOutput;
      if (!output) return;
      if (!output.posterData) output.posterData = parsePosterData(output.output, output);
      const card = output.posterData.cards?.[idx];
      if (!card) return;

      openWebImagePickerModal({
        initialQuery: `${output.topic || ''} ${card.title || ''}`.trim(),
        targetLabel: `Poster Pillar 0${idx + 1}`,
        showToast,
        onSelect: ({ url, sourceDomain }) => {
          card.customImage = url;
          card.imageSourceDomain = sourceDomain;
          store.saveOutput(output);
          showToast(`🌐 Pillar 0${idx + 1} picture updated!`, 'success');
          refreshView(container, navigateTo, showToast);
        }
      });
    });
  });

  // Worksheet Figure 1 & Figure 2 Image Pickers
  container.querySelectorAll('.worksheet-fig-img-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-worksheet-fig-idx'), 10);
      const output = activeStudioState.activeOutput;
      if (!output) return;
      if (!Array.isArray(output.worksheetImages)) output.worksheetImages = [];

      openWebImagePickerModal({
        initialQuery: `${output.topic || ''} ${output.subject || ''}`.trim(),
        targetLabel: `Worksheet Figure ${idx + 1}`,
        showToast,
        onSelect: ({ url, caption, attribution, sourceDomain }) => {
          output.worksheetImages[idx] = {
            url,
            title: caption || `Figure ${idx + 1}`,
            attribution,
            sourceDomain
          };
          store.saveOutput(output);
          showToast(`🌐 Figure ${idx + 1} picture updated!`, 'success');
          refreshView(container, navigateTo, showToast);
        }
      });
    });
  });

  // Flashcard Image Pickers (stop propagation so card doesn't flip)
  container.querySelectorAll('.flashcard-img-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(btn.getAttribute('data-flashcard-img-idx'), 10);
      const output = activeStudioState.activeOutput;
      if (!output) return;
      if (!output.cards) output.cards = parseFlashcards(output.output, output);
      const card = output.cards?.[idx];
      if (!card) return;

      openWebImagePickerModal({
        initialQuery: `${card.front || ''} ${output.topic || ''}`.trim(),
        targetLabel: `Flashcard ${idx + 1}`,
        showToast,
        onSelect: ({ url, sourceDomain }) => {
          card.customImage = url;
          card.imageSourceDomain = sourceDomain;
          store.saveOutput(output);
          showToast(`🌐 Flashcard ${idx + 1} picture updated!`, 'success');
          refreshView(container, navigateTo, showToast);
        }
      });
    });
  });

  // Worksheet Tabs (Student vs Teacher)
  container.querySelector('#worksheet-student-tab')?.addEventListener('click', () => {
    activeStudioState.activeTab = 'preview';
    refreshView(container, navigateTo, showToast);
  });
  container.querySelector('#worksheet-teacher-tab')?.addEventListener('click', () => {
    activeStudioState.activeTab = 'editor';
    refreshView(container, navigateTo, showToast);
  });

  // Flashcards Flip interaction
  container.querySelectorAll('.flashcard-item').forEach(card => {
    card.addEventListener('click', () => {
      const idx = parseInt(card.getAttribute('data-card-index'), 10);
      const outputCards = activeStudioState.activeOutput?.cards || [];
      const c = outputCards[idx];
      if (c) {
        const textEl = card.querySelector('.card-text');
        const labelEl = card.querySelector('.card-label');
        const isFlipped = card.getAttribute('data-flipped') === 'true';
        if (!isFlipped) {
          card.setAttribute('data-flipped', 'true');
          textEl.innerHTML = formatInlineMarkdown(c.back);
          labelEl.textContent = 'Explanation / Answer';
          card.classList.add('bg-indigo-50/70', 'dark:bg-indigo-950/70');
        } else {
          card.setAttribute('data-flipped', 'false');
          textEl.innerHTML = formatInlineMarkdown(c.front);
          labelEl.textContent = 'Concept Term';
          card.classList.remove('bg-indigo-50/70', 'dark:bg-indigo-950/70');
        }
      }
    });
  });

  // Save to Library
  container.querySelector('#save-to-library-btn')?.addEventListener('click', () => {
    if (activeStudioState.activeOutput) {
      store.saveOutput(activeStudioState.activeOutput);
      showToast('✓ Saved artifact into AI Output Library!', 'success');
    }
  });

  // Share Link
  container.querySelector('#output-share-link-btn')?.addEventListener('click', () => {
    const out = activeStudioState.activeOutput;
    if (out) {
      openShareLinkModal({ item: out, type: 'output', showToast });
    } else {
      showToast('Generate or select an output first to share.', 'info');
    }
  });

  // Real Exports
  bindExportHandlers(container, showToast);

  // Library Card Open, Duplicate, Delete
  bindLibraryActions(container, navigateTo, showToast);
}

// -------------------------------------------------------------------------
// Real Export Actions (PPTX, DOCX, SVG, PDF)
// -------------------------------------------------------------------------
function bindExportHandlers(container, showToast) {
  // PowerPoint (.pptx)
  container.querySelector('#export-pptx-btn')?.addEventListener('click', () => {
    const output = activeStudioState.activeOutput;
    if (!output) return;
    downloadPowerPointPresentation(output);
    showToast('Downloaded PowerPoint presentation file (.pptx)!', 'success');
  });

  // Interactive Projector Presentation
  container.querySelector('#export-html-slides-btn')?.addEventListener('click', () => {
    const output = activeStudioState.activeOutput;
    if (!output) return;
    openInteractiveSlideDeckWindow(output);
  });

  // Poster Print (PDF)
  container.querySelector('#export-pdf-poster-btn')?.addEventListener('click', () => {
    const output = activeStudioState.activeOutput;
    if (!output) return;
    openPrintablePosterWindow(output);
  });

  // SVG Graphic Download
  container.querySelector('#export-svg-btn')?.addEventListener('click', () => {
    const output = activeStudioState.activeOutput;
    if (!output) return;
    downloadSvgDiagram(output);
    showToast('Downloaded SVG Vector Graphic!', 'success');
  });

  // Word (.docx)
  container.querySelector('#export-docx-btn')?.addEventListener('click', () => {
    const output = activeStudioState.activeOutput;
    if (!output) return;
    exportToDocx(output);
    showToast('Downloaded Microsoft Word (.docx)!', 'success');
  });

  // Print Worksheet / Handout
  container.querySelector('#print-worksheet-btn')?.addEventListener('click', () => {
    const output = activeStudioState.activeOutput;
    if (!output) return;
    const isTeacherKey = activeStudioState.activeTab === 'editor';
    const printDoc = (isTeacherKey && output.answerKeyOutput)
      ? { ...output, output: output.answerKeyOutput, title: `${output.title} (Teacher Answer Key)` }
      : { ...output, output: output.studentOutput || output.output, title: `${output.title} (Student Handout)` };
    openPrintableWindow(printDoc);
  });

  // Print 2-Sided Flashcards
  container.querySelector('#print-flashcards-btn')?.addEventListener('click', () => {
    const output = activeStudioState.activeOutput;
    if (!output) return;
    openPrintableFlashcardsWindow(output);
  });

  // Markdown (.md)
  container.querySelector('#export-markdown-btn')?.addEventListener('click', () => {
    const output = activeStudioState.activeOutput;
    if (!output) return;
    exportToMarkdown(output);
    showToast('Downloaded Markdown document!', 'success');
  });
}

function bindLibraryActions(container, navigateTo, showToast) {
  container.querySelectorAll('.open-output-card').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-output-id');
      const found = store.getOutputById(id);
      if (found) {
        activeStudioState.activeOutput = found;
        activeStudioState.activeCategoryId = found.category;
        activeStudioState.viewMode = 'creator';
        showToast(`Loaded "${found.title}" into workspace.`, 'info');
        refreshView(container, navigateTo, showToast);
        setTimeout(() => {
          document.getElementById('output-workspace-container')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    });
  });

  container.querySelectorAll('.duplicate-output-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-output-id');
      const duplicated = store.duplicateOutput(id);
      if (duplicated) {
        showToast(`Duplicated as "${duplicated.title}".`, 'success');
        refreshView(container, navigateTo, showToast);
      }
    });
  });

  container.querySelectorAll('.delete-output-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-output-id');
      if (confirm('Are you sure you want to delete this educational artifact?')) {
        store.deleteOutput(id);
        if (activeStudioState.activeOutput?.id === id) {
          activeStudioState.activeOutput = null;
        }
        showToast('Artifact deleted.', 'info');
        refreshView(container, navigateTo, showToast);
      }
    });
  });
}

function refreshView(container, navigateTo, showToast) {
  container.innerHTML = renderAiOutputStudioView();
  setupAiOutputStudioListeners(container, navigateTo, showToast);
}

// =========================================================================
// 5. PARSERS & GENERATOR HELPERS
// =========================================================================
export function parsePresentationSlides(rawText, formData) {
  const slides = [];
  const lines = (rawText || '').split('\n');
  const hasExplicitSlideHeadings = /^#{2,3}\s*Slide\s+\d+/im.test(rawText || '') || /^Slide\s+\d+[:\s-]/im.test(rawText || '');
  let currentSlide = null;

  for (const line of lines) {
    const trimmed = line.trim();
    const isExplicitSlideHeading = /^#{1,3}\s*Slide\s+\d+/i.test(trimmed) || /^Slide\s+\d+[:\s-]/i.test(trimmed);
    const isFallbackHeading = !hasExplicitSlideHeadings && (trimmed.startsWith('# ') || trimmed.startsWith('## '));

    if (isExplicitSlideHeading || isFallbackHeading) {
      if (currentSlide) slides.push(currentSlide);
      currentSlide = {
        title: trimmed.replace(/^[#\s]+/, '').replace(/^Slide \d+[:\s-]*/i, '').trim(),
        slideType: slides.length === 0 ? 'Title' : 'Content',
        bullets: [],
        speakerNotes: 'Facilitator Guidance: Frame the concept clearly and encourage active learner participation.'
      };
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || /^\d+\.\s/.test(trimmed)) {
      const cleanedBullet = trimmed.replace(/^[-*\d.]+\s*/, '').trim();
      const plainMeta = cleanedBullet.replace(/^\*\*/, '').replace(/\*\*:/, ':');

      // Route structured slide metadata to its proper field instead of leaking into visible student bullets
      if (/^(?:slide\s+)?type\s*:/i.test(plainMeta)) {
        if (currentSlide) {
          currentSlide.slideType = plainMeta.replace(/^(?:slide\s+)?type\s*:\s*/i, '').replace(/\*\*/g, '').trim() || currentSlide.slideType;
        }
        continue;
      }
      if (/^(?:visual(?:\s*&\s*layout\s*directive)?|image)\s*:/i.test(plainMeta)) {
        if (currentSlide) {
          currentSlide.visualCaption = plainMeta.replace(/^(?:visual(?:\s*&\s*layout\s*directive)?|image)\s*:\s*/i, '').replace(/\*\*/g, '').trim();
        }
        continue;
      }
      if (/^(?:speaker\s+notes?(?:\s*&\s*narration)?|notes?)\s*:/i.test(plainMeta)) {
        if (currentSlide) {
          currentSlide.speakerNotes = plainMeta.replace(/^(?:speaker\s+notes?(?:\s*&\s*narration)?|notes?)\s*:\s*/i, '').replace(/\*\*/g, '').trim();
        }
        continue;
      }
      if (/^(?:estimated\s+timing|timing)\s*:/i.test(plainMeta)) {
        continue;
      }

      if (!currentSlide) {
        currentSlide = {
          title: `${formData?.topic || 'Curriculum Concept'}: Introduction`,
          slideType: 'Title',
          bullets: [],
          speakerNotes: 'Introduce the core topic and connect to prior learning schema.'
        };
      }
      currentSlide.bullets.push(cleanedBullet);
    } else if (/^(?:\*\*)?(?:speaker\s+notes?(?:\s*&\s*narration)?|notes?)(?:\*\*)?\s*:/i.test(trimmed)) {
      if (currentSlide) {
        currentSlide.speakerNotes = trimmed.replace(/^(?:\*\*)?(?:speaker\s+notes?(?:\s*&\s*narration)?|notes?)(?:\*\*)?\s*:\s*/i, '').replace(/^\*\*\s*/, '').trim();
      }
    } else if (/^(?:\*\*)?(?:visual|image)(?:\*\*)?\s*:/i.test(trimmed)) {
      if (currentSlide) {
        currentSlide.visualCaption = trimmed.replace(/^(?:\*\*)?(?:visual|image)(?:\*\*)?\s*:\s*/i, '').replace(/^\*\*\s*/, '').trim();
      }
    }
  }

  if (currentSlide) slides.push(currentSlide);

  const topic = formData?.topic || 'Instructional Concept';
  const subject = formData?.subject || 'Discipline';

  // Fallback 5-slide instructional deck if parser got few slides - dynamically constructed for user topic
  if (slides.length < 3) {
    const grade = formData?.gradeLevel || formData?.educationalLevel || 'Standard Level';
    const comp = formData?.competency || 'Core Discipline Competencies';

    const fallbackSlides = [
      {
        title: `${topic}: Instructional Presentation`,
        slideType: 'Title',
        bullets: [
          `Subject: ${subject} (${grade})`,
          'Pedagogical Framework: 5E Inquiry & Active Synthesis',
          `Curriculum Standard: ${comp}`
        ],
        speakerNotes: `Introduce the driving question for ${topic} and engage student prior knowledge.`
      },
      {
        title: 'Target Learning Objectives & Success Criteria',
        slideType: 'Objectives',
        bullets: [
          `Define core terminology and theoretical foundations of ${topic}`,
          `Model real-world transformations and empirical mechanisms within ${subject}`,
          'Synthesize findings through structured peer collaboration and evidence-based claims'
        ],
        speakerNotes: 'Review the success criteria and check for student comprehension before moving forward.'
      },
      {
        title: 'Core Conceptual Foundations & Mechanisms',
        slideType: 'Explanation',
        bullets: [
          `Foundational inputs and environmental parameters initiating ${topic}`,
          'Dynamic intermediate transformations that govern system equilibrium',
          'Primary conservation laws and qualitative relationships'
        ],
        speakerNotes: `Walk students through the primary workflow diagram of ${topic} step-by-step.`
      },
      {
        title: 'Collaborative Inquiry & Case Study Task',
        slideType: 'Activity',
        bullets: [
          `Work in collaborative dyads to analyze authentic scenarios involving ${topic}`,
          'Diagram the causal sequence of inputs, catalysts, and terminal outcomes',
          'Formulate and defend an evidence-based claim to the classroom seminar'
        ],
        speakerNotes: 'Circulate among student dyads to provide targeted scaffolding and clarify questions.'
      },
      {
        title: 'Key Takeaways & Formative Exit Ticket',
        slideType: 'Summary',
        bullets: [
          `All systems in ${subject} depend on balanced, predictable transformations`,
          'Complete the 2-minute 3-2-1 formative exit slip before dismissal',
          `Next Unit: Advanced applications and interdisciplinary extensions in ${subject}`
        ],
        speakerNotes: 'Administer the formative exit slip to gauge individual mastery against target objectives.'
      }
    ];

    fallbackSlides.forEach((s, idx) => {
      s.visualCaption = s.visualCaption || getVisualCaption(topic, s.slideType, idx + 1);
      s.visualSvg = s.visualSvg || generateEducationalVisual({
        topic,
        subject,
        slideType: s.slideType,
        slideIndex: idx,
        width: 400,
        height: 240
      });
    });

    return fallbackSlides;
  }

  slides.forEach((s, idx) => {
    s.visualCaption = s.visualCaption || getVisualCaption(topic, s.slideType || 'Content', idx + 1);
    s.visualSvg = s.visualSvg || generateEducationalVisual({
      topic: topic || s.title,
      subject,
      slideType: s.slideType || 'Content',
      slideIndex: idx,
      width: 400,
      height: 240
    });
  });

  return slides;
}

export function parsePosterData(rawText, formData) {
  const text = rawText || '';
  const lines = text.split('\n');

  let headline = (formData?.topic || 'Curriculum Focus').toUpperCase();
  let subtitle = `A Comprehensive Visual & Scholarly Guide to ${formData?.topic || 'Core Concept'} (${formData?.subject || 'All Subjects'})`;
  const cards = [];
  const statistics = [];
  let takeaways = `Understanding ${formData?.topic || 'this concept'} empowers learners to analyze complex interactions, predict systemic behavior, and apply evidence-based reasoning across ${formData?.subject || 'the discipline'}.`;

  // Look for Headline in text
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^#\s+([^#\n]+)/.test(trimmed)) {
      const match = trimmed.replace(/^#\s+/, '').replace(/:?\s*Educational.*$/i, '').trim();
      if (match && !match.toLowerCase().includes('pillar') && !match.toLowerCase().includes('section')) {
        headline = match;
        break;
      }
    }
  }

  // Look for Subtitle
  const subMatch = text.match(/(?:Essential Understanding|Subtitle|Essential Insight):\s*([^\n]+)/i);
  if (subMatch && subMatch[1]) {
    subtitle = subMatch[1].trim();
  }

  // Extract Pillars / Cards
  const pillarBlocks = text.split(/(?=###\s+Pillar|###\s+0?\d|###\s+Section)/i);
  for (const block of pillarBlocks) {
    const bLines = block.trim().split('\n');
    const header = bLines[0]?.trim();
    if (/^###\s+/i.test(header)) {
      const title = header.replace(/^###\s+(?:Pillar\s*\d*:?\s*|0?\d:?\s*)?/i, '').trim();
      const contentLines = bLines.slice(1)
        .map(l => l.trim())
        .filter(l => l && !l.startsWith('---') && !l.startsWith('#'))
        .map(l => l.replace(/^[-*•]\s*(?:\*\*[^*]+\*\*:\s*)?/, '').trim());
      const desc = contentLines.slice(0, 3).join(' ') || `Key conceptual mechanisms and principles regarding ${formData?.topic || 'the topic'}.`;
      if (title) {
        cards.push({ title, desc });
      }
    }
  }

  // Fallback 3 pillars if fewer than 3 were parsed
  if (cards.length < 3) {
    const defaults = [
      {
        title: 'Foundations & Core Inputs',
        desc: `Fundamental baseline definitions, initial variables, and structural parameters initiating ${formData?.topic || 'the phenomenon'}.`
      },
      {
        title: 'Active Mechanisms & Dynamics',
        desc: `Step-by-step processes, catalytic influences, and state transformations observed within ${formData?.topic || 'this unit'}.`
      },
      {
        title: 'Systemic Impact & Transfer',
        desc: `Authentic real-world applications, societal implications, and advanced synthesis across ${formData?.subject || 'the discipline'}.`
      }
    ];
    while (cards.length < 3) {
      cards.push(defaults[cards.length]);
    }
  }

  // Extract Formula / Principle
  const formMatch = text.match(/(?:Governing Principle|Core Formula|Equation):\s*([^\n]+)/i) ||
                    text.match(/```(?:\w+)?\n([\s\S]*?)```/);
  if (formMatch && formMatch[1]) {
    statistics.push(formMatch[1].replace(/```/g, '').trim());
  } else {
    statistics.push(`${formData?.topic || 'System Dynamics'}: Baseline Inputs + Active Catalysis ➔ Balanced Equilibrium`);
  }

  // Extract Key Takeaway
  const takeMatch = text.match(/(?:Instructional Takeaway|Key Classroom Takeaway|Essential Insight):\s*([^\n]+)/i);
  if (takeMatch && takeMatch[1]) {
    takeaways = takeMatch[1].trim();
  }

  const topic = formData?.topic || headline || 'Core Concept';
  const subject = formData?.subject || 'All Subjects';

  const heroVisualSvg = generateEducationalVisual({
    topic,
    subject,
    slideType: 'infographic',
    slideIndex: 0,
    width: 700,
    height: 220
  });

  const finalCards = cards.slice(0, 3);
  finalCards.forEach((c, i) => {
    c.visualSvg = generateEducationalVisual({
      topic: c.title || topic,
      subject,
      slideType: 'pillar',
      slideIndex: i + 1,
      width: 220,
      height: 96
    });
  });

  return {
    headline,
    subtitle,
    cards: finalCards,
    statistics,
    takeaways,
    heroVisualSvg
  };
}

export function parseDiagramData(rawText, formData) {
  const text = rawText || '';
  const topic = formData?.topic || 'Core Concept';
  const subject = formData?.subject || 'Discipline';

  let node1 = {
    title: `${topic}: Initial Inputs`,
    desc: `Foundational baseline parameters and preconditions initiating ${topic}.`
  };
  let node2 = {
    title: 'Transformational Dynamics',
    desc: `Catalytic mechanisms and structural transitions in ${topic}.`,
    note: 'Dynamic Mechanism'
  };
  let node3 = {
    title: 'Resultant Equilibrium & Impact',
    desc: `Systemic outcomes, observable evidence, and real-world transfer in ${subject}.`
  };

  // Check for Mermaid definitions like A["..."] --> B["..."] --> C["..."]
  const mermaidMatches = Array.from(text.matchAll(/[A-Z]\["([^"]+)"\]/g));
  if (mermaidMatches.length >= 3) {
    node1.title = mermaidMatches[0][1].split(':')[0].trim();
    node1.desc = mermaidMatches[0][1].includes(':') ? mermaidMatches[0][1].split(':').slice(1).join(':').trim() : `Foundational preconditions for ${topic}`;

    node2.title = mermaidMatches[1][1].split(':')[0].trim();
    node2.desc = mermaidMatches[1][1].includes(':') ? mermaidMatches[1][1].split(':').slice(1).join(':').trim() : `Active procedural transformations in ${topic}`;

    node3.title = mermaidMatches[2][1].split(':')[0].trim();
    node3.desc = mermaidMatches[2][1].includes(':') ? mermaidMatches[2][1].split(':').slice(1).join(':').trim() : `Observable results and applications in ${subject}`;
  } else {
    // Check for Node 1 / Node 2 / Node 3 sections
    const n1Match = text.match(/###\s*Node\s*1:?\s*([^\n]+)([\s\S]*?)(?=###\s*Node\s*2|$)/i);
    if (n1Match) {
      node1.title = n1Match[1].replace(/^[#\s]+/, '').trim();
      const descLine = n1Match[2].match(/(?:Description|Function):\s*([^\n]+)/i);
      if (descLine) node1.desc = descLine[1].trim();
    }

    const n2Match = text.match(/###\s*Node\s*2:?\s*([^\n]+)([\s\S]*?)(?=###\s*Node\s*3|$)/i);
    if (n2Match) {
      node2.title = n2Match[1].replace(/^[#\s]+/, '').trim();
      const descLine = n2Match[2].match(/(?:Description|Function):\s*([^\n]+)/i);
      if (descLine) node2.desc = descLine[1].trim();
    }

    const n3Match = text.match(/###\s*Node\s*3:?\s*([^\n]+)([\s\S]*?)(?=###|---|Guiding|$)/i);
    if (n3Match) {
      node3.title = n3Match[1].replace(/^[#\s]+/, '').trim();
      const descLine = n3Match[2].match(/(?:Description|Function):\s*([^\n]+)/i);
      if (descLine) node3.desc = descLine[1].trim();
    }
  }

  return { node1, node2, node3 };
}

export function parseFlashcards(rawText, formData) {
  const cards = [];
  const text = rawText || '';
  const lines = text.split('\n');

  // Match pattern: - **Card X - FRONT:** ... \n - **Card X - BACK:** ...
  const cardRegex = /-\s*\*\*Card\s*\d+\s*-\s*FRONT:\*\*\s*([^\n]+)[\s\S]*?-\s*\*\*Card\s*\d+\s*-\s*BACK:\*\*\s*([^\n]+)/gi;
  let match;
  while ((match = cardRegex.exec(text)) !== null) {
    const front = match[1].trim();
    const back = match[2].trim();
    if (front && back) {
      cards.push({ front, back });
    }
  }

  // If none matched, check bullet lines with ':'
  if (cards.length < 3) {
    for (const line of lines) {
      const trimmed = line.trim();
      if ((trimmed.startsWith('-') || trimmed.startsWith('*') || /^\d+\./.test(trimmed)) && trimmed.includes(':')) {
        const clean = trimmed.replace(/^[-*•\d.]+\s*/, '').replace(/\*\*/g, '').trim();
        const parts = clean.split(':');
        if (parts.length >= 2) {
          const front = parts[0].trim();
          const back = parts.slice(1).join(':').trim();
          if (front.length > 2 && front.length < 60 && back.length > 3) {
            cards.push({ front, back });
          }
        }
      }
    }
  }

  // Dynamic fallback based on user's topic, subject, and competency
  if (cards.length < 3) {
    const topic = formData?.topic || 'Core Concept';
    const subject = formData?.subject || 'Discipline';
    const comp = formData?.competency || `Master fundamental theories and analytical processes in ${subject}.`;

    const fallbackCards = [
      {
        front: `${topic}: Core Definition`,
        back: `The primary phenomenon in ${subject} characterized by structured mechanisms, governing principles, and predictable systemic outcomes.`
      },
      {
        front: 'Foundational Inputs & Preconditions',
        back: `The essential baseline parameters and environmental conditions required to activate and sustain ${topic}.`
      },
      {
        front: 'Central Operational Mechanism',
        back: `The sequential pathway and catalytic interactions through which ${topic} transforms inputs into higher-order states.`
      },
      {
        front: 'Key Academic Terminology',
        back: `Discipline-specific vocabulary utilized by scholars to analyze, measure, and communicate phenomena related to ${topic}.`
      },
      {
        front: 'Real-World Case & Application',
        back: `Concrete contextual scenario where principles of ${topic} solve authentic challenges or sustain vital operations in society.`
      },
      {
        front: 'Curriculum Competency',
        back: comp
      }
    ];

    fallbackCards.forEach((c, idx) => {
      c.visualSvg = generateEducationalVisual({
        topic: c.front || topic,
        subject,
        slideType: 'flashcard',
        slideIndex: idx,
        width: 210,
        height: 80
      });
    });

    return fallbackCards;
  }

  const topic = formData?.topic || 'Core Concept';
  const subject = formData?.subject || 'Discipline';

  cards.forEach((c, idx) => {
    c.visualSvg = generateEducationalVisual({
      topic: c.front || topic,
      subject,
      slideType: 'flashcard',
      slideIndex: idx,
      width: 210,
      height: 80
    });
  });

  return cards;
}

export function generateTeacherAnswerKey(studentText, formData) {
  const text = studentText || '';
  if (text.includes('## [TEACHER ANSWER KEY')) {
    const parts = text.split('## [TEACHER ANSWER KEY');
    return '## [TEACHER ANSWER KEY' + parts[1];
  }

  const topic = formData?.topic || 'Target Curriculum Unit';
  const subject = formData?.subject || 'Discipline';
  const grade = formData?.gradeLevel || formData?.educationalLevel || 'Standard Level';
  const comp = formData?.competency || `Demonstrate comprehensive mastery and application of ${topic}.`;

  return `# TEACHER ANSWER KEY & GRADING BLUEPRINT: ${topic.toUpperCase()}

**Subject:** ${subject} | **Grade Level:** ${grade}  
**Curriculum Competency:** ${comp}

---

## Part I: Conceptual Comprehension & Guided Practice Answers
1. **Recall & Identification Items:**
   - **Exemplary Response:** Accurately identifies the primary input variables and governing baseline conditions of ${topic}.
   - **Common Misconception:** Students frequently mistake secondary intermediate symptoms for foundational causative factors.
   - **Scoring Directive:** Award full credit (2 Pts) for correct naming and classification within ${subject}.

2. **Analytical Mechanism Breakdown:**
   - **Exemplary Response:** Systematically traces the catalytic transformation from initial inputs through intermediate stages to final systemic equilibrium in ${topic}.
   - **Scoring Directive:** Award 3 Points for explicit cause-and-effect reasoning and utilization of academic vocabulary.

---

## Part II: Problem-Solving & Case Analysis Scoring Criteria
- **Item 1 (Immediate System Response):** Award 4 Points when the student correctly predicts the parameter shift and supports their claim with discipline principles.
- **Item 2 (Comparative Outcome):** Award 4 Points for identifying rate-limiting thresholds and equilibrium maintenance in ${topic}.

---

## Part III: Formative Assessment Rubric (4-Level Matrix)

| Performance Dimension | Exemplary (4) | Proficient (3) | Developing (2) | Beginning (1) |
| :--- | :--- | :--- | :--- | :--- |
| **Conceptual Accuracy** | Flawless synthesis of ${topic}; cites exact terminology and laws. | Sound conceptual understanding with minor notation omissions. | Identifies general theme but confuses operational mechanisms. | Significant misconceptions regarding ${topic} fundamentals. |
| **Evidence & Reasoning** | Robust justification linking empirical evidence directly to mechanistic claims. | Valid evidence cited with standard reasoning. | Claims stated without coherent supporting evidence. | Incomplete responses lacking analytical backing. |
| **Pedagogical Transfer** | Applies ${topic} seamlessly to novel real-world scenarios in ${subject}. | Successfully addresses standard classroom examples. | Struggles to transfer concepts beyond given prompts. | Unable to demonstrate transfer. |
`;
}

// =========================================================================
// 6. CLIENT-SIDE EXPORT IMPLEMENTATIONS (PPTX, SVG, PRINT)
// =========================================================================

// Generates an authentic Microsoft PowerPoint XML/HTML presentation (.ppt / .pptx)
function downloadPowerPointPresentation(output) {
  const slides = output.slides || [];
  const filename = (output.title || 'Presentation').replace(/[^a-z0-9_-]/gi, '_') + '.ppt';
  const theme = resolveDesignTheme(output.designOptions || activeStudioState.designOptions);

  const pptHtml = `<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:p='urn:schemas-microsoft-com:office:powerpoint' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
  <meta charset='utf-8'>
  <title>${escapeHtml(output.title)}</title>
  <!--[if gte mso 9]>
  <xml>
    <p:Presentation>
      <p:SlideMaster>
        <p:ColorPalette background='${theme.bgDark}' text='${theme.textColor}' accent='${theme.secondary}' />
      </p:SlideMaster>
    </p:Presentation>
  </xml>
  <![endif]-->
  <style>
    body { font-family: ${theme.fontFamily}, 'Calibri', Arial, sans-serif; background-color: ${theme.bgDark}; color: ${theme.textColor}; margin: 0; padding: 20px; }
    .slide {
      page-break-after: always;
      width: 960px;
      min-height: 540px;
      height: auto;
      padding: 36px 40px;
      margin: 20px auto;
      background: ${theme.cardDark};
      border: 2px solid ${theme.primary};
      border-radius: 12px;
      box-sizing: border-box;
      position: relative;
    }
    h1 { color: ${theme.primary}; font-size: 22pt; margin-bottom: 6pt; font-family: ${theme.fontFamily}; }
    h2 { color: ${theme.secondary}; font-size: 11pt; text-transform: uppercase; letter-spacing: 2pt; margin-bottom: 14pt; font-family: ${theme.fontFamily}; }
    .content-grid { display: flex; gap: 24px; align-items: center; margin-top: 14pt; }
    .bullets-col { flex: 1.1; }
    .visual-col { flex: 1; text-align: center; }
    .visual-frame { border-radius: 10px; overflow: hidden; border: 1px solid ${theme.primary}66; background: ${theme.bgDark}; max-height: 250px; display: flex; align-items: center; justify-content: center; }
    .visual-caption { font-size: 9pt; color: ${theme.mutedTextColor}; margin-top: 6px; font-weight: 500; }
    ul { font-size: 14pt; line-height: 1.6; color: ${theme.textColor}; padding-left: 20px; margin: 0; }
    li { margin-bottom: 8pt; }
    .footer { position: relative; margin-top: 24px; font-size: 9pt; color: ${theme.mutedTextColor}; border-top: 1px solid ${theme.primary}44; padding-top: 8px; display: flex; justify-content: space-between; }
    .notes { background: ${theme.bgDark}; color: ${theme.mutedTextColor}; padding: 10px 14px; border-left: 4px solid ${theme.secondary}; font-size: 10pt; margin-top: 14pt; border-radius: 4px; }
  </style>
</head>
<body>
  ${slides.map((s, idx) => `
    <div class="slide">
      <h2>${escapeHtml(output.subject || 'PEDAIA')} • SLIDE ${idx + 1}</h2>
      <h1>${escapeHtml(s.title)}</h1>
      <div class="content-grid">
        <div class="bullets-col">
          <ul>
            ${(s.bullets || []).map(b => `<li>${formatBulletWithBold(escapeHtml(b))}</li>`).join('')}
          </ul>
        </div>
        <div class="visual-col">
          <div class="visual-frame">
            ${s.customImage ? `<img src="${escapeHtml(s.customImage)}" referrerpolicy="no-referrer" style="width:100%; height:100%; max-height:240px; object-fit:cover;" alt="Visual">` : (s.visualSvg || generateEducationalVisual({
              topic: output.topic || s.title,
              subject: output.subject,
              slideType: s.slideType,
              slideIndex: idx,
              theme,
              width: 400,
              height: 240
            }))}
          </div>
          <div class="visual-caption">
            ${escapeHtml(s.visualCaption || getVisualCaption(output.topic || s.title, s.slideType, idx + 1))}${s.imageAttribution ? ` • ${escapeHtml(s.imageAttribution)}` : ''}
          </div>
        </div>
      </div>
      ${s.speakerNotes ? `<div class="notes"><strong>Speaker Notes:</strong> ${escapeHtml(s.speakerNotes)}</div>` : ''}
      <div class="footer">
        <span>${escapeHtml(output.topic || '')}</span>
        <span>Slide ${idx + 1} of ${slides.length}</span>
      </div>
    </div>
  `).join('')}
</body>
</html>`;

  const blob = new Blob([pptHtml], { type: 'application/vnd.ms-powerpoint;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Opens a standalone projector-ready editorial slide deck
function openInteractiveSlideDeckWindow(output) {
  const slides = output.slides || [];
  const slideWin = window.open('', '_blank');
  if (!slideWin) return;

  const theme = resolveDesignTheme(output.designOptions || activeStudioState.designOptions);
  const surfaceBg = theme.isDark ? theme.bgDark : theme.bgLight;
  const subtleRule = theme.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(output.title)} — Slide Deck Presentation</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: ${surfaceBg}; color: ${theme.textColor}; font-family: ${theme.fontFamily}, system-ui, sans-serif; display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
    #slide-stage { flex: 1; display: flex; align-items: center; justify-content: center; padding: 32px; background: ${theme.gradient}; }
    .slide-card { width: 100%; max-width: 1120px; min-height: 600px; background: ${surfaceBg}; background-image: ${theme.gradient}; border: 1px solid ${subtleRule}; border-radius: 14px; padding: 40px 48px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 24px 48px -12px rgba(0,0,0,0.45); position: relative; overflow: hidden; }
    .top-bar { position: absolute; top: 0; left: 0; right: 0; height: 5px; background: linear-gradient(90deg, ${theme.primary}, ${theme.secondary}); }
    .slide-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 14px; border-bottom: 1px solid ${subtleRule}; }
    .eyebrow { font-size: 0.78rem; font-family: monospace; text-transform: uppercase; letter-spacing: 0.14em; color: ${theme.secondaryText}; font-weight: 700; }
    .folio { font-size: 0.85rem; font-family: monospace; font-weight: 700; color: ${theme.accentText}; }
    .slide-body { display: grid; grid-template-columns: 1.15fr 1fr; gap: 38px; align-items: center; flex: 1; padding: 24px 0; }
    .title-accent { width: 48px; height: 3px; background: ${theme.secondary}; margin-bottom: 14px; border-radius: 2px; }
    .heading-wrap { border-left: 4px solid ${theme.secondary}; padding-left: 16px; margin-bottom: 18px; }
    .heading-wrap.is-title { border-left: none; padding-left: 0; }
    h1 { font-size: 2.15rem; color: ${theme.textColor}; line-height: 1.2; font-family: ${theme.fontFamily}; letter-spacing: -0.02em; }
    .is-title h1 { font-size: 2.55rem; }
    ul { list-style: none; font-size: 1.15rem; line-height: 1.65; color: ${theme.mutedTextColor}; }
    li { margin-bottom: 14px; display: flex; align-items: flex-start; gap: 12px; }
    li .num { font-family: monospace; font-size: 0.85rem; font-weight: 700; color: ${theme.secondaryText}; padding-top: 4px; flex-shrink: 0; }
    li strong { color: ${theme.textColor}; }
    .visual-stage-box { width: 100%; aspect-ratio: 5/3; border-radius: 10px; overflow: hidden; border: 1px solid ${subtleRule}; background: ${theme.bgDark}; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 24px -6px rgba(0,0,0,0.3); }
    .slide-footer { display: flex; justify-content: space-between; font-size: 12px; color: ${theme.mutedTextColor}; border-top: 1px solid ${subtleRule}; padding-top: 12px; }
    #toolbar { height: 58px; background: ${theme.isDark ? '#0F172A' : '#FFFFFF'}; border-top: 1px solid ${subtleRule}; display: flex; align-items: center; justify-content: space-between; padding: 0 28px; color: ${theme.isDark ? '#CBD5E1' : '#334155'}; }
    button { background: ${theme.primary}; color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 13px; transition: opacity 0.2s; }
    button:hover { opacity: 0.88; }
  </style>
</head>
<body>
  <div id="slide-stage">
    <div class="slide-card" id="current-slide">
      <div class="top-bar"></div>
      <div class="slide-header">
        <div class="eyebrow" id="slide-eyebrow">SLIDE 01</div>
        <div class="folio" id="slide-counter">01 / ${String(slides.length).padStart(2, '0')}</div>
      </div>
      <div class="slide-body">
        <div>
          <div class="title-accent" id="slide-title-accent" style="display:none;"></div>
          <div class="heading-wrap" id="slide-heading-wrap">
            <h1 id="slide-title">Slide Title</h1>
          </div>
          <ul id="slide-bullets"></ul>
        </div>
        <div style="display:flex; flex-direction:column; align-items:center;">
          <div class="visual-stage-box" id="slide-visual-container"></div>
          <div id="slide-visual-caption" style="font-size: 0.82rem; color: ${theme.mutedTextColor}; margin-top: 10px; font-weight: 500; text-align: center;"></div>
        </div>
      </div>
      <div class="slide-footer">
        <span style="color:${theme.accentText}; font-weight:600;">${escapeHtml(output.topic || output.title)}</span>
        <span>${escapeHtml(output.educationalLevel || '')}${output.gradeLevel ? ` • ${escapeHtml(output.gradeLevel)}` : ''}</span>
      </div>
    </div>
  </div>

  <div id="toolbar">
    <span style="font-size:12px;">Keys: ← Previous • Next → • F Fullscreen</span>
    <div style="display:flex; gap:10px; align-items:center;">
      <button onclick="prev()">← Previous</button>
      <span id="nav-count" style="font-size:13px; font-family:monospace; font-weight:600;">01 / ${String(slides.length).padStart(2, '0')}</span>
      <button onclick="next()">Next →</button>
      <button onclick="document.documentElement.requestFullscreen()">Fullscreen</button>
    </div>
  </div>

  <script>
    const slides = ${JSON.stringify(slides)};
    let cur = 0;

    function formatBulletHtml(raw) {
      const safe = String(raw || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
      return safe.replace(/\\*\\*([^*]+)\\*\\*/g, '<strong>$1</strong>');
    }

    function render() {
      const s = slides[cur] || {};
      const isTitle = cur === 0;
      const numStr = String(cur + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
      document.getElementById('slide-eyebrow').textContent = '${escapeHtml(output.subject || 'Instructional Deck')} / ' + (s.slideType || (isTitle ? 'Overview' : 'Concept'));
      document.getElementById('slide-title').textContent = s.title || '';
      document.getElementById('slide-title-accent').style.display = isTitle ? 'block' : 'none';
      document.getElementById('slide-heading-wrap').className = isTitle ? 'heading-wrap is-title' : 'heading-wrap';

      const bContainer = document.getElementById('slide-bullets');
      bContainer.innerHTML = '';
      (s.bullets || []).slice(0, isTitle ? 2 : 3).forEach((b, idx) => {
        const li = document.createElement('li');
        li.innerHTML = (isTitle ? '' : '<span class="num">0' + (idx + 1) + '</span>') + '<span>' + formatBulletHtml(b) + '</span>';
        bContainer.appendChild(li);
      });
      document.getElementById('slide-visual-container').innerHTML = s.customImage ?
        '<img src="' + s.customImage + '" referrerpolicy="no-referrer" style="width:100%; height:100%; object-fit:cover;">' :
        (s.visualSvg || '');
      document.getElementById('slide-visual-caption').textContent = (s.visualCaption || '') + (s.imageAttribution ? ' • ' + s.imageAttribution : '');
      document.getElementById('slide-counter').textContent = numStr;
      document.getElementById('nav-count').textContent = numStr;
    }

    function next() {
      if (cur < slides.length - 1) {
        cur++;
        render();
      }
    }

    function prev() {
      if (cur > 0) {
        cur--;
        render();
      }
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') next();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'f' || e.key === 'F') document.documentElement.requestFullscreen();
    });

    render();
  </script>
</body>
</html>`;

  slideWin.document.open();
  slideWin.document.write(html);
  slideWin.document.close();
}

// Opens high-resolution editorial printable poster view
function openPrintablePosterWindow(output) {
  const pWin = window.open('', '_blank');
  if (!pWin) return;

  const theme = resolveDesignTheme(output.designOptions || activeStudioState.designOptions);
  const p = output.posterData || parsePosterData(output.output, output);

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(output.title)} — Classroom Poster</title>
  <style>
    @page { size: letter portrait; margin: 1cm; }
    * { box-sizing: border-box; }
    body { font-family: ${theme.fontFamily}, 'Segoe UI', system-ui, sans-serif; background: #FAF9F6; color: #0F172A; padding: 20px; margin: 0; }
    .poster-box { max-width: 820px; margin: 0 auto; border: 1px solid #CBD5E1; border-top: 6px solid ${theme.primary}; border-radius: 10px; padding: 32px 36px; background: #FFFFFF; }
    .masthead { padding-bottom: 18px; border-bottom: 2px solid #E2E8F0; margin-bottom: 22px; }
    .kicker { display: flex; justify-content: space-between; font-size: 9.5pt; font-family: monospace; color: ${theme.secondary}; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em; margin-bottom: 8px; }
    h1 { font-size: 23pt; color: #0F172A; margin: 0 0 8px 0; line-height: 1.15; font-family: ${theme.fontFamily}; letter-spacing: -0.02em; }
    .subtitle { font-size: 11pt; color: #475569; margin: 0; line-height: 1.5; max-width: 660px; }
    .hero-frame { border-radius: 8px; overflow: hidden; border: 1px solid #CBD5E1; background: ${theme.bgDark}; margin-bottom: 22px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; margin: 22px 0; }
    .card { background: #FAF9F6; border: 1px solid #E2E8F0; border-top: 3px solid ${theme.primary}; border-radius: 6px; padding: 14px 16px; }
    .card.mid { border-top-color: ${theme.secondary}; }
    .card-num { font-family: monospace; font-size: 10pt; font-weight: 700; color: ${theme.primary}; margin-bottom: 6px; }
    .card.mid .card-num { color: ${theme.secondary}; }
    .card h3 { font-size: 12pt; color: #0F172A; margin: 0 0 6px 0; font-family: ${theme.fontFamily}; line-height: 1.3; }
    .card p { font-size: 9.8pt; color: #334155; line-height: 1.55; margin: 0; }
    .synthesis { display: grid; grid-template-columns: 5fr 7fr; gap: 20px; padding-top: 18px; border-top: 1px solid #E2E8F0; margin-top: 20px; }
    .syn-col { padding-left: 14px; border-left: 3px solid ${theme.primary}; }
    .syn-col.sec { border-left-color: ${theme.secondary}; }
    .syn-label { font-family: monospace; font-size: 8.5pt; text-transform: uppercase; letter-spacing: 0.14em; font-weight: 700; color: ${theme.primary}; margin-bottom: 5px; }
    .syn-col.sec .syn-label { color: ${theme.secondary}; }
    .syn-formula { font-family: monospace; font-size: 11pt; font-weight: 700; color: #0F172A; line-height: 1.4; }
    .syn-text { font-size: 10pt; color: #334155; line-height: 1.55; margin: 0; }
    .poster-footer { display: flex; justify-content: space-between; font-size: 9pt; color: #64748B; border-top: 1px solid #E2E8F0; padding-top: 12px; margin-top: 22px; }
    @media print { body { background: #FFFFFF; padding: 0; } .no-print { display: none; } .poster-box { border: 1px solid #CBD5E1; border-top: 6px solid ${theme.primary}; } }
  </style>
</head>
<body>
  <div class="no-print" style="max-width:820px; margin:0 auto 16px auto; display: flex; gap: 10px;">
    <button onclick="window.print()" style="background:${theme.primary}; color:white; padding:9px 18px; border:none; border-radius:8px; font-weight:600; cursor:pointer;">Print Classroom Poster</button>
    <button onclick="window.close()" style="background:#E2E8F0; color:#334155; padding:9px 18px; border:none; border-radius:8px; font-weight:600; cursor:pointer;">Close</button>
  </div>
  <div class="poster-box">
    <div class="masthead">
      <div class="kicker">
        <span>${escapeHtml(output.subject || 'Instructional Reference')}</span>
        <span>${escapeHtml(output.gradeLevel || output.educationalLevel || 'Classroom Poster')}</span>
      </div>
      <h1>${escapeHtml(p.headline)}</h1>
      <p class="subtitle">${formatInlineMarkdown(p.subtitle)}</p>
    </div>
    
    <!-- Hero Infographic Visual for Printable Poster -->
    <div class="hero-frame">
      ${p.heroImageUrl ? `<img src="${escapeHtml(p.heroImageUrl)}" referrerpolicy="no-referrer" style="width:100%; max-height:240px; object-fit:cover; display:block;" alt="${escapeHtml(p.headline)}">` : (p.heroVisualSvg || generateEducationalVisual({
        topic: output.topic || p.headline,
        subject: output.subject,
        slideType: 'infographic',
        slideIndex: 0,
        theme,
        width: 700,
        height: 220
      }))}
    </div>

    <div class="grid">
      ${p.cards.map((c, i) => `
        <div class="card ${i === 1 ? 'mid' : ''}">
          <div class="card-num">0${i+1}</div>
          ${c.customImage ? `<img src="${escapeHtml(c.customImage)}" referrerpolicy="no-referrer" style="width:100%; height:90px; object-fit:cover; border-radius:4px; margin-bottom:8px; display:block;" alt="${escapeHtml(c.title)}">` : ''}
          <h3>${escapeHtml(c.title)}</h3>
          <p>${formatInlineMarkdown(c.desc)}</p>
        </div>
      `).join('')}
    </div>

    <div class="synthesis">
      <div class="syn-col sec">
        <div class="syn-label">Governing Principle</div>
        <div class="syn-formula">${escapeHtml((p.statistics && p.statistics[0]) || `${output.topic}: Core Principle`)}</div>
      </div>
      <div class="syn-col">
        <div class="syn-label">Key Instructional Takeaway</div>
        <p class="syn-text">${formatInlineMarkdown(p.takeaways)}</p>
      </div>
    </div>

    <div class="poster-footer">
      <span>${escapeHtml(output.subject || 'Instructional Poster')}${output.gradeLevel ? ` • ${escapeHtml(output.gradeLevel)}` : ''}</span>
      <span>${escapeHtml(output.topic || '')}</span>
    </div>
  </div>
</body>
</html>`;

  pWin.document.open();
  pWin.document.write(html);
  pWin.document.close();
}

// Download Vector SVG Diagram
function downloadSvgDiagram(output) {
  const theme = resolveDesignTheme(output.designOptions || activeStudioState.designOptions);
  const d = output.diagramData || parseDiagramData(output.output, output);
  const font = theme.fontFamily.replace(/['"]/g, '');

  const svgData = `<svg viewBox="0 0 640 240" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="640" height="240" rx="16" fill="${theme.bgDark}" />
  <!-- Node 1: Primary Input -->
  <rect x="20" y="80" width="160" height="75" rx="12" fill="${theme.primary}" />
  <text x="100" y="112" fill="#FFFFFF" font-size="12" font-family="${font}" font-weight="bold" text-anchor="middle">${escapeHtml(d.node1.title)}</text>
  <text x="100" y="132" fill="${theme.mutedTextColor}" font-size="10" font-family="${font}" text-anchor="middle">${escapeHtml(d.node1.desc)}</text>

  <!-- Arrow 1 to 2 -->
  <path d="M180 117 L230 117" stroke="${theme.secondary}" stroke-width="3" stroke-dasharray="4 4" />
  <polygon points="230,112 240,117 230,122" fill="${theme.secondary}" />

  <!-- Node 2: Core Transformation -->
  <rect x="240" y="60" width="170" height="115" rx="14" fill="${theme.secondary}" />
  <text x="325" y="100" fill="#FFFFFF" font-size="13" font-family="${font}" font-weight="bold" text-anchor="middle">${escapeHtml(d.node2.title)}</text>
  <text x="325" y="122" fill="#FFFFFF" font-size="10" font-family="${font}" text-anchor="middle">${escapeHtml(d.node2.desc)}</text>
  <text x="325" y="144" fill="#0F172A" font-size="9" font-family="${font}" font-weight="bold" text-anchor="middle">${escapeHtml(d.node2.note || 'Active Mechanism')}</text>

  <!-- Arrow 2 to 3 -->
  <path d="M410 117 L460 117" stroke="${theme.secondary}" stroke-width="3" />
  <polygon points="460,112 470,117 460,122" fill="${theme.secondary}" />

  <!-- Node 3: Resultant Output -->
  <rect x="470" y="80" width="150" height="75" rx="12" fill="${theme.primary}" />
  <text x="545" y="112" fill="#FFFFFF" font-size="12" font-family="${font}" font-weight="bold" text-anchor="middle">${escapeHtml(d.node3.title)}</text>
  <text x="545" y="132" fill="${theme.mutedTextColor}" font-size="10" font-family="${font}" text-anchor="middle">${escapeHtml(d.node3.desc)}</text>
</svg>`;

  const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = (output.title || 'diagram').replace(/[^a-z0-9_-]/gi, '_') + '.svg';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Opens printable 2-sided flashcard sheets for cutting
function openPrintableFlashcardsWindow(output) {
  const cards = output.cards || parseFlashcards(output.output, output);
  const theme = resolveDesignTheme(output.designOptions || activeStudioState.designOptions);
  const fWin = window.open('', '_blank');
  if (!fWin) return;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(output.title)} — Printable Flashcards</title>
  <style>
    @page { size: letter portrait; margin: 1cm; }
    body { font-family: ${theme.fontFamily}, 'Segoe UI', Arial, sans-serif; background: #FFF; color: #000; padding: 20px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .card-print { border: 2px dashed #94A3B8; padding: 20px; height: 180px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; page-break-inside: avoid; }
    .term { font-size: 13pt; font-weight: bold; color: ${theme.primary}; font-family: ${theme.fontFamily}; }
    .def { font-size: 10.5pt; color: #334155; line-height: 1.4; }
    .label { font-size: 8pt; font-family: monospace; color: #64748B; text-transform: uppercase; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="no-print" style="margin-bottom: 20px; display: flex; gap: 10px;">
    <button onclick="window.print()" style="background:${theme.primary}; color:white; padding:10px 20px; border:none; border-radius:8px; font-weight:bold; cursor:pointer;">Print Cuttable Flashcards</button>
    <button onclick="window.close()" style="background:#E2E8F0; color:#334155; padding:10px 20px; border:none; border-radius:8px; font-weight:bold; cursor:pointer;">Close</button>
  </div>
  <div style="text-align:center; margin-bottom: 20px;">
    <h2 style="color:${theme.primary}; font-family:${theme.fontFamily};">${escapeHtml(output.title)}</h2>
    <p style="font-size:10pt; color:#64748B;">Print, fold or cut along dashed lines for classroom study rotations • Theme: ${escapeHtml(theme.name)}</p>
  </div>
  <div class="grid">
    ${cards.map((c, i) => `
      <div class="card-print">
        <span class="label">CARD ${i+1} • CONCEPT TERM</span>
        ${c.customImage ? `<img src="${escapeHtml(c.customImage)}" referrerpolicy="no-referrer" style="width:100%; height:70px; object-fit:cover; border-radius:6px; margin:4px 0;" alt="${escapeHtml(c.front)}">` : ''}
        <div class="term">${escapeHtml(c.front)}</div>
        <span class="label">PEDAIA Flashcard Series • ${escapeHtml(output.subject || 'Studies')}</span>
      </div>
      <div class="card-print" style="background:#F8FAFC;">
        <span class="label">CARD ${i+1} • DEFINITION & ANSWER</span>
        <div class="def">${escapeHtml(c.back)}</div>
        <span class="label">Reverse Side • ${escapeHtml(output.topic || '')}</span>
      </div>
    `).join('')}
  </div>
</body>
</html>`;

  fWin.document.open();
  fWin.document.write(html);
  fWin.document.close();
}

function formatDate(dateStr) {
  if (!dateStr) return 'Recently';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return 'Recently';
  }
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

function renderMarkdownToHtml(md) {
  if (!md) return '';
  let html = md
    .replace(/^### (.*$)/gim, '<h3 class="text-sm font-bold text-slate-900 dark:text-white mt-4 mb-2">$1</h3>')
    .replace(/^## (.*$)/gim, '<h2 class="text-base font-bold font-scholarly text-slate-900 dark:text-white mt-6 mb-2 border-b border-slate-200 dark:border-slate-800 pb-1">$1</h2>')
    .replace(/^# (.*$)/gim, '<h1 class="text-xl font-bold font-scholarly text-slate-900 dark:text-white mt-6 mb-3">$1</h1>')
    .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/gim, '<em>$1</em>')
    .replace(/^- (.*$)/gim, '<li class="ml-4 list-disc">$1</li>')
    .replace(/\n\n/gim, '</p><p class="mb-2">');
  return `<p class="mb-2">${html}</p>`;
}
