"use client";

import Link from "next/link";
import { LayoutDashboard, Settings, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  return (
    <div className="flex flex-col h-screen bg-background text-foreground font-sans">
      <header className="border-b bg-card h-16 px-8 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <LayoutDashboard size={18} className="text-primary-foreground" />
            </div>
            <h1 className="font-bold text-lg tracking-tight">Agency OS</h1>
          </Link>
          <nav className="flex items-center gap-1">
            <Link href="/"><div className="text-muted-foreground px-3 py-2 text-sm font-semibold hover:text-white">Portfólio</div></Link>
            <Link href="/squads"><div className="text-muted-foreground px-3 py-2 text-sm font-semibold hover:text-white">Squads</div></Link>
            <Link href="/calendar"><div className="text-muted-foreground px-3 py-2 text-sm font-semibold hover:text-white">Calendário</div></Link>
            <div className="bg-primary text-primary-foreground px-3 py-2 rounded-md text-sm font-semibold">Settings</div>
          </nav>
        </div>
      </header>

      <main className="flex-1 p-8 flex flex-col items-center justify-center text-center">
        <Settings size={64} className="text-primary mb-6 opacity-20" />
        <h2 className="text-4xl font-black uppercase tracking-tighter mb-4">Configurações</h2>
        <p className="text-muted-foreground max-w-md mb-8">
          Configure suas chaves de API do Ekyte, conecte seu banco de dados e gerencie permissões de acesso.
        </p>
        <Link href="/">
          <Button variant="outline" className="gap-2">
            <ChevronLeft size={16} /> Voltar ao Portfólio
          </Button>
        </Link>
      </main>
    </div>
  );
}
