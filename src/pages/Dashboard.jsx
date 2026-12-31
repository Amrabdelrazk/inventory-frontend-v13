import { useState, useEffect } from 'react';
import api from '../api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/dashboard/stats');
      
        setData(response.data);
      } catch (err) {
        setError('فشل في جلب بيانات لوحة التحكم');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div className="text-center mt-10 text-xl text-gray-600">جاري تحميل البيانات...</div>;
  if (error) return <div className="text-center mt-10 text-red-500">{error}</div>;
  if (!data) return null;

  const { stats, lowStockItems, recentTransactions } = data;

  // كروت الإحصائيات
  const statCards = [
    { title: 'إجمالي الأصناف', value: stats.totalItems, icon: '📦', color: 'bg-blue-500' },
    { title: 'الفئات', value: stats.totalCategories, icon: '📁', color: 'bg-purple-500' },
    { title: 'المخازن', value: stats.totalWarehouses, icon: '🏢', color: 'bg-orange-500' },
    { title: 'الموظفين', value: stats.totalEmployees, icon: '👥', color: 'bg-teal-500' },
    { title: 'الموردين', value: stats.totalSuppliers, icon: '🚚', color: 'bg-indigo-500' },
    { title: 'قيمة المخزون', value: `${stats.inventoryValue.toLocaleString()} ج.م`, icon: '💰', color: 'bg-green-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">لوحة التحكم</h1>

      {/* كروت الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((card, index) => (
          <div key={index} className={`${card.color} text-white p-6 rounded-xl shadow-lg flex items-center justify-between`}>
            <div>
              <p className="text-white/80 text-sm font-medium mb-1">{card.title}</p>
              <p className="text-3xl font-bold">{card.value}</p>
            </div>
            <div className="text-5xl opacity-50">{card.icon}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* الأصناف اللي قربت تخلص */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-red-50 p-4 border-b border-red-100 flex justify-between items-center">
            <h2 className="text-xl font-bold text-red-700">تنبيه: أصناف قاربت على النفاد</h2>
            <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm">{lowStockItems.length}</span>
          </div>
          <div className="p-0 overflow-x-auto">
            <table className="w-full text-right whitespace-nowrap">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-3">الصنف</th>
                  <th className="p-3">الفئة</th>
                  <th className="p-3">الكمية المتبقية</th>
                </tr>
              </thead>
              <tbody>
                {lowStockItems.length === 0 ? (
                  <tr><td colSpan="3" className="text-center p-6 text-gray-500">كل الأصناف كميتها جيدة</td></tr>
                ) : (
                  lowStockItems.map(item => (
                    <tr key={item.id} className="border-t hover:bg-gray-50">
                      <td className="p-3 font-medium">{item.name}</td>
                      <td className="p-3">{item.category?.name || '-'}</td>
                      <td className="p-3 font-bold text-red-600">{item.quantity}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* آخر الحركات */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-blue-50 p-4 border-b border-blue-100">
            <h2 className="text-xl font-bold text-blue-700">آخر حركات المخزن</h2>
          </div>
          <div className="p-0 overflow-x-auto">
            <table className="w-full text-right whitespace-nowrap">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-3">الصنف</th>
                  <th className="p-3">النوع</th>
                  <th className="p-3">الكمية</th>
                  <th className="p-3">التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.length === 0 ? (
                  <tr><td colSpan="4" className="text-center p-6 text-gray-500">لا توجد حركات مسجلة</td></tr>
                ) : (
                  recentTransactions.map(trx => (
                    <tr key={trx.id} className="border-t hover:bg-gray-50">
                      <td className="p-3 font-medium">{trx.item?.name}</td>
                      <td className="p-3">
                        {trx.type === 'in' ? <span className="text-green-600 font-bold">إضافة</span> : 
                         trx.type === 'out' ? <span className="text-red-600 font-bold">صرف</span> : 
                         <span className="text-blue-600 font-bold">إرجاع</span>}
                      </td>
                      <td className="p-3 font-bold">{trx.quantity}</td>
                      <td className="p-3 text-sm text-gray-500">{new Date(trx.created_at).toLocaleDateString('ar-EG')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}