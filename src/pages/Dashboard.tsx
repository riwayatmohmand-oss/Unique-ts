import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchOrders, deleteOrder } from '../lib/store';
import { Order } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { DollarSign, Clock, Scissors, Search, Edit, Eye, Trash2, MessageCircle, UserPlus, Users } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { cn } from '../lib/utils';

export function Dashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchCust, setSearchCust] = useState('');
  const [filter, setFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const { t } = useLanguage();

  const loadData = () => {
    fetchOrders().then(data => {
      setOrders(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
  
  const now = new Date().toISOString().split('T')[0];
  const overduePayments = orders.filter(o => (o.totalAmount - o.advancePaid) > 0 && o.dueDate < now).length;

  const revenueData = orders.slice(0, 7).map(o => ({
    name: new Date(o.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    amount: o.totalAmount
  })).reverse();

  const handlePaymentReminderWhatsapp = (order: Order) => {
    const bal = order.totalAmount - order.advancePaid;
    if (bal <= 0) {
      alert('اس بل کی مکمل ادائیگی ہو چکی ہے۔ (This bill is already fully paid.)');
      return;
    }
    
    let msg = `محترم ${order.customerName}،\n\n`;
    msg += `یونیک ٹیلر کی طرف سے یاد دہانی: آپ کے آرڈر کا بقیہ بل RS ${bal} ہے۔\n`;
    msg += `براہ کرم جلد از جلد ادائیگی کریں۔\n\n`;
    msg += `شکریہ!\nیونیک ٹیلر`;
    
    const phone = order.customerPhone.replace(/[^0-9]/g, '');
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete the record for ${name}?`)) {
      await deleteOrder(id);
      loadData();
    }
  };

  const filteredCustomers = orders.filter(o => {
    const matchesSearch = o.customerName.toLowerCase().includes(searchCust.toLowerCase()) || o.customerPhone.includes(searchCust);
    const isPaid = (o.totalAmount - o.advancePaid) <= 0;
    if (!matchesSearch) return false;
    if (filter === 'paid') return isPaid;
    if (filter === 'unpaid') return !isPaid;
    return true;
  });

  if (loading) return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{t('dashboard.overview')}</h2>
        <p className="text-gray-500">{t('dashboard.welcome')}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: t('dashboard.total_orders'), value: orders.length, icon: Scissors, desc: t('dashboard.lifetime_orders') },
          { title: t('dashboard.total_revenue'), value: `RS ${totalRevenue.toLocaleString()}`, icon: DollarSign, desc: t('dashboard.lifetime_volume') },
          { title: t('dashboard.overdue_payments'), value: overduePayments, icon: Clock, desc: t('dashboard.passed_due'), warn: true }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-500">{stat.title}</h3>
              <stat.icon className={`w-5 h-5 ${stat.warn && stat.value > 0 ? 'text-red-500' : 'text-gray-400'}`} />
            </div>
            <div className="text-3xl font-bold">{stat.value}</div>
            <p className="text-xs text-gray-500 mt-1">{stat.desc}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="font-semibold mb-6">{t('dashboard.recent_revenue')}</h3>
          <div className="h-72">
            {revenueData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--app-primary)" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="var(--app-primary)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `RS ${val}`} />
                  <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }} />
                  <Area type="monotone" dataKey="amount" stroke="var(--app-primary)" fillOpacity={1} fill="url(#colorAmount)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">{t('dashboard.no_revenue')}</div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <h3 className="font-semibold">{t('dashboard.customers')}</h3>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <div className="flex bg-gray-100 p-1 rounded-md overflow-x-auto">
                <button
                  onClick={() => setFilter('all')}
                  className={cn("px-4 py-1.5 text-sm font-medium rounded-sm transition-colors whitespace-nowrap", filter === 'all' ? "bg-white text-primary shadow-sm" : "text-gray-500")}
                >
                  {t('dashboard.all')}
                </button>
                <button
                  onClick={() => setFilter('paid')}
                  className={cn("px-4 py-1.5 text-sm font-medium rounded-sm transition-colors whitespace-nowrap", filter === 'paid' ? "bg-white text-primary shadow-sm" : "text-gray-500")}
                >
                  {t('dashboard.paid')}
                </button>
                <button
                  onClick={() => setFilter('unpaid')}
                  className={cn("px-4 py-1.5 text-sm font-medium rounded-sm transition-colors whitespace-nowrap", filter === 'unpaid' ? "bg-white text-primary shadow-sm" : "text-gray-500")}
                >
                  {t('dashboard.unpaid')}
                </button>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text" 
                  placeholder={t('dashboard.search_customer')}
                  value={searchCust}
                  onChange={(e) => setSearchCust(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>
            </div>
          </div>
          
          <div className="overflow-x-auto text-sm">
            <table className="w-full whitespace-nowrap text-left">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 font-medium text-gray-600 w-16">{t('dashboard.sno')}</th>
                  <th className="px-6 py-4 font-medium text-gray-600">{t('dashboard.name')}</th>
                  <th className="px-6 py-4 font-medium text-gray-600">{t('dashboard.phone')}</th>
                  <th className="px-6 py-4 font-medium text-gray-600 text-right">Balance</th>
                  <th className="px-6 py-4 font-medium text-gray-600 text-center">{t('dashboard.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredCustomers.map((customer, index) => {
                  const bal = Math.max(0, customer.totalAmount - customer.advancePaid);
                  return (
                    <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-gray-500">{customer.invoiceNumber || index + 1}</td>
                      <td className="px-6 py-4 font-semibold text-gray-900">{customer.customerName}</td>
                      <td className="px-6 py-4 text-gray-600">{customer.customerPhone}</td>
                      <td className="px-6 py-4 text-right font-mono font-medium">
                        {bal > 0 ? <span className="text-red-500">RS {bal}</span> : <span className="text-green-600">Paid</span>}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => handlePaymentReminderWhatsapp(customer)} className="p-2 text-green-600 hover:text-green-800 bg-green-50 hover:bg-green-100 rounded" title="Send Payment Reminder (WhatsApp)">
                            <MessageCircle className="w-4 h-4" />
                          </button>
                          <Link to={`/orders/${customer.id}/edit`} className="p-2 text-blue-500 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded" title="Edit">
                            <Edit className="w-4 h-4" />
                          </Link>
                          <Link to={`/orders/${customer.id}`} className="p-2 text-gray-500 hover:text-primary bg-gray-50 hover:bg-gray-100 rounded" title="View Invoice">
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button onClick={() => handleDelete(customer.id, customer.customerName)} className="p-2 text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">No customers found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
