import { useState, useEffect } from 'react';
import api from '../api';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({ name: '', code: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // جلب الفئات
  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data);
    } catch (err) {
      setError('فشل في جلب البيانات');
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // إضافة فئة
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/categories', formData);
      setFormData({ name: '', code: '', description: '' }); // تفريغ الفورم
      fetchCategories(); // تحديث القائمة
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

  // حذف فئة
  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من الحذف؟')) return;
    try {
      await api.delete(`/categories/${id}`);
      fetchCategories();
    } catch (err) {
      alert('فشل الحذف');
    }
  };

  return (
   
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">إدارة الفئات</h1>

        {/* فورم الإضافة */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">إضافة فئة جديدة</h2>
          
          {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="اسم الفئة *"
              className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="كود الفئة"
              className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            />
            <input
              type="text"
              placeholder="الوصف"
              className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <button
              type="submit"
              disabled={loading}
              className="md:col-span-3 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition disabled:bg-gray-400"
            >
              {loading ? 'جاري الحفظ...' : 'إضافة الفئة'}
            </button>
          </form>
        </div>

        {/* جدول الفئات */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="w-full text-right">
            <thead className="bg-gray-200 text-gray-700">
              <tr>
                <th className="p-3">#</th>
                <th className="p-3">اسم الفئة</th>
                <th className="p-3">الكود</th>
                <th className="p-3">الوصف</th>
                <th className="p-3">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center p-6 text-gray-500">لا توجد فئات مضافة بعد</td>
                </tr>
              ) : (
                categories.map((cat, index) => (
                  <tr key={cat.id} className="border-t hover:bg-gray-50">
                    <td className="p-3">{index + 1}</td>
                    <td className="p-3 font-medium">{cat.name}</td>
                    <td className="p-3">{cat.code || '-'}</td>
                    <td className="p-3">{cat.description || '-'}</td>
                    <td className="p-3">
                      <button
                        onClick={() => handleDelete(cat.id)}
                        className="text-red-600 hover:text-red-800 font-semibold"
                      >
                        حذف
                      </button>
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