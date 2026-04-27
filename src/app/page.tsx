"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Trash2, 
  ExternalLink,
  AlertCircle,
  Clock,
  ArrowRight,
  Filter,
  Users
} from "lucide-react";
import { format, addDays, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { Layout } from "lucide-react";

interface Task {
  id: number;
  title: string;
  status: string;
  isOverdue: boolean;
  assignedTo: string;
}

interface Client {
  id: number;
  name: string;
  squad: string;
  healthScore: 'healthy' | 'attention' | 'risk' | 'churn';
  isArchived?: boolean;
  stats: { total: number; completed: number; delayed: number; };
  dailyTasks?: Task[];
  pendingTasks?: Task[];
}

interface SquadStats {
  name: string;
  delayedCount: number;
  players: { name: string; taskCount: number }[];
}

export default function DashboardV2() {
  const router = useRouter();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const fetchDashboardData = (date: Date) => {
    setLoading(true);
    const dateStr = format(date, 'yyyy-MM-dd');
    fetch(`/api/portfolio?date=${dateStr}`)
      .then(res => res.json())
      .then(data => {
        setClients(data.portfolio || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboardData(selectedDate);
  }, [selectedDate]);

  const handleArchive = async (clientId: number) => {
    await fetch('/api/clients/status', {
      method: 'POST',
      body: JSON.stringify({ clientId, isArchived: true })
    });
    fetchDashboardData(selectedDate);
  };

  // Separação por seções do Wireframe
  const overdueClients = clients.filter(c => !c.isArchived && c.healthScore !== 'churn' && c.stats.delayed > 0);
  const todayClients = clients.filter(c => !c.isArchived && c.healthScore !== 'churn' && c.stats.delayed === 0 && (c.dailyTasks?.length || 0) > 0);

  // Stats dos Squads para o rodapé (Contagem por Player)
  const squads: SquadStats[] = Array.from(new Set(clients.map(c => c.squad))).map(squadName => {
    const squadClients = clients.filter(c => c.squad === squadName);
    
    // Contagem de tarefas por responsável
    const playerMap: Record<string, number> = {};
    squadClients.forEach(c => {
      c.pendingTasks?.forEach(t => {
        if (t.assignedTo) {
          playerMap[t.assignedTo] = (playerMap[t.assignedTo] || 0) + 1;
        }
      });
    });

    const players = Object.entries(playerMap).map(([name, taskCount]) => ({ name, taskCount }));

    return {
      name: squadName,
      delayedCount: squadClients.reduce((acc, c) => acc + c.stats.delayed, 0),
      players
    };
  });

  return (
    <div className="flex flex-col min-h-screen bg-background font-sans text-foreground">
      <Navbar />

      <main className="flex-1 max-w-[1600px] mx-auto w-full p-8 space-y-12">
        
        {/* HEADER WIREFRAME */}
        <div className="flex items-center justify-between pb-4 border-b border-white/5">
           <h1 className="text-3xl font-black uppercase tracking-tighter text-white">Tarefas de Hoje</h1>
           
           <div className="flex items-center gap-6">
              <div className="flex items-center gap-4 bg-secondary/20 p-2 rounded-2xl border border-white/5">
                <Button variant="ghost" size="icon" onClick={() => setSelectedDate(subDays(selectedDate, 1))} className="hover:bg-white/5 text-primary">
                  <ChevronLeft size={24} />
                </Button>
                <span className="text-sm font-black uppercase tracking-widest min-w-[180px] text-center">
                  {format(selectedDate, "dd 'DE' MMMM", { locale: ptBR })}
                </span>
                <Button variant="ghost" size="icon" onClick={() => setSelectedDate(addDays(selectedDate, 1))} className="hover:bg-white/5 text-primary">
                  <ChevronRight size={24} />
                </Button>
              </div>
              <Button variant="outline" className="h-12 px-6 border-white/10 gap-3 font-black uppercase text-[10px] tracking-widest rounded-2xl hover:bg-white/5">
                <Filter size={18} className="text-primary" /> Filtro
              </Button>
           </div>
        </div>

        {/* SEÇÃO ATRASADAS */}
        <section className="space-y-6">
           <div className="flex items-center gap-4">
              <h2 className="text-xl font-black uppercase tracking-widest text-red-500 flex items-center gap-3">
                 <AlertCircle size={24} /> Atrasadas
              </h2>
              <div className="h-px flex-1 bg-gradient-to-r from-red-500/30 to-transparent" />
           </div>
           
           <div className="bg-card/20 rounded-[2.5rem] border border-white/5 p-8 min-h-[250px]">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                 {overdueClients.map(client => (
                   <ClientWireframeCard key={client.id} client={client} onArchive={handleArchive} />
                 ))}
                 {overdueClients.length === 0 && !loading && (
                   <div className="col-span-full py-12 text-center text-muted-foreground font-bold uppercase text-xs tracking-widest italic">Nenhuma pauta em atraso. Bom trabalho!</div>
                 )}
              </div>
           </div>
        </section>

        {/* SEÇÃO PARA HOJE */}
        <section className="space-y-6">
           <div className="flex items-center gap-4">
              <h2 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3">
                 <Clock size={24} /> Para Hoje
              </h2>
              <div className="h-px flex-1 bg-gradient-to-r from-primary/30 to-transparent" />
           </div>
           
           <div className="bg-card/20 rounded-[2.5rem] border border-white/5 p-8 min-h-[250px]">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                 {todayClients.map(client => (
                   <ClientWireframeCard key={client.id} client={client} onArchive={handleArchive} />
                 ))}
                 {todayClients.length === 0 && !loading && (
                    <div className="col-span-full py-12 text-center text-muted-foreground font-bold uppercase text-xs tracking-widest italic">Nenhuma pauta para hoje ainda.</div>
                 )}
              </div>
           </div>
        </section>

        {/* RODAPÉ SQUADS PREMIUM */}
        <section className="space-y-8 pt-16 border-t border-white/5 pb-24">
           <div className="flex items-center justify-between">
              <div className="space-y-1">
                 <h2 className="text-xl font-black uppercase tracking-tighter text-white flex items-center gap-3">
                    <Users size={24} className="text-primary" /> Radar de Squads
                 </h2>
                 <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Monitoramento de carga e performance por time</p>
              </div>
              <Button onClick={() => router.push('/squads')} variant="outline" className="h-10 px-6 border-white/10 gap-2 font-black uppercase text-[9px] tracking-widest rounded-xl hover:bg-primary hover:text-primary-foreground transition-all">
                 <Layout size={14} /> Gestão Completa de Squads
              </Button>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {squads.map(squad => (
                 <div key={squad.name} className="group bg-card/30 backdrop-blur-md border border-white/5 p-8 rounded-[2.5rem] flex flex-col justify-between hover:border-primary/40 hover:bg-card/50 transition-all duration-500 shadow-xl relative overflow-hidden">
                    <div className="absolute -top-4 -right-4 bg-primary/5 w-24 h-24 rounded-full blur-3xl group-hover:bg-primary/20 transition-all" />
                    
                    <div className="space-y-6 relative z-10">
                       <div className="flex justify-between items-start">
                          <h3 className="text-2xl font-black uppercase tracking-tighter text-white">{squad.name}</h3>
                          <Badge className="bg-red-500/10 text-red-500 border-red-500/20 font-black text-[8px] px-2 py-0.5 uppercase">
                             {squad.delayedCount} ATRAZOS
                          </Badge>
                       </div>

                       <div className="space-y-3">
                          {squad.players.map(player => (
                             <div key={player.name} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0 group/player">
                                <div className="flex items-center gap-3">
                                   <Avatar className="h-6 w-6 border border-white/10 group-hover/player:border-primary/50 transition-colors">
                                      <AvatarFallback className="bg-secondary text-[8px] font-black">{player.name.substring(0,2).toUpperCase()}</AvatarFallback>
                                   </Avatar>
                                   <span className="text-[10px] font-black text-muted-foreground uppercase group-hover/player:text-white transition-colors">{player.name}</span>
                                </div>
                                <span className="text-xs font-black text-white bg-white/5 px-2 py-1 rounded-lg">{player.taskCount}</span>
                             </div>
                          ))}
                       </div>
                    </div>

                    <Button 
                       onClick={() => router.push('/squads')}
                       className="w-full h-11 mt-8 bg-secondary/10 hover:bg-primary border border-white/5 text-white hover:text-primary-foreground text-[9px] font-black uppercase tracking-widest gap-2 rounded-xl transition-all shadow-inner"
                    >
                       Acessar Página do Squad <ArrowRight size={14} />
                    </Button>
                 </div>
              ))}
           </div>
        </section>

      </main>
    </div>
  );
}

function ClientWireframeCard({ client, onArchive }: { client: Client, onArchive: (id: number) => void }) {
  const router = useRouter();
  const task = client.dailyTasks?.[0] || client.pendingTasks?.[0];

  return (
    <div className="bg-card border border-white/10 rounded-[2rem] p-6 flex flex-col gap-5 hover:border-primary/50 transition-all shadow-2xl relative group h-full">
       
       <div className="flex items-center justify-between">
          <Badge className={`uppercase text-[8px] font-black tracking-widest px-2 py-0.5 rounded-md ${
            client.healthScore === 'healthy' ? 'bg-green-500' : 
            client.healthScore === 'attention' ? 'bg-yellow-500' : 'bg-red-500'
          }`}>
            {client.healthScore}
          </Badge>
          <button onClick={() => onArchive(client.id)} className="text-muted-foreground hover:text-red-500 transition-colors">
             <Trash2 size={16} />
          </button>
       </div>

       <div className="space-y-1">
          <h3 className="text-xl font-black uppercase tracking-tighter text-white leading-none truncate">{client.name}</h3>
          <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">{client.squad}</p>
       </div>

       <div className="space-y-3 py-4 border-y border-white/5">
          <div className="flex justify-between items-start gap-4">
             <div className="space-y-0.5">
                <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest block">Tarefa</span>
                <span className="text-[11px] font-bold text-white leading-tight block">{task?.title || "Nenhuma pauta ativa"}</span>
             </div>
             <div className="space-y-0.5 text-right shrink-0">
                <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest block">Responsável</span>
                <span className="text-[11px] font-bold text-white block">{task?.assignedTo || "-"}</span>
             </div>
          </div>
       </div>

       <div className="space-y-2 mt-auto">
          <Button 
            variant="outline" 
            onClick={() => window.open(`https://app.ekyte.com/#/tasks/list?workspaceId=${client.id}`, '_blank')}
            className="w-full h-10 border-white/5 bg-secondary/10 hover:bg-secondary/20 text-[9px] font-black uppercase tracking-widest gap-2 rounded-xl"
          >
            Acessar tarefa no Ekyte <ExternalLink size={12} />
          </Button>
          <Button 
            onClick={() => router.push(`/clients/${client.id}`)}
            className="w-full h-10 bg-primary text-primary-foreground hover:scale-[1.02] transition-transform text-[9px] font-black uppercase tracking-widest gap-2 rounded-xl"
          >
            Acessar Dash do Cliente <ArrowRight size={12} />
          </Button>
       </div>

    </div>
  );
}
