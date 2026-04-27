"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface Task {
  id: number;
  title: string;
  executor: { name: string; avatar?: string };
  due: string;
  clientName: string;
}

export function UrgentRadar({ tasks }: { tasks: Task[] }) {
  return (
    <div className="h-12 bg-card/80 border-t border-white/5 px-8 flex items-center justify-between backdrop-blur-sm">
      <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
        <h2 className="text-[9px] font-black text-primary uppercase tracking-[0.3em] whitespace-nowrap">Radar Urgente</h2>
        <div className="flex gap-3">
          {tasks.map(task => (
            <div key={task.id} className="flex items-center gap-2 bg-primary/5 px-3 py-1 rounded-full border border-primary/10 whitespace-nowrap">
              <span className="text-[9px] font-bold text-white/90">{task.title}</span>
              <Avatar className="w-4 h-4">
                <AvatarFallback className="text-[7px] bg-primary font-bold">{task.executor.name[0]}</AvatarFallback>
              </Avatar>
              <span className="text-[8px] text-muted-foreground">{task.due}</span>
            </div>
          ))}
        </div>
      </div>
      
      <Button variant="ghost" size="sm" className="h-7 text-[9px] font-bold text-primary hover:bg-primary/10">
        <Plus className="mr-1.5 h-3 w-3" /> NOVO SQUAD
      </Button>
    </div>
  );
}
