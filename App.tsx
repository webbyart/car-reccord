
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './views/Dashboard';
import AddLog from './views/AddLog';
import LogList from './views/LogList';
import MasterData from './views/MasterData';
import Settings from './views/Settings';
import { User, UserRole } from './types';
import { 
  Lock, 
  User as UserIcon, 
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Updated role-based authentication as requested
    setTimeout(() => {
      // Security Roles
      if ((username === 'sat1' || username === 'sat2') && password === '123456') {
        const displayName = username === 'sat1' ? 'รปภ1' : 'รปภ2';
        setUser({ name: displayName, role: 'SECURITY' });
        setActiveTab('add-log'); // รปภ. ให้เริ่มที่หน้าลงข้อมูล
      } 
      // HR Role
      else if (username === 'admin' && password === '123456') {
        setUser({ name: 'ฝ่ายบุคคล', role: 'HR' });
        setActiveTab('dashboard');
      } 
      else {
        setError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
      }
      setLoading(false);
    }, 800);
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTab('dashboard');
    setUsername('');
    setPassword('');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#e9ecef] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-500">
          <div className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 p-10 text-center text-white relative">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 rounded-2xl mb-4 border border-white/20 backdrop-blur-md shadow-inner">
               <ShieldCheck className="w-10 h-10 text-blue-200" />
            </div>
            <h1 className="text-2xl font-black uppercase tracking-widest text-white">VLog Access</h1>
            <p className="text-blue-200 text-xs mt-1 font-medium">กรุณาระบุตัวตนเพื่อเข้าใช้งานระบบ</p>
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg border-4 border-[#e9ecef]">
               <Lock className="w-5 h-5 text-blue-900" />
            </div>
          </div>
          
          <div className="p-10 pt-12">
            <form onSubmit={handleLogin} className="space-y-6">
              {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-bold flex items-center border border-red-100 animate-shake">
                  <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                  {error}
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Username</label>
                <div className="relative group">
                  <UserIcon className="absolute left-4 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  <input 
                    type="text" 
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 focus:bg-white transition-all outline-none text-sm font-bold"
                    placeholder="รหัสผู้ใช้งาน"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    className="w-full pl-12 pr-12 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 focus:bg-white transition-all outline-none text-sm font-bold"
                    placeholder="รหัสผ่าน"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-3.5 text-gray-400 hover:text-blue-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-blue-700 hover:bg-blue-800 text-white font-black py-4 rounded-2xl flex items-center justify-center transition-all shadow-xl shadow-blue-700/20 active:scale-95 disabled:opacity-50 text-sm tracking-wide"
              >
                {loading ? 'กำลังตรวจสอบสิทธิ์...' : 'เข้าสู่ระบบ'}
                <ArrowRight className="ml-2 w-5 h-5" />
              </button>
            </form>
          </div>
          
          <div className="px-10 py-6 bg-gray-50 border-t border-gray-100 flex justify-center">
             <span className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">© 2024 VLog Management System</span>
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard user={user} />;
      case 'add-log': return <AddLog />;
      case 'list-log': return <LogList />;
      case 'master-employees': return <MasterData type="employees" />;
      case 'master-vehicles': return <MasterData type="vehicles" />;
      case 'settings': return <Settings />;
      default: return <Dashboard user={user} />;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      onLogout={handleLogout} 
      user={user}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
