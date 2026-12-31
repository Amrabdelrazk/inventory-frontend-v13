import { useState } from 'react';
import api from '../api';

export default function Reports() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // حالة الفلاتر
  const [filters, setFilters] = useState({
    from_date: '',
    to_date: '',
    type: ''
  });

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      // بناء الرابط بناءً على الفلاتر
      const params = new URLSearchParams();
      if (filters.from_date) params.append('from_date', filters.from_date);
      if (filters.to_date) params.append('to_date', filters.to_date);
      if (filters.type) params.append('type', filters.type);

      const response = await api.get(`/reports/transactions?${params.toString()}`);
      setTransactions(response.data);
    } catch (err) {
      setError('حدث خطأ أثناء جلب التقرير');
    } finally {
      setLoading(false);
    }
  };

  const getTypeName = (type) => {
    if (type === 'in') return 'إضافة';
    if (type === 'out') return 'صرف';
    if (type === 'return') return 'إرجاع';
    return type;
  };

  // دالة الطباعة
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* جزء الفلترة (مش هيظهر في الطباعة) */}
      <div className="print:hidden">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">تقارير حركات المخزن</h1>

        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}
          
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-gray-700 mb-1 text-sm">من تاريخ</label>
              <input type="date" className="w-full border p-2 rounded" value={filters.from_date} onChange={(e) => setFilters({...filters, from_date: e.target.value})} />
            </div>
            <div>
              <label className="block text-gray-700 mb-1 text-sm">إلى تاريخ</label>
              <input type="date" className="w-full border p-2 rounded" value={filters.to_date} onChange={(e) => setFilters({...filters, to_date: e.target.value})} />
            </div>
            <div>
              <label className="block text-gray-700 mb-1 text-sm">نوع الحركة</label>
              <select className="w-full border p-2 rounded bg-white" value={filters.type} onChange={(e) => setFilters({...filters, type: e.target.value})}>
                <option value="">الكل</option>
                <option value="in">إضافة (وارد)</option>
                <option value="out">صرف (منصرف)</option>
                <option value="return">إرجاع</option>
              </select>
            </div>
            <button type="submit" disabled={loading} className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400">
              {loading ? 'جاري البحث...' : 'عرض التقرير'}
            </button>
          </form>
        </div>
      </div>

      {/* جزء التقرير (هو اللي هيظهر في الطباعة) */}
      <div className="bg-white p-8 rounded-lg shadow-md print:shadow-none print:p-0">
        
        {/* ترويسة التقرير (تظهر بس في الطباعة) */}
        <div className="hidden print:block text-center mb-8 border-b-2 border-gray-800 pb-4">
          <h2 className="text-2xl font-bold">نظام إدارة المخازن والعهد</h2>
          <h3 className="text-xl mt-2">تقرير حركات المخزن</h3>
          <p className="text-sm mt-2">
            {filters.from_date && `من: ${filters.from_date}`} 
            {filters.to_date && ` إلى: ${filters.to_date}`}
          </p>
        </div>

        <div className="flex justify-between items-center mb-4 print:hidden">
          <h2 className="text-xl font-bold text-gray-700">نتائج البحث ({transactions.length})</h2>
          {transactions.length > 0 && (
            <button onClick={handlePrint} className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 flex items-center gap-2 font-bold">
              🖨️ طباعة التقرير
            </button>
          )}
        </div>

        <table className="w-full text-right whitespace-nowrap border-collapse border border-gray-300">
          <thead className="bg-gray-100 text-gray-800">
            <tr>
              <th className="p-3 border border-gray-300">#</th>
              <th className="p-3 border border-gray-300">التاريخ</th>
              <th className="p-3 border border-gray-300">نوع الحركة</th>
              <th className="p-3 border border-gray-300">الصنف</th>
              <th className="p-3 border border-gray-300">الموظف</th>
              <th className="p-3 border border-gray-300">الكمية</th>
              <th className="p-3 border border-gray-300">ملاحظات</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr><td colSpan="7" className="text-center p-6 text-gray-500 border border-gray-300">لا توجد بيانات للعرض. اختر التاريخ واضغط "عرض التقرير"</td></tr>
            ) : (
              transactions.map((trx, index) => (
                <tr key={trx.id} className="hover:bg-gray-50">
                  <td className="p-3 border border-gray-300">{index + 1}</td>
                  <td className="p-3 border border-gray-300">{new Date(trx.created_at).toLocaleDateString('ar-EG')}</td>
                  <td className="p-3 border border-gray-300 font-bold">{getTypeName(trx.type)}</td>
                  <td className="p-3 border border-gray-300 font-medium">{trx.item?.name}</td>
                  <td className="p-3 border border-gray-300">{trx.employee ? trx.employee.name : '-'}</td>
                  <td className="p-3 border border-gray-300 font-bold">{trx.quantity}</td>
                  <td className="p-3 border border-gray-300 text-sm text-gray-500">{trx.notes || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}