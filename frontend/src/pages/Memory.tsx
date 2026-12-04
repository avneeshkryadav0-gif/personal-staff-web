import { Brain, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const fallbackMemories = [
  { id: '1', fact: 'Prefers Thursday afternoons for medical appointments.' },
  { id: '2', fact: 'Never spend more than $15 on food delivery.' },
  { id: '3', fact: 'Always reply to emails from "boss@company.com" within 1 hour.' },
];

export default function Memory() {
  const [memories, setMemories] = useState(fallbackMemories);
  const [newFact, setNewFact] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/api/memories`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setMemories(data);
      })
      .catch(() => {
        // Keep fallback memories
      });
  }, []);

  const addMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFact.trim();
    if (!trimmed) return;

    const optimistic = { id: Date.now().toString(), fact: trimmed };
    setMemories([optimistic, ...memories]);
    setNewFact('');

    try {
      const res = await fetch(`${API_BASE}/api/memories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fact: trimmed }),
      });
      if (!res.ok) throw new Error();
      const saved = await res.json();
      setMemories((prev) => prev.map((m) => (m.id === optimistic.id ? saved : m)));
      toast.success('Preference saved to AI Memory');
    } catch {
      toast.info('Preference added locally');
    }
  };

  const removeMemory = async (id: string) => {
    setMemories(memories.filter((x) => x.id !== id));
    try {
      await fetch(`${API_BASE}/api/memories/${id}`, { method: 'DELETE' });
      toast('Preference removed');
    } catch {
      // Optimistic removal kept
    }
  };

  return (
    <div className="flex-1 bg-[#F8F9FA] text-[#171717] min-h-screen p-8 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[#2563EB]">
            <Brain size={20} />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-[#171717]">AI Memory</h1>
            <p className="text-xs text-[#737373] mt-0.5">
              Persistent preferences injected into every AI task evaluation.
            </p>
          </div>
        </div>

        <form onSubmit={addMemory} className="flex gap-2.5 mb-6">
          <input
            type="text"
            value={newFact}
            onChange={(e) => setNewFact(e.target.value)}
            placeholder="Add a rule (e.g., Always book window seats on flights over 2 hours)..."
            className="flex-1 bg-white border border-[#E5E7EB] rounded-lg px-4 py-2.5 text-sm text-[#171717] placeholder:text-[#737373] focus:outline-none focus:border-[#2563EB]"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <Plus size={16} /> Add Rule
          </button>
        </form>

        <div className="space-y-2.5">
          {memories.map((m) => (
            <div
              key={m.id}
              className="bg-white border border-[#E5E7EB] rounded-xl px-5 py-4 flex items-center justify-between group"
            >
              <p className="text-sm text-[#171717]">{m.fact}</p>
              <button
                type="button"
                onClick={() => removeMemory(m.id)}
                className="text-[#737373] hover:text-[#171717] opacity-0 group-hover:opacity-100 transition-opacity p-1"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}