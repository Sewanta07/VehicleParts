import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Users, 
  Search, 
  UserPlus, 
  Eye, 
  FileText, 
  Filter,
  MoreVertical,
  Mail,
  Phone
} from 'lucide-react';
import Layout from '../../components/Layout';
import { getCustomers } from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const AllCustomers: React.FC = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await getCustomers();
        setCustomers(res.data || []);
      } catch (err) {
        console.error('Failed to retrieve customer records:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredCustomers = customers.filter(c => 
    (c.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.phone || '').includes(searchTerm)
  );

  const columns = [
    { 
      header: 'Customer Information', 
      accessor: (row: any) => (
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center font-black text-xs border border-orange-500/20 shadow-sm shadow-orange-500/5">
            {(row.fullName || 'UN').split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)}
          </div>
          <div>
            <p className="font-black text-slate-900 dark:text-white tracking-tight">{row.fullName || 'Unnamed Customer'}</p>
            <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
              <Mail size={10} /> {row.email || 'No email registered'}
            </div>
          </div>
        </div>
      )
    },
    { 
      header: 'Contact', 
      accessor: (row: any) => (
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400">
          <Phone size={14} className="text-orange-500" />
          {row.phone || 'N/A'}
        </div>
      ) 
    },
    { 
      header: 'Assets', 
      accessor: (row: any) => (
        <div className="flex items-center gap-2">
          <Badge variant="info" className="text-[10px] uppercase font-black tracking-widest">
            {row.vehicles?.length || 0} Registered
          </Badge>
        </div>
      )
    },
    { 
      header: 'Sales Volume', 
      accessor: (row: any) => (
        <div className="flex flex-col gap-1">
          <span className="text-xs font-black text-slate-900 dark:text-white">
            {row.invoices?.length || 0} Transactions
          </span>
          <div className="w-16 bg-slate-100 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full" style={{ width: `${Math.min((row.invoices?.length || 0) * 10, 100)}%` }} />
          </div>
        </div>
      )
    },
    {
      header: 'Actions',
      accessor: (row: any) => (
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate(`/staff/customers/${row.id}`)}
            icon={Eye}
            className="hover:bg-orange-50 dark:hover:bg-orange-500/10 hover:text-orange-600"
          />
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate(`/staff/sales-invoices/new?customerId=${row.id}`)}
            icon={FileText}
            className="hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:text-emerald-600"
          />
        </div>
      )
    }
  ];

  return (
    <Layout 
      title="Customer Directory" 
      subtitle="Comprehensive access to registered customer profiles, vehicle data, and transaction histories."
    >
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="relative group flex-1 max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors" size={20} />
            <input
              className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/30 transition-all text-sm font-medium shadow-sm"
              placeholder="Search by identity, communication, or phone records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" icon={Filter} className="hidden sm:flex">Refine List</Button>
            <Button 
              icon={UserPlus} 
              onClick={() => navigate('/staff/register-customer')}
              className="shadow-lg shadow-orange-500/20"
            >
              Onboard Customer
            </Button>
          </div>
        </div>

        <Card className="p-0 border-none shadow-2xl overflow-hidden">
          <Table 
            columns={columns} 
            data={filteredCustomers} 
            loading={loading}
          />
        </Card>
        
        {!loading && filteredCustomers.length === 0 && (
          <div className="py-24 text-center space-y-4">
            <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-3xl flex items-center justify-center mx-auto text-slate-300">
              <Users size={40} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">No matches found</h3>
              <p className="text-sm text-slate-500 font-medium max-w-xs mx-auto mt-2">We couldn't find any customers matching your current search parameters.</p>
            </div>
            <Button variant="outline" onClick={() => setSearchTerm('')} size="sm">Clear Filters</Button>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AllCustomers;
