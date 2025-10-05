"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Printer } from 'lucide-react';
import type { Sale } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

interface HistoryViewProps {
  sales: Sale[];
}

export default function HistoryView({ sales }: HistoryViewProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 no-print">
        <div>
          <h1 className="text-2xl font-bold">Histórico de Vendas</h1>
          <p className="text-muted-foreground">Veja todas as vendas do dia.</p>
        </div>
        <Button onClick={handlePrint}>
          <Printer className="mr-2 h-4 w-4" />
          Imprimir Histórico
        </Button>
      </div>

      <div className="printable-area">
        <Card>
          <CardHeader className="hidden print:block">
            <CardTitle>Relatório de Vendas</CardTitle>
            <CardDescription>Data: {new Date().toLocaleDateString('pt-BR')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Operador</TableHead>
                  <TableHead>Produtos</TableHead>
                  <TableHead>Pagamento</TableHead>
                  <TableHead className="text-right">Troco</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sales.length > 0 ? sales.map(sale => (
                  <TableRow key={sale.id}>
                    <TableCell>{sale.operatorName}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {sale.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
                    </TableCell>
                    <TableCell>
                      <Badge variant={sale.paymentMethod === 'Dinheiro' ? 'secondary' : sale.paymentMethod === 'Cartão' ? 'outline' : 'default'}>
                        {sale.paymentMethod}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">R$ {sale.change.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-medium">R$ {sale.total.toFixed(2)}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center h-24">Nenhuma venda registrada hoje.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
