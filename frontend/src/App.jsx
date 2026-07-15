import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Catalog from './pages/Catalog';
import ProductDetail from './pages/ProductDetail';
import Orders from './pages/Orders';
import Admin from './pages/Admin';
import Navbar from './components/Navbar';
import SqlInjection from './pages/demo/SqlInjection';
import Xss from './pages/demo/Xss';
import Idor from './pages/demo/Idor';
import Crypto from './pages/demo/Crypto';
import CommandInjection from './pages/demo/CommandInjection';
import Misconfig from './pages/demo/Misconfig';

function PrivateRoute({ children, adminOnly = false }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/" />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <div style={{ padding: '1.5rem 2rem', maxWidth: '1280px', margin: '0 auto' }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Catalog />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route
            path="/orders"
            element={
              <PrivateRoute>
                <Orders />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <PrivateRoute adminOnly>
                <Admin />
              </PrivateRoute>
            }
          />
          <Route path="/demo/sqli" element={<SqlInjection />} />
          <Route path="/demo/xss" element={<Xss />} />
          <Route path="/demo/idor" element={<Idor />} />
          <Route path="/demo/crypto" element={<Crypto />} />
          <Route path="/demo/cmdi" element={<CommandInjection />} />
          <Route path="/demo/misconfig" element={<Misconfig />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
