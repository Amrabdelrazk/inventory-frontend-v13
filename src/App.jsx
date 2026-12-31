import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// استدعاء المكونات والصفحات
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Categories from './pages/Categories';
import Warehouses from './pages/Warehouses';
import Employees from './pages/Employees';
import Suppliers from './pages/Suppliers';
import Items from './pages/Items';
import Transactions from './pages/Transactions';
import Documents from './pages/Documents';
import Reports from './pages/Reports'; // ضيف ده فوق
import Serials from './pages/Serials'; // فوق
import CustodyReport from './pages/CustodyReport';
import CreateDocument from './pages/CreateDocument'; // ضيف ده فوق
// مكون الحماية: بيمنع الدخول لأي صفحة لو مفيش توكن
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    // لو مفيش توكن، حوله لصفحة تسجيل الدخول
    return <Navigate to="/login" replace />;
  }
  
  // لو فيه توكن، اعرض الصفحة المطلوبة
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 1. صفحة تسجيل الدخول (مفتوحة للجميع) */}
        <Route path="/login" element={<Login />} />

        {/* 2. باقي الصفحات (محمية بالكامل) */}
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          {/* الصفحة الرئيسية (لوحة التحكم) */}
          <Route index element={<Dashboard />} />
          
          {/* باقي الصفحات */}
          <Route path="categories" element={<Categories />} />
          <Route path="warehouses" element={<Warehouses />} />
          <Route path="employees" element={<Employees />} />
          <Route path="suppliers" element={<Suppliers />} />
          <Route path="items" element={<Items />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="reports" element={<Reports />} />
         <Route path="documents" element={<Documents />} />
<Route path="documents/create" element={<CreateDocument />} />
          <Route path="custody-report" element={<CustodyReport />} />
<Route path="serials" element={<Serials />} /> 

        </Route>

        {/* 3. أي مسار تاني غلط، رجعه للصفحة الرئيسية */}
        <Route path="*" element={<Navigate to="/" replace />} />
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;