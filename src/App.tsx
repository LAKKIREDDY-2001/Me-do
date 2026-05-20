import { useState, useEffect } from 'react';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import { 
  collection, 
  onSnapshot, 
  query, 
  where, 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  serverTimestamp,
  orderBy
} from 'firebase/firestore';
import { Rocket, Box, Cpu, Shield, Sparkles, LogIn, ChevronRight, Activity, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { auth, db } from './lib/firebase';
import { Layout } from './components/Layout';
import { ProjectArchitect } from './components/ProjectArchitect';
import { KanbanBoard } from './components/KanbanBoard';
import { TaskModal } from './components/TaskModal';
import { Project, Task, AIStrategyResponse, TaskStatus } from './types';
import { handleFirestoreError, OperationType } from './lib/firestoreUtils';

function LandingPage({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-12">
      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative"
      >
        <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full animate-pulse" />
        <div className="relative glass w-32 h-32 rounded-3xl flex items-center justify-center border-primary/30 shadow-[0_0_50px_-12px_rgba(99,102,241,0.5)]">
          <Rocket className="text-primary" size={64} />
        </div>
      </motion.div>

      <div className="space-y-4 max-w-2xl px-4">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-6xl font-display font-bold text-white tracking-tight leading-tight"
        >
          MeDo Muse <br />
          <span className="bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient">
            AI Creative Strategist
          </span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-xl text-slate-400"
        >
          Transform high-level vision into atomic project execution architectures using Gemini and real-time operational pipelines.
        </motion.p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <button onClick={onLogin} className="primary-button px-10 h-16 text-lg gap-3">
          <LogIn size={24} />
          Initialize Session
        </button>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full pt-12">
        {[
          { icon: Cpu, label: "Neural Roadmaps", desc: "AI-governed strategy generation" },
          { icon: Box, label: "Operational Pipeline", desc: "Real-time task synchronization" },
          { icon: Shield, label: "Secure Operations", desc: "Data-hardened strategic isolation" }
        ].map((item, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + (i * 0.1) }}
            className="glass-card p-6 flex flex-col items-center gap-3 text-center"
          >
            <item.icon className="text-primary/70" size={32} />
            <h3 className="font-display font-bold text-white">{item.label}</h3>
            <p className="text-sm text-slate-500">{item.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsLoadingAuth(false);
      if (u) {
        // Sync user profile to Firestore
        const userRef = doc(db, 'users', u.uid);
        setDoc(userRef, {
          uid: u.uid,
          email: u.email,
          displayName: u.displayName,
          photoURL: u.photoURL,
          createdAt: serverTimestamp()
        }, { merge: true });
      }
    });
  }, []);

  useEffect(() => {
    if (!user) return;

    const projectsQuery = query(
      collection(db, 'projects'),
      where('ownerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(projectsQuery, (snapshot) => {
      setProjects(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Project)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'projects'));
  }, [user]);

  useEffect(() => {
    if (!user || !selectedProjectId) {
      setTasks([]);
      return;
    }

    const tasksQuery = query(
      collection(db, 'projects', selectedProjectId, 'tasks'),
      orderBy('order', 'asc')
    );

    return onSnapshot(tasksQuery, (snapshot) => {
      setTasks(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Task)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, `projects/${selectedProjectId}/tasks`));
  }, [user, selectedProjectId]);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      if (error.code === 'auth/popup-blocked') {
        alert('Please allow popups to sign in with Google.');
      }
      console.error(error);
    }
  };

  const handleCreateProject = async (data: AIStrategyResponse) => {
    if (!user) return;
    
    try {
      const projectRef = await addDoc(collection(db, 'projects'), {
        ownerId: user.uid,
        title: data.title,
        goal: data.strategy, // Goal input was strategist input, using partial of strategy for display
        strategy: data.strategy,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      // Create tasks
      for (let i = 0; i < data.tasks.length; i++) {
        const t = data.tasks[i];
        await addDoc(collection(db, 'projects', projectRef.id, 'tasks'), {
          projectId: projectRef.id,
          title: t.title,
          description: t.description,
          status: 'todo',
          priority: t.priority,
          order: i,
          decomposition: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }

      setSelectedProjectId(projectRef.id);
      setActiveTab('dashboard');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'projects');
    }
  };

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    if (!selectedProjectId) return;
    try {
      const taskRef = doc(db, 'projects', selectedProjectId, 'tasks', taskId);
      await updateDoc(taskRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `projects/${selectedProjectId}/tasks/${taskId}`);
    }
  };

  if (isLoadingAuth) {
    return (
      <div className="h-screen bg-slate-950 flex flex-col items-center justify-center gap-4">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
          <Box className="text-primary" size={48} />
        </motion.div>
        <p className="text-slate-500 font-mono text-sm animate-pulse">Initializing strategic environment...</p>
      </div>
    );
  }

  if (!user) return <LandingPage onLogin={handleLogin} />;

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} user={user}>
      {activeTab === 'dashboard' && (
        <div className="space-y-12">
          {selectedProjectId ? (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <button 
                    onClick={() => setSelectedProjectId(null)}
                    className="text-xs text-primary hover:underline mb-2 flex items-center gap-1"
                  >
                     Back to Operations
                  </button>
                  <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                    {projects.find(p => p.id === selectedProjectId)?.title}
                    <span className="px-2 py-0.5 rounded-full bg-green-500/10 text-green-500 text-[10px] font-bold uppercase border border-green-500/20">Active</span>
                  </h1>
                </div>
                <div className="flex items-center gap-4">
                   <div className="text-right">
                     <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">System Integrity</p>
                     <p className="text-sm font-bold text-white">94.2% Nominal</p>
                   </div>
                   <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-primary bg-primary/10">
                     <Activity size={20} />
                   </div>
                </div>
              </div>

              <KanbanBoard 
                tasks={tasks} 
                onTaskClick={setSelectedTask} 
                onAddTask={(status) => {
                  // handle manual add if needed
                }} 
              />
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-4xl font-bold text-white tracking-tight">Operation Center</h1>
                  <p className="text-slate-400">Select an objective to monitor velocity and pipeline execution.</p>
                </div>
                <button onClick={() => setActiveTab('architect')} className="primary-button gap-2">
                  <Rocket size={18} />
                  New Project
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((p) => (
                  <motion.div
                    key={p.id}
                    whileHover={{ y: -5 }}
                    onClick={() => setSelectedProjectId(p.id)}
                    className="glass-card p-6 cursor-pointer border-white/5 hover:border-primary/30 group"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2 bg-white/5 rounded-lg border border-white/10">
                        <Box size={20} className="text-slate-400 group-hover:text-primary transition-colors" />
                      </div>
                      <ChevronRight size={18} className="text-slate-600 group-hover:text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">{p.title}</h3>
                    <p className="text-sm text-slate-500 line-clamp-2 mb-6">{p.goal}</p>
                    
                    <div className="pt-4 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-slate-500">
                      <span>SYNC: ENABLED</span>
                      <span>{new Date(p.createdAt).toLocaleDateString()}</span>
                    </div>
                  </motion.div>
                ))}
                
                <button 
                  onClick={() => setActiveTab('architect')}
                  className="glass-card p-6 flex flex-col items-center justify-center gap-4 border-dashed border-white/10 hover:border-primary/30 group"
                >
                  <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-600 group-hover:text-primary group-hover:scale-110 transition-all">
                    <PlusIcon size={24} />
                  </div>
                  <span className="text-sm font-bold text-slate-500 group-hover:text-white">Initialize New Objective</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'architect' && (
        <ProjectArchitect onGenerate={handleCreateProject} />
      )}

      {activeTab === 'research' && (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
          <BookOpen size={64} className="text-slate-800" />
          <h2 className="text-2xl font-bold text-white">Advanced Research Node</h2>
          <p className="text-slate-500 max-w-sm">Strategic knowledge base integration pending Muse update. Integration with Google Scholar and Patent databases incoming.</p>
        </div>
      )}

      <AnimatePresence>
        {selectedTask && (
          <TaskModal 
            task={selectedTask} 
            onClose={() => setSelectedTask(null)} 
            onUpdate={(updates) => handleUpdateTask(selectedTask.id, updates)} 
          />
        )}
      </AnimatePresence>
    </Layout>
  );
}

function PlusIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  );
}
