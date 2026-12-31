import { useState, useEffect } from 'react';
import api from '../api';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [items, setItems] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [serials, setSerials] = useState([]); // السيريالات المتاحة للصنف المختار
  
  const [formData, setFormData] = useState({
    type: 'in', item_id: '', employee_id: '', quantity: 1, notes: '', serial_ids: []
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      const [transRes, itemsRes, empRes] = await Promise.all([
        api.get('/transactions'),
        api.get('/items'),
        api.get('/employees')
      ]);
      setTransactions(transRes.data);
      setItems(itemsRes.data);
      setEmployees(empRes.data);
    } catch (err) {
      setError('فشل في جلب البيانات');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // جلب السيريالات لما نختار صنف وعملية صرف
  const handleItemChange = async (itemId) => {
    setFormData({ ...formData, item_id: itemId, serial_ids: [] });
    
    if (formData.type === 'out' || formData.type === 'return') {
      try {
        const response = await api.get('/serials');
        // فلترة السيريالات المتاحة للصنف ده
        const availableSerials = response.data.filter(
          s => s.item_id === parseInt(itemId) && s.status === 'available'
        );
        setSerials(availableSerials);
      } catch (err) {
        console.error(err);
      }
    } else {
      setSerials([]);
    }
  };

  // تغيير نوع الحركة
  const handleTypeChange = (type) => {
    setFormData({ ...formData, type, serial_ids: [] });
    setSerials([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      // لو الصنف بيتتبع بسيريالات، لازم نختار سيريالات
      await api.post('/transactions', formData);
      setFormData({ type: 'in', item_id: '', employee_id: '', quantity: 1, notes: '', serial_ids: [] });
      setSerials([]);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'حدث خطأ أثناء التسجيل');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه الحركة؟')) return;
    try {
      await api.delete(`/transactions/${id}`);
      fetchData();
    } catch (err) {
      alert('فشل الحذف');
    }
  };

  const getTypeName = (type) => {
    if (type === 'in') return <span className="text-green-600 font-bold">إضافة</span>;
    if (type === 'out') return <span className="text-red-600 font-bold">صرف</span>;
    if (type === 'return') return <span className="text-blue-600 font-bold">إرجاع</span>;
    return type;
  };

  // هل الصنف ده بيتتبع بالسيريال؟ (لو عنده سيريالات متاحة)
  const isSerialTracked = serials.length > 0;

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">حركات المخزن (أذونات)</h1>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">تسجيل حركة جديدة</h2>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          
          <div>
            <label className="block text-sm text-gray-600 mb-1">نوع الحركة</label>
            <select className="w-full border p-2 rounded bg-white font-bold" value={formData.type} onChange={(e) => handleTypeChange(e.target.value)}>
              <option value="in">إضافة (وارد)</option>
              <option value="out">صرف (منصرف)</option>
              <option value="return">إرجاع</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">الصنف</label>
            <select className="w-full border p-2 rounded bg-white" value={formData.item_id} onChange={(e) => handleItemChange(e.target.value)} required>
              <option value="">اختر الصنف *</option>
              {items.map(i => <option key={i.id} value={i.id}>{i.name} (متاح: {i.quantity})</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">الموظف</label>
            <select className="w-full border p-2 rounded bg-white" value={formData.employee_id} onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}>
              <option value="">اختر الموظف</option>
              {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">الكمية</label>
            <input type="number" min="1" className="w-full border p-2 rounded" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} required />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">ملاحظات</label>
            <input type="text" className="w-full border p-2 rounded" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
          </div>

          {/* لو الصنف بيتتبع بالسيريال، نعرض السيريالات المتاحة */}
          {isSerialTracked && formData.type === 'out' && (
            <div className="md:col-span-5 border-t pt-4">
              <label className="block text-sm font-bold text-blue-700 mb-2">اختر السيريالات التي تريد صرفها</label>
              <div className="flex flex-wrap gap-2">
                {serials.map(serial => (
                  <label key={serial.id} className="flex items-center gap-2 bg-blue-50 px-3 py-2 rounded border border-blue-200 cursor-pointer">
                    <input 
                      type="checkbox" 
                      value={serial.id}
                      checked={formData.serial_ids.includes(serial.id)}
                      onChange={(e) => {
                        const id = parseInt(e.target.value);
                        if (e.target.checked) {
                          setFormData({ ...formData, serial_ids: [...formData.serial_ids, id] });
                        } else {
                          setFormData({ ...formData, serial_ids: formData.serial_ids.filter(sid => sid !== id) });
                        }
                      }}
                    />
                    <span className="font-mono text-sm">{serial.serial_number}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="md:col-span-5">
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 font-bold">
              {loading ? 'جاري التسجيل...' : 'تسجيل الحركة'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-right whitespace-nowrap">
          <thead className="bg-gray-200 text-gray-700">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">نوع الحركة</th>
              <th className="p-3">الصنف</th>
              <th className="p-3">الموظف</th>
              <th className="p-3">الكمية</th>
              <th className="p-3">ملاحظات</th>
              <th className="p-3">التاريخ</th>
              <th className="p-3">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr><td colSpan="8" className="text-center p-6 text-gray-500">لا توجد حركات مسجلة</td></tr>
            ) : (
              transactions.map((trx, index) => (
                <tr key={trx.id} className="border-t hover:bg-gray-50">
                  <td className="p-3">{index + 1}</td>
                  <td className="p-3">{getTypeName(trx.type)}</td>
                  <td className="p-3 font-medium">{trx.item?.name}</td>
                  <td className="p-3">{trx.employee ? trx.employee.name : '-'}</td>
                  <td className="p-3 font-bold">{trx.quantity}</td>
                  <td className="p-3 text-sm text-gray-500">{trx.notes || '-'}</td>
                  <td className="p-3 text-sm text-gray-500">{new Date(trx.created_at).toLocaleDateString('ar-EG')}</td>
                  <td className="p-3">
                    <button onClick={() => handleDelete(trx.id)} className="text-red-600 hover:text-red-800 font-semibold">حذف</button>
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