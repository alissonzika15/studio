"use client";

import * as React from 'react';
import type { Operator, Product, Sale, Withdrawal, Section } from '@/lib/types';
import Header from './header';
import SidebarNav from './sidebar-nav';
import SalesView from './views/sales-view';
import ProductsView from './views/products-view';
import HistoryView from './views/history-view';
import CashDrawerView from './views/cash-drawer-view';
import OperatorsView from './views/operators-view';

interface DashboardLayoutProps {
  currentUser: Operator;
  onLogout: () => void;
  activeSection: Section;
  setActiveSection: (section: Section) => void;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  operators: Operator[];
  setOperators: React.Dispatch<React.SetStateAction<Operator[]>>;
  sales: Sale[];
  setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
  withdrawals: Withdrawal[];
  setWithdrawals: React.Dispatch<React.SetStateAction<Withdrawal[]>>;
}

export default function DashboardLayout({
  currentUser,
  onLogout,
  activeSection,
  setActiveSection,
  products,
  setProducts,
  operators,
  setOperators,
  sales,
  setSales,
  withdrawals,
  setWithdrawals,
}: DashboardLayoutProps) {
  const renderSection = () => {
    switch (activeSection) {
      case 'sales':
        return <SalesView products={products} setProducts={setProducts} sales={sales} setSales={setSales} currentUser={currentUser} />;
      case 'products':
        return <ProductsView products={products} setProducts={setProducts} />;
      case 'history':
        return <HistoryView sales={sales} />;
      case 'cash-drawer':
        return <CashDrawerView sales={sales} withdrawals={withdrawals} setWithdrawals={setWithdrawals} onLogout={onLogout} setSales={setSales} />;
      case 'operators':
        return <OperatorsView operators={operators} setOperators={setOperators} />;
      default:
        return <SalesView products={products} setProducts={setProducts} sales={sales} setSales={setSales} currentUser={currentUser} />;
    }
  };

  return (
    <div className="flex min-h-screen w-full">
      <SidebarNav activeSection={activeSection} setActiveSection={setActiveSection} />
      <div className="flex flex-1 flex-col">
        <Header currentUser={currentUser} onLogout={onLogout} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {renderSection()}
        </main>
      </div>
    </div>
  );
}
