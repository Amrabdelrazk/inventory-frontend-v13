import { useState, useEffect } from 'react';
import api from '../api';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({ name: '', national_id: '', phone: '', department: '', job_title: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchEmployees = async () => {
    try {
      const response = await api.get('/employees');
      setEmployees(response.data);
    } catch (err) {
      setError('فشل في جلب البيانات');
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/employees', formData);
      setFormData({ name: '', national_id: '', phone: '', department: '', job_title: '' });
      fetchEmployees();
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
      await api.delete(`/employees/${id}`);
      fetchEmployees();
    } catch (err) {
      alert('فشل الحذف');
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">إدارة الموظفين</h1>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">إضافة موظف جديد</h2>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input type="text" placeholder="اسم الموظف *" className="border p-2 rounded" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          <input type="text" placeholder="الرقم القومي" className="border p-2 rounded" value={formData.national_id} onChange={(e) => setFormData({ ...formData, national_id: e.target.value })} />
          <input type="text" placeholder="رقم الهاتف" className="border p-2 rounded" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
          <input type="text" placeholder="القسم / الإدارة" className="border p-2 rounded" value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })} />
          <input type="text" placeholder="المسمى الوظيفي" className="border p-2 rounded" value={formData.job_title} onChange={(e) => setFormData({ ...formData, job_title: e.target.value })} />
          <button type="submit" disabled={loading} className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400">
            {loading ? 'جاري الحفظ...' : 'إضافة الموظف'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-gray-200 text-gray-700">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">اسم الموظف</th>
              <th className="p-3">الرقم القومي</th>
              <th className="p-3">الهاتف</th>
              <th className="p-3">القسم</th>
              <th className="p-3">المسمى الوظيفي</th>
              <th className="p-3">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr><td colSpan="7" className="text-center p-6 text-gray-500">لا توجد بيانات موظفين</td></tr>
            ) : (
              employees.map((emp, index) => (
                <tr key={emp.id} className="border-t hover:bg-gray-50">
                  <td className="p-3">{index + 1}</td>
                  <td className="p-3 font-medium">{emp.name}</td>
                  <td className="p-3">{emp.national_id || '-'}</td>
                  <td className="p-3">{emp.phone || '-'}</td>
                  <td className="p-3">{emp.department || '-'}</td>
                  <td className="p-3">{emp.job_title || '-'}</td>
                  <td className="p-3">
                    <button onClick={() => handleDelete(emp.id)} className="text-red-600 hover:text-red-800 font-semibold">حذف</button>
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