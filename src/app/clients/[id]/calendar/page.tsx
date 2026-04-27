"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { 
  ChevronLeft, ChevronRight, Calendar as CalendarIcon,
  Layout, Clock, CheckCircle2, AlertCircle, Info, ExternalLink, ThumbsUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, 
  eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths 
} from "date-fns";
import { ptBR } from "date-fns/locale";

interface Task {
  id: number;
  title: string;
  status: string;
  dueDate: string;
  assignedTo: string;
}

interface Client {
  id: number;
  name: string;
}

export default function ClientCalendar() {
  const params = useParams();
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [client, setClient] = useState<Client | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/portfolio')
      .then(res => res.json())
      .then(data => {
        const found = data.portfolio.find((p: any) => String(p.id) === params.id);
        if (found) {
          setClient({ id: found.id, name: found.name });
          setTasks(found.pendingTasks || []);
        }
        setLoading(false);
      });
  }, [params.id]);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  if (loading) return <div className="h-screen bg-background flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary" /></div>;

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans">
      <Navbar />

      <div className="bg-[#050505]/80 backdrop-blur-xl border-b border-white/5 px-8 py-6 sticky top-0 z-40">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-5">
            <Button variant="ghost" onClick={() => router.back()} className="h-11 w-11 rounded-xl border border-white/5">
              <ChevronLeft size={20} />
            </Button>
            <div className="space-y-0.5">
              <h2 className="text-2xl font-black uppercase tracking-tighter text-white">{client?.name} | Calendário</h2>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <CalendarIcon size={12} className="text-primary" /> Visualização de Cronograma Interno
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-secondary/10 p-1.5 rounded-2xl border border-white/5">
            <Button variant="ghost" size="icon" onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="h-10 w-10 text-white hover:bg-white/5"><ChevronLeft size={18} /></Button>
            <span className="text-sm font-black uppercase tracking-tighter text-white min-w-[150px] text-center">
              {format(currentDate, 'MMMM yyyy', { locale: ptBR })}
            </span>
            <Button variant="ghost" size="icon" onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="h-10 w-10 text-white hover:bg-white/5"><ChevronRight size={18} /></Button>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-[1400px] mx-auto w-full p-8">
        <div className="bg-card/20 rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl">
          {/* Cabeçalho dias da semana */}
          <div className="grid grid-cols-7 border-b border-white/5 bg-secondary/5">
            {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
              <div key={day} className="py-4 text-center text-[10px] font-black uppercase tracking-widest text-muted-foreground">{day}</div>
            ))}
          </div>

          {/* Grid do calendário */}
          <div className="grid grid-cols-7">
            {calendarDays.map((day, idx) => {
              const dayTasks = tasks.filter(t => isSameDay(new Date(t.dueDate), day));
              const isCurrentMonth = isSameMonth(day, monthStart);
              const isToday = isSameDay(day, new Date());

              return (
                <div 
                  key={idx} 
                  className={`min-h-[160px] p-4 border-r border-b border-white/5 transition-all hover:bg-white/5 ${!isCurrentMonth ? 'opacity-20' : ''}`}
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className={`text-sm font-black ${isToday ? 'bg-primary text-primary-foreground h-7 w-7 flex items-center justify-center rounded-lg shadow-lg' : 'text-white/40'}`}>
                      {format(day, 'd')}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {dayTasks.map(task => (
                      <div 
                        key={task.id} 
                        className="p-3 rounded-2xl bg-card border border-white/5 hover:border-primary/40 transition-all group relative overflow-hidden flex flex-col gap-2"
                      >
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/40" />
                        
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="text-[10px] font-black uppercase tracking-tight text-white leading-tight truncate group-hover:text-primary transition-colors flex-1">{task.title}</h4>
                          <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button 
                                onClick={(e) => { e.stopPropagation(); window.open(`https://app.ekyte.com/#/tasks/list?workspaceId=${client?.id}&textKey=100&situation=10&actualSelectSort=10`, '_blank'); }}
                                className="text-muted-foreground hover:text-primary"
                             >
                                <ExternalLink size={12} />
                             </button>
                             <button 
                                onClick={(e) => { e.stopPropagation(); window.open(`https://v4-aprovacao.vercel.app/?workspaceId=${client?.id}`, '_blank'); }}
                                className="text-muted-foreground hover:text-green-500"
                             >
                                <ThumbsUp size={12} />
                             </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                           <Badge variant="outline" className={`text-[7px] font-black uppercase px-1.5 py-0 border-white/10 ${task.status.toLowerCase().includes('concluido') ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                              {task.status.toLowerCase().includes('concluido') ? 'Aprovado' : 'Em Revisão'}
                           </Badge>
                           <span className="text-[8px] font-bold text-muted-foreground uppercase truncate flex-1">{task.assignedTo}</span>
                           <StatusIndicator status={task.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

function StatusIndicator({ status }: { status: string }) {
  const s = status.toLowerCase();
  if (s.includes('andamento') || s.includes('fazendo') || s.includes('doing')) return <Clock size={10} className="text-yellow-500" />;
  if (s.includes('concluido') || s.includes('concluído') || s.includes('done')) return <CheckCircle2 size={10} className="text-green-500" />;
  return <AlertCircle size={10} className="text-muted-foreground opacity-50" />;
}
