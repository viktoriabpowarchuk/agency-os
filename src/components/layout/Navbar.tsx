"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Calendar, Settings, LogOut, Archive } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function Navbar() {
  const pathname = usePathname();

  const navItems = [
    { icon: <LayoutDashboard size={16} />, label: "Portfólio", href: "/" },
    { icon: <Users size={16} />, label: "Squads", href: "/squads" },
    { icon: <Calendar size={16} />, label: "Calendário", href: "/calendar" },
    { icon: <Archive size={16} />, label: "Histórico", href: "/history" },
    { icon: <Settings size={16} />, label: "Settings", href: "/settings" },
  ];

  return (
    <header className="border-b bg-card z-50">
      <div className="h-16 px-8 flex items-center justify-between max-w-[1800px] mx-auto w-full">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center neon-glow-red">
              <LayoutDashboard size={18} className="text-primary-foreground" />
            </div>
            <h1 className="font-bold text-lg tracking-tight hidden lg:block">Agency OS</h1>
          </Link>

          <nav className="flex items-center gap-1">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <div className={`
                  flex items-center gap-3 px-3 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer
                  ${pathname === item.href ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'}
                `}>
                  {item.icon}
                  <span className="tracking-tight">{item.label}</span>
                </div>
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-secondary/30 border border-white/5">
             <Avatar className="w-6 h-6 border border-primary/50">
              <AvatarFallback className="text-[10px] bg-primary font-bold">VP</AvatarFallback>
            </Avatar>
            <div className="hidden sm:block">
              <p className="text-[10px] font-bold text-white leading-none">Viktória P.</p>
              <p className="text-[8px] text-muted-foreground uppercase tracking-tighter">V4 Company</p>
            </div>
            <LogOut size={12} className="text-muted-foreground ml-2 hover:text-primary cursor-pointer transition-colors" />
          </div>
        </div>
      </div>
    </header>
  );
}
