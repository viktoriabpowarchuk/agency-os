"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Plus, Users, Layout, ArrowRight, CheckCircle2, Clock, 
  AlertCircle, Edit2, X, UserPlus, MoreHorizontal,
  ExternalLink, Calendar, User as UserIcon, Briefcase, Archive, Check, MousePointer2, Trash2, Circle,
  Filter, ShieldAlert, Settings2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";

// --- Tipagens ---
type SquadView = "overview" | "kanban";

interface Task {
  id: number;
  title: string;
  status: string;
  priority?: string;
  clientName: string;
  assignedTo?: string;
  isOverdue?: boolean;
  dueDate?: string;
}

interface ClientSummary {
  id: number;
  name: string;
  healthScore: string;
  isArchived?: boolean;
  squad: string;
  stats: { total: number; delayed: number; completed: number; };
  dailyTasks?: Task[];
  pendingTasks?: Task[];
}

interface Squad {
  id: string;
  name: string;
  members: string[];
  clients: ClientSummary[];
  tasks: Task[];
}

export default function SquadsManagement() {
  const router = useRouter();
  const [view, setView] = useState<SquadView>("overview");
  const [squads, setSquads] = useState<Squad[]>([]);
  const [activeSquad, setActiveSquad] = useState<Squad | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [allCollaborators, setAllCollaborators] = useState<any[]>([]);

  // Estado para Edição de Squad
  const [editingSquad, setEditingSquad] = useState<Squad | null>(null);
  const [tempMembers, setTempMembers] = useState<string[]>([]);

  const loadData = async () => {
    try {
      const [dbRes, portRes] = await Promise.all([
        fetch('/api/squads'),
        fetch('/api/portfolio')
      ]);
      const db = await dbRes.json();
      const port = await portRes.json();
      
      setAllCollaborators(db?.collaborators || []);
      const portfolio = port?.portfolio || [];
      
      const definedSquads = (db?.squads || []).map((s: any) => {
        const squadClients = portfolio.filter((c: any) => 
          c.squad === s.name && 
          !c.isArchived && 
          c.healthScore !== 'churn'
        );
        return {
          ...s,
          clients: squadClients,
          tasks: squadClients.flatMap((c: any) => c.dailyTasks || [])
        };
      });

      const orphanClients = portfolio.filter((c: any) => 
        !c.isArchived && 
        c.healthScore !== 'churn' &&
        !definedSquads.some((s: any) => s.name === c.squad)
      );

      if (orphanClients.length > 0) {
        definedSquads.push({
          id: "orphans",
          name: "AGUARDANDO SQUAD / NOVOS",
          members: ["Pendentes"],
          clients: orphanClients,
          tasks: orphanClients.flatMap((c: any) => c.dailyTasks || [])
        });
      }
      
      setSquads(definedSquads);
      setLoading(false);
    } catch (e) {
      console.error("Erro ao carregar squads:", e);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateSquadMembers = async () => {
    if (!editingSquad) return;
    await fetch('/api/squads', {
      method: 'POST',
      body: JSON.stringify({ squadId: editingSquad.id, members: tempMembers })
    });
    setEditingSquad(null);
    loadData();
  };

  const handleArchiveClient = async (clientId: number) => {
    await fetch('/api/clients/status', {
      method: 'POST',
      body: JSON.stringify({ clientId, isArchived: true })
    });
    loadData();
  };

  const handleDropClient = async (squadName: string, e: React.DragEvent) => {
    const clientId = e.dataTransfer.getData("clientId");
    if (!clientId) return;
    await fetch('/api/clients/squad', {
      method: 'POST',
      body: JSON.stringify({ clientId: parseInt(clientId), squadName })
    });
    loadData();
  };

  if (loading) return <div className="h-screen bg-background flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary" /></div>;

  return (
    <div className="flex flex-col min-h-screen bg-background font-sans text-foreground overflow-x-hidden">
      <Navbar />

      <div className="bg-card border-b border-white/5 px-8 py-6 flex items-center justify-between shadow-2xl z-20 sticky top-0">
        <div className="flex items-center gap-4">
          <Users size={24} className="text-primary" />
          <h2 className="text-2xl font-black uppercase tracking-tighter">
            {view === "overview" ? "Gestão de Squads" : `Kanban | ${activeSquad?.name}`}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <OnboardingDialog allCollaborators={allCollaborators} />
          {view === "kanban" && (
            <Button variant="ghost" onClick={() => setView("overview")} className="text-[10px] font-bold uppercase tracking-widest gap-2">
              <Layout size={14} /> Voltar ao Painel
            </Button>
          )}
        </div>
      </div>

      <main className="flex-1">
        {view === "overview" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 min-h-[calc(100vh-100px)]">
            {squads.map((squad, idx) => (
              <div 
                key={squad.id} 
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDropClient(squad.name, e)}
                className={`flex flex-col border-white/5 transition-all duration-500 ${idx % 2 === 0 ? 'md:border-r' : ''} ${squad.id === 'orphans' ? 'bg-primary/5 shadow-inner' : ''}`}
              >
                {/* Cabeçalho do Squad */}
                <div className={`p-8 border-b border-white/5 flex items-center justify-between ${squad.id === 'orphans' ? 'bg-primary/10' : 'bg-secondary/5'}`}>
                   <div className="flex items-center gap-3">
                      <h3 className="text-2xl font-black uppercase tracking-tighter text-white">{squad.name}</h3>
                      <div className="flex -space-x-2 ml-4">
                        {squad.id !== 'orphans' && squad.members.map(m => (
                          <Avatar key={m} className="border-2 border-background h-8 w-8 ring-1 ring-white/5" title={m}>
                            <AvatarFallback className="bg-secondary text-[10px] font-bold">{m.substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                        ))}
                      </div>
                      {squad.id !== 'orphans' && (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => { setEditingSquad(squad); setTempMembers(squad.members); }}
                          className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors ml-2"
                        >
                          <Settings2 size={16} />
                        </Button>
                      )}
                   </div>
                   {squad.id !== 'orphans' && (
                     <Button variant="outline" size="sm" onClick={() => { setActiveSquad(squad); setView("kanban"); }} className="h-10 text-[10px] font-black uppercase tracking-widest border-white/10 gap-2 px-6">
                        Ver Kanban <ArrowRight size={14} />
                      </Button>
                   )}
                </div>

                {/* Conteúdo do Squad */}
                <div className="p-8 space-y-12">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                       <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Clientes Vinculados ({squad.clients?.length || 0})</h4>
                    </div>
                    
                    <div className="grid gap-4">
                      {(squad.clients || []).map(client => (
                        <div key={client.id} className="group bg-card/40 backdrop-blur-sm border border-white/5 p-6 rounded-[2.2rem] transition-all duration-500 hover:border-primary/40 hover:bg-card/60 hover:shadow-xl relative overflow-hidden">
                          
                          <div className="flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-5">
                              <div className={`w-3.5 h-3.5 rounded-full shadow-[0_0_15px] ${client.healthScore === 'risk' ? 'bg-red-500 shadow-red-500/40' : client.healthScore === 'attention' ? 'bg-yellow-500 shadow-yellow-500/40' : 'bg-green-500 shadow-green-500/40'}`} />
                              <div className="flex flex-col">
                                <span className="text-xl font-black uppercase tracking-tighter text-white leading-none">{client.name}</span>
                                <span className="text-[9px] font-bold text-muted-foreground uppercase mt-2">Health Score: {client.healthScore}</span>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-4">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => router.push(`/clients/${client.id}`)}
                                className="h-10 text-[9px] font-black uppercase tracking-widest border-white/10 gap-2 px-4 rounded-xl hover:bg-primary hover:text-primary-foreground transition-all"
                              >
                                Dash Completo <ArrowRight size={12} />
                              </Button>
                              
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleArchiveClient(client.id)} 
                                className="h-10 w-10 text-muted-foreground hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"
                              >
                                <Archive size={18} />
                              </Button>
                            </div>
                          </div>
                          
                          <div draggable onDragStart={(e) => { e.dataTransfer.setData("clientId", client.id.toString()); e.dataTransfer.effectAllowed = "move"; }} className="absolute inset-0 cursor-move" />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pautas Operacionais */}
                  {squad.id !== 'orphans' && (
                    <div className="space-y-6">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Pautas Operacionais ({squad.tasks?.length || 0})</h4>
                      <div className="space-y-4 pb-32">
                        {(squad.tasks || []).map(task => (
                          <div key={task.id} className="p-6 rounded-[1.8rem] border border-white/5 bg-card/20 hover:border-primary/40 transition-all cursor-pointer group" onClick={() => router.push(`/clients/${task.id - 100}`)}>
                            <div className="flex justify-between items-start mb-4">
                              <Badge variant="outline" className="text-[10px] font-black uppercase tracking-[0.2em] border-white/10 px-4 py-1.5 bg-secondary/10 text-white/70">{task.clientName}</Badge>
                              <div className="flex items-center gap-3">
                                <span className="text-[11px] font-black text-muted-foreground uppercase">{task.assignedTo}</span>
                                <StatusIcon status={task.status} />
                              </div>
                            </div>
                            <h4 className="font-black text-[15px] uppercase tracking-tight text-white/90 group-hover:text-primary transition-colors leading-snug">{task.title}</h4>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <KanbanBoard squad={activeSquad!} onSelectTask={(t) => router.push(`/clients/${t.id - 100}`)} />
        )}
      </main>

      {/* DIALOG DE EDIÇÃO DE MEMBROS */}
      <Dialog open={!!editingSquad} onOpenChange={(open) => !open && setEditingSquad(null)}>
        <DialogContent className="bg-card border-white/10 sm:max-w-md font-sans">
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase tracking-tighter">Editar Membros: {editingSquad?.name}</DialogTitle>
          </DialogHeader>
          <div className="py-6 space-y-4">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Selecione os colaboradores deste squad:</p>
            <div className="grid grid-cols-2 gap-4 max-h-[300px] overflow-y-auto pr-2">
              {allCollaborators.map(collab => (
                <div key={collab.id} className="flex items-center space-x-3 bg-secondary/10 p-3 rounded-xl border border-white/5 hover:border-primary/30 transition-colors">
                  <Checkbox 
                    id={`collab-${collab.id}`} 
                    checked={tempMembers.includes(collab.name)}
                    onCheckedChange={(checked) => {
                      if (checked) setTempMembers([...tempMembers, collab.name]);
                      else setTempMembers(tempMembers.filter(m => m !== collab.name));
                    }}
                  />
                  <label htmlFor={`collab-${collab.id}`} className="text-xs font-bold uppercase tracking-tight cursor-pointer">{collab.name}</label>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditingSquad(null)} className="text-[10px] font-black uppercase tracking-widest">Cancelar</Button>
            <Button onClick={handleUpdateSquadMembers} className="bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest px-8">Salvar Alterações</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <TaskDetailsSheet task={selectedTask} onClose={() => setSelectedTask(null)} />
    </div>
  );
}

// --- Sub-componentes ---

function OnboardingDialog({ allCollaborators }: any) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="text-[10px] font-bold uppercase tracking-widest gap-2 h-10 border-white/10 px-6"><UserPlus size={14} /> Banco de Talentos</Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-white/10 sm:max-w-md font-sans">
        <DialogHeader><DialogTitle className="text-lg font-black uppercase tracking-tight">Colaboradores da Operação</DialogTitle></DialogHeader>
        <div className="py-6 space-y-6">
           <div className="flex flex-wrap gap-2">
              {allCollaborators?.map((c: any) => <Badge key={c.id || c} variant="secondary" className="text-[10px] font-bold py-2 px-4 uppercase tracking-wider">{c.name || c}</Badge>)}
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function StatusIcon({ status }: { status: string }) {
  const s = status.toLowerCase();
  if (s === 'doing' || s === 'fazendo' || s === 'em andamento') return <Clock size={16} className="text-yellow-500 animate-pulse" />;
  if (s === 'done' || s === 'concluido' || s === 'concluído') return <CheckCircle2 size={16} className="text-green-500" />;
  return <AlertCircle size={16} className="text-muted-foreground opacity-50" />;
}

function TaskDetailsSheet({ task, onClose }: any) {
  if (!task) return null;
  return (
    <Sheet open={!!task} onOpenChange={onClose}>
      <SheetContent className="bg-[#0a0a0a] border-white/5 sm:max-w-lg font-sans">
        <div className="space-y-10 pt-10">
          <SheetHeader className="space-y-6">
            <Badge className="bg-primary text-primary-foreground font-black text-[10px] uppercase px-5 py-1.5 w-fit rounded-full">#{task.id}</Badge>
            <SheetTitle className="text-4xl font-black uppercase tracking-tighter leading-tight text-white">{task.title}</SheetTitle>
          </SheetHeader>
          <div className="space-y-6">
            <div className="bg-card/40 p-8 rounded-[2.5rem] border border-white/5">
              <p className="text-[11px] font-black text-primary uppercase tracking-widest mb-3">Cliente Solicitante</p>
              <p className="text-2xl font-black uppercase text-white tracking-tighter">{task.clientName}</p>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function KanbanBoard({ squad, onSelectTask }: { squad: Squad, onSelectTask: (t: Task) => void }) {
  const columns = [
    { id: 'backlog', label: 'Backlog' }, 
    { id: 'doing', label: 'Em Produção' }, 
    { id: 'review', label: 'Em Aprovação' }, 
    { id: 'done', label: 'Concluído' }
  ];
  
  return (
    <div className="h-full bg-[#050505] p-10 flex gap-8 overflow-x-auto min-h-[calc(100vh-100px)]">
      {columns.map(col => {
        const colTasks = (squad.tasks || []).filter(t => t.status?.toLowerCase().includes(col.id.toLowerCase()) || (col.id === 'doing' && t.status?.toLowerCase().includes('andamento')));
        return (
          <div key={col.id} className="min-w-[380px] flex flex-col gap-8">
            <div className="flex items-center justify-between px-6 bg-card/20 py-4 rounded-2xl border border-white/5">
              <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-muted-foreground">{col.label}</h3>
              <Badge variant="secondary" className="bg-primary/10 text-primary font-black px-3">{colTasks.length}</Badge>
            </div>
            <div className="flex-1 space-y-6">
              {colTasks.map(task => (
                  <div key={task.id} className="p-8 rounded-[2.5rem] bg-card border border-white/5 hover:border-primary/50 transition-all duration-500 cursor-pointer group shadow-2xl relative overflow-hidden" onClick={() => onSelectTask(task)}>
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-40 transition-opacity"><Layout size={40} /></div>
                    <h4 className="text-lg font-black text-white/90 mb-4 leading-tight uppercase tracking-tight">{task.title}</h4>
                    <div className="flex items-center justify-between mt-6 pt-6 border-t border-white/5">
                       <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest text-primary border-primary/20">{task.clientName}</Badge>
                       <div className="flex items-center gap-2">
                          <span className="text-[9px] font-bold text-muted-foreground uppercase">{task.assignedTo}</span>
                          <Avatar className="h-6 w-6 border border-white/10"><AvatarFallback className="text-[8px] font-black">{task.assignedTo?.substring(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                       </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
