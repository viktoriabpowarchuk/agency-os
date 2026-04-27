"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Users, CheckCircle2, ArrowRight, Archive, RefreshCw, 
  AlertCircle, ChevronDown, Check, Circle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

interface Client {
  id: number;
  name: string;
  squad: string;
  healthScore: 'healthy' | 'attention' | 'risk' | 'churn';
  isArchived?: boolean;
  stats: { total: number; completed: number; delayed: number; };
  dailyTasks?: { id: number; title: string; status: string; isOverdue: boolean }[];
}

interface ClientCardProps {
  client: Client;
  squadNames?: string[];
  onSquadChange?: (clientId: number, newSquad: string) => void;
  selectedIds?: Set<number>;
  toggleSelection?: (id: number) => void;
}

export function ClientCard({ client, squadNames, onSquadChange, selectedIds, toggleSelection }: ClientCardProps) {
  const router = useRouter();
  const isSelected = selectedIds?.has(client.id);

  const handleSquadUpdate = async (newSquad: string) => {
    onSquadChange?.(client.id, newSquad);
    try {
      await fetch('/api/clients/squad', {
        method: 'POST',
        body: JSON.stringify({ clientId: client.id, squadName: newSquad })
      });
    } catch (e) {
      console.error("Failed to save squad change");
    }
  };

  const handleArchive = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await fetch('/api/clients/status', {
        method: 'POST',
        body: JSON.stringify({ clientId: client.id, isArchived: true })
      });
      // Recarrega para refletir a mudança (cliente some da Home/Squad e vai pro Histórico)
      window.location.reload();
    } catch (e) {
      console.error("Failed to archive client");
    }
  };

  const handleReactivate = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await fetch('/api/clients/status', {
        method: 'POST',
        body: JSON.stringify({ clientId: client.id, isArchived: false, healthScore: 'healthy' })
      });
      window.location.reload();
    } catch (e) {
      console.error("Failed to reactivate client");
    }
  };

  const healthColors = {
    healthy: "bg-green-500",
    attention: "bg-yellow-500",
    risk: "bg-red-500",
    churn: "bg-zinc-800"
  };

  const healthLabels = {
    healthy: "Saudável",
    attention: "Atenção",
    risk: "Risco",
    churn: "Churn"
  };

  const progress = (client.stats.completed / client.stats.total) * 100 || 0;

  return (
    <Card 
      onClick={() => {
        console.log("Navigating to client:", client.id);
        router.push(`/clients/${client.id}`);
      }}
      className={`
        group relative h-[380px] transition-all duration-300 rounded-[2rem] overflow-hidden flex flex-col border bg-card/40 backdrop-blur-xl cursor-pointer select-none active:scale-[0.98]
        ${isSelected 
          ? 'border-primary ring-2 ring-primary/20 bg-primary/5' 
          : 'border-white/10 hover:border-primary/30 hover:shadow-2xl'
        }
        ${client.healthScore === 'churn' ? 'opacity-60 grayscale-[0.3]' : ''}
      `}
    >
      <CardHeader className="pb-2 pt-6">
        <div className="flex justify-between items-start">
          {/* Bolinha de Seleção Refinada */}
          <div 
            className="cursor-pointer z-30 p-1"
            onClick={(e) => {
              e.stopPropagation();
              toggleSelection?.(client.id);
            }}
          >
            {isSelected ? (
              <CheckCircle2 size={18} className="text-primary animate-in zoom-in-50 duration-200" />
            ) : (
              <Circle size={18} className="text-white/20 hover:text-white/40 transition-colors" />
            )}
          </div>
          
          <Badge variant="outline" className="gap-1.5 font-bold px-2 py-0.5 border-white/10 text-[9px] uppercase tracking-widest">
            <div className={`w-1.5 h-1.5 rounded-full ${healthColors[client.healthScore]}`} />
            {healthLabels[client.healthScore]}
          </Badge>
          
          <div className="flex gap-1">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors"
              title="Produtividade"
              onClick={(e) => { e.stopPropagation(); window.open(`https://produtividade-v4-prates-hanzava.vercel.app/?workspaceId=${client.id}`, '_blank'); }}
            >
              <Users size={12} />
            </Button>
            
            {client.healthScore === 'churn' || client.isArchived ? (
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6 text-green-500 hover:bg-green-500/10 transition-colors"
                title="Reativar Cliente"
                onClick={handleReactivate}
              >
                <RefreshCw size={12} />
              </Button>
            ) : (
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6 text-muted-foreground hover:text-yellow-500 transition-colors"
                title="Mover para Histórico"
                onClick={handleArchive}
              >
                <Archive size={12} />
              </Button>
            )}
          </div>
        </div>

        <div className="mt-4 space-y-1">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg group-hover:text-primary transition-colors font-bold tracking-tight uppercase">{client.name}</CardTitle>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1 text-[10px] font-black text-primary uppercase tracking-wider hover:opacity-80">
                {client.squad} <ChevronDown size={10} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="bg-popover border-white/10">
              {squadNames?.map(name => (
                <DropdownMenuItem key={name} onClick={() => handleSquadUpdate(name)} className="text-[10px] font-bold uppercase">
                  {name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent className="pt-4 pb-4 space-y-4">
        <div className="space-y-2">
          <h4 className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Demandas do Dia</h4>
          <div className="space-y-1.5">
            {client.dailyTasks && client.dailyTasks.length > 0 ? client.dailyTasks.slice(0, 3).map(task => (
              <div key={task.id} className={`flex items-center justify-between p-2 rounded border ${task.isOverdue ? 'bg-red-500/10 border-red-500/50' : 'bg-secondary/20 border-white/5'}`}>
                <div className="flex items-center gap-2 overflow-hidden">
                  {task.isOverdue && <AlertCircle size={10} className="text-red-500 animate-pulse shrink-0" />}
                  <span className={`text-[10px] font-bold truncate ${task.isOverdue ? 'text-red-400' : 'text-white/80'}`}>{task.title}</span>
                </div>
                <Badge variant="outline" className={`text-[8px] h-4 px-1 ${task.isOverdue ? 'border-red-500 text-red-500' : ''}`}>
                  {task.status}
                </Badge>
              </div>
            )) : (
              <p className="text-[10px] text-muted-foreground italic py-2">Sem tarefas para hoje</p>
            )}
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-white/5">
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider">
            <span className="text-muted-foreground">Progresso Mensal</span>
            <span className="text-white">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-1" />
        </div>
      </CardContent>

      <CardFooter className="mt-auto border-t border-white/5 bg-secondary/5 p-0">
        <Link href={`/calendar?clientId=${client.id}`} className="w-full">
          <Button variant="ghost" className="w-full h-10 justify-between rounded-none text-[9px] font-black uppercase tracking-widest group-hover:bg-primary group-hover:text-primary-foreground transition-all">
            Ver Cronograma Completo
            <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
