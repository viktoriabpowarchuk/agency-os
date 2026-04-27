"use client";

import { ClientCard } from "./ClientCard";

interface Client {
  id: number;
  name: string;
  squad: string;
  healthScore: 'healthy' | 'attention' | 'risk' | 'churn';
  stats: { total: number; completed: number; delayed: number; };
}

interface SquadSectionProps {
  squad: string;
  clients: Client[];
  squadNames?: string[];
  onSquadChange?: (clientId: number, newSquad: string) => void;
  selectedIds?: Set<number>;
  toggleSelection?: (id: number) => void;
}

export function SquadSection({ 
  squad, 
  clients, 
  squadNames, 
  onSquadChange,
  selectedIds,
  toggleSelection
}: SquadSectionProps) {
  return (
    <section className="space-y-6">
      <div className="flex items-center gap-4">
        <h3 className="text-xl font-black tracking-tighter text-white uppercase">{squad}</h3>
        <div className="h-px flex-1 bg-gradient-to-r from-primary/50 to-transparent" />
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{clients.length} CLIENTES</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
        {clients.map(client => (
          <ClientCard 
            key={client.id} 
            client={client} 
            squadNames={squadNames}
            onSquadChange={onSquadChange}
            selectedIds={selectedIds}
            toggleSelection={toggleSelection}
          />
        ))}
      </div>
    </section>
  );
}
