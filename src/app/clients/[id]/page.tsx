"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { 
  ChevronLeft, Layout, CheckCircle2, Clock, 
  AlertCircle, Edit2, Plus, ExternalLink,
  Target, Info, FileText, User, Trash2,
  Calendar as CalendarIcon, Briefcase, History,
  RefreshCw, MessageSquare, ShieldAlert,
  ArrowRight, Layers, X, UserPlus, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { format } from "date-fns";

interface TaskPhase {
  id: string;
  name: string;
  executorId: string;
  dueDate: string;
}

interface Task {
  id: number;
  title: string;
  status: string;
  dueDate: string;
  assignedTo: string;
  priority?: string;
  description?: string;
  phases?: TaskPhase[];
}

interface Client {
  id: number;
  name: string;
  squad: string;
  healthScore: string;
  stats: { total: number; completed: number; delayed: number; };
  pendingTasks: Task[];
  isArchived?: boolean;
}

export default function ClientDashboard() {
  const params = useParams();
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [collaborators, setCollaborators] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estado para nova tarefa com FOCO EM FIDELIDADE EKYTE
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    date: format(new Date(), "yyyy-MM-dd"),
    executorId: "",
    description: "",
    priority: "2", // 1=Baixa, 2=Média, 3=Alta
    phases: [] as TaskPhase[]
  });

  const loadData = async () => {
    try {
      const [portRes, squadRes] = await Promise.all([
        fetch('/api/portfolio'),
        fetch('/api/squads')
      ]);
      const data = await portRes.json();
      const squadData = await squadRes.json();
      
      const foundClient = data.portfolio.find((p: any) => String(p.id) === params.id);
      setClient(foundClient);
      setCollaborators(squadData.collaborators || []);
      setLoading(false);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [params.id]);

  const addPhase = () => {
    const newPhase: TaskPhase = {
      id: Math.random().toString(36).substr(2, 9),
      name: "",
      executorId: newTask.executorId, // Herda o executor principal por padrão
      dueDate: newTask.date
    };
    setNewTask({ ...newTask, phases: [...newTask.phases, newPhase] });
  };

  const removePhase = (id: string) => {
    setNewTask({ ...newTask, phases: newTask.phases.filter(p => p.id !== id) });
  };

  const updatePhase = (id: string, fields: Partial<TaskPhase>) => {
    setNewTask({
      ...newTask,
      phases: newTask.phases.map(p => p.id === id ? { ...p, ...fields } : p)
    });
  };

  const loadStandardWorkflow = () => {
    const today = format(new Date(), "yyyy-MM-dd");
    const standardPhases = [
      { id: '1', name: "Roteiro / Briefing", executorId: newTask.executorId, dueDate: today },
      { id: '2', name: "Produção / Gravação", executorId: newTask.executorId, dueDate: today },
      { id: '3', name: "Edição B-Roll / Finalização", executorId: newTask.executorId, dueDate: today },
      { id: '4', name: "Aprovação Cliente", executorId: "", dueDate: today }
    ];
    setNewTask({ ...newTask, phases: standardPhases });
  };

  const handleUpdateClientStatus = async (fields: any) => {
    await fetch('/api/clients/status', {
      method: 'POST',
      body: JSON.stringify({ clientId: params.id, ...fields })
    });
    loadData();
  };

  const handleUpdateTask = async (taskId: number, fields: any) => {
    await fetch('/api/tasks/update', {
      method: 'POST',
      body: JSON.stringify({ taskId, ...fields })
    });
    loadData();
  };

  const handleCreateTask = async () => {
    if (!newTask.title) return;
    try {
      const res = await fetch('/api/tasks/create', {
        method: 'POST',
        body: JSON.stringify({ 
          workspaceId: params.id, 
          title: newTask.title, 
          dueDate: newTask.date,
          executorId: newTask.executorId,
          description: newTask.description,
          priority: newTask.priority,
          phases: newTask.phases
        })
      });
      if (!res.ok) throw new Error();
      setNewTask({ title: "", date: format(new Date(), "yyyy-MM-dd"), executorId: "", description: "", priority: "2", phases: [] });
      setIsAddingTask(false);
      loadData();
    } catch (err) {
      alert("Erro ao sincronizar com Ekyte. Verifique o console para detalhes.");
    }
  };

  if (loading) return <div className="h-screen bg-background flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary" /></div>;
  if (!client) return <div className="h-screen bg-background flex items-center justify-center text-white">Cliente não encontrado.</div>;

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans">
      <Navbar />

      <div className="bg-[#050505]/80 backdrop-blur-xl border-b border-white/5 px-8 py-6 shadow-2xl sticky top-0 z-40">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-6">
           <div className="flex items-center gap-5">
              <Button variant="ghost" onClick={() => router.back()} className="h-11 w-11 rounded-xl border border-white/5 hover:bg-white/5">
                <ChevronLeft size={20} />
              </Button>
              <div className="space-y-0.5">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-black uppercase tracking-tighter text-white leading-none">{client.name}</h2>
                  <Badge className="bg-primary/10 text-primary border-primary/20 font-black text-[9px] px-2 py-0">ID: #{client.id}</Badge>
                </div>
                <div className="flex items-center gap-4 text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  <span className="flex items-center gap-1.5"><Layout size={12} className="text-primary" /> {client.squad}</span>
                  <span className="text-white/5">|</span>
                  <a 
                    href={`https://app.ekyte.com/#/tasks/list?workspaceId=${client.id}&actualSelectSort=10&groupBy=800&limited=1&period=3&situation=10&textKey=100`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-primary hover:underline font-black"
                  >
                    <ExternalLink size={10} /> Link Ekyte Fidedigno
                  </a>
                </div>
              </div>
           </div>

           <div className="flex items-center gap-3">
               <Button 
                onClick={() => router.push(`/clients/${client.id}/calendar`)}
                className="h-11 px-6 bg-secondary/20 hover:bg-secondary/40 border border-white/5 text-[10px] font-black uppercase tracking-widest gap-2 rounded-xl"
              >
                <CalendarIcon size={16} /> Calendário
              </Button>
               <Button 
                onClick={() => window.open(`https://v4-aprovacao.vercel.app/?workspaceId=${client.id}`, '_blank')}
                className="h-11 px-6 bg-secondary/20 hover:bg-secondary/40 border border-white/5 text-[10px] font-black uppercase tracking-widest gap-2 rounded-xl"
              >
                <ExternalLink size={16} /> Aprovações
              </Button>
              <Button 
                onClick={() => handleUpdateClientStatus({ isArchived: !client.isArchived })}
                variant="outline" 
                className="h-11 px-6 border-white/10 hover:border-red-500/50 hover:bg-red-500/10 text-[10px] font-black uppercase tracking-widest gap-2 rounded-xl"
              >
                {client.isArchived ? <RefreshCw size={16} /> : <Trash2 size={16} />}
                {client.isArchived ? "Reativar" : "Arquivar"}
              </Button>
           </div>
        </div>
      </div>

      <main className="max-w-[1400px] mx-auto p-8 space-y-10 pb-32 w-full">
        
        {/* DASHBOARD SAÚDE */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="bg-card/40 p-8 rounded-[2rem] border border-white/5 space-y-6 shadow-xl group">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Health Score</h3>
              <div className="flex items-center gap-5">
                <div className={`w-14 h-14 rounded-2xl border-2 border-white/5 flex items-center justify-center ${client.healthScore === 'healthy' ? 'bg-green-500' : client.healthScore === 'attention' ? 'bg-yellow-500' : 'bg-red-500'}`}>
                  <CheckCircle2 size={24} className="text-white" />
                </div>
                <div>
                  <span className="text-2xl font-black uppercase text-white tracking-tighter block">
                    {client.healthScore === 'healthy' ? 'Saudável' : client.healthScore === 'attention' ? 'Atenção' : 'Risco'}
                  </span>
                  <div className="flex gap-1.5 mt-2">
                    {['healthy', 'attention', 'risk'].map(score => (
                      <button 
                        key={score}
                        onClick={() => handleUpdateClientStatus({ healthScore: score })}
                        className={`w-3 h-3 rounded-full border border-white/10 ${client.healthScore === score ? (score === 'healthy' ? 'bg-green-500' : score === 'attention' ? 'bg-yellow-500' : 'bg-red-500') : 'bg-white/5'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
           </div>

           <div className="bg-card/40 p-8 rounded-[2rem] border border-white/5 flex flex-col justify-between shadow-xl">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Volume</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                   <span className="text-3xl font-black text-white">{Math.round((client.stats.completed / client.stats.total) * 100) || 0}%</span>
                   <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{client.stats.completed}/{client.stats.total} pautas</span>
                </div>
                <Progress value={(client.stats.completed / client.stats.total) * 100 || 0} className="h-2 bg-white/5" />
              </div>
           </div>

           <div className="bg-card/40 p-8 rounded-[2rem] border border-white/5 flex flex-col justify-between shadow-xl">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Atrasos</h3>
              <div className="flex items-center gap-4">
                <div className="text-5xl font-black text-red-500">{client.stats.delayed}</div>
                <div className="space-y-0.5">
                   <span className="text-sm font-black uppercase text-white tracking-tighter">Pautas em Atraso</span>
                </div>
              </div>
           </div>
        </div>

        {/* GESTÃO DE TAREFAS */}
        <div className="space-y-6">
           <div className="flex items-center justify-between pb-4 border-b border-white/5">
              <div className="flex items-center gap-3">
                 <div className="bg-primary/20 p-2 rounded-xl text-primary"><Briefcase size={16} /></div>
                 <h3 className="text-xl font-black uppercase tracking-tighter text-white">Gestão de Produção (Sync Ekyte)</h3>
              </div>
              <Dialog open={isAddingTask} onOpenChange={setIsAddingTask}>
                <DialogTrigger asChild>
                   <Button className="h-10 px-6 bg-primary text-primary-foreground font-black uppercase text-[10px] tracking-widest rounded-xl gap-2 shadow-lg hover:scale-105 transition-transform">
                    <Plus size={18} /> Criar Pauta com Fluxo
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-[#0a0a0a] border-white/10 sm:max-w-3xl font-sans p-8 overflow-y-auto max-h-[90vh]">
                  <DialogHeader className="mb-8">
                    <DialogTitle className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3">
                       <Zap className="text-primary" /> Nova Pauta: Fluxo de Trabalho
                    </DialogTitle>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Replicando modelo operacional fidedigno ao Ekyte</p>
                  </DialogHeader>
                  
                  <div className="space-y-10">
                    {/* INFORMAÇÕES GERAIS */}
                    <div className="space-y-6">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                             <label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2"><FileText size={12} /> Título da Pauta</label>
                             <Input placeholder="EX: ROTEIRO FACELESS - ENERGIA SOLAR" value={newTask.title} onChange={(e) => setNewTask({...newTask, title: e.target.value})} className="bg-background/50 border-white/10 h-12 rounded-xl font-black uppercase text-sm" />
                          </div>
                          <div className="space-y-2">
                             <label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2"><CalendarIcon size={12} /> Data de Postagem Final</label>
                             <Input type="date" value={newTask.date} onChange={(e) => setNewTask({...newTask, date: e.target.value})} className="bg-background/50 border-white/10 h-12 rounded-xl font-bold" />
                          </div>
                       </div>

                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                             <label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2"><User size={12} /> Executor Geral / Coordenador</label>
                             <select value={newTask.executorId} onChange={(e) => setNewTask({...newTask, executorId: e.target.value})} className="w-full h-12 bg-background/50 border border-white/10 rounded-xl px-4 text-[10px] font-black uppercase text-white outline-none">
                                <option value="">Selecione...</option>
                                {collaborators.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                             </select>
                          </div>
                          <div className="space-y-2">
                             <label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2"><ShieldAlert size={12} /> Prioridade da Tarefa</label>
                             <div className="flex gap-2">
                                {[
                                  { id: '1', label: 'Baixa', color: 'bg-zinc-500' },
                                  { id: '2', label: 'Média', color: 'bg-yellow-500' },
                                  { id: '3', label: 'Alta', color: 'bg-red-500' }
                                ].map(p => (
                                  <button 
                                    key={p.id} 
                                    onClick={() => setNewTask({...newTask, priority: p.id})}
                                    className={`flex-1 h-12 rounded-xl border text-[9px] font-black uppercase tracking-widest transition-all ${newTask.priority === p.id ? `border-white/20 ${p.color} text-white` : 'border-white/5 bg-secondary/10 text-muted-foreground hover:bg-secondary/20'}`}
                                  >
                                    {p.label}
                                  </button>
                                ))}
                             </div>
                          </div>
                       </div>

                       <div className="space-y-2">
                          <label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2"><MessageSquare size={12} /> Briefing Operacional</label>
                          <Textarea placeholder="Descreva os detalhes da pauta, referências e roteiro..." value={newTask.description} onChange={(e) => setNewTask({...newTask, description: e.target.value})} className="bg-background/50 border-white/10 min-h-[100px] rounded-xl text-xs" />
                       </div>
                    </div>

                    {/* FLUXO DE TRABALHO (FASES) */}
                    <div className="space-y-6 pt-6 border-t border-white/5">
                       <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                             <h4 className="text-sm font-black uppercase text-white tracking-tight flex items-center gap-2"><Layers size={16} className="text-primary" /> Fluxo de Trabalho (Etapas)</h4>
                             <p className="text-[9px] font-bold text-muted-foreground uppercase">Configure os responsáveis e datas para cada etapa</p>
                          </div>
                          <div className="flex gap-2">
                             <Button variant="outline" onClick={loadStandardWorkflow} className="h-9 px-4 text-[9px] font-black uppercase gap-2 border-primary/20 text-primary hover:bg-primary/5 rounded-lg">
                                <Zap size={12} /> Padrão V4
                             </Button>
                             <Button variant="ghost" onClick={addPhase} className="h-9 px-4 text-[9px] font-black uppercase gap-2 hover:bg-white/5 border border-white/5 rounded-lg">
                                <Plus size={12} /> Nova Etapa
                             </Button>
                          </div>
                       </div>

                       <div className="space-y-3">
                          {newTask.phases.map((phase, index) => (
                            <div key={phase.id} className="p-5 bg-secondary/5 border border-white/5 rounded-2xl relative group/phase hover:bg-secondary/10 transition-all">
                               <button onClick={() => removePhase(phase.id)} className="absolute top-3 right-3 opacity-0 group-hover/phase:opacity-100 transition-opacity text-red-500 hover:scale-110">
                                  <X size={16} />
                               </button>
                               <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                                  <div className="md:col-span-5 space-y-1.5">
                                     <label className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">Nome da Etapa</label>
                                     <Input placeholder="EX: Roteiro, Edição..." value={phase.name} onChange={(e) => updatePhase(phase.id, { name: e.target.value })} className="h-10 text-[11px] font-bold bg-background/50 border-white/5 rounded-lg" />
                                  </div>
                                  <div className="md:col-span-4 space-y-1.5">
                                     <label className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">Responsável</label>
                                     <select value={phase.executorId} onChange={(e) => updatePhase(phase.id, { executorId: e.target.value })} className="w-full h-10 bg-background/50 border border-white/5 rounded-lg px-3 text-[10px] font-black uppercase text-white outline-none">
                                        <option value="">Selecione...</option>
                                        {collaborators.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                     </select>
                                  </div>
                                  <div className="md:col-span-3 space-y-1.5">
                                     <label className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">Prazo</label>
                                     <Input type="date" value={phase.dueDate} onChange={(e) => updatePhase(phase.id, { dueDate: e.target.value })} className="h-10 text-[11px] font-bold bg-background/50 border-white/5 rounded-lg" />
                                  </div>
                               </div>
                            </div>
                          ))}
                          {newTask.phases.length === 0 && (
                            <div className="py-12 border border-dashed border-white/10 rounded-2xl text-center space-y-3">
                               <Layers size={32} className="mx-auto text-white/10" />
                               <p className="text-[10px] font-bold text-muted-foreground uppercase italic tracking-widest">Nenhum fluxo de etapas definido.</p>
                               <Button variant="link" onClick={loadStandardWorkflow} className="text-[9px] font-black uppercase text-primary">Carregar Fluxo Padrão V4</Button>
                            </div>
                          )}
                       </div>
                    </div>

                    <Button onClick={handleCreateTask} className="w-full h-20 bg-primary text-primary-foreground font-black uppercase tracking-[0.2em] rounded-[1.5rem] mt-6 shadow-2xl shadow-primary/30 hover:scale-[1.01] active:scale-[0.99] transition-all">
                       Sincronizar Fluxo com Ekyte
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
           </div>

           <div className="bg-card/20 rounded-[2rem] border border-white/5 overflow-hidden shadow-xl">
              <div className="grid grid-cols-[1fr_150px_150px_100px] gap-4 px-8 py-4 border-b border-white/5 bg-secondary/5 text-[9px] font-black text-muted-foreground uppercase tracking-widest">
                 <span>Descrição da Pauta</span>
                 <span className="text-center">Responsável</span>
                 <span className="text-center">Prazo Final</span>
                 <span className="text-right">Status</span>
              </div>
              
              <div className="divide-y divide-white/5">
                 {client.pendingTasks.map(task => (
                   <div key={task.id} className="grid grid-cols-[1fr_150px_150px_100px] gap-4 px-8 py-6 items-center hover:bg-white/5 transition-all group">
                      <div className="flex flex-col gap-1">
                         <div className="flex items-center gap-2">
                           <span className="text-[13px] font-black text-white group-hover:text-primary transition-colors uppercase truncate">{task.title}</span>
                           <div className={`w-1.5 h-1.5 rounded-full ${task.priority === '3' ? 'bg-red-500' : task.priority === '1' ? 'bg-zinc-500' : 'bg-yellow-500'}`} />
                         </div>
                         <div className="flex gap-1 overflow-x-auto no-scrollbar">
                            {task.phases?.map((p, i) => (
                               <Badge key={i} variant="outline" className="text-[7px] px-1 py-0 border-white/5 bg-white/5 opacity-60 whitespace-nowrap">{p.name}</Badge>
                            ))}
                         </div>
                      </div>

                      <div className="flex justify-center">
                         <Avatar className="h-6 w-6 border border-white/10"><AvatarFallback className="bg-secondary text-[8px] font-black">{task.assignedTo.substring(0,2).toUpperCase()}</AvatarFallback></Avatar>
                      </div>

                      <div className="text-center text-[10px] font-black text-white/60 uppercase">{task.dueDate}</div>

                      <div className="text-right flex items-center justify-end gap-3">
                          <Badge variant="outline" className="text-[8px] font-black uppercase px-2 py-0.5 border-white/10">{task.status}</Badge>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => window.open(`https://app.ekyte.com/#/tasks/list?workspaceId=${client.id}&textKey=100&situation=10&actualSelectSort=10`, '_blank')}
                            className="h-8 w-8 text-muted-foreground hover:text-primary transition-all opacity-0 group-hover:opacity-100"
                          >
                             <ExternalLink size={14} />
                          </Button>
                       </div>
                   </div>
                 ))}
              </div>
           </div>
        </div>

      </main>
    </div>
  );
}
