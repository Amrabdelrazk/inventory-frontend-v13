import { useState, useEffect } from 'react';
import api from '../api';

export default function CustodyReport() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await api.get('/employees');
        setEmployees(response.data);
      } catch (err) {
        setError('فشل في جلب قائمة الموظفين');
      }
    };
    fetchEmployees();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!selectedEmployee) return;

    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/reports/custody/${selectedEmployee}`);
      setReportData(response.data);
    } catch (err) {
      setError('فشل في جلب تقرير العهدة');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="print:hidden">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">تقرير العهد (إقرار عهدة)</h1>

        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

          <form onSubmit={handleSearch} className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-gray-700 mb-2">اختر الموظف</label>
              <select
                className="w-full border p-2 rounded bg-white"
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
                required
              >
                <option value="">-- اختر الموظف --</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name} ({emp.department || 'بدون قسم'})</option>
                ))}
              </select>
            </div>
            <button type="submit" disabled={loading} className="bg-blue-600 text-white py-2 px-8 rounded hover:bg-blue-700 disabled:bg-gray-400">
              {loading ? 'جاري البحث...' : 'عرض العهدة'}
            </button>
          </form>
        </div>
      </div>

      {reportData && (
        <div className="bg-white p-8 rounded-lg shadow-md print:shadow-none print:p-0">
          <div className="hidden print:block text-center mb-8 border-b-2 border-gray-800 pb-4">
            <h2 className="text-2xl font-bold">نظام إدارة المخازن والعهد</h2>
            <h3 className="text-xl mt-2">إقرار عهدة</h3>
          </div>

          <div className="mb-6 text-lg">
            <p><strong>اسم الموظف:</strong> {reportData.employee.name}</p>
            <p><strong>القسم/الإدارة:</strong> {reportData.employee.department || '-'}</p>
            <p><strong>التاريخ:</strong> {new Date().toLocaleDateString('ar-EG')}</p>
          </div>

          <div className="flex justify-end mb-4 print:hidden">
            <button onClick={handlePrint} className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 flex items-center gap-2 font-bold">
              🖨️ طباعة الإقرار
            </button>
          </div>

          <table className="w-full text-right whitespace-nowrap border-collapse border border-gray-300">
            <thead className="bg-gray-100 text-gray-800">
              <tr>
                <th className="p-3 border border-gray-300">#</th>
                <th className="p-3 border border-gray-300">كود الصنف</th>
                <th className="p-3 border border-gray-300">اسم الصنف</th>
                <th className="p-3 border border-gray-300">الكمية المستلمة</th>
              </tr>
            </thead>
            <tbody>
              {reportData.custody.length === 0 ? (
                <tr><td colSpan="4" className="text-center p-6 text-gray-500 border border-gray-300">لا توجد عهد مسجلة لهذا الموظف</td></tr>
              ) : (
                reportData.custody.map((item, index) => (
                  <tr key={index}>
                    <td className="p-3 border border-gray-300">{index + 1}</td>
                    <td className="p-3 border border-gray-300 font-mono text-sm">{item.item_code}</td>
                    <td className="p-3 border border-gray-300 font-medium">{item.item_name}</td>
                    <td className="p-3 border border-gray-300 font-bold text-center">{item.total_quantity}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div className="hidden print:flex justify-between mt-24">
            <div className="text-center">
              <p className="font-bold mb-8">توقيع الموظف</p>
              <p>..................................</p>
            </div>
            <div className="text-center">
              <p className="font-bold mb-8">توقيع أمين المخزن</p>
              <p>..................................</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}