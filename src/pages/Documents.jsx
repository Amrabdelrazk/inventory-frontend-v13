import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Documents() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/documents')
      .then(res => setDocs(res.data))
      .catch(() => console.error('فشل جلب الأذونات'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>جاري التحميل...</div>;

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">الأذونات</h1>
        <Link to="/documents/create" className="bg-blue-500 text-white px-4 py-2 rounded">
          + إذن جديد
        </Link>
      </div>
      <table className="w-full border">
        <thead>
          <tr className="bg-gray-100">
            <th>رقم الإذن</th>
            <th>النوع</th>
            <th>التاريخ</th>
            <th>المخزن</th>
            <th>الموظف / المورد</th>
            <th>المرفقات</th>
          </tr>
        </thead>
        <tbody>
          {docs.map(doc => (
            <tr key={doc.id} className="border-t">
              <td>{doc.doc_number}</td>
              <td>{doc.doc_type}</td>
              <td>{doc.doc_date}</td>
              <td>{doc.warehouse?.name || '-'}</td>
              <td>{doc.employee?.name || doc.supplier?.name || '-'}</td>
              <td>
                {doc.attachments?.length > 0 ? (
                  doc.attachments.map(att => (
                    <a
                      key={att.id}
                      href={`http://127.0.0.1:8000/storage/${att.file_path}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline ml-2"
                    >
                      📎 {att.file_path.split('/').pop()}
                    </a>
                  ))
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}