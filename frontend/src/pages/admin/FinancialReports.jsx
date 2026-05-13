import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, TrendingUp, DollarSign, ShoppingBag, Percent, Calendar, 
  Download, Activity, Layers, FileBarChart, AlertCircle
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell
} from 'recharts';
import AdminLayout from '../../components/AdminLayout';
import { getFinancialReport } from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import StatCard from '../../components/ui/StatCard';

export default function FinancialReports() {
  const [type, setType] = useState('daily');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState(null);

  const generate = async () => {
    setLoading(true);
    setError('');
    try {
      const params = type === 'daily'
        ? { type, date }
        : type === 'monthly'
          ? { type, year: Number(year), month: Number(month) }
          : { type, year: Number(year) };
      const res = await getFinancialReport(params);
      setReport(res.data);
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to generate financial report.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generate();
  }, [type, date, month, year]); // Auto-refresh when parameters change

  const topParts = report?.topSellingParts || [];
  const breakdown = report?.revenueBreakdown || [];

  const handleExportCSV = () => {
    if (!topParts || topParts.length === 0) return;
    
    const headers = ['Rank', 'Part Name', 'Units Sold', 'Revenue Generated'];
    const csvRows = [headers.join(',')];
    
    topParts.forEach((part, idx) => {
      const rank = idx + 1;
      const name = `"${part.partName}"`;
      const units = part.quantitySold || 0;
      const revenue = part.revenue || 0;
      
      csvRows.push([rank, name, units, revenue].join(','));
    });
    
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financial-report-${type}-${date}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  // Transform breakdown data for Recharts
  const chartData = breakdown.map(d => ({
    name: d.label,
    amount: Number(d.amount || d.revenue || 0)
  }));

  const stats = [
    { 
      title: 'Gross Revenue', 
      value: report?.totalRevenue || 0, 
      prefix: 'Rs ',
      icon: DollarSign 
    },
    { 
      title: 'Total Invoices', 
      value: report?.totalInvoices || 0, 
      icon: ShoppingBag 
    },
    { 
      title: 'Loyalty Discounts', 
      value: report?.totalDiscountsGiven || 0, 
      prefix: 'Rs ',
      icon: Percent,
      trend: { value: 'Given to Customers', isPositive: false }
    },
    { 
      title: 'Units Sold', 
      value: topParts.reduce((sum, x) => sum + Number(x.quantitySold || 0), 0), 
      icon: Activity 
    }
  ];

  const tableColumns = [
    {
      header: 'Rank',
      id: 'rank',
      cell: (row, idx) => (
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${idx === 0 ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'bg-surface-2 text-text-muted'}`}>
          #{idx + 1}
        </div>
      )
    },
    {
      header: 'Part Details',
      accessorKey: 'partName',
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-white">{row.partName}</span>
          <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Inventory Item</span>
        </div>
      )
    },
    {
      header: 'Units Sold',
      accessorKey: 'quantitySold',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Layers size={14} className="text-text-muted" />
          <span className="font-mono font-bold text-white">{row.quantitySold}</span>
        </div>
      )
    },
    {
      header: 'Revenue Generated',
      accessorKey: 'revenue',
      cell: (row) => (
        <div className="flex flex-col items-end">
          <span className="font-mono font-bold text-brand">Rs {Number(row.revenue || 0).toLocaleString()}</span>
          <div className="w-24 h-1.5 bg-surface-2 rounded-full mt-1.5 overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(Number(row.revenue || 0) / (report?.totalRevenue || 1)) * 100}%` }}
              className="h-full bg-brand"
            />
          </div>
        </div>
      )
    }
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-surface-2 border border-border p-3 rounded-lg shadow-xl">
          <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">{label}</p>
          <p className="text-sm font-mono font-bold text-brand">
            Rs {payload[0].value.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        
        {/* Header & Controls */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">Financial Reports</h1>
            <p className="text-text-muted mt-1">Detailed analysis of sales, revenue, and inventory performance.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 bg-surface p-2 rounded-2xl border border-border shadow-sm">
            <div className="flex items-center gap-1 bg-surface-2 p-1 rounded-xl">
              {['daily', 'monthly', 'yearly'].map((t) => (
                <button 
                  key={t} 
                  onClick={() => setType(t)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                    type === t 
                      ? 'bg-brand text-white shadow-md' 
                      : 'text-text-muted hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="h-8 w-[1px] bg-border mx-1 hidden sm:block" />

            <div className="flex items-center gap-2">
              {type === 'daily' && (
                <div className="relative">
                  <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand" />
                  <input 
                    type="date" 
                    value={date} 
                    onChange={(e) => setDate(e.target.value)} 
                    className="vps-input pl-9 py-1.5 text-xs h-9 w-36"
                  />
                </div>
              )}
              {type === 'monthly' && (
                <div className="flex items-center gap-2">
                  <select 
                    value={month} 
                    onChange={(e) => setMonth(e.target.value)}
                    className="vps-input py-1.5 px-3 text-xs h-9 w-28 appearance-none"
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i+1} value={i+1}>{new Date(2000, i).toLocaleString('default', { month: 'short' })}</option>
                    ))}
                  </select>
                  <input 
                    type="number" 
                    value={year} 
                    onChange={(e) => setYear(e.target.value)} 
                    className="vps-input py-1.5 px-3 text-xs h-9 w-20"
                  />
                </div>
              )}
              {type === 'yearly' && (
                <input 
                  type="number" 
                  value={year} 
                  onChange={(e) => setYear(e.target.value)} 
                  className="vps-input py-1.5 px-3 text-xs h-9 w-24"
                />
              )}
              
              <button 
                onClick={generate} 
                disabled={loading}
                className="w-9 h-9 flex items-center justify-center bg-surface-2 hover:bg-brand/10 hover:text-brand text-text-muted rounded-xl transition-colors border border-border disabled:opacity-50"
                title="Refresh Data"
              >
                <BarChart3 size={16} />
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 text-danger flex items-center gap-3">
            <AlertCircle size={20} className="shrink-0" />
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <StatCard key={i} {...stat} delay={i * 0.1} />
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Chart */}
          <div className="lg:col-span-2 bg-surface rounded-2xl border border-border p-6 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  Revenue Breakdown
                </h3>
                <p className="text-[10px] text-brand font-bold uppercase tracking-widest mt-0.5">
                  {report?.period || 'Total Distribution'}
                </p>
              </div>
              <Badge variant="secondary">Live Data</Badge>
            </div>
            
            <div className="flex-1 min-h-[300px] w-full">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fill: 'var(--text-muted)' }} 
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fill: 'var(--text-muted)' }} 
                      tickFormatter={(val) => `Rs ${val >= 1000 ? (val/1000).toFixed(0) + 'k' : val}`}
                    />
                    <RechartsTooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} content={<CustomTooltip />} />
                    <Bar dataKey="amount" radius={[4, 4, 0, 0]} maxBarSize={50}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="var(--brand)" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 rounded-full bg-surface-2 flex items-center justify-center text-text-muted mb-3">
                    <Activity size={20} />
                  </div>
                  <p className="text-sm font-bold text-text-muted">Insufficient data for visualization.</p>
                </div>
              )}
            </div>
          </div>

          {/* Top Sellers Overview */}
          <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center">
                <TrendingUp size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">Top Sellers</h4>
                <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">High Demand Parts</p>
              </div>
            </div>
            
            <div className="flex-1 space-y-5 overflow-y-auto pr-2">
              {topParts.slice(0, 5).map((p, i) => (
                <div key={i} className="flex items-center gap-4 group">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-colors ${i === 0 ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'bg-surface-2 text-text-muted group-hover:bg-brand/10 group-hover:text-brand'}`}>
                    0{i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate">{p.partName}</p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <div className="flex-1 h-1.5 bg-surface-2 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${(p.quantitySold / (topParts[0]?.quantitySold || 1)) * 100}%` }}
                          className="h-full bg-success"
                        />
                      </div>
                      <span className="text-xs font-mono font-bold text-text-muted">{p.quantitySold} units</span>
                    </div>
                  </div>
                </div>
              ))}
              {topParts.length === 0 && (
                <div className="py-8 text-center">
                  <p className="text-sm font-bold text-text-muted italic">No sales activity recorded.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full Breakdown Table */}
        <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-surface-2 flex items-center justify-center text-text-muted">
                <FileBarChart size={20} />
              </div>
              <div>
                <h4 className="text-lg font-bold text-white">Report Details</h4>
                <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5">Comprehensive Financial Breakdown</p>
              </div>
            </div>
            <button className="vps-button-secondary flex items-center gap-2" onClick={handleExportCSV}>
              <Download size={16} /> Export CSV
            </button>
          </div>
          <DataTable 
            columns={tableColumns} 
            data={topParts} 
            isLoading={loading}
          />
        </div>

      </div>
    </AdminLayout>
  );
}
