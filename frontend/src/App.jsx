import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import StaffDashboard from './pages/staff/Dashboard';
import CustomerProfile from './pages/customer/Profile';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/admin/*" element={<AdminDashboard />} />
      <Route path="/staff/*" element={<StaffDashboard />} />
      <Route path="/customer/*" element={<CustomerProfile />} />
    </Routes>
  );
}

export default App;
