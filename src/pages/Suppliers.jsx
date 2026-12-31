import { useState, useEffect } from 'react';
import api from '../api';

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', address: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchSuppliers = async () => {
    try {
      const response = await api.get('/suppliers');
      setSuppliers(response.data);
    } catch (err) {
      setError('فشل في جلب البيانات');
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/suppliers', formData);
      setFormData({ name: '', phone: '', email: '', address: '' });
      fetchSuppliers();
    } catch (err) {
      if (err.response && err.response.data.errors) {
        setError(Object.values(err.response.data.errors)[0][0]);
      } else {
        setError('حدث خطأ أثناء الإضافة');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من الحذف؟')) return;
    try {
      await api.delete(`/suppliers/${id}`);
      fetchSuppliers();
    } catch (err) {
      alert('فشل الحذف');
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">إدارة الموردين</h1>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">إضافة مورد جديد</h2>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input type="text" placeholder="اسم المورد *" className="border p-2 rounded" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          <input type="text" placeholder="الهاتف" className="border p-2 rounded" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
          <input type="email" placeholder="الإيميل" className="border p-2 rounded" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
          <input type="text" placeholder="العنوان" className="border p-2 rounded" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
          <button type="submit" disabled={loading} className="md:col-span-4 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400">
            {loading ? 'جاري الحفظ...' : 'إضافة المورد'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-gray-200 text-gray-700">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">اسم المورد</th>
              <th className="p-3">الهاتف</th>
              <th className="p-3">الإيميل</th>
              <th className="p-3">العنوان</th>
              <th className="p-3">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.length === 0 ? (
              <tr><td colSpan="6" className="text-center p-6 text-gray-500">لا توجد بيانات موردين</td></tr>
            ) : (
              suppliers.map((sup, index) => (
                <tr key={sup.id} className="border-t hover:bg-gray-50">
                  <td className="p-3">{index + 1}</td>
                  <td className="p-3 font-medium">{sup.name}</td>
                  <td className="p-3">{sup.phone || '-'}</td>
                  <td className="p-3">{sup.email || '-'}</td>
                  <td className="p-3">{sup.address || '-'}</td>
                  <td className="p-3">
                    <button onClick={() => handleDelete(sup.id)} className="text-red-600 hover:text-red-800 font-semibold">حذف</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}