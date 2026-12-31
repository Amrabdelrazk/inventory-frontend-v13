import { useState, useEffect } from 'react';
import api from '../api';

export default function Serials() {
  const [serials, setSerials] = useState([]);
  const [items, setItems] = useState([]);
  const [formData, setFormData] = useState({ serial_number: '', item_id: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      const [serialsRes, itemsRes] = await Promise.all([
        api.get('/serials'),
        api.get('/items')
      ]);
      setSerials(serialsRes.data);
      setItems(itemsRes.data);
    } catch (err) {
      setError('فشل في جلب البيانات');
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/serials', formData);
      setFormData({ serial_number: '', item_id: '' });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.errors ? Object.values(err.response.data.errors)[0][0] : 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف السيريال؟')) return;
    try {
      await api.delete(`/serials/${id}`);
      fetchData();
    } catch (err) { alert('فشل الحذف'); }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">إدارة السيريالات</h1>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">إضافة سيريال جديد</h2>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input type="text" placeholder="رقم السيريال *" className="border p-2 rounded" value={formData.serial_number} onChange={(e) => setFormData({ ...formData, serial_number: e.target.value })} required />
          <select className="border p-2 rounded bg-white" value={formData.item_id} onChange={(e) => setFormData({ ...formData, item_id: e.target.value })} required>
            <option value="">اختر الصنف *</option>
            {items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
          <button type="submit" disabled={loading} className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400">
            {loading ? 'جاري الحفظ...' : 'إضافة السيريال'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-right whitespace-nowrap">
          <thead className="bg-gray-200 text-gray-700">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">السيريال</th>
              <th className="p-3">الصنف</th>
              <th className="p-3">الحالة</th>
              <th className="p-3">الموظف الحالي</th>
              <th className="p-3">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {serials.map((serial, index) => (
              <tr key={serial.id} className="border-t hover:bg-gray-50">
                <td className="p-3">{index + 1}</td>
                <td className="p-3 font-mono text-blue-600">{serial.serial_number}</td>
                <td className="p-3 font-medium">{serial.item?.name}</td>
                <td className="p-3">
                  {serial.status === 'available' && <span className="text-green-600 font-bold">متاح</span>}
                  {serial.status === 'issued' && <span className="text-red-600 font-bold">مصروف</span>}
                  {serial.status === 'damaged' && <span className="text-gray-600 font-bold">تالف</span>}
                </td>
                <td className="p-3">{serial.employee ? serial.employee.name : '-'}</td>
                <td className="p-3">
                  <button onClick={() => handleDelete(serial.id)} className="text-red-600 hover:text-red-800 font-semibold">حذف</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}