import React, { useEffect, useState } from 'react';
import { 
  Users, Download, FileText, Search, Filter, 
  TrendingUp, Calendar, AlertCircle
} from 'lucide-react';
import StaffLayout from '../../components/StaffLayout';
import { getCustomerReports } from '../../services/api';
import Table from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import { Link } from 'react-router-dom';

const CustomerReports = () => {
  const [activeTab, setActiveTab] = useState('regulars');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const tabs = [
    { id: 'regulars', label: 'Regulars', desc: 'Customers with 3+ visits in 90 days' },
    { id: 'highSpenders', label: 'Top Spenders', desc: 'Highest total transaction value' },
    { id: 'pendingCredits', label: 'Pending Credits', desc: 'Outstanding balances > 30 days' }
  ];

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getCustomerReports(activeTab);
      setData(res.data || []);
    } catch (err) {
      setError('Failed to fetch customer data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [activeTab]);

  const handleExportCSV = () => {
    if (!data || data.length === 0) return;

    let headers = ['Full Name', 'Phone'];
    if (activeTab === 'regulars') headers.push('Total Visits', 'Last Visit');
    else if (activeTab === 'highSpenders') headers.push('Total Spent', 'Invoices');
    else if (activeTab === 'pendingCredits') headers.push('Email', 'Outstanding', 'Days Overdue');

    const csvRows = [headers.join(',')];
    data.forEach(row => {
      let values = [row.fullName, row.phone];
      if (activeTab === 'regulars') values.push(row.totalVisits, new Date(row.lastVisit).toLocaleDateString());
      else if (activeTab === 'highSpenders') values.push(row.totalSpent, row.totalInvoices);
      else if (activeTab === 'pendingCredits') values.push(row.email, row.creditBalance, row.daysOverdue);
      csvRows.push(values.map(v => `"${v}"`).join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Customer_Report_${activeTab}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getColumns = () => {
    const base = [
      {
        header: 'Customer',
        accessorKey: 'fullName',
        cell: (row) => (
          <div>
            <p className="font-bold text-foreground">{row.fullName}</p>
            <p className="text-xs text-muted-foreground">{row.phone}</p>
          </div>
        )
      }
    ];

    if (activeTab === 'regulars') {
      return [
        ...base,
        { header: 'Visits', accessorKey: 'totalVisits' },
        { 
          header: 'Last Visit', 
          accessorKey: 'lastVisit',
          cell: (row) => new Date(row.lastVisit).toLocaleDateString()
        },
        {
          header: 'Action',
          cell: (row) => (
            <Link to={`/staff/customers/${row.customerId}`} className="text-xs font-bold text-primary hover:underline">
              View History
            </Link>
          )
        }
      ];
    }

    if (activeTab === 'highSpenders') {
      return [
        ...base,
        { 
          header: 'Total Spent', 
          accessorKey: 'totalSpent',
          cell: (row) => `Rs ${row.totalSpent.toLocaleString()}`
        },
        { header: 'Orders', accessorKey: 'totalInvoices' },
        {
          header: 'Action',
          cell: (row) => (
            <Link to={`/staff/customers/${row.customerId}`} className="text-xs font-bold text-primary hover:underline">
              View Records
            </Link>
          )
        }
      ];
    }

    return [
      ...base,
      { 
        header: 'Outstanding', 
        accessorKey: 'creditBalance',
        cell: (row) => <span className="text-danger font-bold">Rs {row.creditBalance.toLocaleString()}</span>
      },
      { 
        header: 'Overdue', 
        accessorKey: 'daysOverdue',
        cell: (row) => <Badge variant="danger">{row.daysOverdue} Days</Badge>
      },
      {
        header: 'Action',
        cell: (row) => (
          <Link to={`/staff/customers/${row.customerId}`} className="text-xs font-bold text-primary hover:underline">
            Manage Credit
          </Link>
        )
      }
    ];
  };

  return (
    <StaffLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Customer Reports</h1>
            <p className="text-sm text-muted-foreground">Analyze customer segments and credit status.</p>
          </div>
          
          <div className="flex gap-2">
            <button 
              onClick={handleExportCSV}
              className="bg-muted border border-border px-4 py-2 rounded-lg text-xs font-bold text-foreground hover:bg-card transition-colors flex items-center gap-2"
            >
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>

        <div className="flex bg-muted p-1 rounded-lg border border-border self-start">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${activeTab === tab.id
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-4 bg-danger/10 text-danger rounded-lg text-sm font-bold flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <div className="p-4 border-b border-border bg-muted/50">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <Users size={18} className="text-primary" /> {tabs.find(t => t.id === activeTab)?.label} List
            </h3>
          </div>
          <Table 
            columns={getColumns()} 
            data={data} 
            isLoading={loading}
          />
        </div>
      </div>
    </StaffLayout>
  );
};

export default CustomerReports;
