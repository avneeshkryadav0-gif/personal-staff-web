import { motion } from 'framer-motion';
import { Check, X, Pencil, Clock, HelpCircle, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import type { Task } from '../types/task';

interface ActionCardProps extends Task {
  onApprove: () => void;
  onEdit: () => void;
  onDismiss: () => void;
}

export default function ActionCard({
  category,
  title,
  summary,
  actionLabel,
  timeAgo,
  status = 'pending',
  reasoning,
  estimatedAmount = 0,
  riskLevel = 'low',
  onApprove,
  onEdit,
  onDismiss,
}: ActionCardProps) {
  const [showReasoning, setShowReasoning] = useState(false);
  const requiresGuardrailCheck = riskLevel === 'high' || estimatedAmount >= 50;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.16 }}
      className="bg-white border border-[#E5E7EB] rounded-xl p-6 hover:border-[#171717]/25 transition-colors"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-md bg-[#F8F9FA] border border-[#E5E7EB] text-[#171717] text-xs font-medium">
            {category}
          </span>
          {estimatedAmount > 0 && (
            <span className="px-2.5 py-0.5 rounded-md bg-[#F8F9FA] border border-[#E5E7EB] text-[#171717] text-xs font-medium tabular-nums">
              ${estimatedAmount.toFixed(2)}
            </span>
          )}
          {requiresGuardrailCheck && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
              <ShieldAlert size={12} /> Guardrail Review
            </span>
          )}
          <span className="text-xs text-[#737373] flex items-center gap-1 tabular-nums">
            <Clock size={12} /> {timeAgo}
          </span>
          {status !== 'pending' && (
            <span className="px-2 py-0.5 rounded-md bg-[#2563EB]/8 text-[#2563EB] text-xs font-medium capitalize">
              {status}
            </span>
          )}
        </div>

        {reasoning && (
          <button
            type="button"
            onClick={() => setShowReasoning(!showReasoning)}
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md border transition-colors ${
              showReasoning
                ? 'bg-[#2563EB]/8 border-[#2563EB]/30 text-[#2563EB]'
                : 'bg-[#F8F9FA] border-[#E5E7EB] text-[#737373] hover:text-[#171717]'
            }`}
          >
            <HelpCircle size={13} />
            Why this?
          </button>
        )}
      </div>

      {showReasoning && reasoning && (
        <div className="mb-4 p-3.5 bg-[#F8F9FA] border border-[#E5E7EB] rounded-lg text-xs text-[#171717] leading-relaxed">
          <span className="font-semibold text-[#2563EB]">AI Reasoning: </span>
          <span className="text-[#737373]">{reasoning}</span>
        </div>
      )}

      <h3 className="text-base font-semibold text-[#171717] tracking-tight mb-1.5">{title}</h3>
      <p className="text-sm text-[#737373] leading-relaxed mb-5">{summary}</p>

      <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[#E5E7EB]">
        <button
          type="button"
          onClick={onApprove}
          className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors"
        >
          <Check size={15} /> {actionLabel}
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="px-3.5 py-2 rounded-lg text-sm font-medium text-[#171717] bg-white border border-[#E5E7EB] hover:bg-[#F8F9FA] inline-flex items-center gap-1.5 transition-colors"
        >
          <Pencil size={14} /> Edit
        </button>
        <button
          type="button"
          onClick={onDismiss}
          className="ml-auto px-3.5 py-2 rounded-lg text-sm font-medium text-[#737373] hover:text-[#171717] hover:bg-[#F8F9FA] inline-flex items-center gap-1.5 transition-colors"
        >
          <X size={15} /> Dismiss
        </button>
      </div>
    </motion.div>
  );
}