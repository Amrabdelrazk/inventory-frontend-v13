
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'; // ضيف
export default function Layout() {
  const location = useLocation();
const navigate = useNavigate();

const handleLogout = async () => {
  try {
    await api.post('/logout'); // إبلاغ السيرفر بحذف التوكن
  } catch (error) {
    console.error(error);
  }
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  navigate('/login');
  window.location.reload();
};

// وفي الـ header، ضيف الزرار ده:
<button 
  onClick={handleLogout}
  className="text-red-600 hover:text-red-800 font-semibold"
>
  تسجيل خروج
</button>

  const menuItems = [
    { path: '/', name: 'لوحة التحكم', icon: '📊' },
    { path: '/categories', name: 'الفئات', icon: '📁' },
    { path: '/warehouses', name: 'المخازن', icon: '🏢' },
    { path: '/employees', name: 'الموظفين', icon: '👥' },
    { path: '/suppliers', name: 'الموردين', icon: '🚚' }, // ضيف ده
  { path: '/items', name: 'الأصناف', icon: '📦' },
  { path: '/transactions', name: 'حركات المخزن', icon: '🔄' },
  { path: '/documents', name: 'الأذونات', icon: '📄' },  // ✅ ضيف ده
  { path: '/reports', name: 'التقارير', icon: '📊' },
  { path: '/custody-report', name: 'تقرير العهد', icon: '📋' },
  { path: '/serials', name: 'السيريالات', icon: '🔢' },

  
  ];

  return (
    <div className="flex h-screen bg-gray-100" dir="rtl">
      {/* الشريط الجانبي */}
      <aside className="w-64 bg-slate-800 text-white flex flex-col shadow-lg print:hidden">
        <div className="h-16 flex items-center justify-center border-b border-slate-700">
          <h1 className="text-xl font-bold">نظام المخازن</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                location.pathname === item.path
                  ? 'bg-blue-600 text-white'
                  : 'hover:bg-slate-700 text-slate-300'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-700 text-sm text-slate-400 text-center">
          الإصدار 1.0
        </div>
      </aside>

      {/* المحتوى الرئيسي */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* الشريط العلوي */}
        <header className="h-16 bg-white shadow-sm flex items-center justify-between px-6 print:hidden">
          <h2 className="text-lg font-semibold text-gray-800">مرحباً بك</h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">المستخدم: Admin</span>
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
              A
            </div>
          </div>
        </header>

        {/* مساحة عرض الصفحات */}
        <main className="flex-1 overflow-auto p-6 print:p-0 print:overflow-visible">
          <Outlet /> {/* هنا هيظهر محتوى الصفحة اللي بتختارها */}
        </main>
      </div>
    </div>
  );
}