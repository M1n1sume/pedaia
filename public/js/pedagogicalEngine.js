// PEDAIA Built-in Intelligent Pedagogical Synthesis Engine (Universal & Inclusive UDL Edition)
// Delivers curriculum-aligned, inclusive instructional designs without requiring external API keys.
// Processes all Universal Design for Learning (UDL) needs, preferences, pacing, and complexity directives.

import { parseInclusiveDirectivesFromPrompt } from './inclusiveDesign.js';
import {
  synthesizeAccessibilityUdlPlan,
  synthesizeClassroomManagementPlan
} from './pedagogicalExtensions.js';

export function synthesizePedagogicalDocument(options = {}) {
  const p = (typeof options === 'string' ? options : options?.prompt) || '';
  const provider = (typeof options === 'object' && options?.provider) || 'gemini';
  const model = (typeof options === 'object' && options?.model) || 'gemini-2.5-flash';

  // 1. Refinement Request
  if (p.includes('[ORIGINAL INSTRUCTIONAL DESIGN]') && p.includes('[REFINEMENT DIRECTIVE]')) {
    return synthesizeRefinement(p, provider, model);
  }

  // 2. Connected Accessibility & UDL Action Plan (from pedagogicalExtensions.js)
  if (p.includes('[ACCESSIBILITY & UDL CONTEXT]') || p.includes('Universal Design for Learning (UDL) and educational accessibility specialist')) {
    return synthesizeAccessibilityUdlPlan(p, provider, model);
  }

  // 3. Connected Classroom Management & Positive Culture Plan (from pedagogicalExtensions.js)
  if (p.includes('[CLASSROOM ENVIRONMENT]') && p.includes('classroom management and positive behavioral supports')) {
    return synthesizeClassroomManagementPlan(p, provider, model);
  }

  // 4. Questioning Studio
  if (
    p.includes('[QUESTION DISTRIBUTION BUILDER SPECIFICATIONS]') ||
    p.includes('[QUESTION DISTRIBUTION MATRIX]') ||
    p.includes("Bloom's Revised Taxonomy Cognitive Distribution") ||
    p.includes('Assessment Matrix') ||
    p.includes('Cognitive Distribution (Bloom') ||
    p.includes('Total Questions Requested:') ||
    p.includes('PEDAIA Questioning Studio')
  ) {
    return synthesizeQuestionMatrix(p, provider, model);
  }

  // 5. Activity Designer
  if (
    p.includes('[INSTRUCTIONAL ACTIVITY CONTEXT]') ||
    p.includes('[ACTIVITY SPECIFICATIONS]') ||
    p.includes('[ACTIVITY DESIGN SPECIFICATIONS]') ||
    p.includes('Experiential Learning Activity') ||
    p.includes('Activity Type:') ||
    p.includes('Activity Title:')
  ) {
    return synthesizeActivityPlan(p, provider, model);
  }

  // 6. Differentiation Studio
  if (
    p.includes('[DIFFERENTIATION SPECIFICATIONS]') ||
    p.includes('[LEARNER PROFILES & TIERS]') ||
    p.includes('Tier 1: Scaffolding Pathway') ||
    p.includes('Tier 2: Core Pathway') ||
    p.includes('Essential Common Learning Objective') ||
    p.includes('PEDAIA Differentiation Studio') ||
    p.includes('[DIFFERENTIATION FOUNDATION]')
  ) {
    return synthesizeDifferentiatedPlan(p, provider, model);
  }

  // 7. AI Output Studio Deliverable
  if (
    p.includes('[SLIDE DECK SPECIFICATIONS]') ||
    p.includes('[POSTER & INFOGRAPHIC SPECIFICATIONS]') ||
    p.includes('[WORKSHEET & LEARNING ACTIVITY SHEET (LAS) SPECIFICATIONS]') ||
    p.includes('[VISUAL LEARNING RESOURCE & DIAGRAM SPECIFICATIONS]') ||
    p.includes('[ASSESSMENT INSTRUMENT & RUBRIC SPECIFICATIONS]') ||
    p.includes('[FLASHCARD & TASK CARD DECK SPECIFICATIONS]') ||
    p.includes('Master Educational Deliverable Architect') ||
    p.includes('[CUSTOM VISUAL DESIGN & AESTHETIC SPECIFICATIONS]')
  ) {
    return synthesizeAiDeliverable(p, provider, model);
  }

  // 8. Default: Comprehensive Lesson Plan
  return synthesizeLessonPlan(p, provider, model);
}

// Helper: Extract field value from structured prompt
function extractField(prompt, regex, defaultVal = '') {
  const match = prompt.match(regex);
  return match && match[1] ? match[1].trim() : defaultVal;
}

/**
 * Shared Inclusive & UDL Synthesis Section Builder
 * Dynamically weaves educator-selected needs, preferences, levels, and UDL strategies
 * into offline outputs in a subject-independent, non-labeling way.
 */
function buildInclusiveSynthesisBlock(topic, subject, inc, learnerProfile = '') {
  const blocks = [];

  // Dual / Simplified / Expanded Concept Explanations
  if (inc.explanationDepth === 'dual-simplified-expanded' || inc.dyslexiaReading) {
    blocks.push(`### 📖 Dual-Depth Concept Guide (Simplified & Expanded Access)
- **Plain-Language Essentials (Clear & Concise):** **${topic}** explains how key parts in ${subject} work together to create predictable results. Follow one small step at a time, notice the pattern, and use the visual model to check your thinking.
- **Expanded Academic Deep-Dive:** In formal ${subject} inquiry, **${topic}** involves interacting variables, governing principles, and empirical cause-and-effect relationships that transfer across real-world scenarios.
- **Pre-Taught Key Vocabulary (Bold Terms + Everyday Cue):**
  - **Core Mechanism** — *How it works step by step* (Think: the engine driving the process).
  - **Key Variable** — *A factor that can change* (Think: turning a dial up or down).
  - **Evidence** — *Observable facts or data* that back up your claim.
- **Audio & Read-Aloud Cue:** Read directions aloud while projecting short bulleted lines; offer browser text-to-speech or audio recording playback for independent review.`);
  } else if (inc.explanationDepth === 'simplified') {
    blocks.push(`### 📖 Plain-Language Concept Overview
- **Big Idea:** **${topic}** shows how key elements in ${subject} interact step by step.
- **3 Short Rules to Remember:**
  1. **Identify** the starting inputs or given details first.
  2. **Trace** how each step changes the outcome.
  3. **Check** your explanation against one real-world example.`);
  } else if (inc.explanationDepth === 'expanded') {
    blocks.push(`### 🔬 Expanded Academic Synthesis & Theoretical Depth
- Connect **${topic}** to broader systems thinking within ${subject}, examining boundary conditions, competing interpretations, and interdisciplinary applications.`);
  }

  // Executive Function, Chunked Pacing & Student Checklist (ADHD & All Learners)
  if (inc.adhdExecutive || inc.flexiblePacing || inc.pacingStyle === 'flexible-chunked') {
    blocks.push(`### ⏱️ Chunked Pacing & Student Step-by-Step Checklist
*Designed for clear focus, manageable transitions, and self-paced progress (Must-Do → Should-Do → Aspire-To-Do):*
- [ ] **Step 1 — Start Here & Preview (5 mins):** Review the visual agenda, bold vocabulary terms, and one worked example of **${topic}**.
- [ ] **Step 2 — Focus Sprint 1: Guided Exploration (10 mins):** Complete the first core task with a partner or solo using the visual organizer. *(2-min timer warning before wrap-up.)*
- [ ] **Step 3 — Movement / Brain Reset Cue (2 mins):** Stand, stretch, or do a quick 30-second "Walk & Compare" check before the next sprint.
- [ ] **Step 4 — Focus Sprint 2: Apply & Demonstrate (12 mins):** Show understanding of **${topic}** using your chosen expression format from the Choice Board.
- [ ] **Step 5 — Quick Self-Check & Closure (5 mins):** Verify your work against the 3-point checklist; optional *Aspire-To-Do* extension if finished early.`);
  }

  // Concrete-Representational-Abstract (CRA) & Step-by-Step Math / Visual Scaffolds
  if (inc.dyscalculiaMath || inc.visualPref) {
    blocks.push(`### 📐 Concrete → Representational → Abstract (CRA) & Visual Scaffolds
- **1. Concrete Stage:** Start with physical manipulatives, tangible objects, or hands-on demonstrations representing **${topic}**.
- **2. Representational (Visual) Stage:** Map the exact same relationship using a labeled diagram, number line, bar/area model, or step-by-step flowchart.
- **3. Abstract / Worked Example Stage (Color-Coded Steps):**
  - *Step A (Identify Given):* Highlight known values or facts clearly.
  - *Step B (Select Strategy / Formula):* Check the quick Reference Card (no memorization penalty).
  - *Step C (Execute One Step Per Line):* Complete each transformation sequentially and verify reasonableness.
- **Alternative Practice Option:** Pair untimed practice with visual matching and "Spot & Fix the Step" error analysis rather than high-pressure speed drills.`);
  }

  // Flexible Written Expression & Low-Handwriting Choice Board (Dysgraphia & UDL Expression)
  if (inc.dysgraphiaWriting || inc.udlExpressionText || inc.audioPref || inc.handsOnPref) {
    blocks.push(`### 🎙️ Multiple Ways to Demonstrate Learning (UDL Choice Board)
*Every learner works toward the same mastery benchmark for **${topic}** through their strongest communication mode:*
- **Option A — Structured Written / Typed:** Complete the guided graphic organizer or type/use speech-to-text with optional sentence frames (*"My claim about ${topic} is ___ because the evidence shows ___."*).
- **Option B — Oral / Audio Explanation:** Record a 60–90 second voice note or conduct a brief verbal check-in explaining key mechanisms.
- **Option C — Visual Diagram / Concept Map:** Create a labeled sketch, annotated diagram, or visual poster with short callout captions.
- **Option D — Hands-On / Practical Demonstration:** Build a physical or digital model, act out the sequence, or walk through a worked example live.
- **Equitable Rubric Standard:** Conceptual accuracy, evidence, and reasoning are evaluated independently from handwriting neatness or typing speed.`);
  }

  // Predictable Structure, Literal Clarity & Sensory Considerations (Autism/ASD & Calm Classrooms)
  if (inc.asdSensory) {
    blocks.push(`### 🧭 Predictable Visual Agenda, Literal Clarity & Sensory-Aware Environment
- **Explicit Visual Schedule ("First → Next → Then"):** Post exact phase order and times on the board before class starts; announce transitions **2 minutes in advance** with a calm visual countdown.
- **Literal & Unambiguous Directions:** Avoid idioms or implied social expectations. Provide a concrete **"What Finished Looks Like"** exemplar alongside every task.
- **Sensory & Participation Flexibility:** Offer a low-stimulation quiet workspace option, noise-reducing headphones during independent work, and choice between structured independent work or small pairs with explicitly scripted role cards (no forced unscripted cold-calling).`);
  }

  // Multilingual & Diverse Cultural / Sensory / Mobility Access
  if (inc.otherDiverse) {
    blocks.push(`### 🌍 Multilingual, Sensory & Equitable Access Bridges
- **Language Support:** Provide a visual key-term glossary with cognate links/home-language bridge space and accessible sentence starters.
- **Multi-Sensory & Physical Access:** Enable closed captions on media, provide high-contrast readable materials, and ensure every hands-on station offers an equivalent seated or digital participation pathway.`);
  }

  // Remedial Reinforcement + Enrichment Extension (All Academic Levels & Paces)
  if (inc.remedial || inc.enrichment || inc.scaffolding || inc.multiComplexity || inc.complexityLevel === 'multi-level') {
    blocks.push(`### 🎚️ Multi-Level Academic Pathways (Reinforcement • Core • Enrichment)
- **Foundational Scaffolding & Reinforcement:** Brief 3-minute prerequisite refresher, word bank, partially completed graphic organizer, and guided "We Do" worked example.
- **Grade-Level Core Mastery:** Independent or partner application of **${topic}** to an authentic ${subject} scenario with formative self-check.
- **Enrichment & Extension Challenge:** Open-ended synthesis task — analyze an edge-case variable, compare competing models, or design an original real-world innovation applying **${topic}**.`);
  }

  // Learning Preferences Summary & Custom Requirements
  const prefNotes = [];
  if (inc.visualPref) prefNotes.push('**Visual:** Labeled concept maps, diagrams, and color-coded anchors');
  if (inc.writtenPref) prefNotes.push('**Written/Reading:** Clear structured notes, headings, and guided reading summaries');
  if (inc.audioPref) prefNotes.push('**Audio/Verbal:** Teacher think-aloud narration, partner verbal rehearsal, and read-aloud option');
  if (inc.handsOnPref) prefNotes.push('**Hands-On/Experiential:** Manipulatives, simulations, and tactile demonstrations');
  if (inc.collabPref) prefNotes.push('**Interactive/Collaborative:** Structured peer coaching and cooperative team roles');
  if (inc.selfPacedPref) prefNotes.push('**Independent/Self-Paced:** Autonomous milestone checklist and self-check answer station');

  if (prefNotes.length > 0 || inc.customRequirements || learnerProfile) {
    blocks.push(`### 🌈 Inclusive Classroom Alignment Summary (All Learners)
${learnerProfile ? `- **Classroom Context Honored:** ${learnerProfile}\n` : ''}${prefNotes.length > 0 ? prefNotes.map(n => `- ${n}`).join('\n') + '\n' : ''}${inc.udlEngagementText ? `- **UDL Engagement Focus:** ${inc.udlEngagementText}\n` : ''}${inc.udlRepresentationText ? `- **UDL Representation Focus:** ${inc.udlRepresentationText}\n` : ''}${inc.udlExpressionText ? `- **UDL Expression Focus:** ${inc.udlExpressionText}\n` : ''}${inc.customRequirements ? `- **Educator Custom Inclusive Requirement Integrated:** ${inc.customRequirements}` : ''}`.trim());
  }

  return blocks.join('\n\n');
}

// -------------------------------------------------------------
// 1. LESSON PLAN SYNTHESIS
// -------------------------------------------------------------
function synthesizeLessonPlan(prompt, provider, model) {
  const subject = extractField(prompt, /(?:Subject \/ Discipline|Subject):\s*(.+)/i, 'General Science');
  const level = extractField(prompt, /(?:Educational Level|Grade \/ Target Level):\s*(.+)/i, 'Junior High School');
  const grade = extractField(prompt, /(?:Specific Grade \/ Course|Grade Level|Grade):\s*(.+)/i, 'Grade 8');
  const competency = extractField(prompt, /(?:Curriculum Standard \/ Competency|Primary Target Competency|Standard):\s*(.+)/i, 'Demonstrate mastery of core discipline standards through inquiry and critical analysis');
  const topic = extractField(prompt, /(?:Unit \/ Topic|Topic \/ Central Concept|Topic):\s*(.+)/i, 'Fundamental Principles & Empirical Application');
  const duration = extractField(prompt, /(?:Class Duration|Duration):\s*(.+)/i, '60 minutes');
  const modality = extractField(prompt, /(?:Teaching Modality|Delivery Modality|Modality):\s*(.+)/i, 'Face-to-Face');
  const resources = extractField(prompt, /(?:Available Classroom Resources|Resources):\s*(.+)/i, 'Classroom Whiteboard, Printed Student Handouts, Visual Organizers');
  const learnerProfile = extractField(prompt, /Learner Profile & Classroom Dynamics:\s*(.+)/i, '');
  const designModel = extractField(prompt, /(?:Instructional Design Model|Instructional Model|Model):\s*(.+)/i, '5E Instructional Model');
  const objFramework = extractField(prompt, /(?:Objective Formulation Framework|Objective Framework):\s*(.+)/i, "Bloom's Revised Taxonomy");
  const strategies = extractField(prompt, /Primary Teaching Strategies:\s*(.+)/i, 'Direct Modeling, Guided Inquiry, Collaborative Learning');
  const assessments = extractField(prompt, /Assessment Strategies:\s*(.+)/i, 'Formative Questioning, Exit Ticket, Choice-Board Demonstration');
  const additionalReq = extractField(prompt, /\[ADDITIONAL CONSTRAINTS & PREFERENCES\]\s*\n([\s\S]+?)$/i, '');

  const inc = parseInclusiveDirectivesFromPrompt(prompt);
  const hasFlexiblePacing = prompt.includes('Flexible Pacing & Transition Cues') || inc.flexiblePacing || inc.adhdExecutive;
  const hasMultiLevelObj = prompt.includes('Multi-Level') || prompt.includes('Foundational entry criteria') || inc.multiComplexity || inc.complexityLevel === 'multi-level';

  // Parse custom sequence phases (including optional educator [minutes])
  const sequenceSection = prompt.split('[INSTRUCTIONAL SEQUENCE & PROCEDURAL PHASES]')[1] || '';
  const parsedPhases = [];
  const lines = sequenceSection.split('\n');
  for (const line of lines) {
    if (line.includes('[PEDAGOGICAL ALIGNMENT DIRECTIVE]')) break;
    const m = line.match(/^\s*\d+\.\s*\*\*(.+?)\*\*(?:\s*\[([^\]]+)\])?:(.*)/);
    if (m) {
      parsedPhases.push({ name: m[1].trim(), minutes: (m[2] || '').trim(), desc: m[3].trim() });
    } else {
      const simpleMatch = line.match(/^\s*\d+\.\s*\*\*(.+?)\*\*/);
      if (simpleMatch) {
        parsedPhases.push({ name: simpleMatch[1].trim(), minutes: '', desc: 'Structured pedagogical facilitation and inclusive learner engagement' });
      }
    }
  }

  const defaultPhases = [
    { name: 'Engage (Hook & Visual Schema Activation)', minutes: '8 mins', desc: 'Introduce an authentic phenomenon using visuals and plain-language framing to spark curiosity.' },
    { name: 'Explore (Multi-Modal Guided Inquiry)', minutes: '15 mins', desc: 'Students investigate evidence via hands-on, visual, or partner/solo structured tasks.' },
    { name: 'Explain (Dual-Coded Modeling & Think-Aloud)', minutes: '15 mins', desc: 'Clarify core mechanisms with worked examples, visual organizers, and simplified + academic language.' },
    { name: 'Elaborate (Differentiated Transfer & Choice)', minutes: '12 mins', desc: 'Learners apply concepts across Foundational, Core, or Enrichment challenges using their chosen expression mode.' },
    { name: 'Evaluate (Flexible Formative Closure)', minutes: '10 mins', desc: 'Demonstrate understanding via written, oral, visual, or checklist exit check.' }
  ];

  const phasesToUse = parsedPhases.length >= 2 ? parsedPhases : defaultPhases;
  const inclusiveAddendum = buildInclusiveSynthesisBlock(topic, subject, inc, learnerProfile);

  const objectivesSection = hasMultiLevelObj
    ? `By the conclusion of this ${duration} instructional period, **all learners** work toward the shared core standard with adaptable entry and extension criteria:
1. **Cognitive Domain (Understand & Analyze):** Explain and analyze core mechanisms of **${topic}** with supporting evidence.
   - *Foundational Entry:* Identify key components and match each to its function using a visual organizer or word bank.
   - *Grade-Level Core:* Analyze relationships and distinguish accurate models from misconceptions.
   - *Extended Enrichment:* Evaluate edge-case scenarios and synthesize cross-disciplinary applications.
2. **Procedural / Expression Domain (Apply & Construct):** Construct a clear explanation or model of **${topic}** using a chosen modality (written/typed, oral/audio, visual diagram, or hands-on demonstration).
3. **Affective / Self-Regulation Domain (Reflect & Monitor):** Track personal progress across chunked milestones and provide constructive peer or self-feedback.`
    : `By the conclusion of this ${duration} instructional period, learners will demonstrate:
1. **Cognitive Domain (Analyze & Apply):** Analyze target examples of **${topic}** and distinguish core mechanisms from misconceptions using structured evidence.
2. **Procedural / Expression Domain (Construct & Execute):** Construct an evidence-based explanation or visual/practical model of **${topic}** through flexible demonstration options.
3. **Affective / Metacognitive Domain (Reflect & Value):** Articulate the real-world relevance of **${topic}** through constructive peer dialogue or structured self-reflection.`;

  const markdown = `# Inclusive Instructional Lesson Plan: ${topic}

**Subject:** ${subject} | **Educational Level:** ${level} (${grade})  
**Duration:** ${duration} | **Modality:** ${modality} | **Instructional Framework:** ${designModel}  
**Teaching Strategies:** ${strategies} | **Assessments:** ${assessments}  
**Synthesis Engine:** PEDAIA Inclusive Pedagogical Engine (${model || 'gemini-2.5-flash'})

---

## 1. Curriculum Alignment & Universal Design Foundations
- **Target Standard / Competency:** ${competency}
- **Objective Formulation Model:** ${objFramework}
${learnerProfile ? `- **Classroom & Learner Context:** ${learnerProfile}\n` : ''}- **Universal Design Commitment:** Designed proactively for ALL learners—supporting varied learning preferences, paces, academic levels, and accessibility needs without labeling or separating students.

---

## 2. Adaptable & Measurable Learning Objectives
${objectivesSection}

---

## 3. Instructional Materials & Inclusive Environment Setup
- **Available Classroom Resources Utilized:** ${resources}
- **Multi-Modal Student Toolkit:** Printed/digital visual organizer, bold key-term glossary card, worked example sheet, optional quiet solo station, and visual countdown timer.
- **Advance Setup:** Post the clear numbered class agenda ("First → Next → Then") where every learner can see it; prepare both collaborative pods and an optional low-distraction independent table.

---

## 4. Instructional Sequence & Flexible Pacing Guide

| Phase & Allocated Time | Teacher Facilitation, Modeling & Transition Cues | Diverse Learner Actions (Flexible Participation) | Formative Check & Pacing Support |
| :--- | :--- | :--- | :--- |
${phasesToUse.map((ph, idx) => {
  const fallbackDurations = ['8 mins', '14 mins', '14 mins', '14 mins', '10 mins', '8 mins', '6 mins'];
  const pDur = ph.minutes || fallbackDurations[idx] || '10 mins';
  const transitionNote = hasFlexiblePacing
    ? `<br>• *Pacing Cue:* Announce a calm 2-minute countdown before moving on${idx === 1 ? ' and include a 90-second stretch/reset check' : ''}.`
    : '';
  return `| **${idx + 1}. ${ph.name}** (${pDur}) | • Presents clear literal directions visually and aloud: *"${ph.desc}"*.<br>• Models thinking step-by-step using a visual anchor and think-aloud narration.${transitionNote} | • Engages via preferred modality (visual organizer, hands-on model, partner dialogue, or quiet solo workspace).<br>• Uses optional sentence stems, worked example cues, or word bank as needed. | **Checkpoint:** Quick non-stigmatizing check (card flip, thumbs signal, mini-whiteboard, or verbal/chat probe) to guide immediate reinforcement or extension. |`;
}).join('\n')}

---

## 5. Universal Design & Differentiated Pathways (For All Learners)

### 🪜 Scaffolding & Reinforcement Pathway
- **Access & Representation:** Pre-highlighted key vocabulary with visuals, plain-language summary bullets, and a step-by-step worked example.
- **Process & Pacing:** Chunked 10-minute focus blocks with explicit checkboxes, structured partner or teacher-guided mini-huddle, and optional sentence starters.
- **Expression:** Guided graphic organizer, matching/cloze check, or brief verbal/audio explanation.

### 🎯 Grade-Level Core Mastery Pathway
- **Access & Representation:** Standard ${subject} visuals, structured text guide, and real-world case example of **${topic}**.
- **Process & Pacing:** Flexible choice of collaborative team (with clear role cards) or independent self-paced completion.
- **Expression:** Evidence-based Claim-Evidence-Reasoning (CER) explanation, visual infographic, or practical demonstration.

### 🚀 Enrichment & Extension Pathway
- **Access & Representation:** Open-ended complex scenario, contrasting dataset, or cross-disciplinary application of **${topic}**.
- **Process & Pacing:** Autonomous investigation, peer critique, or designing an original challenge/model for classmates.
- **Expression:** Policy brief, simulation prototype, analytical critique, or mini-presentation.

${inclusiveAddendum ? `---\n\n## 6. Tailored Inclusive Supports & UDL Integration\n\n${inclusiveAddendum}\n` : ''}
---

## ${inclusiveAddendum ? '7' : '6'}. Flexible Assessment & Equitable Evaluation
- **Ongoing Formative Checks:** Embed low-stakes comprehension checks after each phase using choice of signal cards, mini-whiteboards, partner teach-back, or quick digital polls.
- **Flexible Mastery Exit Check (Choose 1 Mode — Same Standard):**
  - *Written / Typed:* Answer in 2–3 clear sentences (optional sentence frame provided).
  - *Visual:* Sketch and label how one change affects **${topic}**.
  - *Oral / Audio:* Explain your reasoning aloud to a partner or record a 45-second voice note.
- **Equitable Rubric Focus:** Evaluates conceptual accuracy and evidence-based reasoning independently of handwriting speed or chosen format.
${additionalReq ? `\n---\n\n## Educator Constraints & Notes Honored\n- ${additionalReq}` : ''}

---

## Teacher Reflection & Next-Step Adaptation
- **Observe Access & Pacing:** Note which modality (visual, verbal, hands-on, or self-paced) produced the strongest engagement and where pacing needed buffer time.
- **Responsive Follow-Up:** Use exit evidence to form fluid reinforcement mini-groups and offer next-day enrichment extensions without fixed ability tracking.`;

  return {
    output: markdown,
    model: model || 'gemini-2.5-flash',
    provider: provider || 'gemini',
    finishReason: 'STOP',
    builtInSynthesis: true
  };
}

// -------------------------------------------------------------
// 2. ACTIVITY DESIGN SYNTHESIS
// -------------------------------------------------------------
function synthesizeActivityPlan(prompt, provider, model) {
  const subject = extractField(prompt, /(?:Subject \/ Discipline|Subject):\s*(.+)/i, 'Interdisciplinary Studies');
  const level = extractField(prompt, /(?:Educational Level|Grade Level \/ Course|Grade Level|Grade):\s*(.+)/i, 'Secondary Education');
  const topic = extractField(prompt, /(?:Topic \/ Focus Area|Activity Title|Topic \/ Unit|Topic):\s*(.+)/i, 'Active Inquiry & Applied Modeling');
  const actType = extractField(prompt, /(?:Activity Type|Activity Model):\s*(.+)/i, 'Hands-On & Collaborative Investigation');
  const duration = extractField(prompt, /(?:Activity Duration|Target Duration|Duration):\s*(.+)/i, '45 minutes');
  const groupSize = extractField(prompt, /(?:Grouping Arrangement|Grouping Strategy|Grouping Format|Grouping):\s*(.+)/i, 'Flexible Choice (Solo, Pair, or Small Group)');
  const outputsText = extractField(prompt, /Multiple Ways to Demonstrate Learning:\s*(.+)/i, 'Physical or Digital Model, Oral Presentation, Visual Synthesis, Written/Typed Brief');
  const participationMode = extractField(prompt, /Flexible Participation Mode:\s*(.+)/i, 'Flexible (Verbal, Written, Visual, or Digital)');
  const stepTiming = extractField(prompt, /Step Time Allocation Notes:\s*(.+)/i, '');
  const learnerProfile = extractField(prompt, /Learner Characteristics:\s*(.+)/i, '');
  const materials = extractField(prompt, /Specific Materials & Setup:\s*(.+)/i, 'Visual prompt cards, graphic organizers, manipulatives or digital devices, visual timer');
  const includeChecklist = prompt.includes('Chunked Student Step-by-Step Checklist') || prompt.includes('checklist');
  const includeSafety = prompt.includes('Safety Protocols & Risk Mitigation');

  const inc = parseInclusiveDirectivesFromPrompt(prompt);
  const inclusiveAddendum = buildInclusiveSynthesisBlock(topic, subject, inc, learnerProfile);

  const markdown = `# Inclusive Learning Activity Plan: ${topic}

**Activity Format:** ${actType} | **Subject:** ${subject} | **Level:** ${level}  
**Duration:** ${duration} | **Grouping:** ${groupSize} | **Participation Mode:** ${participationMode}  
**Ways to Demonstrate Learning:** ${outputsText}  
**Synthesis Engine:** PEDAIA Inclusive Pedagogical Engine (${model || 'gemini-2.5-flash'})

---

## 1. Activity Overview & Universal Design Purpose
This ${duration} active learning experience engages all students in exploring **${topic}** through clear visual framing, flexible grouping, and choice-based expression. Learners may work solo, in pairs, or in structured teams—ensuring meaningful access across varied learning preferences, paces, and support needs.
${stepTiming ? `\n> **Educator Pacing Plan:** ${stepTiming}` : ''}

---

## 2. Student-Facing Protocol & Chunked Action Checklist
*Written directly to learners in clear, literal steps:*
${includeChecklist || inc.adhdExecutive ? `
- [ ] **Step 1 — Preview & Choose Your Role (5 mins):** Read or listen to the task brief on **${topic}**. Choose whether to work solo, with a partner, or in a 3–4 person team (Roles: *Time/Focus Guide*, *Evidence Organizer*, *Builder/Designer*, *Presenter/Recorder*).
- [ ] **Step 2 — Explore & Gather Evidence (15 mins):** Follow the worked example on your card. Use visuals, hands-on materials, or digital tools to investigate **${topic}** and record 3 key observations.
- [ ] **Step 3 — Quick Reset & Check-In (2 mins):** Pause at the 2-minute chime, stretch, and verify your 3 observations against the self-check strip.
- [ ] **Step 4 — Build Your Demonstration (15 mins):** Pick **one** option from the Choice Board below to explain what you discovered.
- [ ] **Step 5 — Share & Reflect (8 mins):** Share with one partner, post on the gallery wall, or submit a brief audio/visual/written summary.
` : `
1. **Stage 1 — Launch & Orientation (5 mins):** Review the central question on **${topic}** visually and verbally; select solo, pair, or team roles.
2. **Stage 2 — Active Investigation (18 mins):** Manipulate evidence, test ideas, and organize findings using a graphic organizer or digital chart.
3. **Stage 3 — Choice-Based Synthesis (14 mins):** Create your chosen demonstration explaining the core principle of **${topic}**.
4. **Stage 4 — Flexible Share-Out & Reflection (8 mins):** Exchange constructive feedback via gallery walk, partner teach-back, or quick exit check.
`}

---

## 3. Multiple Ways to Demonstrate Learning (Student Choice Board)
*Every option targets the exact same core standard for **${topic}**:*
- **Allowed Demonstration Pathways:** ${outputsText}
- **Scaffolding Option (Optional for Any Learner):** Use the provided Word Bank, sentence frames (*"We observed ___ which shows ___ about ${topic}."*), or step-by-step organizer template.
- **Enrichment Option (Aspire-To-Do):** Add a real-world counter-example, propose a design improvement, or connect **${topic}** to another discipline.

---

## 4. Teacher Facilitation, Materials & Preparation Timeline
- **Materials Needed:** ${materials}
- **Preparation Timeline:**
  - *24 Hours Before:* Prepare visual instruction cards, choice board menu, worked exemplar ("What Finished Looks Like"), and audio/digital copies.
  - *15 Minutes Before:* Set up standard collaborative tables plus one calm independent workspace; display visual countdown timer.
- **Circulation Probing Stems:**
  - *"Which piece of evidence best supports your model of ${topic}?"*
  - *"How could you show this same idea visually or explain it in everyday language?"*
  - *"If you have finished the core step, which enrichment question would you like to test next?"*

---

## 5. Equitable Evaluation Rubric (Concept-Focused)

| Criterion | Exemplary (4) | Proficient (3) | Developing (2) | Beginning (1) |
| :--- | :--- | :--- | :--- | :--- |
| **Conceptual Accuracy** | Clearly and accurately explains **${topic}** with strong supporting evidence in chosen format. | Accurately explains core ideas with minor gaps. | Shows partial understanding; needs guided prompting to connect evidence. | Major conceptual confusion; requires foundational review. |
| **Application & Evidence** | Connects multiple observations, visual models, or examples logically to conclusions. | Uses at least two valid observations/examples to back up claims. | Lists isolated facts without clearly linking them to the main idea. | Claims are unsupported by evidence. |
| **Process & Collaboration / Self-Management** | Uses checklist/pacing cues effectively and contributes respectfully (in team or solo mode). | Completes core steps steadily with minimal reminders. | Completes partial steps; benefits from chunked check-ins. | Struggles to initiate without direct step-by-step coaching. |

*Accessibility Note: Scoring evaluates understanding and reasoning equivalently across written, typed, oral/audio, visual, and practical formats.*

---

## 6. Universal Design for Learning (UDL) & Inclusive Adaptations
- **Engagement:** Flexible grouping (solo/pair/group), topic/output choice, movement/reset transitions, and realistic time chunks.
- **Representation:** Simultaneous written, visual icon, worked example, and verbal/audio read-aloud directions.
- **Action & Expression:** Multi-modal Choice Board, reduced handwriting friction (typing/speech-to-text/oral/diagram options), plus remedial reinforcement clues and enrichment extensions.
${inclusiveAddendum ? `\n${inclusiveAddendum}\n` : ''}${includeSafety ? `\n---\n\n## 7. Safety & Supportive Classroom Protocols\n- Keep aisles clear for safe movement and accessible mobility; verify equipment safety before hands-on execution.\n- Use a calm visual/audible 2-minute warning prior to transitions rather than abrupt stops.` : ''}`;

  return {
    output: markdown,
    model: model || 'gemini-2.5-flash',
    provider: provider || 'gemini',
    finishReason: 'STOP',
    builtInSynthesis: true
  };
}

// -------------------------------------------------------------
// 3. QUESTION MATRIX SYNTHESIS
// -------------------------------------------------------------
function synthesizeQuestionMatrix(prompt, provider, model) {
  const subject = extractField(prompt, /(?:Subject \/ Discipline|Subject):\s*(.+)/i, 'Curriculum Assessment');
  const topic = extractField(prompt, /(?:Assessment Topic|Topic \/ Unit|Topic):\s*(.+)/i, 'Core Concepts');
  const level = extractField(prompt, /(?:Target Educational Level|Educational Level|Grade Level \/ Course|Grade Level):\s*(.+)/i, 'Secondary Education');
  const totalQuestions = extractField(prompt, /(?:Total Questions Requested|Total Question Count|Total Questions):\s*(\d+)/i, '6');
  const wordingClarity = extractField(prompt, /Wording Clarity & Accessibility Mode:\s*(.+)/i, 'Clear & Accessible Language');
  const altResponses = extractField(prompt, /Allowed Alternative Response Formats:\s*(.+)/i, 'Written / Typed, Oral / Audio Explanation, Visual Diagram / Sketch');
  const distractorQuality = extractField(prompt, /Distractor Quality Specification:\s*([^\n(]+)/i, 'Diagnostic Misconception-Driven');
  const learnerProfile = extractField(prompt, /Learner Context:\s*(.+)/i, '');
  const includeHints = !/Include Scaffolding Hints & Worked Example:\s*NO/i.test(prompt);
  const includeEnrich = !/Include Enrichment & Extension Prompts:\s*NO/i.test(prompt);
  const inc = parseInclusiveDirectivesFromPrompt(prompt);

  // Respect exact requested Bloom's Distribution counts!
  const bloomMeta = {
    Remember: { verb: 'Identify / Recall', diff: 'Foundational' },
    Understand: { verb: 'Explain / Interpret', diff: 'Foundational' },
    Apply: { verb: 'Apply / Model', diff: 'Intermediate' },
    Analyze: { verb: 'Compare / Diagnose', diff: 'Intermediate' },
    Evaluate: { verb: 'Evaluate / Justify', diff: 'Advanced' },
    Create: { verb: 'Design / Synthesize', diff: 'Advanced' }
  };

  const queue = [];
  for (const lvl of Object.keys(bloomMeta)) {
    const m = prompt.match(new RegExp(`-\\s*${lvl}:\\s*(\\d+)\\s*question`, 'i'));
    if (m) {
      const n = parseInt(m[1], 10) || 0;
      for (let k = 0; k < n; k++) queue.push(lvl);
    }
  }
  const fallbackCount = Math.min(20, Math.max(3, parseInt(totalQuestions, 10) || 6));
  if (queue.length === 0) {
    const keys = Object.keys(bloomMeta);
    for (let i = 0; i < fallbackCount; i++) queue.push(keys[i % keys.length]);
  }

  const isPlainOrLiteral = /clear|plain|literal|dual/i.test(wordingClarity) || inc.dyslexiaReading || inc.asdSensory;
  const isDualWording = /dual/i.test(wordingClarity) || inc.explanationDepth === 'dual-simplified-expanded';

  let itemsMarkdown = '';
  queue.forEach((lvl, idx) => {
    const qNum = idx + 1;
    const meta = bloomMeta[lvl];
    const isObjective = lvl === 'Remember' || lvl === 'Understand' || lvl === 'Apply';

    if (isObjective) {
      const stemText = isPlainOrLiteral
        ? `**Question:** Look at how **${topic}** works in ${subject}. **Choose** the statement that correctly describes the main rule.`
        : `In the context of **${topic}** within ${subject}, which statement accurately represents the governing relationship?`;
      const dualLine = isDualWording
        ? `\n  - *Academic Formulation:* Evaluate which theoretical statement best characterizes the operational dynamics of ${topic}.`
        : '';

      itemsMarkdown += `
### Question ${qNum} — ${lvl.toUpperCase()} (${meta.diff})
- **Cognitive Focus:** ${lvl} (${meta.verb}) | **Format:** Multiple Choice / Selection (Low-Writing Accessible)
- **Allowed Response Modes:** ${altResponses}
- **Item Stem:**  
  ${stemText}${dualLine}
- **Options:**
  - **A)** The process happens randomly without any connection to starting inputs.
  - **B)** **[CORRECT]** Changing a key starting input produces a predictable, measurable change in the outcome of ${topic}.
  - **C)** The process stops completely whenever any single condition is adjusted slightly.
  - **D)** Only secondary details matter; core principles do not affect results.
${includeHints || inc.scaffolding || inc.dyscalculiaMath ? `- **Scaffolding Hint / Step Starter:** *Step 1: Recall what starts ${topic}. Step 2: Ask whether changing that input changes the result in a predictable way.*\n` : ''}- **Answer Key & Misconception Rationale (${distractorQuality.trim()}):**
  - **Correct (B):** Confirms ${lvl.toLowerCase()} mastery of cause-and-effect in ${topic}.
  - **Distractor A:** Diagnoses confusion between random events and governed systems.
  - **Distractor C & D:** Reveal over-generalization or overlooking primary variables.
- **Probing Follow-Up:** *"Give one everyday example of **${topic}** (spoken, sketched, or written) that proves Option B is true."*
`;
    } else {
      const stemText = isPlainOrLiteral
        ? `**Task (2 Clear Steps):**\n  1. **Compare** two ways people apply **${topic}** in real life (Approach 1: fast step-by-step practice; Approach 2: hands-on visual exploration).\n  2. **Recommend** which approach works best and give **2 clear reasons** using evidence from ${subject}.`
        : `Compare two competing approaches to applying **${topic}** in ${subject} and justify an evidence-based design recommendation addressing accuracy, accessibility, and real-world transfer.`;

      itemsMarkdown += `
### Question ${qNum} — ${lvl.toUpperCase()} (${meta.diff})
- **Cognitive Focus:** ${lvl} (${meta.verb}) | **Format:** Structured Scenario / Flexible Response
- **Allowed Response Modes (Choose 1):** ${altResponses}
- **Prompt Directive:**  
  ${stemText}
${includeHints || inc.dysgraphiaWriting || inc.scaffolding ? `- **Optional Scaffolding Starter / Sentence Frame:** *"I recommend ___ for ${topic}. First, the evidence shows ___. Second, this helps solve ___ because ___."* (Or sketch a labeled 2-column visual diagram / record a 60-second audio answer.)\n` : ''}- **Model Exemplar Response:** Combines clear visual/hands-on grounding with explicit step-by-step practice so learners understand *why* **${topic}** works and can transfer it reliably to novel ${subject} problems.
- **Equitable Scoring Guide (4 Points — Concept Mastery Focused):**
  - **4 (Exemplary):** Clear recommendation supported by 2 accurate ${subject} reasons/evidence in any approved format.
  - **3 (Proficient):** Accurate stance with 1–2 valid reasons; minor gaps in detail.
  - **2 (Developing):** States a preference with partial or general reasoning.
  - **1 (Beginning):** Needs guided review of core ${topic} concepts.
${includeEnrich || inc.enrichment ? `- **🚀 Enrichment Bonus Challenge:** Propose a third hybrid solution or test an edge-case constraint where standard assumptions about **${topic}** break down.\n` : ''}`;
    }
  });

  const inclusiveAddendum = buildInclusiveSynthesisBlock(topic, subject, inc, learnerProfile);

  const markdown = `# Inclusive Assessment & Question Bank: ${topic}

**Subject:** ${subject} | **Educational Level:** ${level} | **Calibrated Items:** ${queue.length}  
**Wording Clarity Mode:** ${wordingClarity}  
**Flexible Response Options:** ${altResponses}  
**Synthesis Engine:** PEDAIA Inclusive Pedagogical Engine (${model || 'gemini-2.5-flash'})

---

## 1. Accessible Administration & Student Directions
- **Clear Directions:** Read each question carefully (or listen using Read-Aloud). You may respond using **${altResponses}**.
- **Untimed / Chunked Option:** Complete Section 1 first, take a brief 1-minute focus pause, then continue. Use the optional worked example or reference card if provided.
${includeHints || inc.dyscalculiaMath ? `\n### 💡 Worked Example Starter (Model Before Independent Items)\n- **Sample Prompt:** *Identify one input and one outcome of **${topic}**.*\n- **Step 1 (Spot Key Word):** Underline "input" and "outcome".\n- **Step 2 (Connect Visual/Concept):** Recall our class diagram showing what enters first and what results.\n- **Step 3 (Answer Clearly):** *"Starting condition X drives outcome Y because of the governing rule of ${topic}."*\n` : ''}
---

## 2. Calibrated Questions, Scaffolds & Diagnostic Keys
${itemsMarkdown}
${inclusiveAddendum ? `\n---\n\n## 3. Universal Design & Inclusive Assessment Supports\n\n${inclusiveAddendum}\n` : ''}
---

## ${inclusiveAddendum ? '4' : '3'}. Responsive Next Steps (Reinforcement & Enrichment)
- **Reinforcement / Reteach Path:** If learners miss foundational items, review key vocabulary with visual flashcards and 1 worked step-by-step example before retrying a parallel item.
- **Enrichment / Extension Path:** Invite learners who master core items early to complete the Enrichment Bonus Challenge or design a visual peer-teaching guide on **${topic}**.`;

  return {
    output: markdown,
    model: model || 'gemini-2.5-flash',
    provider: provider || 'gemini',
    finishReason: 'STOP',
    builtInSynthesis: true
  };
}

// -------------------------------------------------------------
// 4. DIFFERENTIATED PLAN SYNTHESIS
// -------------------------------------------------------------
function synthesizeDifferentiatedPlan(prompt, provider, model) {
  const subject = extractField(prompt, /(?:Subject \/ Discipline|Subject):\s*(.+)/i, 'Integrated Curriculum');
  const topic = extractField(prompt, /(?:Core Standard \/ Topic|Topic):\s*(.+)/i, 'Core Curriculum Concepts');
  const level = extractField(prompt, /(?:Educational Level|Grade Level \/ Course|Grade Level|Grade):\s*(.+)/i, 'Heterogeneous Classroom');
  const commonObj = extractField(prompt, /Essential Common Learning Objective[^\n]*:\s*\n?\s*"?([^"\n]+)"?/i, `All learners will demonstrate conceptual mastery of ${topic} and apply evidence-based reasoning.`);
  const focusAreas = extractField(prompt, /Primary Differentiation Focus:\s*(.+)/i, 'Learning Readiness, Learning Profiles, Universal Accessibility');
  const dimensionsText = extractField(prompt, /Targeted Dimensions:\s*(.+)/i, 'Content, Process, Product, Learning Environment, Assessment');
  const strategies = extractField(prompt, /Key Adaptation Strategies Employed:\s*(.+)/i, 'Scaffolding, Visual Organizers, Choice-Based Demonstrations, Enrichment Extensions');
  const specificNeeds = extractField(prompt, /Specific Classroom Needs & Accommodations:\s*(.+)/i, '');
  const learnerProfile = extractField(prompt, /General Classroom Context:\s*(.+)/i, '');
  const includeBeforeAfter = prompt.includes('Before-and-After Pedagogical Comparison');

  const inc = parseInclusiveDirectivesFromPrompt(prompt);

  // Parse actual custom learner pathways from the prompt!
  const profileSection = prompt.split('Designated Learner Profiles / Groups:')[1]?.split('- Key Adaptation Strategies')[0] || '';
  const parsedProfiles = [];
  profileSection.split('\n').forEach(line => {
    const m = line.match(/^\s*-\s*\*\*(.+?)\*\*:\s*(.+)/);
    if (m) parsedProfiles.push({ name: m[1].trim(), needs: m[2].trim() });
  });

  const pathways = parsedProfiles.length > 0 ? parsedProfiles : [
    { name: 'Foundational Scaffolding & Reinforcement', needs: 'Explicit sentence frames, visual organizers, plain-language glossary, and worked examples' },
    { name: 'Grade-Level Core Mastery', needs: 'Standard curricular tasks with structured peer/solo choice and visual anchors' },
    { name: 'Enrichment & Extension Pathway', needs: 'Open-ended inquiry, multi-variable synthesis, and real-world transfer challenges' }
  ];

  const selectedDimensions = dimensionsText.split(',').map(s => s.trim()).filter(Boolean);
  const hasDim = (name) => selectedDimensions.some(d => d.toLowerCase().includes(name.toLowerCase()));

  const buildDimRow = (dimLabel, fn) => `| **${dimLabel}** | ${pathways.map((pw, idx) => fn(pw, idx)).join(' | ')} |`;

  const dimRows = [];
  if (hasDim('Content') || selectedDimensions.length === 0) {
    dimRows.push(buildDimRow('Content (What Learners Access)', (pw, idx) => {
      const n = `${pw.name} ${pw.needs}`.toLowerCase();
      if (/enrich|exten|advanced|tier 3/.test(n)) return `Complex authentic ${subject} sources, open edge-case data, and expanded theory on **${topic}**.`;
      if (/ell|multilingual|language/.test(n)) return `Dual-coded visual glossary, cognate word bank, and plain-language summary of **${topic}**.`;
      if (/exec|adhd|chunk|pacing/.test(n)) return `Bite-sized visual concept cards and highlighted essential rules (no dense text walls).`;
      if (/sensory|predict|autism|asd/.test(n)) return `Literal, jargon-free reference guide with explicit visual diagram and concrete exemplar.`;
      if (idx === 0 || /scaffold|tier 1|foundat|reading/.test(n)) return `Plain-language essentials + pre-taught visual vocabulary and a fully worked step-by-step example.`;
      return `Grade-level ${subject} text paired with visual concept organizer and key examples of **${topic}**.`;
    }));
  }
  if (hasDim('Process') || selectedDimensions.length === 0) {
    dimRows.push(buildDimRow('Process (How Learners Engage)', (pw, idx) => {
      const n = `${pw.name} ${pw.needs}`.toLowerCase();
      if (/enrich|exten|advanced|tier 3/.test(n)) return `Autonomous inquiry, cross-examining assumptions, and peer critique facilitation.`;
      if (/exec|adhd|chunk|pacing/.test(n)) return `10–15 min timed sprints, numbered step checklist, brief movement reset, and rapid check-ins.`;
      if (/sensory|predict|autism|asd/.test(n)) return `Posted "First-Next-Then" visual agenda, 2-min transition warnings, solo or scripted-role pairs.`;
      if (idx === 0 || /scaffold|tier 1|foundat/.test(n)) return `Guided "We Do" mini-huddle, graphic organizer with step starters, and audio/read-aloud support.`;
      return `Flexible collaborative pods or independent self-paced stations with mid-point self-check.`;
    }));
  }
  if (hasDim('Product') || selectedDimensions.length === 0) {
    dimRows.push(buildDimRow('Product (How Mastery Is Shown)', (pw, idx) => {
      const n = `${pw.name} ${pw.needs}`.toLowerCase();
      if (/enrich|exten|advanced|tier 3/.test(n)) return `Original real-world solution prototype, policy/research brief, or interdisciplinary model.`;
      if (/writing|dysgraphia|expression|reading/.test(n)) return `Choice Board: oral/audio recording, labeled visual diagram, typing/speech-to-text, or hands-on demo.`;
      if (idx === 0 || /scaffold|tier 1|foundat/.test(n)) return `Guided diagram/organizer + 3-sentence frame summary or brief verbal teach-back using word bank.`;
      return `Evidence-based CER synthesis, visual infographic, digital slide, or structured demonstration.`;
    }));
  }
  if (hasDim('Environment')) {
    dimRows.push(buildDimRow('Learning Environment (Space & Tools)', (pw, idx) => {
      const n = `${pw.name} ${pw.needs}`.toLowerCase();
      if (/sensory|predict|autism|asd|exec|adhd/.test(n)) return `Low-distraction quiet zone option, visual countdown timer, predictable seating, optional headphones.`;
      if (/enrich|exten|advanced|tier 3/.test(n)) return `Independent inquiry table with access to extended digital datasets and reference tools.`;
      if (idx === 0) return `Proximity to teacher check-in desk, manipulatives, reference cards, and audio playback station.`;
      return `Flexible collaborative tables plus opt-in quiet solo stations for every learner.`;
    }));
  }
  if (hasDim('Assessment')) {
    dimRows.push(buildDimRow('Assessment (Equitable Verification)', (pw, idx) => {
      const n = `${pw.name} ${pw.needs}`.toLowerCase();
      if (/enrich|exten|advanced|tier 3/.test(n)) return `Shared mastery rubric + extension criteria evaluating transfer and original synthesis.`;
      if (/writing|dysgraphia|reading|ell/.test(n)) return `Untimed multi-modal check scoring conceptual mastery separately from spelling/handwriting speed.`;
      return `Same essential standard evaluated via flexible demonstration (written, oral, visual, or practical).`;
    }));
  }

  const inclusiveAddendum = buildInclusiveSynthesisBlock(topic, subject, inc, learnerProfile);

  const markdown = `# Inclusive Differentiated Instructional Design: ${topic}

**Subject:** ${subject} | **Level:** ${level}  
**Differentiation Focus:** ${focusAreas}  
**Active Dimensions:** ${selectedDimensions.join(', ')}  
**Adaptation Strategies:** ${strategies}  
**Synthesis Engine:** PEDAIA Inclusive Pedagogical Engine (${model || 'gemini-2.5-flash'})

---

## 1. Essential Common Learning Objective (For ALL Learners)
> **Unifying Standard:** ${commonObj}

*Non-Labeling Inclusive Guarantee: Pathways below represent flexible instructional entry points and supports that any learner may access as needed—never fixed student labels or lowered expectations.*
${specificNeeds ? `\n- **Specific Classroom Accommodations Addressed:** ${specificNeeds}` : ''}

${includeBeforeAfter ? `---

## 2. Before-and-After Pedagogical Transformation
- **Before (One-Size-Fits-All Baseline):** Whole-class lecture followed by a single dense reading passage and identical timed handwritten essay on **${topic}**—creating barriers for diverse reading paces, attention rhythms, written expression, and advanced learners needing deeper challenge.
- **After (Universal & Differentiated Inclusive Design):** All learners pursue the same high-rigor standard on **${topic}** through multi-modal access (visual, plain + expanded text, audio/hands-on), chunked flexible pacing, optional scaffolding/reinforcement, enrichment extensions, and a Choice Board of equivalent ways to demonstrate mastery.
` : ''}
---

## ${includeBeforeAfter ? '3' : '2'}. Customized Instructional Pathways (${pathways.length} Flexible Pathways)

${pathways.map((pw, i) => `### Pathway ${i + 1}: ${pw.name}
- **Targeted Instructional Focus:** ${pw.needs}
- **How Learners Access ${topic}:** Multi-modal framing tailored directly to this pathway's needs while anchored to the shared Essential Objective.
- **Concrete Classroom Protocol:** Provide clear step-by-step directions, active formative check-in midway, and flexible self-selection upward or into enrichment at any checkpoint.`).join('\n\n')}

---

## ${includeBeforeAfter ? '4' : '3'}. Side-by-Side Differentiation Matrix

| Differentiation Dimension | ${pathways.map(pw => pw.name).join(' | ')} |
| :--- | ${pathways.map(() => ':---').join(' | ')} |
${dimRows.join('\n')}

${inclusiveAddendum ? `---\n\n## ${includeBeforeAfter ? '5' : '4'}. Integrated UDL & Inclusive Classroom Supports\n\n${inclusiveAddendum}\n` : ''}
---

## Responsive Formative Assessment & Fluid Grouping Plan
- **Entry Check (3 mins):** Quick visual/verbal confidence check allows learners to pick their best starting pathway today (fluid, never static).
- **Mid-Lesson Self-Check:** Learners may grab a worked example hint card (reinforcement) OR pick up an open-ended extension card (enrichment) without stigma.
- **Shared Mastery Closure:** Every learner demonstrates the exact same core standard using their chosen format, scored on one transparent, concept-focused rubric.`;

  return {
    output: markdown,
    model: model || 'gemini-2.5-flash',
    provider: provider || 'gemini',
    finishReason: 'STOP',
    builtInSynthesis: true
  };
}

// -------------------------------------------------------------
// 5. REFINEMENT SYNTHESIS (Full Inclusive & Pedagogical Support)
// -------------------------------------------------------------
function synthesizeRefinement(prompt, provider, model) {
  const original = prompt.split('[ORIGINAL INSTRUCTIONAL DESIGN]')[1]?.split('[REFINEMENT DIRECTIVE]')[0]?.trim() || '';
  const directive = prompt.split('[REFINEMENT DIRECTIVE]')[1]?.split('[QUALITY SPECIFICATIONS]')[0]?.trim() || 'General pedagogical refinement';
  const dLower = directive.toLowerCase();

  let refined = original;

  if (dLower.includes('universal design') || dLower.includes('udl') || (dLower.includes('engagement') && dLower.includes('representation'))) {
    refined += `

---

### 🌈 Strengthened Universal Design for Learning (UDL — All 3 Principles)
- **Multiple Means of Engagement (The "Why"):** Add student choice of real-world topic context, opt-in solo/pair/team grouping, and a 2-minute mid-lesson stretch/reflection checkpoint.
- **Multiple Means of Representation (The "What"):** Pair all dense explanations with a labeled visual organizer, bold pre-taught vocabulary, a worked example, and an audio/teacher read-aloud option.
- **Multiple Means of Action & Expression (The "How"):** Allow learners to demonstrate identical core mastery via written/typed brief (with sentence frames), 60-second oral/audio explanation, labeled visual diagram, or hands-on model—scored on one concept-focused equitable rubric.`;
  } else if (dLower.includes('10-15 minute') || dLower.includes('focus sprint') || dLower.includes('checklist') || dLower.includes('executive') || dLower.includes('adhd') || dLower.includes('chunk')) {
    refined += `

---

### ⏱️ Added Chunked Pacing & Student Executive-Function Checklist
*Use visual countdown timers and announce transitions 2 minutes in advance:*
- [ ] **Sprint 1 — Start Here & Preview (5 mins):** Review visual agenda, bold vocabulary, and 1 worked model.
- [ ] **Sprint 2 — Guided Action Block (12 mins):** Complete core exploration task step-by-step (solo or partner).
- [ ] **Brain & Movement Reset (2 mins):** Brief stand-and-stretch or 30-second partner check-in.
- [ ] **Sprint 3 — Apply & Demonstrate (12 mins):** Show mastery using your chosen format from the Choice Board.
- [ ] **Final Self-Check (4 mins):** Verify all steps checked; optional *Aspire-To-Do* extension if finished early.`;
  } else if (dLower.includes('plain-language') || dLower.includes('simplified') || dLower.includes('expanded') || dLower.includes('simplify') || dLower.includes('dyslexia') || dLower.includes('read-aloud')) {
    refined += `

---

### 📖 Added Dual-Depth Explanations (Simplified + Expanded) & Reading Access
- **Plain-Language Core Summary:**
  - Focus on **1 big idea at a time** using short, clear sentences and bold action verbs.
  - **Key Vocabulary Upfront:** Pre-teach 3–4 core terms with everyday analogies and visual icons before independent reading.
  - **Audio / Read-Aloud Support:** Read directions aloud once together and enable text-to-speech playback for independent work.
- **Expanded Academic Elaboration:**
  - Connect foundational observations to formal discipline principles, causal mechanisms, and cross-unit transfer for learners seeking deeper analytical rigor.`;
  } else if (dLower.includes('choice board') || dLower.includes('low-writing') || dLower.includes('dysgraphia') || dLower.includes('speech-to-text') || dLower.includes('alternative')) {
    refined += `

---

### 🎙️ Added Multi-Modal Choice Board & Low-Writing Response Options
*Students choose how to demonstrate the exact same learning standard:*
1. **Written / Typed with Scaffolds:** Use digital typing, speech-to-text, a provided Word Bank, and sentence frames (*"My claim is ___ because ___."*).
2. **Oral / Audio Explanation:** Deliver a 60–90 second voice recording or brief teacher/partner verbal conference.
3. **Visual / Diagrammatic:** Create a labeled concept map, annotated sketch, or step-by-step flowchart.
4. **Hands-On / Practical Demo:** Build or demonstrate a physical/digital model live.
- **Equitable Assessment Guardrail:** Rubric grades conceptual accuracy and evidence independently of handwriting neatness or writing speed.`;
  } else if (dLower.includes('concrete-representational-abstract') || dLower.includes('cra') || dLower.includes('worked example') || dLower.includes('dyscalculia') || dLower.includes('visual models')) {
    refined += `

---

### 📐 Added CRA Visual Models & Step-by-Step Worked Scaffold
1. **Concrete Anchor:** Model the concept first with physical manipulatives, everyday objects, or interactive simulations.
2. **Visual Representation:** Translate into a labeled number line, bar/area model, chart, or visual flowchart.
3. **Color-Coded Worked Example (1 Step Per Line):**
   - *Step 1 (Given):* Highlight known values/facts clearly.
   - *Step 2 (Rule / Formula):* Consult the quick Reference Card (no memorization barrier).
   - *Step 3 (Solve & Verify):* Execute step-by-step and check whether the result makes logical sense.
4. **Alternative Practice:** Include untimed conceptual matching and "Find & Fix the Step" error-analysis problems.`;
  } else if (dLower.includes('literal') || dLower.includes('sensory') || dLower.includes('predictable') || dLower.includes('autism') || dLower.includes('asd')) {
    refined += `

---

### 🧭 Added Predictable Visual Agenda, Literal Clarity & Sensory-Aware Supports
- **Predictable Schedule ("First → Next → Then"):** Display exact lesson sequence with time blocks from start to finish.
- **Advance Transition Cues:** Give a calm 2-minute visual and verbal countdown before every activity switch.
- **Literal Unambiguous Directions:** Replace figurative idioms with concrete numbered steps and a sample **"What Finished Looks Like"** exemplar.
- **Sensory & Social Flexibility:** Provide a low-stimulation quiet workspace option, optional headphones during solo tasks, and choice between independent work or clearly scripted partner roles.`;
  } else if (dLower.includes('enrichment') || dLower.includes('reinforcement') || dLower.includes('remedial') || dLower.includes('differentiation') || dLower.includes('multi-tiered')) {
    refined += `

---

### 🎚️ Added Reinforcement & Enrichment Pathways (All Academic Levels)
- **Targeted Remedial & Reinforcement Loop:** 3-minute prerequisite refresher, pre-highlighted vocabulary bank, worked example starter, and guided practice checkpoint.
- **Grade-Level Core Mastery:** Independent/partner authentic application aligned directly to the shared competency.
- **Enrichment & Extension Challenge:** Open-ended real-world design challenge, edge-case evaluation, or cross-disciplinary synthesis for learners ready to go deeper.`;
  } else if (dLower.includes('icebreaker') || dLower.includes('warmup') || dLower.includes('hook') || dLower.includes('engaging')) {
    refined += `

---

### ⚡ Added Inclusive Active Engagement Hook (5-Minute Multi-Modal Opener)
- **Activity ("Choice Spectrum & Visual Poll"):** Post an intriguing real-world question connected to student interests. Learners indicate their initial hypothesis via standing on a room spectrum, holding up a color card, or posting digitally—ensuring 100% accessible participation without forced public speaking.
- **Debrief Prompt:** *"Share one reason for your choice with a shoulder partner (or jot/sketch it on your warm-up card)."*`;
  } else if (dLower.includes('rubric') || dLower.includes('evaluation') || dLower.includes('criteria')) {
    refined += `

---

### 📊 Added 4-Level Equitable Analytic Evaluation Rubric

| Criterion | Exemplary (4 pts) | Proficient (3 pts) | Developing (2 pts) | Beginning (1 pt) |
| :--- | :--- | :--- | :--- | :--- |
| **Conceptual Mastery** | Demonstrates accurate, thorough understanding with insightful connections across chosen format. | Demonstrates clear mastery of all core unit concepts. | Shows partial understanding with minor misconceptions. | Needs foundational guided review of core ideas. |
| **Evidence & Reasoning** | Supports claims systematically with multiple accurate data points, visuals, or examples. | Uses relevant examples and logical reasoning to back claims. | Cites isolated facts without connecting evidence clearly. | Claims lack supporting evidence. |
| **Clarity & Organization** | Ideas are structured logically using written, oral, visual, or practical format effectively. | Organized and understandable across chosen demonstration mode. | Somewhat disorganized; benefits from checklist or organizer. | Fragmented; requires structured template support. |`;
  } else if (dLower.includes('safety') || dLower.includes('precaution') || dLower.includes('risk')) {
    refined += `

---

### 🛡️ Added Inclusive Safety & Accessible Lab Protocol
1. **Universal Physical Access & Safety:** Keep aisles clear for mobility access; provide protective eyewear/PPE and seated or digital equivalent options where needed.
2. **Clear Step-by-Step Visual Safety Cues:** Display icon-paired handling steps and use a calm stop signal before equipment cleanup.`;
  } else if (dLower.includes('online') || dLower.includes('asynchronous') || dLower.includes('breakout')) {
    refined += `

---

### 💻 Adapted for Online & Blended Inclusive Delivery
- **Multi-Modal Digital Access:** Provide captioned walkthrough video, interactive graphic organizer link, and built-in read-aloud / screen-reader friendly text.
- **Flexible Participation:** Combine chat check-ins, digital whiteboards, optional breakout rooms (with scripted roles), and solo asynchronous pathways.`;
  } else if (dLower.includes('face-to-face') || dLower.includes('physical classroom')) {
    refined += `

---

### 🏫 Optimized for Inclusive Face-to-Face Classroom Delivery
- **Flexible Room Layout:** Pair collaborative table pods with a quiet independent zone and clearly labeled hands-on material stations.
- **Kinesthetic & Visual Pacing:** Integrate gallery walks, tactile manipulatives, posted visual schedule, and calm transition chimes.`;
  } else if (dLower.includes('duration') || dLower.includes('pacing')) {
    refined += `

---

### ⏳ Re-Calibrated Pacing & Flexible Time Buffer
- **Must-Do Core (70% of period):** Opening hook, guided modeling, and core application.
- **Buffer & Transition Cushion (15%):** Built-in 2-minute transition cues and check-for-understanding pauses.
- **Flex Block (15%):** Simultaneous teacher reinforcement check-in + self-directed *Aspire-To-Do* enrichment challenge.`;
  } else if (dLower.includes('clarity') || dLower.includes('detailed') || dLower.includes('objectives') || dLower.includes('complexity')) {
    refined += `

---

### ✨ Pedagogical Refinement Applied: Clarity, Alignment & Cognitive Depth
- **Sharpened Objective-to-Assessment Alignment:** Every procedural step explicitly maps back to measurable Bloom's outcomes (Analyze, Evaluate, Create) with clear teacher modeling cues.
- **Accessible Structure:** Instructions formatted into concise numbered action steps with bold key verbs and concrete success exemplars for all learners.`;
  } else {
    refined += `

---

### ✨ Applied Educator Custom Refinement
- **Integrated Adaptation:** Instructional steps, learner supports, and assessment criteria have been updated to incorporate: *${directive}*.
- **Inclusive Check:** Verify that directions remain clear, multi-modal, and aligned with the core standard across all learner pathways.`;
  }

  return {
    output: refined,
    model: model || 'gemini-2.5-flash',
    provider: provider || 'gemini',
    finishReason: 'STOP',
    builtInSynthesis: true
  };
}

// -------------------------------------------------------------
// 6. AI OUTPUT STUDIO ARTIFACT SYNTHESIS
// -------------------------------------------------------------
export function synthesizeAiDeliverable(prompt, provider, model) {
  const subject = extractField(prompt, /(?:Subject \/ Discipline|Subject):\s*(.+)/i, 'General Science');
  const level = extractField(prompt, /(?:Educational Level|Grade \/ Target Level):\s*(.+)/i, 'Junior High School');
  const grade = extractField(prompt, /(?:Specific Grade \/ Course|Grade Level|Grade):\s*(.+)/i, '');
  const topic = extractField(prompt, /(?:Unit \/ Topic|Topic \/ Central Concept|Topic):\s*(.+)/i, 'Core Educational Principles & Dynamics');
  const competency = extractField(prompt, /(?:Curriculum Standard \/ Competency|Primary Target Competency|Standard):\s*(.+)/i, 'Demonstrate mastery of core discipline concepts and application');
  const theme = extractField(prompt, /(?:Color Palette \/ Theme:\s*)(.+)/i, 'academic-indigo');
  const customPrimary = extractField(prompt, /(?:Primary Accent:\s*)([#\w]+)/i, '#4F46E5');
  const customSecondary = extractField(prompt, /(?:Secondary Accent:\s*)([#\w]+)/i, '#06B6D4');

  const inc = parseInclusiveDirectivesFromPrompt(prompt);
  const inclusiveNotes = buildInclusiveSynthesisBlock(topic, subject, inc);

  let output = '';

  // Case A: Presentation / Slide Deck
  if (prompt.includes('[SLIDE DECK SPECIFICATIONS]')) {
    const pacingNote = inc.adhdExecutive || inc.flexiblePacing || inc.asdSensory
      ? ' Post the visual agenda and announce 2-minute countdowns before each activity transition.'
      : '';
    output = `# ${topic}: Inclusive Visual Slide Deck Presentation

> **Subject:** ${subject} | **Educational Level:** ${level} ${grade}  
> **Visual Theme:** ${theme} (Primary: ${customPrimary}, Secondary: ${customSecondary})  
> **Target Competency:** ${competency}

---

### Slide 1: ${topic}
- **Type:** Title & Visual Agenda
- **Subject:** ${subject} • ${level} ${grade}
- **Visual:** High-clarity anchor illustration introducing ${topic} alongside a simple 4-step lesson roadmap.
- **Today's Roadmap:** 1. Big Idea → 2. Visual Model → 3. Practice Choice → 4. Quick Check.
- **Driving Question:** How does ${topic} work in everyday life?
**Notes:** Greet learners warmly and walk through today's predictable 4-step roadmap aloud so every student knows what comes next.${pacingNote}

---

### Slide 2: Learning Goals & Key Vocabulary
- **Type:** Objectives & Pre-Taught Vocabulary
- **Visual:** Illustrated vocabulary icons paired with bold key terms and plain-language definitions.
- **Core Goal:** Explain and apply the key principles of ${topic} in your chosen format.
- **Key Terms:** **Mechanism** (how it works), **Variable** (what changes), **Evidence** (proof).
- **Success Pathways:** Foundational Check • Grade-Level Core • Enrichment Extension.
**Notes:** Read key terms aloud together and point to each visual icon to reduce reading load and build shared vocabulary for all learners.

---

### Slide 3: Plain-Language Big Idea & Prior Knowledge
- **Type:** Accessible Concept Anchor
- **Visual:** Side-by-side visual comparing an everyday analogy with the formal ${subject} concept.
- **In Everyday Words:** ${topic} connects starting inputs to predictable real-world results.
- **Why It Matters:** We see this exact pattern in daily decisions, nature, and modern tools.
- **Quick Poll:** Thumbs signal, card flip, or chat reply — where have you seen this before?
**Notes:** Offer 30 seconds of silent think time before partner sharing or non-verbal thumbs/card response so deliberate processors have equal voice.

---

### Slide 4: Step-by-Step Visual Mechanism (Worked Model)
- **Type:** Deep Explanation (CRA Dual-Coded)
- **Visual:** Color-coded step-by-step schematic diagram breaking ${topic} into 3 numbered stages.
- **Step 1 (Start):** Identify the initial inputs and conditions clearly.
- **Step 2 (Process):** Follow how the central rule transforms those inputs one step at a time.
- **Step 3 (Result):** Verify the final output against our quick reference guide.
**Notes:** Think aloud slowly through each numbered step. Point directly to the diagram so visual, verbal, and analytical learners stay synchronized.

---

### Slide 5: Real-World Case & Multi-Level Exploration
- **Type:** Application & Case Study
- **Visual:** Annotated real-world case infographic highlighting cause-and-effect data.
- **Authentic Case:** Explore how ${topic} solves a practical challenge in ${subject}.
- **Core Question:** What happens when one key factor increases or decreases?
- **Extension Spark:** What edge-case condition could change the expected pattern?
**Notes:** Invite learners to inspect the visual case first; encourage both foundational pattern spotting and advanced extension predictions.

---

### Slide 6: Active Choice-Based Practice (Solo, Pair, or Team)
- **Type:** Inclusive Active Learning
- **Visual:** Clean 3-option Choice Board icon grid with a 12-minute visual timer cue.
- **Flexible Grouping:** Work independently in the quiet zone, with a partner, or in a team.
- **Choose How to Show It:** Written/Typed Brief • 60s Oral/Audio • Labeled Diagram • Hands-On Demo.
- **Support Tools:** Word bank, sentence frames, and worked example card available at all tables.
**Notes:** Start a visible 12-minute timer. Circulate to offer quick encouragement, reinforcement hints, or extension prompts.${pacingNote}

---

### Slide 7: Formative Check & Quick Brain Reset
- **Type:** Formative Assessment
- **Visual:** Clear visual diagnostic scenario with 3 uncluttered answer choices.
- **1-Minute Reset:** Stretch, refocus, and review your step checklist.
- **Quick Check:** Predict how changing one input impacts ${topic} and explain why.
- **Flexible Reply:** Signal card, mini-whiteboard, partner whisper, or quick note.
**Notes:** Use immediate low-stakes feedback to clear up any misconception before closing.

---

### Slide 8: Key Takeaways, Self-Check & Next Steps
- **Type:** Summary & Closure
- **Visual:** Uncluttered summary concept map linking today's big idea to tomorrow's topic.
- **3-Point Takeaway:** Key inputs → Step-by-step rule → Real-world impact of ${topic}.
- **Exit Check (Your Choice):** 2-sentence reflection, quick labeled sketch, or 30-second verbal summary.
- **Aspire-To-Do Bridge:** Optional real-world curiosity prompt to explore next session.
**Notes:** Praise growth and effort across all pathways. Collect exit checks to plan tomorrow's flexible reinforcement and enrichment options.
`;
  }
  // Case B: Poster & Infographic
  else if (prompt.includes('[POSTER & INFOGRAPHIC SPECIFICATIONS]')) {
    output = `# ${topic}: Accessible Visual Classroom Infographic Poster

> **Discipline:** ${subject} | **Target Audience:** ${level} ${grade}  
> **Visual Architecture:** High-Clarity Academic Poster • ${theme} Palette (${customPrimary} / ${customSecondary})

---

## 1. Primary Anchor Headline
# ${topic}
**Plain-Language Big Idea:** A clear visual guide to how **${topic}** works step-by-step in ${subject}.

---

## 2. Three Core Conceptual Pillars

### Pillar 01: Starting Inputs & Key Terms
- **Everyday Meaning:** The essential pieces or conditions that start **${topic}**.
- **Bold Vocabulary:** **Input** (what starts it) • **Variable** (what changes) • **Model** (visual picture).
- **Quick Visual Cue:** Look for the starting anchor before doing any step.

### Pillar 02: Step-by-Step Mechanism
- **Step 1:** Identify the given information or starting condition.
- **Step 2:** Apply the core ${subject} rule one clear step at a time.
- **Step 3:** Check your result against the worked example and reference rule.

### Pillar 03: Real-World Impact & Transfer
- **Daily Connection:** Where **${topic}** appears in nature, communities, technology, or everyday life.
- **Try It Your Way:** Explain it aloud, sketch a diagram, build a model, or write a short summary.
- **Extension Question:** What happens if a key variable doubles or disappears?

---

## 3. Quick Reference Formula & Visual Rule
\`\`\`
START (Inputs & Conditions) ➔ STEP-BY-STEP RULE (${topic}) ➔ VERIFIED OUTCOME
Self-Check: Does my answer match the visual model and make real-world sense?
\`\`\`

---

## 4. Key Classroom Takeaway & Inclusive Discussion Anchor
> **Essential Insight:** Understanding **${topic}** through visuals, plain language, and hands-on examples empowers every learner to analyze patterns and solve authentic challenges in ${subject}.
`;
  }
  // Case C: Worksheet, Structured Student Guide, Choice-Board Sheet & Dual-Level Study Guide
  else if (prompt.includes('[WORKSHEET & LEARNING ACTIVITY SHEET (LAS) SPECIFICATIONS]')) {
    const isChecklistGuide = prompt.includes('Structured Student Step-by-Step Guide');
    const isChoiceBoard = prompt.includes('Differentiated & Choice-Board Worksheet');
    const isDualGuide = prompt.includes('Dual-Level Study Guide');

    output = `# ${topic} — ${isChecklistGuide ? 'Structured Step-by-Step Student Guide & Checklist' : isChoiceBoard ? 'Differentiated & Choice-Board Activity Sheet' : isDualGuide ? 'Dual-Level Study Guide (Simplified + Expanded)' : 'Inclusive Student Learning Activity Sheet (LAS)'}

**Student Name:** ____________________________________ **Date:** ____________________  
**Subject:** ${subject} | **Grade Level:** ${level} ${grade} | **Flexible Pacing Target:** 30–40 mins  
**Curriculum Competency:** ${competency}

---

## Part I: Clear Targets, Key Vocabulary & Dual-Depth Overview (5 Mins)
- **Plain-Language Big Idea:** **${topic}** shows how starting elements in ${subject} work together step-by-step to produce predictable outcomes.
${isDualGuide || inc.explanationDepth === 'dual-simplified-expanded' || inc.enrichment ? `- **Expanded Academic Elaboration:** Formally within ${subject}, **${topic}** encompasses interacting variables, structural transformations, and conservation/equilibrium relationships applicable across complex empirical cases.\n` : ''}- **Word Bank & Quick Reference Terms:**
  - **Primary Input** — Baseline starting factor | **Driving Rule** — Step-by-step mechanism | **Variable** — Element that changes | **Outcome** — Resulting state | **Evidence** — Proof backing a claim

---

## Part II: Worked Example & Low-Writing Guided Practice (10 Mins)
### 💡 Worked Example ("Start Here" Model)
1. **Spot the Starting Input:** Identify what condition begins **${topic}**.
2. **Apply One Clear Step:** Trace how the driving rule transforms that input.
3. **Check Reasonableness:** Verify that the outcome matches our visual model.

### Guided Concept Matching (Circle, Draw Lines, or Write Letters — Word Bank Above)
| Column A (Concept) | Column B (Clear Function) |
| :--- | :--- |
| **1. Primary Input** | **A.** The final outcome or measurable result. |
| **2. Driving Rule** | **B.** The starting condition that begins ${topic}. |
| **3. Key Variable** | **C.** A factor that speeds up, slows down, or shifts the process. |
| **4. Equilibrium / Check** | **D.** Balanced state confirming the model works reliably. |
| **5. Resultant Outcome** | **E.** The step-by-step transformation mechanism. |

**Check Your Answers:** 1. [ ___ ]  2. [ ___ ]  3. [ ___ ]  4. [ ___ ]  5. [ ___ ]

---

## Part III: Chunked Step-by-Step Checklist & Tiered Practice (12 Mins)
*Complete the **Must-Do** steps first; try the **Aspire-To-Do** extension if you have extra time:*
- [ ] **Step 1 (Must-Do — 4 mins):** Look at Figure 1 & Figure 2 above. Identify **one** input and **one** outcome of **${topic}**.
- [ ] **Step 2 (Must-Do — 5 mins):** Predict what happens if the **Key Variable** increases. *(Optional Sentence Frame: "If the key variable increases, then ${topic} will ___ because ___.")*
- [ ] **Step 3 (Quick Reset — 1 min):** Pause, breathe, and double-check your work against the Worked Example.
- [ ] **Step 4 (Aspire-To-Do Enrichment — Optional):** Spot a real-world edge case where **${topic}** behaves unexpectedly and explain why.

---

## Part IV: Flexible Demonstration Choice Board (Choose ONE Way to Show Mastery — 10 Mins)
*Every choice earns full credit on the same conceptual standard:*
- [ ] **Choice A — Structured Written / Typed Response:** Write or type 3–4 sentences explaining **${topic}** using at least 2 words from the Word Bank.
- [ ] **Choice B — Visual Diagram / Sketch:** Draw and label a 3-step flowchart or visual bar/model showing how **${topic}** works.
- [ ] **Choice C — Oral / Audio Explanation:** Record a 60-second voice note or share a verbal explanation with your teacher/partner.
- [ ] **Choice D — Hands-On / Practical Example:** Demonstrate **${topic}** using classroom manipulatives or a real-world object model.

*(Optional typing/sketch space below — or attach your audio/visual submission)*  
__________________________________________________________________________________________  
__________________________________________________________________________________________

${inclusiveNotes ? `---\n\n## Educator Inclusive Facilitation Notes\n\n${inclusiveNotes}\n` : ''}
---

## [TEACHER ANSWER KEY & PEDAGOGICAL RATIONALE]

### Answer Key — Part II: Guided Matching
- **1 ➔ B** (Primary Input) | **2 ➔ E** (Driving Rule) | **3 ➔ C** (Key Variable) | **4 ➔ D** (Equilibrium/Check) | **5 ➔ A** (Resultant Outcome)

### Answer Key — Part III: Tiered Practice Exemplars
- **Step 1 (Foundational/Core):** Correctly names a relevant starting input and measurable outcome of **${topic}**.
- **Step 2 (Core Analysis):** Accurately predicts directional shift when the key variable increases, citing the underlying ${subject} rule.
- **Step 4 (Enrichment):** Identifies a limiting factor, saturation point, or external constraint altering expected results.

### Part IV Equitable Mastery Rubric (Evaluates Concepts Independently of Format/Handwriting)
- **Exemplary (9–10 Pts):** Clear, accurate explanation of **${topic}** with 2+ valid examples/evidence in the student's chosen format.
- **Proficient (7–8 Pts):** Accurate core explanation with at least 1 clear supporting example.
- **Developing (4–6 Pts):** Partial understanding; benefits from guided vocabulary or worked-example review.
- **Beginning (1–3 Pts):** Needs foundational prerequisite check and 1-on-1 visual walkthrough.
`;
  }
  // Case D: Visual Diagram & System Map
  else if (prompt.includes('[VISUAL LEARNING RESOURCE & DIAGRAM SPECIFICATIONS]')) {
    output = `# ${topic}: Accessible Concept Map & Visual Architecture

> **Discipline:** ${subject} | **Educational Level:** ${level} ${grade}  
> **Visual Palette:** ${theme} (${customPrimary} Primary • ${customSecondary} Secondary)

---

## 1. Visual Flowchart Diagram
\`\`\`mermaid
flowchart LR
    A["1. START: ${topic} Inputs"] -->|"Drives Step-by-Step"| B["2. MECHANISM: Core Rule & Variables"]
    B -->|"Produces"| C["3. OUTCOME: Real-World Impact"]
    C -.->|"Self-Check & Feedback"| A
\`\`\`

---

## 2. Plain-Language & Academic Node Breakdown

### Node 1: Starting Inputs & Foundations
- **Plain-Language Meaning:** What begins **${topic}** before anything changes.
- **Academic Detail:** Initial variables, baseline parameters, and prerequisites in ${subject}.
- **Visual Cue:** Always locate Node 1 first when solving problems.

### Node 2: Step-by-Step Processing Mechanism
- **Plain-Language Meaning:** The action step where inputs transform.
- **Academic Detail:** Governing ${subject} rules, catalysts, or mathematical/logical transformations.
- **Visual Cue:** Follow arrows in order — one step per stage.

### Node 3: Outcomes & Real-World Transfer
- **Plain-Language Meaning:** The visible result you can measure or observe.
- **Academic Detail:** Synthesized outcomes, practical applications, and equilibrium checks.
- **Visual Cue:** Use the feedback arrow to verify if your answer makes sense.

---

## 3. Inclusive Discussion & Self-Check Prompts (Respond Orally, Visually, or in Writing)
1. *Point to Node 1: What happens to Node 3 if the starting input is cut in half?*
2. *Explain Node 2 in one everyday sentence (or act it out with a partner).*
3. *Enrichment Extension: What external factor could interrupt the feedback loop from Node 3 back to Node 1?*
`;
  }
  // Case E: Flashcards, Task Cards & Visual Schedule / Transition Cards
  else if (prompt.includes('[FLASHCARD & TASK CARD DECK SPECIFICATIONS]')) {
    const isVisualSchedule = prompt.includes('Visual Lesson Schedule & Transition Cards');
    if (isVisualSchedule) {
      output = `# ${topic}: Visual Lesson Schedule & Transition Cards

> **Subject:** ${subject} | **Level:** ${level} ${grade} | **Deck:** 8 Predictable Visual Routine & Transition Cards  
> **Visual Palette:** ${theme} (${customPrimary} Accent)

---

- **Card 1 - FRONT:** STEP 1 (5 mins) — Arrival & Visual Preview: ${topic}
- **Card 1 - BACK:** **First:** Look at today's visual roadmap on the board. **Then:** Gather your organizer or device. *Literal Expectation: Quietly read or listen to the 1-sentence Big Idea.*

---

- **Card 2 - FRONT:** STEP 2 (6 mins) — Key Vocabulary & Worked Model
- **Card 2 - BACK:** **Action:** Review the 3 bold key terms and follow the worked example on the screen. *Support Cue: Keep the Reference Card open on your desk — no memorization required.*

---

- **Card 3 - FRONT:** TRANSITION CUE — 2-Minute Countdown to Active Exploration
- **Card 3 - BACK:** **Warning:** In 2 minutes we switch to Active Exploration. **Checklist:** Finish your current line, choose solo/pair/team space, and look up when the calm chime sounds.

---

- **Card 4 - FRONT:** STEP 3 (12 mins) — Focus Sprint 1: Guided Exploration of ${topic}
- **Card 4 - BACK:** **Action:** Follow numbered Steps 1–3 on your guide using visual, hands-on, or written tools. *Self-Check: Check off each box as you complete it.*

---

- **Card 5 - FRONT:** RESET BREAK (2 mins) — Stretch, Breathe & Refocus
- **Card 5 - BACK:** **Action:** Stand and stretch at your desk, sip water, or visit the quiet reset corner for 60 seconds before Sprint 2 begins.

---

- **Card 6 - FRONT:** STEP 4 (12 mins) — Focus Sprint 2: Choice Board Demonstration
- **Card 6 - BACK:** **Choose ONE Mode:** Written/Typed with frames • 60s Oral/Audio • Labeled Diagram • Hands-On Demo. *Finished looks like: 1 clear claim + 2 pieces of evidence.*

---

- **Card 7 - FRONT:** ASPIRE-TO-DO — Optional Enrichment Extension Card
- **Card 7 - BACK:** **Finished Early?** Test an edge-case scenario in ${topic} or create a visual tip card explaining a common misconception to a peer.

---

- **Card 8 - FRONT:** STEP 5 (5 mins) — Closure, Exit Check & Next-Step Preview
- **Card 8 - BACK:** **Action:** Turn in your chosen exit demonstration, pack up calmly, and preview tomorrow's connection in ${subject}.
`;
    } else {
      output = `# ${topic}: Inclusive Classroom Study Flashcard Deck

> **Subject:** ${subject} | **Level:** ${level} ${grade} | **Cards in Deck:** 8 Dual-Coded Cards  
> **Visual Palette:** ${theme} (${customPrimary} Accent)

---

- **Card 1 - FRONT:** ${topic} — Plain-Language Definition
- **Card 1 - BACK:** The core principle in ${subject} explaining how starting inputs move step-by-step into predictable outcomes. *Memory Cue: Start → Rule → Result.*

---

- **Card 2 - FRONT:** Primary Inputs & Starting Conditions
- **Card 2 - BACK:** The baseline elements required before ${topic} begins. *Visual Tip: Always underline or circle inputs first.*

---

- **Card 3 - FRONT:** Step-by-Step Mechanism
- **Card 3 - BACK:** The sequential rule converting inputs into outputs in ${topic}. *Try It: Explain the steps aloud in under 20 seconds.*

---

- **Card 4 - FRONT:** Key Academic Vocabulary
- **Card 4 - BACK:** Essential ${subject} terms describing components and changes in ${topic}, paired with everyday analogies for clear recall.

---

- **Card 5 - FRONT:** Real-World Connection
- **Card 5 - BACK:** A concrete everyday or community example where ${topic} is directly observable. *Choice Prompt: Sketch or name your own example.*

---

- **Card 6 - FRONT:** Common Misconception Alert
- **Card 6 - BACK:** Confusing surface symptoms with the true driving cause in ${topic}. *Check: Ask "What caused what?"*

---

- **Card 7 - FRONT:** Quick Reference Rule / Visual Model
- **Card 7 - BACK:** The governing relationship or formula predicting how shifts in one variable change results in ${topic}.

---

- **Card 8 - FRONT:** Enrichment & Extension Challenge
- **Card 8 - BACK:** Predict what occurs when two constraints shift simultaneously in ${topic}, and justify your reasoning with evidence.
`;
    }
  }
  // Case F: Assessment Instrument & Flexible Multi-Modal Assessment
  else if (prompt.includes('[ASSESSMENT INSTRUMENT & RUBRIC SPECIFICATIONS]')) {
    const isFlexibleChoice = prompt.includes('Flexible Multi-Modal Assessment');
    output = `# ${topic} — ${isFlexibleChoice ? 'Flexible Multi-Modal Assessment & Choice Menu' : 'Inclusive Summative Assessment & Table of Specifications'}

**Subject:** ${subject} | **Level:** ${level} ${grade} | **Total Score:** 40 Points  
**Curriculum Competency:** ${competency}  
**Accessibility Policy:** Untimed / flexible pacing option • Read-Aloud permitted • Multiple ways to demonstrate mastery

---

## I. Table of Specifications (TOS)
| Cognitive Domain (Bloom's Revised) | Item Numbers | Target Percentage | Points |
| :--- | :--- | :--- | :--- |
| **Remembering & Understanding** | Section A (Items 1–3) | 30% | 12 Pts |
| **Applying & Analyzing** | Section B (Items 4–5) | 45% | 18 Pts |
| **Evaluating & Creating** | Section C (Choice Performance Task) | 25% | 10 Pts |
| **Total Assessment Blueprint** | **6 Calibrated Tasks** | **100%** | **40 Pts** |

---

## II. Section A: Clear Low-Writing Selection Items (4 Pts Each)

**1.** **Identify** the statement that accurately defines **${topic}** in ${subject}:
- A) A random event with no guiding rule.
- B) A structured process where starting inputs produce predictable outcomes. **[Correct]**
- C) A collection of unrelated facts that never interact.
- D) An optional detail unrelated to ${subject}.

**2.** **Recognize** what starts or drives **${topic}**:
- A) Baseline inputs and activation conditions. **[Correct]**
- B) Random guesswork ignoring evidence.
- C) Eliminating all starting resources.
- D) Unrelated background noise.

**3.** **Check** which observable marker confirms your model of **${topic}** is accurate:
- A) Severe contradiction between inputs and results.
- B) Consistent balance and repeatable patterns matching ${subject} rules. **[Correct]**
- C) Zero measurable evidence.
- D) Results that change unpredictably under identical conditions.

---

## III. Section B: Scaffolded Application & Visual Analysis (6 Pts Each)
*You may type, handwrite, sketch a labeled diagram, or record an oral answer for Items 4 and 5.*

**4.** **Predict & Explain:** Choose one key variable in **${topic}**. Explain what happens when that variable increases.  
- *Optional Sentence Frame:* *"When [variable] increases, ${topic} will ___ because ___."*

**5.** **Spot & Fix the Misconception:** A peer claims **${topic}** works the exact same way even if all starting inputs are removed. Explain why this claim is inaccurate using 1–2 pieces of evidence.

---

## IV. Section C: Flexible Performance Task — Demonstration Choice Menu (10 Pts)
*Select **ONE** format below to prove your mastery of **${topic}** (all choices share the exact same 10-point rubric):*
- [ ] **Option 1 — Written / Typed Brief:** Write or type a concise Claim-Evidence-Reasoning explanation (speech-to-text permitted).
- [ ] **Option 2 — Oral / Audio Presentation:** Record a 90-second audio/video walkthrough explaining **${topic}** with a real-world example.
- [ ] **Option 3 — Visual Infographic / Diagram:** Draw or digitally build a labeled step-by-step model showing inputs, rules, and outcomes.
- [ ] **Option 4 — Hands-On / Practical Model:** Demonstrate **${topic}** using physical manipulatives or a worked simulation step-by-step.
- **🚀 Optional Enrichment Bonus (+2 Extra Credit):** Analyze one edge-case scenario where **${topic}** encounters a limiting constraint.

---

## V. Complete Teacher Answer Key & Equitable Scoring Rubric
- **Items 1–3:** 1 = B | 2 = A | 3 = B
- **Items 4–5 (6 Pts Each):** 3 Pts for identifying the correct variable/misconception; 3 Pts for clear causal reasoning (evaluated equivalently across written, oral, or visual responses).
- **Section C Equitable Rubric (10 Pts — Scores Conceptual Mastery Separately from Writing Mechanics):**
  - *Exemplary (9–10 Pts):* Thorough, accurate model of **${topic}** with clear inputs, step-by-step reasoning, and authentic real-world evidence.
  - *Proficient (7–8 Pts):* Accurate core explanation with minor gaps in depth.
  - *Developing (4–6 Pts):* Partial concept accuracy; benefits from visual organizer or worked example review.
  - *Beginning (1–3 Pts):* Incomplete or displays foundational misconceptions requiring guided reteach.
`;
  }
  // Generic Fallback Deliverable
  else {
    output = `# ${topic}: Inclusive Instructional Deliverable

**Subject:** ${subject} | **Educational Level:** ${level} ${grade}  
**Curriculum Competency:** ${competency}  
**Visual Palette:** ${theme} (${customPrimary} Primary / ${customSecondary} Secondary)

---

## 1. Plain-Language & Academic Foundation
- **Plain-Language Big Idea:** **${topic}** is a key concept in ${subject} showing how core elements connect step-by-step.
- **Academic Purpose:** Cultivates critical inquiry, multi-modal conceptual clarity, and equitable real-world application for all learners.

---

## 2. Structured Step-by-Step Guide
- [ ] **Step 1 — Foundations:** Review bold key vocabulary and visual starting anchors for **${topic}**.
- [ ] **Step 2 — Guided Exploration:** Trace the step-by-step mechanism using a worked example or visual model.
- [ ] **Step 3 — Flexible Application:** Demonstrate understanding via written/typed summary, oral explanation, visual diagram, or hands-on demo.

${inclusiveNotes ? `---\n\n## 3. Integrated Inclusive Supports & UDL Options\n\n${inclusiveNotes}` : ''}`;
  }

  return {
    output,
    model: model || 'gemini-2.5-flash',
    provider: provider || 'gemini',
    finishReason: 'STOP',
    builtInSynthesis: true
  };
}
