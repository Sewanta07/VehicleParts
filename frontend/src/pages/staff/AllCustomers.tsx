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
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black text-xs border border-primary/20 shadow-sm shadow-primary/5">
            {(row.fullName || 'UN').split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)}
          </div>
          <div>
            <p className="font-black text-foreground tracking-tight">{row.fullName || 'Unnamed Customer'}</p>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">
              <Mail size={10} /> {row.email || 'No email registered'}
            </div>
          </div>
        </div>
      )
    },
    { 
      header: 'Contact', 
      accessor: (row: any) => (
        <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
          <Phone size={14} className="text-primary" />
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
          <span className="text-xs font-black text-foreground">
            {row.invoices?.length || 0} Transactions
          </span>
          <div className="w-16 bg-muted h-1 rounded-full overflow-hidden">
            <div className="bg-success h-full" style={{ width: `${Math.min((row.invoices?.length || 0) * 10, 100)}%` }} />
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
            className="hover:bg-primary/10 hover:text-primary"
          />
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate(`/staff/sales-invoices/new?customerId=${row.id}`)}
            icon={FileText}
            className="hover:bg-success/10 hover:text-success"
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
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
            <input
              className="w-full pl-12 pr-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/30 transition-all text-sm font-medium shadow-sm text-foreground"
              placeholder="Search by identity, communication, or phone records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" icon={Filter} className="hidden sm:flex">Refine List</Button>
            <Button 
              icon={UserPlus} 
              onClick={() => navigate('/staff/customers/new')}
              className="shadow-lg shadow-primary/20"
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
            <div className="w-20 h-20 bg-muted rounded-3xl flex items-center justify-center mx-auto text-muted-foreground">
              <Users size={40} />
            </div>
            <div>
              <h3 className="text-xl font-black text-foreground">No matches found</h3>
              <p className="text-sm text-muted-foreground font-medium max-w-xs mx-auto mt-2">We couldn't find any customers matching your current search parameters.</p>
            </div>
            <Button variant="outline" onClick={() => setSearchTerm('')} size="sm">Clear Filters</Button>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AllCustomers;
