import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Package, ShoppingCart, Plus, Trash2, CreditCard, 
  Receipt, Tag, Minus, CheckCircle2, AlertCircle, ChevronDown
} from 'lucide-react';
import StaffLayout from '../../components/StaffLayout';
import { createInvoice, getCustomers, getParts } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';

export default function CreateInvoice() {
  const { user } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [parts, setParts] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [selectedPartId, setSelectedPartId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isCredit, setIsCredit] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [customerInvoicesCount, setCustomerInvoicesCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const [customersRes, partsRes] = await Promise.all([getCustomers(), getParts()]);
        setCustomers(customersRes.data || []);
        setParts(partsRes.data || []);
      } catch (err) {
        setIsError(true);
        setMessage(err?.response?.data?.message || 'Could not load required data. Please check your connection.');
      }
    };
    load();
  }, []);

  const selectedPart = useMemo(
    () => parts.find((p) => p.id === Number(selectedPartId)),
    [parts, selectedPartId]
  );

  useEffect(() => {
    if (customerId) {
      const customer = customers.find(c => c.id === Number(customerId));
      setCustomerInvoicesCount(customer?.invoices?.length || 0);
    } else {
      setCustomerInvoicesCount(0);
    }
  }, [customerId, customers]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
    [items]
  );
  
  // Loyalty Discount: 10% for repeat customers OR orders over 5000
  const isLoyal = customerInvoicesCount > 0;
  const discount = (isLoyal || subtotal > 5000) ? subtotal * 0.1 : 0;
  const total = subtotal - discount;

  const addItem = () => {
    if (!selectedPart || quantity < 1) return;
    if (quantity > selectedPart.stockQuantity) {
      setIsError(true);
      setMessage(`Stock Alert: Only ${selectedPart.stockQuantity} units remaining.`);
      return;
    }
    const existing = items.find((i) => i.partId === selectedPart.id);
    if (existing) {
      const nextQuantity = existing.quantity + quantity;
      if (nextQuantity > selectedPart.stockQuantity) {
        setIsError(true);
        setMessage(`Limit reached for ${selectedPart.name}. Max stock is ${selectedPart.stockQuantity}.`);
        return;
      }
      setItems(items.map((i) => i.partId === selectedPart.id ? { ...i, quantity: nextQuantity } : i));
    } else {
      setItems([...items, { partId: selectedPart.id, partName: selectedPart.name, quantity, unitPrice: selectedPart.price }]);
    }
    setIsError(false);
    setMessage('');
    setQuantity(1);
    setSelectedPartId('');
  };

  const removeItem = (partId) => setItems(items.filter((i) => i.partId !== partId));

  const handleSubmit = async () => {
    if (!customerId || items.length === 0) return;
    setLoading(true);
    setMessage('');
    setIsError(false);
    try {
      await createInvoice({
        customerId: Number(customerId),
        isCredit,
        createdByStaffId: user?.id || 0,
        items: items.map((i) => ({ partId: i.partId, quantity: i.quantity }))
      });
      setItems([]);
      setCustomerId('');
      setIsCredit(false);
      setMessage('Invoice created successfully.');
      setIsError(false);
      
      setTimeout(() => setMessage(''), 5000);
    } catch (err) {
      const serverMessage = err?.response?.data?.message || 'Transaction failed. Please verify stock levels.';
      setMessage(serverMessage);
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  const tableColumns = [
    { 
      header: 'Part', 
      accessorKey: 'partName',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-primary">
            <Package size={14} />
          </div>
          <span className="font-bold text-foreground">{row.partName}</span>
        </div>
      ) 
    },
    { 
      header: 'Qty', 
      accessorKey: 'quantity',
      cell: (row) => <Badge variant="secondary">{row.quantity}x</Badge> 
    },
    { 
      header: 'Unit Price', 
      accessorKey: 'unitPrice',
      cell: (row) => <span className="text-muted-foreground font-mono">Rs {row.unitPrice.toLocaleString()}</span> 
    },
    { 
      header: 'Subtotal', 
      accessorKey: 'subtotal',
      cell: (row) => <span className="font-mono font-bold text-foreground">Rs {(row.quantity * row.unitPrice).toLocaleString()}</span> 
    },
    { 
      header: '', 
      id: 'actions',
      cell: (row) => (
        <button 
          onClick={() => removeItem(row.partId)}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          title="Remove Item"
        >
          <Trash2 size={16} />
        </button>
      ) 
    }
  ];

  return (
    <StaffLayout>
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left: Form Area */}
        <div className="flex-1 space-y-6">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Create Invoice</h1>
            <p className="text-muted-foreground mt-1">Process sales transactions and print invoices.</p>
          </div>

          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-foreground">Invoice Details</h3>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Customer & Payment</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Customer</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                  <select 
                    value={customerId} 
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="w-full pl-10 py-3 bg-background border border-border rounded-md text-foreground appearance-none focus:outline-none focus:border-primary"
                  >
                    <option value="">Select a customer...</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>{c.fullName} ({c.phone})</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                </div>
              </div>

              <div className="flex flex-col justify-end">
                <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${isCredit ? 'bg-primary/5 border-primary/30' : 'bg-muted border-border hover:border-muted-foreground'}`}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${isCredit ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'bg-card text-muted-foreground'}`}>
                    <CreditCard size={20} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-foreground">Credit Sale</p>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Deferred payment</p>
                  </div>
                  <input 
                    type="checkbox" 
                    className="hidden"
                    checked={isCredit} 
                    onChange={(e) => setIsCredit(e.target.checked)} 
                  />
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${isCredit ? 'border-primary bg-primary' : 'border-border'}`}>
                    {isCredit && <CheckCircle2 size={12} className="text-white" />}
                  </div>
                </label>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-foreground">Cart Items</h3>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Add parts and products</p>
            </div>
            
            {/* Quick Add Form */}
            <div className="bg-muted p-4 rounded-xl border border-border mb-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Select Part</label>
                  <div className="relative">
                    <Package className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                    <select 
                      value={selectedPartId} 
                      onChange={(e) => setSelectedPartId(e.target.value)}
                      className="w-full pl-10 py-3 bg-background border border-border rounded-md text-foreground appearance-none focus:outline-none focus:border-primary"
                    >
                      <option value="">Search for a part...</option>
                      {parts.map((p) => (
                        <option key={p.id} value={p.id}>{p.name} (Rs {p.price} · {p.stockQuantity} in stock)</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Quantity</label>
                  <div className="flex items-center bg-card border border-border rounded-xl h-[42px] overflow-hidden">
                    <button 
                      type="button" 
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className="w-10 h-full flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Minus size={14} />
                    </button>
                    <input 
                      type="number" 
                      value={quantity} 
                      onChange={(e) => setQuantity(Number(e.target.value))} 
                      className="flex-1 w-full text-center bg-transparent text-sm font-mono font-bold focus:outline-none text-foreground" 
                    />
                    <button 
                      type="button" 
                      onClick={() => setQuantity(q => q + 1)}
                      className="w-10 h-full flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <button 
                  onClick={addItem} 
                  className="btn-primary h-[42px] w-full flex items-center justify-center gap-2"
                  disabled={!selectedPartId}
                >
                  <Plus size={16} /> Add
                </button>
              </div>
            </div>

            {/* Cart Table */}
            <div className="min-h-[200px]">
              <DataTable 
                columns={tableColumns} 
                data={items}
                isLoading={false}
              />
              {items.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                    <ShoppingCart size={24} />
                  </div>
                  <p className="text-sm font-bold text-muted-foreground italic">No items added to the cart yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Summary Area */}
        <div className="lg:w-[400px] shrink-0 space-y-6 sticky top-24 h-max">
          <Card className="border-none shadow-elevated bg-gradient-to-br from-card to-muted overflow-hidden border border-border">
            <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
              <Receipt size={120} className="text-primary" />
            </div>
            <div className="relative z-10">
              <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                <Receipt className="text-primary" size={24} /> Order Summary
              </h3>

              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-medium">Subtotal</span>
                  <span className="font-mono font-bold text-foreground">Rs {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground font-medium">Discount</span>
                    {isLoyal && <Badge variant="success" size="sm">REPEAT</Badge>}
                    {discount > 0 && !isLoyal && <Badge variant="success" size="sm">BULK</Badge>}
                  </div>
                  <span className="font-mono font-bold text-success">- Rs {discount.toLocaleString()}</span>
                </div>
                <div className="h-px bg-border my-4" />
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Grand Total</p>
                    <p className="text-3xl font-mono font-black text-foreground">Rs {total.toLocaleString()}</p>
                  </div>
                  <div className={`p-2 rounded-xl ${isCredit ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'}`}>
                    {isCredit ? <CreditCard size={20} /> : <CheckCircle2 size={20} />}
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-3">
                <button 
                  className="btn-primary w-full h-[54px] text-base flex justify-center items-center"
                  onClick={handleSubmit} 
                  disabled={loading || !customerId || items.length === 0}
                >
                  {loading ? (
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    'Generate Invoice'
                  )}
                </button>
                <button 
                  className="px-4 py-3 border border-border rounded-md text-muted-foreground hover:bg-muted font-medium transition-all w-full text-center disabled:opacity-50"
                  onClick={() => setItems([])}
                  disabled={items.length === 0}
                >
                  Clear Cart
                </button>
              </div>

              <AnimatePresence>
                {message && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className={`mt-6 p-4 rounded-xl flex items-center gap-3 text-sm font-bold ${isError ? 'bg-danger/10 text-danger border border-danger/20' : 'bg-success/10 text-success border border-success/20'}`}
                  >
                    {isError ? <AlertCircle size={18} className="shrink-0" /> : <CheckCircle2 size={18} className="shrink-0" />}
                    {message}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Card>

          {/* Quick Info */}
          <Card className="bg-primary/5 border border-primary/20 p-6">
            <h4 className="text-[10px] font-bold text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
              <Tag size={14} /> Discount Logic
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Repeat customers (1+ past invoices) OR orders above <span className="font-bold text-foreground">Rs 5,000</span> automatically qualify for a <span className="text-success font-bold">10% Loyalty Discount</span>.
            </p>
          </Card>
        </div>
      </div>
    </StaffLayout>
  );
}
