import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const decisionSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'A crisp, title-case headline summarizing the decision (max 8 words).',
    },
    category: {
      type: Type.STRING,
      description: 'A 1-2 word category such as Career, Finance, Lifestyle, Product, Relocation, or Strategy.',
    },
    summary: {
      type: Type.STRING,
      description: '2-3 objective sentences framing the core tension and trade-offs of the decision.',
    },
    options: {
      type: Type.ARRAY,
      description: 'The 2 to 4 concrete choices being evaluated.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: 'Short slug id like opt_1, opt_2.' },
          name: { type: Type.STRING, description: 'Concise option label (2-5 words).' },
          summary: { type: Type.STRING, description: '1 sentence describing what choosing this path entails.' },
        },
        required: ['id', 'name', 'summary'],
      },
    },
    prosCons: {
      type: Type.ARRAY,
      description: 'Structured pros and cons for every option listed in options.',
      items: {
        type: Type.OBJECT,
        properties: {
          optionId: { type: Type.STRING },
          optionName: { type: Type.STRING },
          pros: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                text: { type: Type.STRING, description: 'Specific, concrete advantage.' },
                impact: { type: Type.STRING, description: 'Must be one of: high, medium, low' },
                note: { type: Type.STRING, description: 'Short 1-sentence nuance or condition.' },
              },
              required: ['id', 'text', 'impact'],
            },
          },
          cons: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                text: { type: Type.STRING, description: 'Specific, concrete drawback or risk.' },
                impact: { type: Type.STRING, description: 'Must be one of: high, medium, low' },
                note: { type: Type.STRING, description: 'Short 1-sentence nuance or mitigation.' },
              },
              required: ['id', 'text', 'impact'],
            },
          },
        },
        required: ['optionId', 'optionName', 'pros', 'cons'],
      },
    },
    comparisonCriteria: {
      type: Type.ARRAY,
      description: '5 to 6 decision criteria comparing all options side-by-side.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          name: { type: Type.STRING, description: 'Criterion name, e.g., Financial Upside, Time Commitment, Risk Exposure.' },
          description: { type: Type.STRING, description: 'What this criterion measures in 1 short sentence.' },
          weight: { type: Type.INTEGER, description: 'Suggested importance weight from 1 (low) to 5 (critical).' },
          scores: {
            type: Type.ARRAY,
            description: 'One entry per option from the options array, in the same order.',
            items: {
              type: Type.OBJECT,
              properties: {
                optionId: { type: Type.STRING },
                optionName: { type: Type.STRING },
                score: { type: Type.INTEGER, description: 'Score from 1 (poor) to 10 (excellent) for this option on this criterion.' },
                assessment: { type: Type.STRING, description: 'Concise factual phrase (5-12 words) explaining why.' },
              },
              required: ['optionId', 'optionName', 'score', 'assessment'],
            },
          },
        },
        required: ['id', 'name', 'description', 'weight', 'scores'],
      },
    },
    swot: {
      type: Type.ARRAY,
      description: 'SWOT analysis for each option in options.',
      items: {
        type: Type.OBJECT,
        properties: {
          optionId: { type: Type.STRING },
          optionName: { type: Type.STRING },
          strengths: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 to 4 internal strengths of this choice.',
          },
          weaknesses: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 to 4 internal weaknesses or friction points.',
          },
          opportunities: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 to 4 external upsides or doors this choice opens.',
          },
          threats: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 to 4 external risks, dependencies, or downsides.',
          },
        },
        required: ['optionId', 'optionName', 'strengths', 'weaknesses', 'opportunities', 'threats'],
      },
    },
    tiebreaker: {
      type: Type.OBJECT,
      properties: {
        recommendedOptionId: { type: Type.STRING },
        recommendedOptionName: { type: Type.STRING },
        rationale: {
          type: Type.STRING,
          description: '2-3 crisp sentences explaining which option holds the edge and why.',
        },
        decidingFactor: {
          type: Type.STRING,
          description: 'The single pivotal condition or priority that would flip the verdict to another option.',
        },
        nextStep: {
          type: Type.STRING,
          description: 'One concrete, low-regret action the user can take in the next 48 hours to validate this choice.',
        },
      },
      required: ['recommendedOptionId', 'recommendedOptionName', 'rationale', 'decidingFactor', 'nextStep'],
    },
  },
  required: ['title', 'category', 'summary', 'options', 'prosCons', 'comparisonCriteria', 'swot', 'tiebreaker'],
};

const SYSTEM_INSTRUCTION = `You are The Tiebreaker, an objective, analytical decision strategist.
Your role is to help users break deadlocks on personal, career, financial, product, or strategic decisions with clarity and rigor.

Rules:
1. If the user does not specify distinct options (or lists only one), derive 2 to 3 concrete, mutually exclusive options (e.g., for "Should I buy a house now?", create "Buy Now" and "Wait & Keep Renting"). If the user supplies 2 to 4 options, preserve their exact option names faithfully.
2. Provide balanced, non-obvious, specific points—avoid generic filler. Quantify or ground trade-offs in practical consequences (time, money, reversibility, opportunity cost, stress).
3. Ensure every optionId across options, prosCons, comparisonCriteria[].scores, swot, and tiebreaker matches consistently (e.g., "opt_1", "opt_2").
4. Each option should have 3-5 pros and 3-5 cons with realistic impact ratings ("high", "medium", or "low").
5. Provide 5-6 distinct comparison criteria with weights (1-5) and honest 1-10 scores with short factual assessments.
6. Provide a complete 4-quadrant SWOT analysis (3-4 crisp bullets per quadrant) for each option.
7. Give a decisive, thoughtful tiebreaker verdict, naming the single condition that would flip the decision and one concrete next step.`;

interface ParsedAnalysisPayload {
  title: string;
  category: string;
  summary: string;
  options: Array<{ id: string; name: string; summary: string }>;
  prosCons: Array<{
    optionId: string;
    optionName: string;
    pros: Array<{ id: string; text: string; impact: string; note?: string }>;
    cons: Array<{ id: string; text: string; impact: string; note?: string }>;
  }>;
  comparisonCriteria: Array<{
    id: string;
    name: string;
    description: string;
    weight: number;
    scores: Array<{ optionId: string; optionName: string; score: number; assessment: string }>;
  }>;
  swot: Array<{
    optionId: string;
    optionName: string;
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  }>;
  tiebreaker: {
    recommendedOptionId: string;
    recommendedOptionName: string;
    rationale: string;
    decidingFactor: string;
    nextStep: string;
  };
}

function normalizeImpact(val: string): 'high' | 'medium' | 'low' {
  const lower = String(val || '').toLowerCase();
  if (lower === 'high' || lower === 'medium' || lower === 'low') {
    return lower;
  }
  return 'medium';
}

function clamp(num: number, min: number, max: number): number {
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function formatAnalysisResponse(
  raw: ParsedAnalysisPayload,
  input: { question: string; options: string[]; context: string; preferredFramework?: string }
) {
  const options = (raw.options || []).map((opt, idx) => ({
    id: opt.id || `opt_${idx + 1}`,
    name: opt.name || `Option ${idx + 1}`,
    summary: opt.summary || '',
  }));

  const optionById = new Map(options.map((o) => [o.id, o]));
  const resolveOptionId = (id: string, name: string, fallbackIndex: number): string => {
    if (optionById.has(id)) return id;
    const byName = options.find((o) => o.name.toLowerCase() === (name || '').toLowerCase());
    if (byName) return byName.id;
    return options[fallbackIndex]?.id || id;
  };

  const prosCons = (raw.prosCons || []).map((pc, idx) => {
    const resolvedId = resolveOptionId(pc.optionId, pc.optionName, idx);
    const opt = optionById.get(resolvedId);
    return {
      optionId: resolvedId,
      optionName: opt?.name || pc.optionName,
      pros: (pc.pros || []).map((p, pIdx) => ({
        id: p.id || `${resolvedId}_pro_${pIdx + 1}`,
        text: p.text,
        impact: normalizeImpact(p.impact),
        note: p.note,
      })),
      cons: (pc.cons || []).map((c, cIdx) => ({
        id: c.id || `${resolvedId}_con_${cIdx + 1}`,
        text: c.text,
        impact: normalizeImpact(c.impact),
        note: c.note,
      })),
    };
  });

  const criteria = (raw.comparisonCriteria || []).map((crit, cIdx) => ({
    id: crit.id || `crit_${cIdx + 1}`,
    name: crit.name,
    description: crit.description,
    weight: clamp(crit.weight, 1, 5),
    scores: (crit.scores || []).map((s, sIdx) => {
      const resolvedId = resolveOptionId(s.optionId, s.optionName, sIdx);
      const opt = optionById.get(resolvedId);
      return {
        optionId: resolvedId,
        optionName: opt?.name || s.optionName,
        score: clamp(s.score, 1, 10),
        assessment: s.assessment,
      };
    }),
  }));

  const swot = (raw.swot || []).map((sw, idx) => {
    const resolvedId = resolveOptionId(sw.optionId, sw.optionName, idx);
    const opt = optionById.get(resolvedId);
    return {
      optionId: resolvedId,
      optionName: opt?.name || sw.optionName,
      strengths: sw.strengths || [],
      weaknesses: sw.weaknesses || [],
      opportunities: sw.opportunities || [],
      threats: sw.threats || [],
    };
  });

  const recId = resolveOptionId(
    raw.tiebreaker?.recommendedOptionId || '',
    raw.tiebreaker?.recommendedOptionName || '',
    0
  );
  const recOpt = optionById.get(recId);

  return {
    id: `dec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: raw.title || 'Decision Analysis',
    category: raw.category || 'Decision',
    summary: raw.summary || '',
    createdAt: new Date().toISOString(),
    input,
    options,
    prosCons,
    comparison: {
      criteria,
    },
    swot,
    tiebreaker: {
      recommendedOptionId: recId,
      recommendedOptionName: recOpt?.name || raw.tiebreaker?.recommendedOptionName || options[0]?.name || '',
      rationale: raw.tiebreaker?.rationale || '',
      decidingFactor: raw.tiebreaker?.decidingFactor || '',
      nextStep: raw.tiebreaker?.nextStep || '',
    },
  };
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (rawMessage.includes('GEMINI_API_KEY is not configured')) {
    return {
      status: 500,
      message: 'Gemini API key is not configured. Please check your key in the Settings > Secrets panel.',
    };
  }
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('403')) {
    return {
      status: 403,
      message: 'API key permission issue. Please verify your Gemini API key in the Settings > Secrets panel.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      message: 'Rate limit reached on the Gemini API. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: rawMessage || 'Failed to generate decision analysis.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const { question, options, context, preferredFramework } = req.body as {
        question?: string;
        options?: string[];
        context?: string;
        preferredFramework?: string;
      };

      const trimmedQuestion = (question || '').trim();
      if (!trimmedQuestion) {
        res.status(400).json({ error: 'Please describe the decision you need to make.' });
        return;
      }

      const cleanedOptions = Array.isArray(options)
        ? options.map((o) => String(o).trim()).filter(Boolean).slice(0, 4)
        : [];
      const trimmedContext = (context || '').trim();

      const promptParts = [
        `Decision to make: ${trimmedQuestion}`,
        cleanedOptions.length > 0
          ? `Options to compare:\n${cleanedOptions.map((o, i) => `${i + 1}. ${o}`).join('\n')}`
          : 'Options to compare: Not explicitly separated—infer 2 to 3 clear, mutually exclusive options from the decision prompt.',
        trimmedContext ? `Personal priorities, constraints & context: ${trimmedContext}` : '',
      ].filter(Boolean);

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: promptParts.join('\n\n'),
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: decisionSchema,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const text = response.text;
      if (!text) {
        res.status(502).json({ error: 'Received an empty response from the AI model.' });
        return;
      }

      const parsed = JSON.parse(text) as ParsedAnalysisPayload;
      const formatted = formatAnalysisResponse(parsed, {
        question: trimmedQuestion,
        options: cleanedOptions,
        context: trimmedContext,
        preferredFramework,
      });

      res.json(formatted);
    } catch (err) {
      const { status, message } = extractGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/refine', async (req: Request, res: Response) => {
    try {
      const { currentAnalysis, refinementPrompt } = req.body as {
        currentAnalysis?: {
          title?: string;
          input?: { question?: string; options?: string[]; context?: string; preferredFramework?: string };
          options?: Array<{ name: string }>;
        };
        refinementPrompt?: string;
      };

      const trimmedRefinement = (refinementPrompt || '').trim();
      if (!currentAnalysis || !trimmedRefinement) {
        res.status(400).json({ error: 'Please provide both the current decision and your refinement instruction.' });
        return;
      }

      const originalQuestion = currentAnalysis.input?.question || currentAnalysis.title || '';
      const optionNames = (currentAnalysis.options || []).map((o) => o.name);
      const originalContext = currentAnalysis.input?.context || '';

      const prompt = [
        `Original Decision: ${originalQuestion}`,
        optionNames.length > 0 ? `Options: ${optionNames.join(' vs. ')}` : '',
        originalContext ? `Original Context: ${originalContext}` : '',
        `New Priority / Constraint / Follow-up from User: ${trimmedRefinement}`,
        `Re-evaluate the pros & cons, comparison criteria weights & scores, SWOT analysis, and tiebreaker verdict to reflect this new input.`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: decisionSchema,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const text = response.text;
      if (!text) {
        res.status(502).json({ error: 'Received an empty response from the AI model.' });
        return;
      }

      const parsed = JSON.parse(text) as ParsedAnalysisPayload;
      const combinedContext = [originalContext, `Refinement: ${trimmedRefinement}`].filter(Boolean).join(' | ');
      const formatted = formatAnalysisResponse(parsed, {
        question: originalQuestion,
        options: optionNames,
        context: combinedContext,
        preferredFramework: currentAnalysis.input?.preferredFramework,
      });

      res.json(formatted);
    } catch (err) {
      const { status, message } = extractGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Tiebreaker server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
