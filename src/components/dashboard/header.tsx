"use client";

import { Button } from '@/components/ui/button';
import { useClock } from '@/hooks/use-clock';
import type { Operator } from '@/lib/types';
import { LogOut, UserCircle } from 'lucide-react';

interface HeaderProps {
  currentUser: Operator;
  onLogout: () => void;
}

export default function Header({ currentUser, onLogout }: HeaderProps) {
  const time = useClock();
  const formattedTime = time.toLocaleTimeString('pt-BR');
  const formattedDate = time.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>{formattedDate}</span>
        <span className="font-semibold">{formattedTime}</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
           <UserCircle className="h-5 w-5 text-primary" />
           <span className="font-medium">{currentUser.name}</span>
        </div>
        <Button variant="outline" size="sm" onClick={onLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </header>
  );
}
