"use client";

import {
  ShoppingCart,
  Package,
  History,
  Landmark,
  Users,
  Box,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Section } from '@/lib/types';

interface SidebarNavProps {
  activeSection: Section;
  setActiveSection: (section: Section) => void;
}

const navItems = [
  { id: 'sales', label: 'Vender', icon: ShoppingCart },
  { id: 'products', label: 'Produtos', icon: Package },
  { id: 'history', label: 'Histórico', icon: History },
  { id: 'cash-drawer', label: 'Caixa', icon: Landmark },
  { id: 'operators', label: 'Operadores', icon: Users },
];

export default function SidebarNav({ activeSection, setActiveSection }: SidebarNavProps) {
  return (
    <aside className="flex h-screen w-20 flex-col items-center border-r bg-card py-4">
      <div className="mb-8 flex items-center justify-center">
        <Box className="h-8 w-8 text-primary" />
      </div>
      <nav className="flex flex-col items-center gap-4">
        {navItems.map((item) => (
          <Button
            key={item.id}
            variant={activeSection === item.id ? 'secondary' : 'ghost'}
            size="icon"
            className="h-14 w-14 flex flex-col gap-1"
            onClick={() => setActiveSection(item.id as Section)}
            aria-label={item.label}
          >
            <item.icon className="h-6 w-6" />
            <span className='text-xs'>{item.label}</span>
          </Button>
        ))}
      </nav>
    </aside>
  );
}
