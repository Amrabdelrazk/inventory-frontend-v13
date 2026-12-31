import { useState, useEffect } from 'react';
import api from '../api';

export default function Items() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  
  const [formData, setFormData] = useState({
    name: '', code: '', category_id: '', warehouse_id: '', supplier_id: '', quantity: 0, unit: '', price: 0
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // جلب كل البيانات المطلوبة للفورم
  const fetchData = async () => {
    try {
      const [itemsRes, catRes, whRes, supRes] = await Promise.all([
        api.get('/items'),
        api.get('/categories'),
        api.get('/warehouses'),
        api.get('/suppliers')
      ]);
      setItems(itemsRes.data);
      setCategories(catRes.data);
      setWarehouses(whRes.data);
      setSuppliers(supRes.data);
    } catch (err) {
      setError('فشل في جلب البيانات');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/items', formData);
      setFormData({ name: '', code: '', category_id: '', warehouse_id: '', supplier_id: '', quantity: 0, unit: '', price: 0 });
      fetchData();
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
    if (!window.confirm('هل أنت متأكد من حذف هذا الصنف؟')) return;
    try {
      await api.delete(`/items/${id}`);
      fetchData();
    } catch (err) {
      alert('فشل الحذف');
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">إدارة الأصناف</h1>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">إضافة صنف جديد</h2>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input type="text" placeholder="اسم الصنف *" className="border p-2 rounded" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          <input type="text" placeholder="كود الصنف *" className="border p-2 rounded" value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} required />
          
          {/* القوائم المنسدلة */}
          <select className="border p-2 rounded bg-white" value={formData.category_id} onChange={(e) => setFormData({ ...formData, category_id: e.target.value })} required>
            <option value="">اختر الفئة *</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          
          <select className="border p-2 rounded bg-white" value={formData.warehouse_id} onChange={(e) => setFormData({ ...formData, warehouse_id: e.target.value })} required>
            <option value="">اختر المخزن *</option>
            {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>

          <select className="border p-2 rounded bg-white" value={formData.supplier_id} onChange={(e) => setFormData({ ...formData, supplier_id: e.target.value })}>
            <option value="">اختر المورد (اختياري)</option>
            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>

          <input type="number" placeholder="الكمية" className="border p-2 rounded" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} />
          <input type="text" placeholder="الوحدة (قطعة، كرتونة..)" className="border p-2 rounded" value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value })} />
          <input type="number" step="0.01" placeholder="السعر" className="border p-2 rounded" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
          
          <button type="submit" disabled={loading} className="md:col-span-4 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400">
            {loading ? 'جاري الحفظ...' : 'إضافة الصنف'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-right whitespace-nowrap">
          <thead className="bg-gray-200 text-gray-700">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">كود الصنف</th>
              <th className="p-3">اسم الصنف</th>
              <th className="p-3">الفئة</th>
              <th className="p-3">المخزن</th>
              <th className="p-3">الكمية</th>
              <th className="p-3">الوحدة</th>
              <th className="p-3">السعر</th>
              <th className="p-3">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr><td colSpan="9" className="text-center p-6 text-gray-500">لا توجد أصناف مضافة</td></tr>
            ) : (
              items.map((item, index) => (
                <tr key={item.id} className="border-t hover:bg-gray-50">
                  <td className="p-3">{index + 1}</td>
                  <td className="p-3 font-mono text-blue-600">{item.code}</td>
                  <td className="p-3 font-medium">{item.name}</td>
                  <td className="p-3">{item.category?.name}</td>
                  <td className="p-3">{item.warehouse?.name}</td>
                  <td className="p-3 font-bold">{item.quantity}</td>
                  <td className="p-3">{item.unit || '-'}</td>
                  <td className="p-3">{item.price}</td>
                  <td className="p-3">
                    <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-800 font-semibold">حذف</button>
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