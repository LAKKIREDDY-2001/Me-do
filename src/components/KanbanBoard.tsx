import { useState } from 'react';
import { MoreHorizontal, Plus, Clock, MessageSquare, AlertCircle, ChevronDown } from 'lucide-react';
import { motion, Reorder } from 'motion/react';
import { cn } from '../lib/utils';
import { Task, TaskStatus } from '../types';

interface KanbanColumnProps {
  title: string;
  status: TaskStatus;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onAddTask: (status: TaskStatus) => void;
}

function KanbanColumn({ title, status, tasks, onTaskClick, onAddTask }: KanbanColumnProps) {
  return (
    <div className="flex flex-col gap-4 w-80 shrink-0">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest">{title}</h3>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-white/5 text-slate-500 border border-white/10">
            {tasks.length}
          </span>
        </div>
        <button onClick={() => onAddTask(status)} className="p-1 hover:bg-white/5 rounded transition-colors text-slate-500 hover:text-white">
          <Plus size={16} />
        </button>
      </div>

      <div className="flex-1 space-y-3 min-h-[200px]">
        {tasks.map((task) => (
          <motion.div
            key={task.id}
            layoutId={task.id}
            onClick={() => onTaskClick(task)}
            className="glass-card p-4 cursor-pointer hover:border-primary/50 group bg-slate-900/50"
          >
            <div className="flex items-start justify-between mb-2">
              <div className={cn(
                "px-2 py-0.5 rounded text-[8px] font-bold uppercase",
                task.priority === 'high' ? "bg-red-500/10 text-red-500" :
                task.priority === 'medium' ? "bg-orange-500/10 text-orange-500" :
                "bg-blue-500/10 text-blue-500"
              )}>
                {task.priority}
              </div>
              <button className="text-slate-600 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreHorizontal size={14} />
              </button>
            </div>
            
            <h4 className="text-sm font-bold text-white mb-2 line-clamp-2">{task.title}</h4>
            
            <div className="flex items-center gap-3 text-[10px] text-slate-500">
              <div className="flex items-center gap-1">
                <Clock size={10} />
                {new Date(task.createdAt).toLocaleDateString()}
              </div>
              {task.decomposition && task.decomposition.length > 0 && (
                <div className="flex items-center gap-1 text-primary">
                  <AlertCircle size={10} />
                  Intelligence Active
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

interface KanbanBoardProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onAddTask: (status: TaskStatus) => void;
}

export function KanbanBoard({ tasks, onTaskClick, onAddTask }: KanbanBoardProps) {
  const columns: { title: string; status: TaskStatus }[] = [
    { title: 'Operational Pipeline', status: 'todo' },
    { title: 'In Execution', status: 'in-progress' },
    { title: 'Completed Objectives', status: 'done' },
  ];

  return (
    <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
      {columns.map((col) => (
        <KanbanColumn
          key={col.status}
          title={col.title}
          status={col.status}
          tasks={tasks.filter((t) => t.status === col.status)}
          onTaskClick={onTaskClick}
          onAddTask={onAddTask}
        />
      ))}
    </div>
  );
}
