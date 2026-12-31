import { useState, useEffect } from 'react';
import api from '../api';

export default function Warehouses() {
  const [warehouses, setWarehouses] = useState([]);
  const [formData, setFormData] = useState({ name: '', code: '', location: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWarehouses = async () => {
    try {
      const response = await api.get('/warehouses');
      setWarehouses(response.data);
    } catch (err) {
      setError('فشل في جلب البيانات');
    }
  };

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/warehouses', formData);
      setFormData({ name: '', code: '', location: '', description: '' });
      fetchWarehouses();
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
      await api.delete(`/warehouses/${id}`);
      fetchWarehouses();
    } catch (err) {
      alert('فشل الحذف');
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">إدارة المخازن</h1>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">إضافة مخزن جديد</h2>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input type="text" placeholder="اسم المخزن *" className="border p-2 rounded" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          <input type="text" placeholder="كود المخزن" className="border p-2 rounded" value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} />
          <input type="text" placeholder="الموقع" className="border p-2 rounded" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
          <input type="text" placeholder="الوصف" className="border p-2 rounded" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
          <button type="submit" disabled={loading} className="md:col-span-4 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400">
            {loading ? 'جاري الحفظ...' : 'إضافة المخزن'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-gray-200 text-gray-700">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">اسم المخزن</th>
              <th className="p-3">الكود</th>
              <th className="p-3">الموقع</th>
              <th className="p-3">الوصف</th>
              <th className="p-3">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {warehouses.length === 0 ? (
              <tr><td colSpan="6" className="text-center p-6 text-gray-500">لا توجد مخازن مضافة</td></tr>
            ) : (
              warehouses.map((wh, index) => (
                <tr key={wh.id} className="border-t hover:bg-gray-50">
                  <td className="p-3">{index + 1}</td>
                  <td className="p-3 font-medium">{wh.name}</td>
                  <td className="p-3">{wh.code || '-'}</td>
                  <td className="p-3">{wh.location || '-'}</td>
                  <td className="p-3">{wh.description || '-'}</td>
                  <td className="p-3">
                    <button onClick={() => handleDelete(wh.id)} className="text-red-600 hover:text-red-800 font-semibold">حذف</button>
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