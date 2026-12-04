export interface Task {
  id: string;
  category: string;
  title: string;
  summary: string;
  actionLabel: string;
  reasoning?: string;
  estimatedAmount?: number;
  riskLevel?: 'low' | 'medium' | 'high';
  status?: string;
  timeAgo: string;
  created_at?: string;
}