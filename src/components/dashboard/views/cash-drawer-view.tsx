"use client";

import * as React from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import type { Sale, Withdrawal } from '@/lib/types';
import { Receipt, DollarSign, LogOut } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface CashDrawerViewProps {
  sales: Sale[];
  withdrawals: Withdrawal[];
  setWithdrawals: React.Dispatch<React.SetStateAction<Withdrawal[]>>;
  onLogout: () => void;
  setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
}

const withdrawalSchema = z.object({
  amount: z.coerce.number().min(0.01, 'Amount must be positive.'),
  description: z.string().min(2, 'Description is required.'),
});

const closeDrawerSchema = z.object({
  finalCash: z.coerce.number().min(0, 'Final cash value cannot be negative.'),
});

export default function CashDrawerView({ sales, withdrawals, setWithdrawals, onLogout, setSales }: CashDrawerViewProps) {
  const { toast } = useToast();
  const [report, setReport] = React.useState<string | null>(null);

  const withdrawalForm = useForm<z.infer<typeof withdrawalSchema>>({
    resolver: zodResolver(withdrawalSchema),
    defaultValues: { amount: 0, description: 'Sangria' },
  });

  const closeDrawerForm = useForm<z.infer<typeof closeDrawerSchema>>({
    resolver: zodResolver(closeDrawerSchema),
    defaultValues: { finalCash: 0 },
  });

  const handleWithdrawal = (data: z.infer<typeof withdrawalSchema>) => {
    const newWithdrawal: Withdrawal = {
      id: new Date().toISOString(),
      ...data,
      timestamp: new Date().toISOString(),
    };
    setWithdrawals(prev => [...prev, newWithdrawal]);
    toast({ title: 'Success', description: `Withdrawal of R$ ${data.amount.toFixed(2)} made.` });
    withdrawalForm.reset();
  };

  const handleCloseDrawer = (data: z.infer<typeof closeDrawerSchema>) => {
    const totalCashSales = sales
      .filter(s => s.paymentMethod === 'Dinheiro')
      .reduce((acc, s) => acc + s.total, 0);
    
    const totalChangeGiven = sales
      .filter(s => s.paymentMethod === 'Dinheiro')
      .reduce((acc, s) => acc + s.change, 0);

    const totalWithdrawals = withdrawals.reduce((acc, w) => acc + w.amount, 0);
    const expectedCash = totalCashSales - totalChangeGiven - totalWithdrawals;
    const difference = data.finalCash - expectedCash;

    let status = '';
    if (difference > 0) status = `Sobrou R$ ${difference.toFixed(2)}`;
    else if (difference < 0) status = `Faltou R$ ${Math.abs(difference).toFixed(2)}`;
    else status = 'Saldo correto!';

    const reportText = `
=== Fechamento de Caixa ===
Data: ${new Date().toLocaleString('pt-BR')}

Total Vendas (Dinheiro): R$ ${totalCashSales.toFixed(2)}
Total Troco Fornecido: R$ ${totalChangeGiven.toFixed(2)}
Total Retiradas/Sangrias: R$ ${totalWithdrawals.toFixed(2)}
----------------------------------
Valor Esperado no Caixa: R$ ${expectedCash.toFixed(2)}
Valor Final Informado: R$ ${data.finalCash.toFixed(2)}
----------------------------------
Diferença: R$ ${difference.toFixed(2)}
Status: ${status}
==============================
    `;
    setReport(reportText);
    toast({ title: 'Caixa Fechado', description: status });
  };
  
  const handleFinalLogout = () => {
    setSales([]);
    setWithdrawals([]);
    onLogout();
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Retirada / Sangria</CardTitle>
          <CardDescription>Registre retiradas de dinheiro do caixa.</CardDescription>
        </CardHeader>
        <Form {...withdrawalForm}>
          <form onSubmit={withdrawalForm.handleSubmit(handleWithdrawal)}>
            <CardContent className="space-y-4">
              <FormField control={withdrawalForm.control} name="amount" render={({ field }) => (
                <FormItem>
                  <FormLabel>Valor da Retirada</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="number" step="0.01" className="pl-8" {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={withdrawalForm.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
            <CardFooter>
              <Button type="submit">
                <Receipt className="mr-2 h-4 w-4" /> Realizar Retirada
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Fechamento de Caixa</CardTitle>
          <CardDescription>Finalize o dia e confira o saldo do caixa.</CardDescription>
        </CardHeader>
        <Form {...closeDrawerForm}>
          <form onSubmit={closeDrawerForm.handleSubmit(handleCloseDrawer)}>
            <CardContent>
              <FormField control={closeDrawerForm.control} name="finalCash" render={({ field }) => (
                <FormItem>
                  <FormLabel>Valor Final na Gaveta</FormLabel>
                   <FormControl>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="number" step="0.01" className="pl-8" {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
            <CardFooter>
              <Button type="submit" variant="destructive">Fechar Caixa</Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {report && (
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Relatório de Fechamento</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="p-4 bg-muted rounded-md text-sm whitespace-pre-wrap">{report}</pre>
          </CardContent>
          <CardFooter>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button>
                  <LogOut className="mr-2 h-4 w-4" /> Finalizar e Sair
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação irá zerar todos os registros de vendas e retiradas do dia. Esta ação não pode ser desfeita.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleFinalLogout}>Confirmar e Sair</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
