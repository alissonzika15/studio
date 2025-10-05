"use client";

import * as React from 'react';
import type { Operator, Product, Sale, Withdrawal, Section } from '@/lib/types';
import { useLocalStorage } from '@/hooks/use-local-storage';
import LoginForm from '@/components/auth/login-form';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const initialProducts: Product[] = [
  { id: '1', name: 'Soda', code: '101', price: 2.50, stock: 100, imageUrl: PlaceHolderImages[0].imageUrl, imageHint: PlaceHolderImages[0].imageHint },
  { id: '2', name: 'Chips', code: '102', price: 1.75, stock: 80, imageUrl: PlaceHolderImages[1].imageUrl, imageHint: PlaceHolderImages[1].imageHint },
  { id: '3', name: 'Chocolate', code: '103', price: 3.00, stock: 120, imageUrl: PlaceHolderImages[2].imageUrl, imageHint: PlaceHolderImages[2].imageHint },
  { id: '4', name: 'Water', code: '104', price: 1.50, stock: 200, imageUrl: PlaceHolderImages[3].imageUrl, imageHint: PlaceHolderImages[3].imageHint },
  { id: '5', name: 'Sandwich', code: '105', price: 5.50, stock: 50, imageUrl: PlaceHolderImages[4].imageUrl, imageHint: PlaceHolderImages[4].imageHint },
];

const initialOperators: Operator[] = [
  { number: '1234', name: 'Admin' },
  { number: '0000', name: 'Jane Doe' },
];

export default function Home() {
  const [operators, setOperators] = useLocalStorage<Operator[]>('operators', initialOperators);
  const [products, setProducts] = useLocalStorage<Product[]>('products', initialProducts);
  const [sales, setSales] = useLocalStorage<Sale[]>('sales', []);
  const [withdrawals, setWithdrawals] = useLocalStorage<Withdrawal[]>('withdrawals', []);
  const [currentUser, setCurrentUser] = React.useState<Operator | null>(null);
  const [activeSection, setActiveSection] = React.useState<Section>('sales');

  const handleLogin = (operatorNumber: string) => {
    const operator = operators.find(o => o.number === operatorNumber);
    if (operator) {
      setCurrentUser(operator);
      setActiveSection('sales');
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };
  
  const handleRegister = (newOperator: Operator) => {
    if (operators.some(o => o.number === newOperator.number)) {
      return false; // Number already exists
    }
    setOperators(prev => [...prev, newOperator]);
    return true;
  };

  if (!currentUser) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-8">
        <LoginForm onLogin={handleLogin} onRegister={handleRegister} operators={operators} setOperators={setOperators} />
      </main>
    );
  }

  return (
    <DashboardLayout
      currentUser={currentUser}
      onLogout={handleLogout}
      activeSection={activeSection}
      setActiveSection={setActiveSection}
      products={products}
      setProducts={setProducts}
      operators={operators}
      setOperators={setOperators}
      sales={sales}
      setSales={setSales}
      withdrawals={withdrawals}
      setWithdrawals={setWithdrawals}
    />
  );
}
