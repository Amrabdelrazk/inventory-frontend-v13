import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function CreateDocument() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    doc_number: '',
    doc_type: 'IN',
    doc_date: new Date().toISOString().slice(0, 10),
    supplier_id: '',
    warehouse_id: '',
    employee_id: '',
    notes: '',
  });
  const [lines, setLines] = useState([{ item_id: '', quantity: 1, price: 0, serial: '' }]);
  const [suppliers, setSuppliers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [items, setItems] = useState([]);
  const [file, setFile] = useState(null);

  useEffect(() => {
    api.get('/suppliers').then(r => setSuppliers(r.data));
    api.get('/warehouses').then(r => setWarehouses(r.data));
    api.get('/employees').then(r => setEmployees(r.data));
    api.get('/items').then(r => setItems(r.data));
  }, []);

  const addLine = () => setLines([...lines, { item_id: '', quantity: 1, price: 0, serial: '' }]);
  const updateLine = (i, field, value) => {
    const newLines = [...lines];
    newLines[i][field] = value;
    setLines(newLines);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/documents', { ...form, lines });
      const docId = res.data.id;

      // ✅ رفع الملف (لو موجود)
      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        await api.post(`/documents/${docId}/attachments`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      navigate('/documents');
    } catch (err) {
      console.error(err);
      alert('فشل حفظ الإذن');
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">إنشاء إذن جديد</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label>رقم الإذن</label>
          <input value={form.doc_number} onChange={e => setForm({ ...form, doc_number: e.target.value })} className="border p-2 w-full" />
        </div>
        <div>
          <label>النوع</label>
          <select value={form.doc_type} onChange={e => setForm({ ...form, doc_type: e.target.value })} className="border p-2 w-full">
            <option value="IN">إضافة (IN)</option>
            <option value="OUT">صرف (OUT)</option>
            <option value="RET">إرجاع (RET)</option>
            <option value="DIS">استبعاد (DIS)</option>
          </select>
        </div>
        <div>
          <label>المخزن</label>
          <select value={form.warehouse_id} onChange={e => setForm({ ...form, warehouse_id: e.target.value })} className="border p-2 w-full">
            <option value="">اختر مخزن</option>
            {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </div>
        <div>
          <label>المورد (للإضافة)</label>
          <select value={form.supplier_id} onChange={e => setForm({ ...form, supplier_id: e.target.value })} className="border p-2 w-full">
            <option value="">اختر مورد</option>
            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label>الموظف (للصرف/الإرجاع)</label>
          <select value={form.employee_id} onChange={e => setForm({ ...form, employee_id: e.target.value })} className="border p-2 w-full">
            <option value="">اختر موظف</option>
            {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
          </select>
        </div>
        <h2 className="font-bold">السطور</h2>
        {lines.map((line, i) => (
          <div key={i} className="flex gap-2">
            <select value={line.item_id} onChange={e => updateLine(i, 'item_id', e.target.value)} className="border p-2">
              <option value="">اختر صنف</option>
              {items.map(it => <option key={it.id} value={it.id}>{it.name}</option>)}
            </select>
            <input type="number" value={line.quantity} onChange={e => updateLine(i, 'quantity', e.target.value)} className="border p-2 w-20" />
            <input type="number" value={line.price} onChange={e => updateLine(i, 'price', e.target.value)} className="border p-2 w-24" placeholder="السعر" />
            <input value={line.serial} onChange={e => updateLine(i, 'serial', e.target.value)} className="border p-2" placeholder="السيريال" />
          </div>
        ))}
        <button type="button" onClick={addLine} className="bg-blue-500 text-white px-4 py-2 rounded">+ إضافة سطر</button>

        {/* ✅ رفع الملف */}
        <div>
          <label>مرفق (صورة/PDF)</label>
          <input type="file" onChange={e => setFile(e.target.files[0])} className="border p-2 w-full" />
        </div>

        <button type="submit" className="bg-green-500 text-white px-4 py-2 rounded">حفظ الإذن</button>
      </form>
    </div>
  );
}