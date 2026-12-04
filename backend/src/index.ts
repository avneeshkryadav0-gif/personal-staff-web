import dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response } from 'express';
import cors from 'cors';
import { generateTask } from './services/aiService';
import { supabase } from './services/supabaseClient';

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json());

function serializeTask(row: any) {
  return {
    ...row,
    actionLabel: row.action_label || row.actionLabel || 'Approve Action',
    estimatedAmount: Number(row.estimated_amount ?? row.estimatedAmount ?? 0),
    riskLevel: row.risk_level || row.riskLevel || 'low',
  };
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 1. GET tasks (supports ?status=all|pending|completed and ?category=Finance|Travel|...)
app.get('/api/tasks', async (req: Request, res: Response) => {
  const status = (req.query.status as string) || 'pending';
  const category = req.query.category as string | undefined;

  let query = supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });

  if (status !== 'all') {
    query = query.eq('status', status);
  }
  if (category && category.toLowerCase() !== 'all') {
    query = query.ilike('category', category);
  }

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json((data || []).map(serializeTask));
});

// 2. POST new AI task
app.post('/api/process', async (req: Request, res: Response) => {
  try {
    const { rawText } = req.body;
    if (!rawText || typeof rawText !== 'string') {
      return res.status(400).json({ error: 'rawText is required' });
    }

    const newTask = await generateTask(rawText);

    const { data, error } = await supabase
      .from('tasks')
      .insert([{ ...newTask, status: 'pending' }])
      .select()
      .single();

    if (error) throw error;
    res.json(serializeTask(data));
  } catch (error: any) {
    console.error('Error in /api/process:', error);
    res.status(500).json({ error: error?.message || 'AI processing failed' });
  }
});

// 3. PATCH task
app.patch('/api/tasks/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, title, summary, actionLabel } = req.body;

  const updates: Record<string, any> = {};
  if (status) updates.status = status;
  if (title) updates.title = title;
  if (summary) updates.summary = summary;
  if (actionLabel) updates.action_label = actionLabel;

  const { data, error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(serializeTask(data));
});

// 4. AI Memory endpoints
app.get('/api/memories', async (_req: Request, res: Response) => {
  const { data, error } = await supabase
    .from('memories')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/memories', async (req: Request, res: Response) => {
  const { fact } = req.body;
  if (!fact || typeof fact !== 'string') {
    return res.status(400).json({ error: 'fact is required' });
  }

  const { data, error } = await supabase
    .from('memories')
    .insert([{ fact: fact.trim() }])
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.delete('/api/memories/:id', async (req: Request, res: Response) => {
  const { error } = await supabase.from('memories').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// 5. Permissions endpoints
app.get('/api/permissions', async (_req: Request, res: Response) => {
  const { data, error } = await supabase
    .from('permissions')
    .select('*')
    .order('id', { ascending: true });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data || []);
});

app.patch('/api/permissions/:id', async (req: Request, res: Response) => {
  const { enabled } = req.body;
  const { data, error } = await supabase
    .from('permissions')
    .update({ enabled: Boolean(enabled), updated_at: new Date().toISOString() })
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// 6. Live Analytics summary
app.get('/api/analytics', async (_req: Request, res: Response) => {
  const { data, error } = await supabase
    .from('tasks')
    .select('status, category, estimated_amount, created_at');
  if (error) return res.status(500).json({ error: error.message });

  const allTasks = data || [];
  const completed = allTasks.filter((t) => t.status === 'completed').length;
  const pending = allTasks.filter((t) => t.status === 'pending').length;

  res.json({
    completedCount: completed,
    pendingCount: pending,
    moneySaved: Number((142.5 + completed * 18).toFixed(2)),
    hoursSaved: Number((12.5 + completed * 0.5).toFixed(1)),
  });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});