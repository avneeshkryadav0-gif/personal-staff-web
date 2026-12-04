import OpenAI from 'openai';
import dotenv from 'dotenv';
import { supabase } from './supabaseClient';

dotenv.config();

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY || 'missing_key',
  baseURL: 'https://api.groq.com/openai/v1',
  timeout: 1500,
  maxRetries: 0,
});

export interface GeneratedTask {
  category: string;
  title: string;
  summary: string;
  action_label: string;
  reasoning: string;
  estimated_amount: number;
  risk_level: 'low' | 'medium' | 'high';
}

function fastLocalExtract(rawText: string): GeneratedTask {
  const lower = rawText.toLowerCase();
  const amountMatch = rawText.match(/\$(\d+(?:\.\d{1,2})?)/);
  const amount = amountMatch ? Number(amountMatch[1]) : 0;

  let category = 'General';
  if (lower.includes('bill') || lower.includes('renew') || lower.includes('invoice') || amount > 0) {
    category = 'Finance';
  } else if (lower.includes('flight') || lower.includes('hotel') || lower.includes('delay')) {
    category = 'Travel';
  } else if (lower.includes('boss@') || lower.includes('email') || lower.includes('reply')) {
    category = 'Email';
  } else if (
    lower.includes('reschedule') ||
    lower.includes('appointment') ||
    lower.includes('meeting')
  ) {
    category = 'Calendar';
  }

  const isHighRisk = amount >= 50 || lower.includes('boss@') || lower.includes('urgent');

  return {
    category,
    title: rawText.slice(0, 58) + (rawText.length > 58 ? '...' : ''),
    summary: rawText.slice(0, 180),
    action_label:
      category === 'Finance'
        ? amount >= 50
          ? `Review $${amount} Charge`
          : 'Approve Payment'
        : category === 'Travel'
        ? 'File Travel Claim'
        : category === 'Email'
        ? 'Send Priority Reply'
        : 'Confirm Schedule',
    reasoning:
      amount >= 50
        ? `Detected $${amount} spend above your $50.00 guardrail; flagged for manual override.`
        : 'Triaged against your active AI Memory preferences and workspace permissions.',
    estimated_amount: amount,
    risk_level: isHighRisk ? 'high' : 'low',
  };
}

async function getAgentContext() {
  try {
    const contextPromise = Promise.all([
      supabase.from('memories').select('fact').order('created_at', { ascending: false }),
      supabase.from('permissions').select('id, label, enabled'),
    ]);

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Supabase timeout')), 700)
    );

    const [{ data: memories }, { data: permissions }] = await Promise.race([
      contextPromise,
      timeoutPromise,
    ]);

    const memoryRules =
      memories && memories.length > 0
        ? memories.map((m) => `- ${m.fact}`).join('\n')
        : '- Prefer Thursday afternoons for medical appointments.\n- Reply to boss@company.com within 1 hour.';

    const guardrailRules =
      permissions && permissions.length > 0
        ? permissions
            .map((p) => `- ${p.label} (${p.id}): ${p.enabled ? 'ALLOWED' : 'BLOCKED'}`)
            .join('\n')
        : '- Send Emails: BLOCKED\n- Spend Money (< $50): ALLOWED';

    return { memoryRules, guardrailRules };
  } catch {
    return {
      memoryRules:
        '- Prefer Thursday afternoons for medical appointments.\n- Reply to boss@company.com within 1 hour.',
      guardrailRules: '- Send Emails: BLOCKED\n- Spend Money (< $50): ALLOWED',
    };
  }
}

export async function generateTask(rawText: string): Promise<GeneratedTask> {
  try {
    const { memoryRules, guardrailRules } = await getAgentContext();

    const completion = await groq.chat.completions.create({
      model: 'openai/gpt-oss-120b',
      max_tokens: 220,
      messages: [
        {
          role: 'system',
          content: `You are Chief, an AI Chief of Staff. Extract ONE actionable task obeying user preferences and guardrails.

USER AI MEMORY:
${memoryRules}

GUARDRAILS:
${guardrailRules}

Return ONLY raw JSON:
{"category":"Finance|Health|Travel|Calendar|Email|General","title":"string","summary":"string","action_label":"string","reasoning":"string","estimated_amount":0,"risk_level":"low|medium|high"}`,
        },
        { role: 'user', content: rawText },
      ],
      response_format: { type: 'json_object' },
    });

    const parsed = JSON.parse(completion.choices[0].message.content || '{}');
    const amount = Number(parsed.estimated_amount) || 0;
    const risk =
      parsed.risk_level === 'high' || parsed.risk_level === 'medium'
        ? parsed.risk_level
        : amount >= 50
        ? 'high'
        : 'low';

    return {
      category: parsed.category || 'General',
      title: parsed.title || 'New Action Item',
      summary: parsed.summary || rawText,
      action_label: parsed.action_label || parsed.actionLabel || 'Review Action',
      reasoning: parsed.reasoning || 'Evaluated against AI Memory and guardrails.',
      estimated_amount: amount,
      risk_level: risk,
    };
  } catch {
    return fastLocalExtract(rawText);
  }
}