"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Archive, Trash2, MousePointer2, RefreshCw, 
  Search, ChevronRight, History, ExternalLink,
  CheckCircle2, Circle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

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
  squad: string;
  healthScore: string;
  isArchived: boolean;
  pendingTasks?: Task[];
}

export default function HistoryPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const fetchData = () => {
    setLoading(true);
    fetch('/api/portfolio')
      .then(res => res.json())
      .then(data => {
        const portfolioData = data.portfolio || [];
        // Filtra apenas quem está arquivado ou em churn
        setClients(portfolioData.filter((c: any) => c.isArchived || c.healthScore === 'churn'));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleSelection = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkAction = async (action: 'reactivate' | 'delete') => {
    if (selectedIds.size === 0) return;
    const clientIds = Array.from(selectedIds);
    
    // Usa o novo endpoint de Bulk Status para evitar concorrência/crashes
    await fetch('/api/clients/bulk-status', {
      method: 'POST',
      body: JSON.stringify({ 
        clientIds, 
        isArchived: action === 'delete', 
        healthScore: action === 'reactivate' ? 'healthy' : 'churn' 
      })
    });
    
    setSelectedIds(new Set());
    fetchData();
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.squad.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans overflow-x-hidden">
      <Navbar />
      
      <main className="flex-1 flex flex-col">
        {/* Cabeçalho de Pesquisa */}
        <div className="bg-card/50 backdrop-blur-xl border-b border-white/5 px-8 py-8 shadow-2xl">
          <div className="max-w-[1400px] mx-auto space-y-8">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-3 text-primary">
                  <Archive size={24} />
                  <h2 className="text-3xl font-black uppercase tracking-tighter">Arquivo Morto</h2>
                </div>
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Consulta de clientes e operações passadas</p>
              </div>
              <div className="relative w-96">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <Input 
                  placeholder="BUSCAR CLIENTE NO HISTÓRICO..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-background/50 border-white/10 pl-12 h-14 rounded-2xl text-xs font-bold uppercase"
                />
              </div>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="max-w-[1400px] mx-auto p-8 pb-32">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-64 gap-4">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary" />
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Sincronizando arquivo...</span>
              </div>
            ) : filteredClients.length > 0 ? (
              <div className="bg-card/20 rounded-[2.5rem] border border-white/5 overflow-hidden">
                <div className="grid grid-cols-[80px_1fr_200px_150px_100px] items-center px-8 py-5 border-b border-white/5 bg-secondary/5">
                  <span className="text-[10px] font-black text-muted-foreground uppercase">Seleção</span>
                  <span className="text-[10px] font-black text-muted-foreground uppercase">Nome do Cliente</span>
                  <span className="text-[10px] font-black text-muted-foreground uppercase">Squad Responsável</span>
                  <span className="text-[10px] font-black text-muted-foreground uppercase">Status Final</span>
                  <span className="text-[10px] font-black text-muted-foreground uppercase text-right">Ação</span>
                </div>

                <div className="divide-y divide-white/5">
                  {filteredClients.map(client => (
                    <div 
                      key={client.id}
                      onClick={() => setSelectedClient(client)}
                      className={`
                        grid grid-cols-[80px_1fr_200px_150px_100px] items-center px-8 py-6 cursor-pointer transition-all hover:bg-white/5 group
                        ${selectedIds.has(client.id) ? 'bg-primary/5' : ''}
                      `}
                    >
                      <div onClick={(e) => { e.stopPropagation(); toggleSelection(client.id); }}>
                        {selectedIds.has(client.id) ? (
                          <CheckCircle2 size={20} className="text-primary animate-in zoom-in-50" />
                        ) : (
                          <Circle size={20} className="text-white/10 group-hover:text-white/30" />
                        )}
                      </div>
                      
                      <div className="flex flex-col">
                        <span className="text-lg font-black uppercase tracking-tighter text-white group-hover:text-primary transition-colors">{client.name}</span>
                        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">ID: #{client.id}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6 border border-white/10">
                          <AvatarFallback className="text-[8px] font-black">{client.squad.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <span className="text-[10px] font-black uppercase text-white/70">{client.squad}</span>
                      </div>

                      <div>
                        <Badge variant="outline" className={`
                          text-[9px] font-black uppercase tracking-widest px-3
                          ${client.healthScore === 'churn' ? 'border-zinc-500 text-zinc-500' : 'border-red-500 text-red-500'}
                        `}>
                          {client.healthScore === 'churn' ? 'Churn' : 'Arquivado'}
                        </Badge>
                      </div>

                      <div className="flex justify-end">
                        <ChevronRight size={20} className="text-muted-foreground group-hover:text-primary transition-all group-hover:translate-x-1" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-40 bg-card/10 rounded-[3rem] border-2 border-dashed border-white/5">
                <History size={64} className="mx-auto mb-6 text-muted-foreground opacity-10" />
                <h3 className="text-2xl font-black uppercase tracking-tighter mb-2">Histórico Vazio</h3>
                <p className="text-muted-foreground max-w-sm mx-auto text-xs font-bold uppercase tracking-widest">
                  Clientes removidos ou desativados aparecerão listados aqui.
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
      </main>

      {/* BARRA DE AÇÃO EM MASSA (Elegante) */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-bottom-6 duration-500">
          <div className="bg-[#0a0a0a] px-8 py-5 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-white/10 flex items-center gap-10">
            <div className="flex items-center gap-4 pr-10 border-r border-white/10">
              <div className="bg-primary/20 p-3 rounded-2xl text-primary shadow-inner">
                <MousePointer2 size={22} />
              </div>
              <div className="flex flex-col">
                 <span className="text-xl font-black uppercase tracking-tighter text-white leading-none">{selectedIds.size} Selecionados</span>
                 <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mt-1">Ações de Arquivo</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => setSelectedIds(new Set())} className="text-muted-foreground hover:text-white text-[11px] font-black uppercase tracking-widest h-12 px-8">Cancelar</Button>
              <Button 
                onClick={() => handleBulkAction('reactivate')}
                className="bg-green-500 hover:bg-green-600 text-white text-[12px] font-black uppercase tracking-widest h-12 px-10 gap-3 shadow-xl shadow-green-500/20 rounded-[1.2rem]"
              >
                <RefreshCw size={20} /> Reativar Seleção
              </Button>
              <Button 
                onClick={() => handleBulkAction('delete')}
                className="bg-red-500 hover:bg-red-600 text-white text-[12px] font-black uppercase tracking-widest h-12 px-10 gap-3 shadow-xl shadow-red-500/20 rounded-[1.2rem]"
              >
                <Trash2 size={20} /> Excluir Permanente
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Detalhes do Histórico (Operações Anteriores) */}
      <HistoryDetailsSheet client={selectedClient} onClose={() => setSelectedClient(null)} />
    </div>
  );
}

function HistoryDetailsSheet({ client, onClose }: any) {
  if (!client) return null;
  return (
    <Sheet open={!!client} onOpenChange={onClose}>
      <SheetContent className="bg-[#0a0a0a] border-white/5 sm:max-w-2xl font-sans overflow-y-auto">
        <div className="space-y-10 pt-10">
          <SheetHeader className="space-y-6">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="font-black px-4 py-1.5 border-white/10 text-[10px] uppercase tracking-widest bg-white/5">
                Histórico de Operação
              </Badge>
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Squad: {client.squad}</span>
            </div>
            <SheetTitle className="text-5xl font-black uppercase tracking-tighter leading-none text-white">{client.name}</SheetTitle>
          </SheetHeader>

          <div className="space-y-6">
            <h4 className="text-[12px] font-black uppercase tracking-[0.4em] text-primary">Últimas Pautas Registradas</h4>
            <div className="space-y-4 pb-24">
              {(client.pendingTasks || []).map((task: any) => (
                <div key={task.id} className="p-6 rounded-[2.2rem] bg-card/20 border border-white/5 opacity-60">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-col">
                      <span className="text-[15px] font-black text-white/90 uppercase tracking-tight leading-tight">{task.title}</span>
                      <span className="text-[9px] font-bold text-muted-foreground uppercase mt-1">Concluída em: {task.dueDate}</span>
                    </div>
                    <Badge className="bg-secondary/50 text-[9px] font-black uppercase tracking-widest px-3">Arquivada</Badge>
                  </div>
                  <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                     <Avatar className="h-5 w-5"><AvatarFallback className="text-[8px] font-black bg-secondary text-white">{task.assignedTo?.substring(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                     <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Executor: {task.assignedTo}</span>
                  </div>
                </div>
              ))}
              {(!client.pendingTasks || client.pendingTasks.length === 0) && (
                <div className="py-24 text-center border-2 border-dashed border-white/5 rounded-[3rem] opacity-30">
                   <p className="text-sm text-muted-foreground uppercase font-black tracking-[0.2em]">Nenhum registro de pauta encontrado</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
