"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter, RotateCcw } from "lucide-react";

export interface FilterState {
  squad: string;
  healthScore: string;
  urgency: string;
  collaborator: string;
}

interface AdvancedFiltersProps {
  filters: FilterState;
  setFilters: (filters: FilterState) => void;
  onClear: () => void;
}

export function AdvancedFilters({ filters, setFilters, onClear }: AdvancedFiltersProps) {
  const collaborators = ["Lara", "Cainã", "Maycon", "Vinicius", "Viktória", "Vitor"];
  const squads = ["SQUAD CREATIVE", "SQUAD PERFORMANCE", "SQUAD GROWTH"];
  const healthScores = [
    { value: "healthy", label: "Saudável" },
    { value: "attention", label: "Atenção" },
    { value: "risk", label: "Risco" },
    { value: "churn", label: "Churn" },
  ];

  const updateFilter = (key: keyof FilterState, value: string) => {
    setFilters({ ...filters, [key]: value });
  };

  const activeFiltersCount = Object.values(filters).filter(v => v !== "all").length;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold uppercase gap-2 border-white/10 relative">
          <Filter size={12} /> 
          Filtros Avançados
          {activeFiltersCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-[8px] rounded-full flex items-center justify-center border-2 border-background">
              {activeFiltersCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="bg-card border-l border-white/5 sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="text-xl font-black uppercase tracking-tight">Filtros Avançados</SheetTitle>
          <SheetDescription className="text-muted-foreground text-xs uppercase tracking-widest font-bold">
            Refine sua visão operacional
          </SheetDescription>
        </SheetHeader>

        <div className="py-8 space-y-6">
          {/* Squad Filter */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Por Squad</Label>
            <Select value={filters.squad} onValueChange={(v) => updateFilter("squad", v)}>
              <SelectTrigger className="bg-secondary/20 border-white/10 text-xs font-bold uppercase">
                <SelectValue placeholder="Todos os Squads" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-white/10 font-sans">
                <SelectItem value="all" className="text-xs font-bold uppercase">Todos os Squads</SelectItem>
                {squads.map(s => (
                  <SelectItem key={s} value={s} className="text-xs font-bold uppercase">{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Health Score Filter */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Por Saúde (Health Score)</Label>
            <Select value={filters.healthScore} onValueChange={(v) => updateFilter("healthScore", v)}>
              <SelectTrigger className="bg-secondary/20 border-white/10 text-xs font-bold uppercase">
                <SelectValue placeholder="Todos os Status" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-white/10 font-sans">
                <SelectItem value="all" className="text-xs font-bold uppercase">Todos os Status</SelectItem>
                {healthScores.map(h => (
                  <SelectItem key={h.value} value={h.value} className="text-xs font-bold uppercase">{h.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Urgency Filter */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Por Urgência</Label>
            <Select value={filters.urgency} onValueChange={(v) => updateFilter("urgency", v)}>
              <SelectTrigger className="bg-secondary/20 border-white/10 text-xs font-bold uppercase">
                <SelectValue placeholder="Todas as Tarefas" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-white/10 font-sans">
                <SelectItem value="all" className="text-xs font-bold uppercase">Todas as Tarefas</SelectItem>
                <SelectItem value="overdue" className="text-xs font-bold uppercase text-red-500">Apenas Atrasadas</SelectItem>
                <SelectItem value="today" className="text-xs font-bold uppercase text-primary">Tarefas de Hoje</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Collaborator Filter */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Por Colaborador</Label>
            <Select value={filters.collaborator} onValueChange={(v) => updateFilter("collaborator", v)}>
              <SelectTrigger className="bg-secondary/20 border-white/10 text-xs font-bold uppercase">
                <SelectValue placeholder="Todos os Colaboradores" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-white/10 font-sans">
                <SelectItem value="all" className="text-xs font-bold uppercase">Todos os Colaboradores</SelectItem>
                {collaborators.map(c => (
                  <SelectItem key={c} value={c} className="text-xs font-bold uppercase">{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <SheetFooter className="mt-8 flex-col sm:flex-col gap-2">
          <Button onClick={onClear} variant="ghost" className="w-full text-[10px] font-black uppercase gap-2">
            <RotateCcw size={12} /> Limpar Filtros
          </Button>
          <SheetTrigger asChild>
            <Button className="w-full text-[10px] font-black uppercase bg-primary text-primary-foreground">
              Aplicar Filtros
            </Button>
          </SheetTrigger>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
