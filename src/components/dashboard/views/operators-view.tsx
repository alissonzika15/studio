"use client";

import * as React from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Plus, Trash2, UserCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Operator } from '@/lib/types';

interface OperatorsViewProps {
  operators: Operator[];
  setOperators: React.Dispatch<React.SetStateAction<Operator[]>>;
}

const operatorSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  number: z.string().min(1, 'Number is required'),
});

export default function OperatorsView({ operators, setOperators }: OperatorsViewProps) {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);

  const form = useForm<z.infer<typeof operatorSchema>>({
    resolver: zodResolver(operatorSchema),
    defaultValues: { name: '', number: '' },
  });

  const addOperator = (data: z.infer<typeof operatorSchema>) => {
    if (operators.some(o => o.number === data.number)) {
      toast({ title: 'Error', description: 'Operator number must be unique.', variant: 'destructive' });
      return;
    }
    const newOperator: Operator = { ...data };
    setOperators(prev => [newOperator, ...prev]);
    toast({ title: 'Success', description: 'Operator added successfully.' });
    form.reset();
    setIsDialogOpen(false);
  };

  const removeOperator = (number: string) => {
    if (operators.length <= 1) {
      toast({ title: 'Error', description: 'Cannot remove the last operator.', variant: 'destructive' });
      return;
    }
    setOperators(prev => prev.filter(o => o.number !== number));
    toast({ title: 'Success', description: 'Operator removed.', variant: 'destructive' });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Gerenciar Operadores</CardTitle>
          <CardDescription>Adicione ou remova operadores do sistema.</CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar Operador
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo Operador</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(addOperator)} className="space-y-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome do Operador</FormLabel>
                    <FormControl><Input placeholder="e.g., John Doe" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="number" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número</FormLabel>
                    <FormControl><Input type="number" placeholder="e.g., 5678" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <DialogFooter>
                  <Button type="submit">Cadastrar</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Número</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {operators.length > 0 ? operators.map(operator => (
              <TableRow key={operator.number}>
                <TableCell className="font-medium">{operator.number}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <UserCircle className="h-5 w-5 text-muted-foreground" />
                    {operator.name}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => removeOperator(operator.number)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={3} className="text-center h-24">Nenhum operador cadastrado.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
