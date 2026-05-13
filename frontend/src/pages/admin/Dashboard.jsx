import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { 
  TrendingUp, Users, AlertTriangle, FileText, Download, Calendar, Package, MoreVertical, ArrowUpRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import AdminLayout from '../../components/AdminLayout';
import { getInvoices, getSummaryReport } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState({ totalCustomers: 0, totalSales: 0, lowStockItems: [], lowStockCount: 0 });
  const [recentSales, setRecentSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [summaryRes, invoicesRes] = await Promise.all([getSummaryReport(), getInvoices()]);
        setSummary(summaryRes.data);
        setRecentSales((invoicesRes.data || []).slice(0, 5));
      } catch {
        setRecentSales([]);
        setError('Failed to load data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const stats = [
    { 
      title: 'Total Revenue', 
      value: summary.totalSales || 0, 
      prefix: 'Rs ',
      icon: TrendingUp, 
      trend: { value: 12.5, isPositive: true },
    },
    { 
      title: 'Total Customers', 
      value: summary.totalCustomers || 0, 
      icon: Users, 
      trend: { value: 5.2, isPositive: true },
    },
    { 
      title: 'Low Stock Alerts', 
      value: summary.lowStockCount || 0, 
      icon: AlertTriangle, 
      trend: { value: 2.1, isPositive: false },
    },
    { 
      title: 'Total Invoices', 
      value: recentSales.length, 
      icon: FileText, 
    }
  ];

  const chartData = recentSales.length > 0 
    ? recentSales.map(sale => ({ 
        name: `INV-${sale.id}`, 
        amount: Number(sale.finalAmount || 0),
        customers: 1
      })).reverse()
    : Array.from({ length: 5 }).map((_, i) => ({ name: `Day ${i+1}`, amount: 0, customers: 0 }));

  const tableColumns = [
    { 
      header: 'Invoice ID', 
      accessorKey: 'id',
      cell: (row) => <span className="font-mono text-brand font-bold">#{row.id}</span> 
    },
    { 
      header: 'Customer', 
      accessorKey: 'customer',
      cell: (row) => <span className="font-semibold text-white">{row.customer?.fullName || 'Guest'}</span> 
    },
    { 
      header: 'Amount', 
      accessorKey: 'finalAmount',
      cell: (row) => <span className="font-bold">Rs {Number(row.finalAmount || 0).toFixed(2)}</span> 
    },
    { 
      header: 'Date', 
      accessorKey: 'date',
      cell: (row) => <span className="text-text-muted">{new Date(row.date || row.createdAt).toLocaleDateString()}</span> 
    },
    { 
      header: 'Status', 
      accessorKey: 'isPaid',
      cell: (row) => (
        <Badge variant={row.isPaid ? 'success' : 'warning'}>
          {row.isPaid ? 'Paid' : 'Pending'}
        </Badge>
      ) 
    }
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">Overview</h1>
            <p className="text-text-muted mt-1">Welcome back, {user?.fullName || 'Admin'}. Here's what's happening today.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 bg-surface-2 rounded-lg border border-border">
              <Calendar className="w-4 h-4 text-brand" />
              <span className="text-sm font-bold text-white">
                {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
            <button className="vps-button-primary flex items-center gap-2">
              <Download className="w-4 h-4" /> Export Report
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <StatCard key={i} {...stat} delay={i * 0.1} />
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Revenue Chart */}
          <div className="lg:col-span-2 bg-surface rounded-2xl border border-border p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Revenue Overview</h3>
                <p className="text-sm text-text-muted">Recent sales performance</p>
              </div>
              <select className="vps-input py-1.5 px-3 text-sm">
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
                <option>This Year</option>
              </select>
            </div>
            
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--brand)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--brand)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: 'var(--text-muted)' }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: 'var(--text-muted)' }} 
                    tickFormatter={(val) => `Rs ${val >= 1000 ? (val/1000).toFixed(1) + 'k' : val}`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      color: '#fff'
                    }} 
                    itemStyle={{ color: 'var(--brand)', fontWeight: 'bold' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="amount" 
                    stroke="var(--brand)" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorAmount)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Low Stock Widget */}
          <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  Stock Alerts <Badge variant="danger">{summary.lowStockCount}</Badge>
                </h3>
                <p className="text-sm text-text-muted">Items below threshold</p>
              </div>
              <button className="p-1 text-text-muted hover:text-white transition-colors">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-3">
              {summary.lowStockItems?.length > 0 ? (
                summary.lowStockItems.slice(0, 5).map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-surface-2 border border-border hover:border-brand/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-danger/10 flex items-center justify-center text-danger">
                        <Package className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white line-clamp-1">{item.name}</p>
                        <p className="text-[10px] text-brand font-bold tracking-wider uppercase">SKU: {item.sku || 'N/A'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-display font-black text-danger">{item.stockQuantity}</span>
                      <span className="text-[10px] text-text-muted block">LEFT</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center text-success mb-4">
                    <TrendingUp className="w-8 h-8" />
                  </div>
                  <p className="text-white font-bold">Inventory is healthy</p>
                  <p className="text-sm text-text-muted mt-1">No items running low right now.</p>
                </div>
              )}
            </div>

            {summary.lowStockItems?.length > 5 && (
              <button className="w-full mt-4 py-2 bg-surface-2 hover:bg-surface border border-border rounded-lg text-sm font-bold text-brand transition-colors">
                View All Alerts
              </button>
            )}
          </div>

        </div>

        {/* Recent Invoices */}
        <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Recent Transactions</h3>
              <p className="text-sm text-text-muted">Latest sales invoices</p>
            </div>
            <Link to="/admin/purchase-invoices" className="text-sm font-bold text-brand flex items-center gap-1 hover:underline">
              View Ledger <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          
          <DataTable 
            data={recentSales} 
            columns={tableColumns} 
            isLoading={loading}
            itemsPerPage={5}
          />
        </div>

      </div>
    </AdminLayout>
  );
}
