import { useState, useEffect } from 'react';
import { X, Sparkles, Loader2, CheckCircle2, ChevronRight, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Task, AIDecompositionResponse } from '../types';
import { cn } from '../lib/utils';

interface TaskModalProps {
  task: Task;
  onClose: () => void;
  onUpdate: (updates: Partial<Task>) => void;
}

export function TaskModal({ task, onClose, onUpdate }: TaskModalProps) {
  const [isDecomposing, setIsDecomposing] = useState(false);
  const [decomposition, setDecomposition] = useState<string[]>(task.decomposition || []);

  const handleDecompose = async () => {
    setIsDecomposing(true);
    try {
      const response = await fetch('/api/ai/decompose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          taskTitle: task.title,
          taskDescription: task.description 
        }),
      });
      const data: AIDecompositionResponse = await response.json();
      setDecomposition(data.steps);
      onUpdate({ decomposition: data.steps });
    } catch (error) {
      console.error(error);
    } finally {
      setIsDecomposing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
      />
      
      <motion.div
        layoutId={task.id}
        className="glass-card w-full max-w-2xl overflow-hidden relative"
      >
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn(
               "w-10 h-10 rounded-xl flex items-center justify-center",
               task.priority === 'high' ? "bg-red-500/10 text-red-500" :
               task.priority === 'medium' ? "bg-orange-500/10 text-orange-500" :
               "bg-blue-500/10 text-blue-500"
            )}>
              <Zap size={20} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white leading-tight">{task.title}</h3>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-mono">ID: {task.id.slice(0, 8)}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-slate-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-8 space-y-8 overflow-y-auto max-h-[70vh] custom-scrollbar">
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Description</h4>
            <p className="text-slate-300 leading-relaxed">{task.description || 'No description provided.'}</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                Intelligence Decomposition
                {decomposition.length > 0 && <span className="text-xs text-primary font-mono lowercase">verified</span>}
              </h4>
              {decomposition.length === 0 && (
                <button
                  onClick={handleDecompose}
                  disabled={isDecomposing}
                  className="text-xs font-bold text-primary flex items-center gap-1.5 hover:underline"
                >
                  {isDecomposing ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                  Invoke Muse decomposition
                </button>
              )}
            </div>

            {isDecomposing ? (
              <div className="glass bg-primary/5 rounded-xl p-8 flex flex-col items-center justify-center gap-4 text-center">
                <Loader2 className="text-primary animate-spin" size={32} />
                <div>
                  <p className="text-white font-bold">Breaking down objective complexity</p>
                  <p className="text-xs text-slate-500">Retrieving atomic execution patterns...</p>
                </div>
              </div>
            ) : decomposition.length > 0 ? (
              <div className="space-y-2">
                {decomposition.map((step, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-start gap-3 p-3 bg-white/5 rounded-lg border border-white/5 hover:border-white/10 transition-colors group"
                  >
                    <div className="w-5 h-5 shrink-0 rounded bg-primary/10 border border-primary/20 flex items-center justify-center text-[10px] font-mono text-primary group-hover:bg-primary/20 transition-colors">
                      {idx + 1}
                    </div>
                    <span className="text-sm text-slate-300 group-hover:text-white transition-colors">{step}</span>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="glass rounded-xl p-6 text-center">
                <p className="text-sm text-slate-500 italic">No decomposition active. Use Muse intelligence to generate micro-steps.</p>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 bg-white/5 border-t border-white/5 flex items-center justify-between">
          <div className="flex gap-2">
             <select 
               value={task.status}
               onChange={(e) => onUpdate({ status: e.target.value as any })}
               className="bg-slate-900 text-xs border border-white/10 rounded px-2 py-1 text-slate-300 focus:outline-none focus:ring-1 focus:ring-primary"
             >
               <option value="todo">Operational Pipeline</option>
               <option value="in-progress">In Execution</option>
               <option value="done">Completed</option>
             </select>
          </div>
          <button onClick={onClose} className="primary-button text-sm h-9 px-6">Close</button>
        </div>
      </motion.div>
    </div>
  );
}
