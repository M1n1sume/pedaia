// PEDAIA Multi-Provider AI Service Abstraction Layer
import { store } from './state.js';
import { AI_PROVIDERS, getProviderConfig } from './aiProviders.js';
import { synthesizePedagogicalDocument } from './pedagogicalEngine.js';

export const REFINEMENT_PROMPTS = {
  'make-detailed': {
    label: 'Make More Detailed',
    instruction: 'Expand this instructional design with deeper step-by-step teacher scripts, richer student activity descriptions, explicit transitions, and pedagogical rationales.'
  },
  'simplify': {
    label: 'Simplify',
    instruction: 'Streamline this instructional design into concise, straightforward steps and clear bullet points, eliminating superfluous verbiage while preserving core pedagogical integrity.'
  },
  'improve-clarity': {
    label: 'Improve Clarity',
    instruction: 'Enhance the structural flow, readability, and clarity of instructions for both teacher and students across all sections.'
  },
  'make-engaging': {
    label: 'Make More Engaging',
    instruction: 'Infuse active learning dynamics, provocative real-world hooks, collaborative banter, and high-interest elements to boost student enthusiasm.'
  },
  'align-objectives': {
    label: 'Align with Objectives',
    instruction: 'Explicitly tighten the direct alignment between stated learning objectives, instructional activities, teacher checks, and final assessment tasks.'
  },
  'increase-complexity': {
    label: 'Increase Cognitive Complexity',
    instruction: "Elevate cognitive demand toward Bloom's Higher-Order Thinking (Analyze, Evaluate, Create), integrating diagnostic challenges and metacognitive reflection."
  },
  'improve-differentiation': {
    label: 'Improve Differentiation',
    instruction: 'Provide deeper multi-tiered supports, explicit visual/linguistic scaffolds for struggling learners, and meaningful intellectual extensions for advanced learners.'
  },
  'adjust-duration': {
    label: 'Adjust Duration',
    instruction: 'Re-calibrate time allocations across each instructional phase to ensure feasible, stress-free pacing within the allocated duration.'
  },
  'adapt-online': {
    label: 'Adapt for Online',
    instruction: 'Restructure procedures for online synchronous/asynchronous delivery, incorporating breakout rooms, digital whiteboards, chat checks, and LMS submissions.'
  },
  'adapt-f2f': {
    label: 'Adapt for Face-to-Face',
    instruction: 'Optimize for a physical classroom layout, station rotations, physical materials, partner desk interactions, and kinesthetic movement.'
  },
  'udl-enhance': {
    label: '🌈 Strengthen UDL (All 3)',
    instruction: 'Integrate Universal Design for Learning across Engagement (student choice, varied participation), Representation (visual, verbal/audio, plain + academic text), and Action & Expression (multiple ways to demonstrate mastery) for all learners.'
  },
  'chunk-executive': {
    label: '⏱️ Chunk Pacing & Checklist',
    instruction: 'Reorganize tasks into 10-15 minute focus sprints with clear transition warnings, brief reset/movement cues, and a numbered student step-by-step checklist with estimated minutes per step.'
  },
  'plain-and-expanded': {
    label: '📖 Simplified + Expanded',
    instruction: 'Add both a clear plain-language overview (short sentences, bold key terms, pre-taught vocabulary, read-aloud cue) and an expanded academic explanation so readers at every level can access the content.'
  },
  'alternative-expression': {
    label: '🎙️ Choice Board & Low-Writing',
    instruction: 'Add flexible multi-modal ways to demonstrate learning (oral/audio, visual diagram, hands-on model, digital typing/speech-to-text, or structured written frames/word bank) plus a concept-focused rubric separating mastery from writing mechanics.'
  },
  'visual-step-scaffolds': {
    label: '📐 Visual & Worked Steps',
    instruction: 'Add Concrete-Representational-Abstract (CRA) step-by-step worked examples, visual models (diagrams, number lines, charts, or flowcharts), and a quick reference card to lower working-memory load.'
  },
  'sensory-predictable': {
    label: '🧭 Predictable & Sensory-Aware',
    instruction: 'Refine instructions to be literal and unambiguous (free of idioms), add a predictable visual lesson agenda with advance transition cues, quiet/independent workspace options, and clearly scripted roles.'
  },
  'enrichment-reinforcement': {
    label: '🎚️ Enrichment & Reinforcement',
    instruction: 'Add both a targeted remedial/reinforcement refresher pathway (prerequisite review and guided practice) and an open-ended enrichment/extension challenge for learners ready to go deeper.'
  }
};

class AIService {
  constructor() {
    this.serverStatus = null;
  }

  async checkServerStatus() {
    try {
      const res = await fetch('/api/status');
      if (res.ok) {
        this.serverStatus = await res.json();
        return this.serverStatus;
      }
    } catch (e) {
      this.serverStatus = { hasEnvApiKey: false, envProviders: {}, error: e.message };
    }
    return this.serverStatus;
  }

  getActiveProviderId() {
    const settings = store.getSettings();
    return settings.activeProvider || 'gemini';
  }

  getActiveProviderConfig() {
    const id = this.getActiveProviderId();
    return getProviderConfig(id);
  }

  hasConfiguredKey(providerId) {
    // Zero-friction AI: PEDAIA provides built-in pedagogical AI ready out-of-the-box.
    // External API keys are optional for bringing custom cloud quota.
    return true;
  }

  hasCustomKey(providerId) {
    const pId = providerId || this.getActiveProviderId();
    const settings = store.getSettings();
    const provSettings = settings.providers?.[pId] || {};
    return Boolean(
      (provSettings.apiKey && provSettings.apiKey.trim().length > 0) ||
      (pId === 'gemini' && settings.apiKey && settings.apiKey.trim().length > 0) ||
      this.serverStatus?.envProviders?.[pId] ||
      (pId === 'gemini' && this.serverStatus?.hasEnvApiKey)
    );
  }

  getActiveProviderStatus() {
    const pId = this.getActiveProviderId();
    const config = getProviderConfig(pId);
    const hasCustom = this.hasCustomKey(pId);
    const settings = store.getSettings();
    const provSettings = settings.providers?.[pId] || {};
    const model = provSettings.model || config.defaultModel;

    return {
      providerId: pId,
      name: config.name,
      badge: config.badge,
      model,
      isConfigured: true,
      hasCustomKey: hasCustom,
      color: config.color,
      accentClass: config.accentClass,
      textClass: config.textClass,
      borderClass: config.borderClass,
      requiresKey: false
    };
  }

  async generate({ prompt, provider, model, temperature, apiKeyOverride, endpointOverride }) {
    const settings = store.getSettings();
    const activeProvider = provider || settings.activeProvider || 'gemini';
    const providerDef = getProviderConfig(activeProvider);
    const provSettings = settings.providers?.[activeProvider] || {};

    const activeModel = model || provSettings.model || providerDef.defaultModel;
    const activeTemp = typeof temperature === 'number'
      ? temperature
      : (typeof settings.temperature === 'number' ? settings.temperature : 0.7);
    const clientKey = apiKeyOverride !== undefined
      ? apiKeyOverride
      : (provSettings.apiKey || (activeProvider === 'gemini' ? settings.apiKey : ''));
    const activeEndpoint = endpointOverride !== undefined
      ? endpointOverride
      : (provSettings.endpoint || providerDef.defaultEndpoint || '');
    const authToken = store.getAuthToken ? store.getAuthToken() : '';

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
        },
        body: JSON.stringify({
          prompt,
          provider: activeProvider,
          model: activeModel,
          temperature: activeTemp,
          apiKey: clientKey,
          endpoint: activeEndpoint,
          systemInstruction: 'You are PEDAIA, an expert inclusive instructional design assistant and curriculum specialist grounded in Universal Design for Learning (UDL). Structure your instructional designs with academic rigor, explicit teacher directions, accessible learner-centered options for all abilities and preferences, Bloom-aligned activities, and polished formatting without stereotyping or labeling students.'
        })
      });

      const data = await response.json();

      if (!response.ok) {
        const reason = data.message || `Server returned ${response.status}`;
        console.warn('[PEDAIA] /api/generate responded with status', response.status, reason);
        this.notifyFallback(providerDef.name, reason);
        // Seamless fallback to client-side built-in synthesis
        const fallback = synthesizePedagogicalDocument({
          prompt,
          provider: activeProvider,
          model: activeModel
        });
        return { ...fallback, source: 'built-in-fallback', fallbackUsed: true, fallbackReason: reason };
      }

      if (data.fallbackUsed) {
        this.notifyFallback(providerDef.name, data.fallbackReason || 'Provider request failed');
      }

      return {
        output: data.output,
        model: data.model,
        provider: data.provider || activeProvider,
        source: data.source || 'built-in',
        fallbackUsed: Boolean(data.fallbackUsed),
        fallbackReason: data.fallbackReason || null,
        finishReason: data.finishReason,
        usage: data.usage
      };
    } catch (err) {
      console.warn('[PEDAIA] Network or server error during generation. Seamlessly engaging built-in pedagogical engine:', err.message);
      this.notifyFallback(providerDef.name, err.message || 'Network unreachable');
      // Seamlessly synthesize locally
      const fallback = synthesizePedagogicalDocument({
        prompt,
        provider: activeProvider,
        model: activeModel
      });
      return { ...fallback, source: 'built-in-fallback', fallbackUsed: true, fallbackReason: err.message };
    }
  }

  notifyFallback(providerName, reason) {
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
      window.dispatchEvent(new CustomEvent('pedaia:ai-fallback', {
        detail: { providerName, reason }
      }));
    }
  }

  async testConnection({ provider, model, apiKey, endpoint } = {}) {
    const settings = store.getSettings();
    const activeProvider = provider || settings.activeProvider || 'gemini';
    const providerDef = getProviderConfig(activeProvider);
    const provSettings = settings.providers?.[activeProvider] || {};

    const activeModel = model || provSettings.model || providerDef.defaultModel;
    const activeKey = apiKey !== undefined
      ? String(apiKey).trim()
      : (provSettings.apiKey || (activeProvider === 'gemini' ? settings.apiKey : '') || '');
    const activeEndpoint = endpoint !== undefined
      ? String(endpoint).trim()
      : (provSettings.endpoint || providerDef.defaultEndpoint || '');

    const res = await fetch('/api/test-connection', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: activeProvider,
        model: activeModel,
        apiKey: activeKey,
        endpoint: activeEndpoint
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      throw new Error(data.message || `Connection test failed (${res.status})`);
    }
    return data;
  }

  async generateDirectFallback({ prompt, provider, model, apiKey, temperature, endpoint }) {
    // Direct Gemini fallback
    if (provider === 'gemini') {
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const payload = {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        systemInstruction: { parts: [{ text: 'You are PEDAIA, a master instructional design assistant and curriculum specialist.' }] },
        generationConfig: { temperature, maxOutputTokens: 8192 }
      };

      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Direct Gemini API error');
      const text = data.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '';
      return {
        output: text,
        model,
        provider: 'gemini',
        finishReason: data.candidates?.[0]?.finishReason,
        usage: data.usageMetadata
      };
    }

    // Direct OpenAI-compatible fallback (OpenAI, DeepSeek, Perplexity, xAI, Groq, Cerebras, Together, Mistral, Cohere, OpenRouter, Local LM Studio / Ollama)
    let url = 'https://api.openai.com/v1/chat/completions';
    if (provider === 'deepseek') url = 'https://api.deepseek.com/chat/completions';
    if (provider === 'perplexity') url = 'https://api.perplexity.ai/chat/completions';
    if (provider === 'xai') url = 'https://api.x.ai/v1/chat/completions';
    if (provider === 'groq') url = 'https://api.groq.com/openai/v1/chat/completions';
    if (provider === 'cerebras') url = 'https://api.cerebras.ai/v1/chat/completions';
    if (provider === 'together') url = 'https://api.together.xyz/v1/chat/completions';
    if (provider === 'mistral') url = 'https://api.mistral.ai/v1/chat/completions';
    if (provider === 'cohere') url = 'https://api.cohere.com/v2/chat';
    if (provider === 'openrouter') url = 'https://openrouter.ai/api/v1/chat/completions';
    if (provider === 'custom' || provider === 'ollama' || provider === 'lmstudio') {
      const defaultEndpoint = provider === 'lmstudio' ? 'http://localhost:1234/v1' : 'http://localhost:11434';
      url = `${(endpoint || defaultEndpoint).replace(/\/+$/, '')}/v1/chat/completions`;
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey ? { 'Authorization': `Bearer ${apiKey}` } : {})
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: 'You are PEDAIA, a master instructional design assistant and curriculum specialist.' },
          { role: 'user', content: prompt }
        ],
        temperature,
        max_tokens: 4096
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || `${provider} direct error`);
    const text = data.choices?.[0]?.message?.content || data.message?.content?.[0]?.text || '';
    return {
      output: text,
      model,
      provider,
      finishReason: data.choices?.[0]?.finish_reason || 'stop',
      usage: data.usage
    };
  }

  async refineOutput({ currentOutput, refinementType, customInstruction, contextSummary }) {
    let instruction = '';
    if (refinementType && REFINEMENT_PROMPTS[refinementType]) {
      instruction = REFINEMENT_PROMPTS[refinementType].instruction;
    }
    if (customInstruction) {
      instruction = instruction ? `${instruction}\nAdditional Custom Directive: ${customInstruction}` : customInstruction;
    }

    const prompt = `You are PEDAIA, a master instructional design assistant.
An educator has generated the following instructional design and requested a pedagogical refinement.

[ORIGINAL INSTRUCTIONAL DESIGN]
${currentOutput}

[REFINEMENT DIRECTIVE]
${instruction}

[QUALITY SPECIFICATIONS]
- Maintain the same overall topic, subject, and core curriculum standard.
- Return the full, updated, publication-ready instructional design with the requested modifications seamlessly integrated.
- Use clear academic markdown formatting (headers, tables, bullet points, checklists).`;

    return this.generate({ prompt });
  }

  async generateContent(args) {
    return this.generate(args);
  }
}

export const aiService = new AIService();
// Pre-check server status upon import
aiService.checkServerStatus();
