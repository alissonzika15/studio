"use client";

import * as React from 'react';
import { Plus, X, Loader2, Wand2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Product, CartItem, Sale, Operator } from '@/lib/types';
import { suggestAdditionalItems } from '@/ai/flows/suggest-additional-items';

interface SalesViewProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  sales: Sale[];
  setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
  currentUser: Operator;
}

export default function SalesView({ products, setProducts, sales, setSales, currentUser }: SalesViewProps) {
  const { toast } = useToast();
  const [cartItems, setCartItems] = React.useState<CartItem[]>([]);
  const [productCode, setProductCode] = React.useState('');
  const [quantity, setQuantity] = React.useState(1);
  const [paymentMethod, setPaymentMethod] = React.useState<'Dinheiro' | 'Cartão' | 'PIX'>('Dinheiro');
  const [amountReceived, setAmountReceived] = React.useState(0);
  
  const [suggestedItems, setSuggestedItems] = React.useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = React.useState(false);

  const subtotal = React.useMemo(() => cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0), [cartItems]);
  const change = React.useMemo(() => (paymentMethod === 'Dinheiro' && amountReceived > subtotal) ? amountReceived - subtotal : 0, [subtotal, amountReceived, paymentMethod]);

  React.useEffect(() => {
    if (cartItems.length > 0) {
      const fetchSuggestions = async () => {
        setLoadingSuggestions(true);
        try {
          const currentItemNames = cartItems.map(item => item.name);
          const result = await suggestAdditionalItems({ currentItems: currentItemNames });
          // Filter out items already in the cart
          const newSuggestions = result.suggestedItems.filter(suggestion => 
            !cartItems.some(cartItem => cartItem.name.toLowerCase() === suggestion.toLowerCase())
          );
          setSuggestedItems(newSuggestions.slice(0, 3)); // Limit to 3 suggestions
        } catch (error) {
          console.error("Failed to fetch suggestions:", error);
        } finally {
          setLoadingSuggestions(false);
        }
      };
      fetchSuggestions();
    } else {
      setSuggestedItems([]);
    }
  }, [cartItems]);

  const addProductToCart = (code: string, qty: number = 1) => {
    const product = products.find(p => p.code === code);
    if (!product) {
      toast({ title: 'Erro', description: 'Produto não encontrado.', variant: 'destructive' });
      return;
    }
    if (product.stock < qty) {
      toast({ title: 'Erro', description: 'Estoque insuficiente.', variant: 'destructive' });
      return;
    }

    setProducts(prevProducts => prevProducts.map(p => p.id === product.id ? { ...p, stock: p.stock - qty } : p));
    
    setCartItems(prevCart => {
      const existingItem = prevCart.find(item => item.productId === product.id);
      if (existingItem) {
        return prevCart.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + qty } : item);
      }
      return [...prevCart, { productId: product.id, name: product.name, price: product.price, quantity: qty }];
    });
    
    toast({ title: 'Produto Adicionado', description: `${product.name} foi adicionado ao carrinho.` });
  };
  
  const handleAddClick = () => {
    if (productCode) {
      addProductToCart(productCode, quantity);
      setProductCode('');
      setQuantity(1);
    }
  };

  const handleSuggestionClick = (itemName: string) => {
    const product = products.find(p => p.name === itemName);
    if (product) {
      addProductToCart(product.code, 1);
    }
  };

  const removeFromCart = (productId: string) => {
    const itemInCart = cartItems.find(item => item.productId === productId);
    if (!itemInCart) return;

    setProducts(prevProducts => prevProducts.map(p => p.id === productId ? { ...p, stock: p.stock + itemInCart.quantity } : p));
    setCartItems(prevCart => prevCart.filter(item => item.productId !== productId));
    toast({ title: 'Produto Removido', description: `${itemInCart.name} foi removido do carrinho.` });
  };

  const cancelSale = () => {
    if (cartItems.length === 0) return;
    cartItems.forEach(item => {
      setProducts(prevProducts => prevProducts.map(p => p.id === item.productId ? { ...p, stock: p.stock + item.quantity } : p));
    });
    setCartItems([]);
    toast({ title: 'Venda Cancelada', description: 'O carrinho foi esvaziado.', variant: 'destructive' });
  };

  const finalizeSale = () => {
    if (cartItems.length === 0) {
      toast({ title: 'Erro', description: 'Carrinho vazio.', variant: 'destructive' });
      return;
    }
    if (paymentMethod === 'Dinheiro' && amountReceived < subtotal) {
      toast({ title: 'Erro', description: 'Valor recebido é menor que o subtotal.', variant: 'destructive' });
      return;
    }

    const newSale: Sale = {
      id: new Date().toISOString(),
      operatorName: currentUser.name,
      items: cartItems,
      total: subtotal,
      paymentMethod,
      amountReceived,
      change,
      timestamp: new Date().toISOString(),
    };
    setSales(prevSales => [newSale, ...prevSales]);
    setCartItems([]);
    setAmountReceived(0);
    setPaymentMethod('Dinheiro');
    toast({ title: 'Venda Finalizada!', description: `Total: R$ ${subtotal.toFixed(2)}`, className: "bg-green-500 text-white" });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Nova Venda</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label htmlFor="productCode" className="text-sm font-medium">Código do Produto</label>
                <Input
                  id="productCode"
                  placeholder="Digite o código e pressione Enter"
                  value={productCode}
                  onChange={e => setProductCode(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddClick()}
                />
              </div>
              <div>
                <label htmlFor="quantity" className="text-sm font-medium">Qtd.</label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  className="w-20"
                  value={quantity}
                  onChange={e => setQuantity(parseInt(e.target.value) || 1)}
                  onKeyDown={e => e.key === 'Enter' && handleAddClick()}
                />
              </div>
              <Button onClick={handleAddClick} aria-label="Adicionar Produto">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Carrinho</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-96 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produto</TableHead>
                    <TableHead className="text-right">Preço</TableHead>
                    <TableHead className="text-center">Qtd</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cartItems.length > 0 ? (
                    cartItems.map(item => (
                      <TableRow key={item.productId}>
                        <TableCell>{item.name}</TableCell>
                        <TableCell className="text-right">R$ {item.price.toFixed(2)}</TableCell>
                        <TableCell className="text-center">{item.quantity}</TableCell>
                        <TableCell className="text-right">R$ {(item.price * item.quantity).toFixed(2)}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.productId)}>
                            <X className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">O carrinho está vazio.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {suggestedItems.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wand2 className="h-5 w-5 text-primary" />
                Sugestões para você
              </CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2">
              {loadingSuggestions ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                suggestedItems.map(item => (
                  <Button key={item} variant="outline" onClick={() => handleSuggestionClick(item)}>
                    <Plus className="mr-2 h-4 w-4" /> {item}
                  </Button>
                ))
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>Pagamento</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-4xl font-bold text-right">R$ {subtotal.toFixed(2)}</div>
            <div>
              <label className="text-sm font-medium">Forma de Pagamento</label>
              <Select value={paymentMethod} onValueChange={(v: 'Dinheiro' | 'Cartão' | 'PIX') => { setPaymentMethod(v); setAmountReceived(0); }}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                  <SelectItem value="Cartão">Cartão</SelectItem>
                  <SelectItem value="PIX">PIX</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {paymentMethod === 'Dinheiro' && (
              <div>
                <label className="text-sm font-medium">Valor Recebido</label>
                <Input
                  type="number"
                  placeholder="R$ 0,00"
                  value={amountReceived || ''}
                  onChange={e => setAmountReceived(parseFloat(e.target.value) || 0)}
                />
              </div>
            )}
            <div className="flex justify-between items-center text-lg">
              <span>Troco:</span>
              <span className="font-bold">R$ {change.toFixed(2)}</span>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <Button className="w-full bg-accent hover:bg-accent/90" size="lg" onClick={finalizeSale} disabled={cartItems.length === 0}>
               <Check className="mr-2 h-4 w-4" /> Finalizar Venda
            </Button>
            <Button variant="destructive" className="w-full" onClick={cancelSale} disabled={cartItems.length === 0}>
              <X className="mr-2 h-4 w-4" /> Cancelar
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
