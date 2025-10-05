"use client";

import * as React from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserPlus, LogIn } from 'lucide-react';
import type { Operator } from '@/lib/types';

const loginSchema = z.object({
  operatorNumber: z.string().min(1, 'Operator number is required.'),
});

const registerSchema = z.object({
  newOperatorNumber: z.string().min(1, 'Number is required.'),
  newOperatorName: z.string().min(2, 'Name is required.'),
});

interface LoginFormProps {
  onLogin: (operatorNumber: string) => boolean;
  onRegister: (operator: Operator) => boolean;
  operators: Operator[];
  setOperators: React.Dispatch<React.SetStateAction<Operator[]>>;
}

export default function LoginForm({ onLogin, onRegister, operators, setOperators }: LoginFormProps) {
  const { toast } = useToast();

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { operatorNumber: '' },
  });

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { newOperatorNumber: '', newOperatorName: '' },
  });

  function handleLoginSubmit(values: z.infer<typeof loginSchema>) {
    const success = onLogin(values.operatorNumber);
    if (success) {
      toast({ title: 'Login Successful', description: 'Welcome back!' });
    } else {
      toast({
        title: 'Login Failed',
        description: 'Operator number not found.',
        variant: 'destructive',
      });
    }
  }

  function handleRegisterSubmit(values: z.infer<typeof registerSchema>) {
    const success = onRegister({ number: values.newOperatorNumber, name: values.newOperatorName });
    if (success) {
      toast({ title: 'Registration Successful', description: `Operator ${values.newOperatorName} has been created.` });
      registerForm.reset();
    } else {
      toast({
        title: 'Registration Failed',
        description: 'An operator with this number already exists.',
        variant: 'destructive',
      });
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-headline">Linos POS</CardTitle>
        <CardDescription>Enter your operator number to sign in.</CardDescription>
      </CardHeader>
      <Tabs defaultValue="login" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="login">Login</TabsTrigger>
          <TabsTrigger value="register">Register</TabsTrigger>
        </TabsList>
        <TabsContent value="login">
          <Form {...loginForm}>
            <form onSubmit={loginForm.handleSubmit(handleLoginSubmit)}>
              <CardContent className="space-y-4 pt-6">
                <FormField
                  control={loginForm.control}
                  name="operatorNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Operator Number</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 1234" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full">
                  <LogIn className="mr-2 h-4 w-4" /> Sign In
                </Button>
              </CardFooter>
            </form>
          </Form>
        </TabsContent>
        <TabsContent value="register">
          <Form {...registerForm}>
            <form onSubmit={registerForm.handleSubmit(handleRegisterSubmit)}>
              <CardContent className="space-y-4 pt-6">
                <FormField
                  control={registerForm.control}
                  name="newOperatorNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Operator Number</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="Unique number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={registerForm.control}
                  name="newOperatorName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Operator Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Full name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full" variant="secondary">
                  <UserPlus className="mr-2 h-4 w-4" /> Register
                </Button>
              </CardFooter>
            </form>
          </Form>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
