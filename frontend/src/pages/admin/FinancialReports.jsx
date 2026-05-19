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
import { downloadCsv } from '../../utils/csv';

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
    if (!report) return;

    const topSellingRows = (report.topSellingParts || []).map(p => [p.partName, p.quantitySold, p.revenue]);
    const breakdownRows = (report.revenueBreakdown || []).map(b => [b.label, b.amount || b.revenue || 0]);

    downloadCsv({
      filename: `Financial_Report_${(report.period || 'report').replace(/ /g, '_')}.csv`,
      title: `Financial Report - ${report.period || 'Report'}`,
      metadata: [
        ['Generated At', new Date().toLocaleString()],
        ['Report Type', type],
        ['Date', date],
        ['Month', month],
        ['Year', year]
      ],
      headers: ['Section', 'Metric', 'Value'],
      rows: [
        ['Summary', 'Total Revenue', report.totalRevenue || 0],
        ['Summary', 'Total Profit', report.totalProfit || 0],
        ['Summary', 'Total Purchases', report.totalPurchases || 0],
        ['Summary', 'Total Invoices', report.totalInvoices || 0],
        ['Summary', 'Total Discounts Given', report.totalDiscountsGiven || 0],
        ['', '', ''],
        ...topSellingRows.map(row => ['Top Selling Parts', row[0], `${row[1]} / Rs ${row[2]}`]),
        ['', '', ''],
        ...breakdownRows.map(row => ['Revenue Breakdown', row[0], row[1]])
      ]
    });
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
      title: 'Net Profit', 
      value: report?.totalProfit || 0, 
      prefix: 'Rs ',
      icon: TrendingUp,
      isSuccess: (report?.totalProfit || 0) >= 0
    },
    { 
      title: 'Total Purchases', 
      value: report?.totalPurchases || 0, 
      prefix: 'Rs ',
      icon: ShoppingBag,
      color: 'info'
    },
    { 
      title: 'Total Invoices', 
      value: report?.totalInvoices || 0, 
      icon: FileBarChart 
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
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${idx === 0 ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-muted text-muted-foreground'}`}>
          #{idx + 1}
        </div>
      )
    },
    {
      header: 'Part Details',
      accessorKey: 'partName',
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-foreground">{row.partName}</span>
          <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Inventory Item</span>
        </div>
      )
    },
    {
      header: 'Units Sold',
      accessorKey: 'quantitySold',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Layers size={14} className="text-muted-foreground" />
          <span className="font-mono font-bold text-foreground">{row.quantitySold}</span>
        </div>
      )
    },
    {
      header: 'Revenue Generated',
      accessorKey: 'revenue',
      cell: (row) => (
        <div className="flex flex-col items-end">
          <span className="font-mono font-bold text-primary">Rs {Number(row.revenue || 0).toLocaleString()}</span>
          <div className="w-24 h-1.5 bg-muted rounded-full mt-1.5 overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(Number(row.revenue || 0) / (report?.totalRevenue || 1)) * 100}%` }}
              className="h-full bg-primary"
            />
          </div>
        </div>
      )
    }
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-muted border border-border p-3 rounded-lg shadow-xl">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{label}</p>
          <p className="text-sm font-mono font-bold text-primary">
            Rs {payload[0].value.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h1 className="text-2xl font-bold text-foreground">Financial Reports</h1>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex bg-muted rounded-lg p-1 border border-border">
              {['daily', 'monthly', 'yearly'].map((t) => (
                <button 
                  key={t} 
                  onClick={() => setType(t)}
                  className={`px-3 py-1 rounded-md text-xs font-bold capitalize transition-all ${
                    type === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {type === 'daily' && (
              <input 
                type="date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)} 
                className="bg-muted border border-border rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary"
              />
            )}
            {type === 'monthly' && (
              <div className="flex gap-2">
                <select 
                  value={month} 
                  onChange={(e) => setMonth(e.target.value)}
                  className="bg-muted border border-border rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i+1} value={i+1}>{new Date(2000, i).toLocaleString('default', { month: 'long' })}</option>
                  ))}
                </select>
                <input 
                  type="number" 
                  value={year} 
                  onChange={(e) => setYear(e.target.value)} 
                  className="bg-muted border border-border rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary w-20"
                />
              </div>
            )}
            {type === 'yearly' && (
              <input 
                type="number" 
                value={year} 
                onChange={(e) => setYear(e.target.value)} 
                className="bg-muted border border-border rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary w-24"
              />
            )}

            <button 
              onClick={handleExportCSV}
              className="bg-primary text-primary-foreground px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-primary/90 transition-colors flex items-center gap-2"
            >
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {stats.map((stat, i) => (
            <div key={i} className="bg-card p-4 rounded-lg border border-border">
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mb-1">{stat.title}</p>
              <p className="text-lg font-bold text-foreground">
                {stat.prefix}{stat.value.toLocaleString()}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-card rounded-lg border border-border p-6">
            <h3 className="text-lg font-bold text-foreground mb-4">Revenue Breakdown</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                  <YAxis tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', color: 'var(--foreground)', borderRadius: '12px', boxShadow: '0 12px 30px rgba(0,0,0,0.14)' }}
                  />
                  <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={index % 2 === 0 ? '#FF5A1F' : '#F97316'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-card rounded-lg border border-border p-6">
            <h3 className="text-lg font-bold text-foreground mb-4">Top Selling Parts</h3>
            <div className="space-y-4">
              {topParts.map((part, i) => (
                <div key={i} className="flex justify-between items-center border-b border-border pb-2 last:border-0">
                  <div>
                    <p className="font-bold text-foreground text-sm">{part.partName}</p>
                    <p className="text-xs text-muted-foreground">{part.quantitySold} units sold</p>
                  </div>
                  <p className="font-bold text-primary text-sm">Rs {Number(part.revenue || 0).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
