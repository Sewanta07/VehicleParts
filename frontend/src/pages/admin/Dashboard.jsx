import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts';
import { 
  TrendingUp, Users, AlertTriangle, FileText, Download, Calendar, Package, MoreVertical, ArrowUpRight,
  Clock, CheckCircle2, ShieldAlert
} from 'lucide-react';
import { motion } from 'framer-motion';
import AdminLayout from '../../components/AdminLayout';
import { getInvoices, getSummaryReport, getAllAppointments, getFinancialReport } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import Card from '../../components/ui/Card';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState({ totalCustomers: 0, totalSales: 0, lowStockItems: [], lowStockCount: 0 });
  const [recentSales, setRecentSales] = useState([]);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [graphType, setGraphType] = useState('daily');
  const [graphDate, setGraphDate] = useState(new Date().toISOString().slice(0, 10));
  const [graphMonth, setGraphMonth] = useState(new Date().getMonth() + 1);
  const [graphYear, setGraphYear] = useState(new Date().getFullYear());
  const [graphReport, setGraphReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [graphLoading, setGraphLoading] = useState(false);
  const [error, setError] = useState('');
  const [graphError, setGraphError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [summaryRes, invoicesRes, apptsRes] = await Promise.all([
          getSummaryReport(), 
          getInvoices(),
          getAllAppointments()
        ]);
        setSummary(summaryRes.data);
        setRecentSales((invoicesRes.data || []).slice(0, 8));
        setRecentAppointments((apptsRes.data || []).slice(0, 8));
      } catch {
        setRecentSales([]);
        setError('Failed to synchronize data with the terminal.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const loadGraph = async () => {
      try {
        setGraphLoading(true);
        setGraphError('');
        const params = graphType === 'daily'
          ? { type: 'daily', date: graphDate }
          : { type: 'monthly', year: Number(graphYear), month: Number(graphMonth) };
        const res = await getFinancialReport(params);
        setGraphReport(res.data || null);
      } catch {
        setGraphReport(null);
        setGraphError('Failed to load graph data.');
      } finally {
        setGraphLoading(false);
      }
    };

    loadGraph();
  }, [graphType, graphDate, graphMonth, graphYear]);

  const stats = [
    { 
      title: 'Gross Revenue', 
      value: summary.totalSales || 0, 
      prefix: 'Rs ',
      icon: TrendingUp, 
      color: 'success',
      description: 'Total earnings from all processed invoices.'
    },
    { 
      title: 'Active Operatives', 
      value: summary.totalCustomers || 0, 
      icon: Users, 
      color: 'primary',
      description: 'Unique customers registered in the system.'
    },
    { 
      title: 'Stock Criticality', 
      value: summary.lowStockCount || 0, 
      icon: ShieldAlert, 
      color: 'destructive',
      description: 'Items currently below safety threshold.'
    },
    { 
      title: 'Daily Invoices', 
      value: graphReport?.totalInvoices ?? recentSales.length, 
      icon: FileText, 
      color: 'info',
      description: graphType === 'daily' ? 'Invoices generated in the selected day.' : 'Invoices generated in the selected month.'
    }
  ];

  const revenueData = graphReport?.revenueBreakdown?.length
    ? graphReport.revenueBreakdown.map((entry) => ({
        date: entry.label,
        amount: Number(entry.revenue || 0)
      }))
    : graphType === 'monthly'
      ? [
          { date: 'Week 1', amount: 4000 },
          { date: 'Week 2', amount: 3000 },
          { date: 'Week 3', amount: 5000 },
          { date: 'Week 4', amount: 4500 },
        ]
      : [
          { date: '08:00', amount: 1200 },
          { date: '10:00', amount: 2500 },
          { date: '12:00', amount: 1800 },
          { date: '14:00', amount: 3200 },
          { date: '16:00', amount: 2100 },
        ];

  const salesColumns = [
    { 
      header: 'Operator / ID', 
      accessor: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-foreground">{row.customer?.fullName || 'Guest'}</span>
          <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-tighter">INV-#{row.id}</span>
        </div>
      )
    },
    { 
      header: 'Value', 
      accessor: (row) => (
        <span className="font-bold text-primary">Rs {Number(row.finalAmount || 0).toLocaleString()}</span>
      )
    },
    { 
      header: 'Protocol', 
      accessor: (row) => (
        <Badge variant={row.isPaid ? 'success' : 'warning'}>
          {row.isPaid ? 'Processed' : 'Pending'}
        </Badge>
      ) 
    }
  ];

  const apptColumns = [
    { 
      header: 'Service / Client', 
      accessor: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-foreground">{row.serviceType}</span>
          <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{row.customer?.fullName || 'Unknown'}</span>
        </div>
      )
    },
    { 
      header: 'Scheduled', 
      accessor: (row) => (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Clock size={12} />
          <span className="text-xs font-medium">{new Date(row.appointmentDate).toLocaleDateString()}</span>
        </div>
      )
    },
    { 
      header: 'Status', 
      accessor: (row) => (
        <Badge variant={
          row.status === 'Completed' ? 'success' : 
          row.status === 'Approved' ? 'info' : 
          row.status === 'Pending' ? 'warning' : 'destructive'
        }>{row.status}</Badge>
      )
    }
  ];

  return (
    <AdminLayout>
      <div className="space-y-8 pb-10">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">Systems Overview</h1>
            <p className="text-muted-foreground font-medium flex items-center gap-2">
              <Calendar size={16} />
              Protocol active for <span className="text-foreground font-bold">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-stretch gap-3">
            <button className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-radius-md border border-border bg-card text-foreground font-bold shadow-sm hover:border-primary/40 hover:bg-muted/60 transition-all whitespace-nowrap">
              <Download size={18} className="mr-2" />
              Export Report
            </button>
            <Link to="/admin/parts" className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-radius-md bg-primary text-primary-foreground font-bold shadow-[0_10px_20px_rgba(255,90,31,0.18)] hover:bg-primary/90 transition-all whitespace-nowrap">
              <Package size={18} className="mr-2" />
              Inventory Control
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <StatCard key={i} {...stat} />
          ))}
        </div>

        {/* Charts and Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          
          {/* Revenue Analytics */}
          <Card className="xl:col-span-2 p-6 overflow-hidden">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-bold">Financial Performance</h3>
                <p className="text-xs text-muted-foreground font-medium">Revenue trajectory over active cycles</p>
              </div>
              <div className="flex flex-col items-end gap-3">
                <div className="flex items-center gap-2 bg-muted/50 p-1 rounded-radius-md">
                  <button
                    onClick={() => setGraphType('daily')}
                    className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded shadow-sm transition-all ${graphType === 'daily' ? 'bg-card text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    Daily
                  </button>
                  <button
                    onClick={() => setGraphType('monthly')}
                    className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded shadow-sm transition-all ${graphType === 'monthly' ? 'bg-card text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    Monthly
                  </button>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {graphType === 'daily' && (
                    <input
                      type="date"
                      value={graphDate}
                      onChange={(e) => setGraphDate(e.target.value)}
                      className="bg-card border border-border rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary"
                    />
                  )}
                  {graphType === 'monthly' && (
                    <>
                      <select
                        value={graphMonth}
                        onChange={(e) => setGraphMonth(Number(e.target.value))}
                        className="bg-card border border-border rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary"
                      >
                        {Array.from({ length: 12 }, (_, i) => (
                          <option key={i + 1} value={i + 1}>{new Date(2000, i).toLocaleString('default', { month: 'long' })}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        value={graphYear}
                        onChange={(e) => setGraphYear(Number(e.target.value))}
                        className="bg-card border border-border rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary w-24"
                      />
                    </>
                  )}
                </div>
              </div>
            </div>
            
            <div className="h-[350px] w-full">
              {graphError ? (
                <div className="h-full flex items-center justify-center text-sm text-danger font-medium">{graphError}</div>
              ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={graphLoading ? [] : revenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF5A1F" stopOpacity={0.38}/>
                      <stop offset="55%" stopColor="#F97316" stopOpacity={0.18}/>
                      <stop offset="95%" stopColor="#FDBA74" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 10, fontWeight: 700 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 10, fontWeight: 700 }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--card)', 
                      borderColor: 'var(--border)',
                      borderRadius: '12px',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}
                    cursor={{ stroke: '#FF5A1F', strokeWidth: 1 }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="amount" 
                    stroke="#FF5A1F" 
                    strokeWidth={4}
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                    animationDuration={2000}
                  />
                </AreaChart>
              </ResponsiveContainer>
              )}
            </div>
          </Card>

          {/* Quick Actions / Recent Activity */}
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Clock size={20} className="text-primary" />
              System Log
            </h3>
            <div className="space-y-6">
              {(() => {
                const logs = [
                  ...recentSales.map(s => ({
                    title: `Invoice Generated: INV-#${s.id}`,
                    time: new Date(s.date || s.createdAt).toLocaleDateString(),
                    type: 'success',
                    icon: FileText
                  })),
                  ...recentAppointments.map(a => ({
                    title: `Service Booked: ${a.serviceType}`,
                    time: new Date(a.createdAt || a.appointmentDate).toLocaleDateString(),
                    type: 'primary',
                    icon: Calendar
                  }))
                ].slice(0, 5);

                if (logs.length === 0) {
                  return <p className="text-sm text-muted-foreground font-medium text-center py-4">No recent system activity.</p>;
                }

                return logs.map((log, i) => (
                <div key={i} className="flex gap-4 group cursor-default">
                  <div className={`w-10 h-10 rounded-radius-md shrink-0 flex items-center justify-center transition-colors
                    ${log.type === 'success' ? 'bg-success/10 text-success' : 
                      log.type === 'destructive' ? 'bg-destructive/10 text-destructive' :
                      log.type === 'info' ? 'bg-info/10 text-info' : 'bg-primary/10 text-primary'}
                  `}>
                    <log.icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0 border-b border-border/50 pb-4 group-last:border-0">
                    <p className="text-sm font-bold truncate group-hover:text-primary transition-colors">{log.title}</p>
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest mt-1">{log.time}</p>
                  </div>
                </div>
              ))})()}
            </div>
            <button className="w-full mt-4 py-3 text-xs font-bold text-muted-foreground hover:text-primary transition-all uppercase tracking-[0.2em]">View Full Audit Trail</button>
          </Card>
        </div>

        {/* Data Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-xl font-bold">Recent Operative Sales</h3>
              <Link to="/admin/reports" className="text-xs font-bold text-primary hover:underline flex items-center gap-1 uppercase tracking-widest">
                Full Ledger <ArrowUpRight size={14} />
              </Link>
            </div>
            <DataTable 
              columns={salesColumns} 
              data={recentSales} 
              loading={loading}
              emptyMessage="No financial protocols recorded."
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-xl font-bold">Upcoming Services</h3>
              <Link to="/admin/appointments" className="text-xs font-bold text-primary hover:underline flex items-center gap-1 uppercase tracking-widest">
                Master Schedule <ArrowUpRight size={14} />
              </Link>
            </div>
            <DataTable 
              columns={apptColumns} 
              data={recentAppointments} 
              loading={loading}
              emptyMessage="No scheduled maintenance detected."
            />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

