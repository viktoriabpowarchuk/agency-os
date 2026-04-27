"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { 
  ChevronLeft, ChevronRight, Calendar as CalendarIcon,
  Layout, Clock, CheckCircle2, AlertCircle, ExternalLink, ThumbsUp, Filter, Users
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
  clientName: string;
  clientId: number;
}

export default function GlobalCalendar() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSquad, setSelectedSquad] = useState<string>("todos");

  useEffect(() => {
    fetch('/api/portfolio')
      .then(res => res.json())
      .then(data => {
        const allTasks = (data.portfolio || []).flatMap((c: any) => 
          (c.pendingTasks || []).map((t: any) => ({
            ...t,
            clientName: c.name,
            clientId: c.id,
            squad: c.squad
          }))
        );
        setTasks(allTasks);
        setLoading(false);
      });
  }, []);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const filteredTasks = selectedSquad === "todos" 
    ? tasks 
    : tasks.filter((t: any) => t.squad === selectedSquad);

  const squads = Array.from(new Set(tasks.map((t: any) => t.squad))).filter(Boolean);

  if (loading) return <div className="h-screen bg-background flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary" /></div>;

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans overflow-x-hidden">
      <Navbar />

      <div className="bg-[#050505]/80 backdrop-blur-xl border-b border-white/5 px-8 py-6 sticky top-0 z-40">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-8">
          <div className="flex items-center gap-5">
            <Button variant="ghost" onClick={() => router.push('/')} className="h-11 w-11 rounded-xl border border-white/5">
              <ChevronLeft size={20} />
            </Button>
            <div className="space-y-0.5">
              <h2 className="text-2xl font-black uppercase tracking-tighter text-white">Calendário Geral de Postagens</h2>
              <div className="flex items-center gap-3">
                 <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                    <CalendarIcon size={12} className="text-primary" /> Visão Consolidada Agency OS
                 </p>
                 <span className="text-white/5">|</span>
                 <div className="flex items-center gap-2">
                    <Filter size={10} className="text-primary" />
                    <select 
                       value={selectedSquad}
                       onChange={(e) => setSelectedSquad(e.target.value)}
                       className="bg-transparent text-[10px] font-black uppercase text-white outline-none cursor-pointer hover:text-primary transition-colors"
                    >
                       <option value="todos">Todos os Squads</option>
                       {squads.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                 </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-secondary/10 p-1.5 rounded-2xl border border-white/5 shadow-2xl">
            <Button variant="ghost" size="icon" onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="h-10 w-10 text-white hover:bg-white/5"><ChevronLeft size={18} /></Button>
            <span className="text-sm font-black uppercase tracking-tighter text-white min-w-[180px] text-center">
              {format(currentDate, 'MMMM yyyy', { locale: ptBR })}
            </span>
            <Button variant="ghost" size="icon" onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="h-10 w-10 text-white hover:bg-white/5"><ChevronRight size={18} /></Button>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-[1600px] mx-auto w-full p-8 pb-32">
        <div className="bg-card/20 rounded-[3rem] border border-white/5 overflow-hidden shadow-2xl backdrop-blur-sm">
          {/* Cabeçalho dias da semana */}
          <div className="grid grid-cols-7 border-b border-white/5 bg-secondary/10">
            {['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'].map(day => (
              <div key={day} className="py-5 text-center text-[10px] font-black uppercase tracking-[0.3em] text-primary/80">{day}</div>
            ))}
          </div>

          {/* Grid do calendário */}
          <div className="grid grid-cols-7">
            {calendarDays.map((day, idx) => {
              const dayTasks = filteredTasks.filter(t => isSameDay(new Date(t.dueDate), day));
              const isCurrentMonth = isSameMonth(day, monthStart);
              const isToday = isSameDay(day, new Date());

              return (
                <div 
                  key={idx} 
                  className={`min-h-[180px] p-4 border-r border-b border-white/5 transition-all hover:bg-white/5 group/day ${!isCurrentMonth ? 'opacity-10 bg-black/20' : ''}`}
                >
                  <div className="flex justify-between items-center mb-4">
                    <span className={`text-base font-black ${isToday ? 'bg-primary text-primary-foreground h-9 w-9 flex items-center justify-center rounded-xl shadow-xl animate-pulse' : 'text-white/30 group-hover/day:text-white/60 transition-colors'}`}>
                      {format(day, 'd')}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {dayTasks.map(task => (
                      <div 
                        key={task.id} 
                        className="p-3.5 rounded-2xl bg-card border border-white/5 hover:border-primary/40 transition-all group relative overflow-hidden flex flex-col gap-2 shadow-lg"
                      >
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/40" />
                        
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex-1 min-w-0">
                             <Badge variant="outline" className="text-[7px] font-black uppercase px-1.5 py-0 border-primary/20 text-primary mb-1 block w-fit truncate max-w-full">
                                {task.clientName}
                             </Badge>
                             <h4 className="text-[10px] font-black uppercase tracking-tight text-white leading-tight truncate group-hover:text-primary transition-colors">{task.title}</h4>
                          </div>
                          
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                             <button 
                                onClick={(e) => { e.stopPropagation(); window.open(`https://app.ekyte.com/#/tasks/list?workspaceId=${task.clientId}&textKey=100&situation=10&actualSelectSort=10`, '_blank'); }}
                                className="text-muted-foreground hover:text-primary p-1"
                             >
                                <ExternalLink size={12} />
                             </button>
                             <button 
                                onClick={(e) => { e.stopPropagation(); window.open(`https://v4-aprovacao.vercel.app/?workspaceId=${task.clientId}`, '_blank'); }}
                                className="text-muted-foreground hover:text-green-500 p-1"
                             >
                                <ThumbsUp size={12} />
                             </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                           <Badge variant="outline" className={`text-[7px] font-black uppercase px-1.5 py-0 border-white/10 ${task.status.toLowerCase().includes('concluido') ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                              {task.status.toLowerCase().includes('concluido') ? 'Aprovado' : 'Em Revisão'}
                           </Badge>
                           <span className="text-[8px] font-bold text-muted-foreground uppercase truncate flex-1 text-right">{task.assignedTo}</span>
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
