import { useState } from 'react';
import { Sparkles, Loader2, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { AIStrategyResponse } from '../types';
import Markdown from 'react-markdown';

interface ProjectArchitectProps {
  onGenerate: (data: AIStrategyResponse) => void;
}

export function ProjectArchitect({ onGenerate }: ProjectArchitectProps) {
  const [goal, setGoal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AIStrategyResponse | null>(null);

  const handleGenerate = async () => {
    if (!goal.trim()) return;
    setIsLoading(true);
    try {
      const response = await fetch('/api/ai/architect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal }),
      });
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (result) {
      onGenerate(result);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold text-white">Initialize Objective</h1>
        <p className="text-slate-400 text-lg">Define your high-level goal and let the Muse architect your strategy.</p>
      </div>

      {!result ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-8 max-w-3xl"
        >
          <div className="space-y-6">
            <div className="relative">
              <textarea
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g., Build a decentralized solar sharing platform for rural communities..."
                className="input-field h-40 resize-none pt-4"
              />
              <div className="absolute top-4 right-4 pointer-events-none">
                <Sparkles className="text-primary/50" size={24} />
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isLoading || !goal.trim()}
              className="primary-button w-full h-14 text-lg gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 size={24} className="animate-spin" />
                  Orchestrating...
                </>
              ) : (
                <>
                  <Sparkles size={24} />
                  Generate Roadmap
                </>
              )}
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          <div className="lg:col-span-2 space-y-8">
            <div className="glass-card p-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
                Strategic Intelligence
              </div>
              <h2 className="text-3xl font-bold text-white tracking-tight">{result.title}</h2>
              <div className="markdown-body">
                <Markdown>{result.strategy}</Markdown>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-bold text-white px-2 flex items-center gap-2">
                Actionable Pipeline
                <span className="text-xs font-normal text-slate-500 uppercase tracking-widest">{result.tasks.length} Phases</span>
              </h3>
              <div className="space-y-3">
                {result.tasks.map((task, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="glass-card p-4 flex items-start gap-4 hover:border-primary/30 group"
                  >
                    <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xs font-mono text-slate-500 group-hover:text-primary transition-colors">
                      {idx + 1}
                    </div>
                    <div className="flex-1">
                      <h4 className="text-white font-bold mb-1">{task.title}</h4>
                      <p className="text-sm text-slate-400">{task.description}</p>
                    </div>
                    <div className={cn(
                      "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                      task.priority === 'high' ? "bg-red-500/10 text-red-500 border border-red-500/20" :
                      task.priority === 'medium' ? "bg-orange-500/10 text-orange-500 border border-orange-500/20" :
                      "bg-blue-500/10 text-blue-500 border border-blue-500/20"
                    )}>
                      {task.priority}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass-card p-6 border-primary/20 bg-primary/5">
              <h3 className="text-lg font-bold text-white mb-4">Architecture Finalization</h3>
              <p className="text-sm text-slate-400 mb-6">Deploy this roadmap to your operational dashboard to begin execution tracking.</p>
              
              <button onClick={handleApply} className="primary-button w-full gap-2">
                Deploy Roadmap
                <ArrowRight size={18} />
              </button>
              
              <button onClick={() => setResult(null)} className="secondary-button w-full mt-3">
                Reset Objective
              </button>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">System Insights</h3>
              <ul className="space-y-3">
                {[
                  "Complexity: Moderate",
                  "Estimated Phases: 5",
                  "AI Accuracy: 98.4%",
                  "Risk Level: Low"
                ].map((insight, i) => (
                  <li key={i} className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 size={14} className="text-green-500" />
                    {insight}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
