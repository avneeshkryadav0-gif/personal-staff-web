import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Loader2, ShieldAlert } from 'lucide-react';
import { useState, useEffect } from 'react';
import type { Task } from '../types/task';

interface ActionModalProps {
  task: Task | null;
  mode?: 'approve' | 'edit';
  guardrailReasons?: string[];
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (updated?: { title: string; summary: string; actionLabel: string }) => void;
}

export default function ActionModal({
  task,
  mode = 'approve',
  guardrailReasons = [],
  isOpen,
  onClose,
  onConfirm,
}: ActionModalProps) {
  const [title, setTitle] = useState('');
  const [actionLabel, setActionLabel] = useState('');
  const [draft, setDraft] = useState('');
  const [overrideInput, setOverrideInput] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setActionLabel(task.actionLabel);
      setOverrideInput('');
      setDraft(
        `Hi,\n\nRegarding "${task.title}":\n\n${task.summary}\n\nPlease proceed with: ${task.actionLabel}.\n\nThank you.`
      );
    }
  }, [task]);

  if (!task) return null;

  const isLockedByGuardrail = mode === 'approve' && guardrailReasons.length > 0;
  const isOverrideValid = !isLockedByGuardrail || overrideInput.trim().toUpperCase() === 'CONFIRM';

  const handleSubmit = () => {
    if (!isOverrideValid) return;
    setSending(true);
    setTimeout(() => {
      setSending(false);
      if (mode === 'edit') {
        onConfirm({ title, summary: draft, actionLabel });
      } else {
        onConfirm();
      }
    }, 450);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#E5E7EB] rounded-xl w-full max-w-2xl overflow-hidden shadow-sm"
          >
            <div className="flex justify-between items-center px-6 py-4 border-b border-[#E5E7EB]">
              <div>
                <h3 className="text-base font-semibold text-[#171717]">
                  {mode === 'edit' ? 'Edit Action Details' : 'Human-in-the-Loop Approval'}
                </h3>
                <p className="text-xs text-[#737373] mt-0.5">
                  {mode === 'edit'
                    ? 'Modify the extracted task before execution.'
                    : 'Review the prepared payload before Chief executes this action.'}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-[#F8F9FA] rounded-lg text-[#737373] hover:text-[#171717] transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {isLockedByGuardrail && (
                <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                    <ShieldAlert size={15} /> Guardrail Policy Triggered
                  </div>
                  <ul className="text-xs text-amber-800 space-y-1 list-disc pl-4">
                    {guardrailReasons.map((reason, idx) => (
                      <li key={idx}>{reason}</li>
                    ))}
                  </ul>
                  <div>
                    <label className="block text-[11px] font-medium text-amber-900 mb-1">
                      Type <span className="font-mono font-bold">CONFIRM</span> to authorize manual override:
                    </label>
                    <input
                      type="text"
                      value={overrideInput}
                      onChange={(e) => setOverrideInput(e.target.value)}
                      placeholder="CONFIRM"
                      className="w-full bg-white border border-amber-300 rounded-lg px-3 py-1.5 text-xs text-[#171717] focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </div>
              )}

              {mode === 'edit' ? (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[#171717] mb-1.5">
                      Task Title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full bg-white border border-[#E5E7EB] rounded-lg px-3.5 py-2 text-sm text-[#171717] focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#171717] mb-1.5">
                      Action Button Label
                    </label>
                    <input
                      type="text"
                      value={actionLabel}
                      onChange={(e) => setActionLabel(e.target.value)}
                      className="w-full bg-white border border-[#E5E7EB] rounded-lg px-3.5 py-2 text-sm text-[#171717] focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </>
              ) : (
                <div className="bg-[#F8F9FA] rounded-lg p-4 border border-[#E5E7EB]">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#737373] mb-1">
                    Context Summary · {task.category}
                    {task.estimatedAmount ? ` · $${task.estimatedAmount.toFixed(2)}` : ''}
                  </div>
                  <p className="text-sm text-[#171717] leading-relaxed">{task.summary}</p>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#171717] mb-1.5">
                  {mode === 'edit' ? 'Summary / Notes' : 'Drafted Execution Payload'}
                </label>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="w-full bg-white border border-[#E5E7EB] rounded-lg p-3.5 text-sm text-[#171717] focus:outline-none focus:border-[#2563EB] h-32 resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 px-6 py-4 border-t border-[#E5E7EB] bg-[#F8F9FA]">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-sm font-medium text-[#737373] hover:text-[#171717] hover:bg-white border border-transparent hover:border-[#E5E7EB] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={sending || !isOverrideValid}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white inline-flex items-center gap-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                {sending
                  ? 'Processing...'
                  : mode === 'edit'
                  ? 'Save Changes'
                  : isLockedByGuardrail
                  ? 'Override & Execute'
                  : 'Approve & Execute'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}