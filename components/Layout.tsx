
import React, { useState, useMemo } from 'react';
import { User } from '../types';
import { 
  LayoutDashboard, 
  FilePlus, 
  TableProperties, 
  Users, 
  Car, 
  LogOut, 
  Menu, 
  ChevronRight,
  Settings,
  Bell,
  Home,
  PlusSquare,
  List,
  Database,
  ShieldCheck,
  ShieldAlert
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  user: User;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, onLogout, user }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = useMemo(() => {
    const allItems = [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['SECURITY', 'HR', 'ADMIN'] },
      { id: 'add-log', label: 'บันทึกใช้รถ', icon: FilePlus, roles: ['SECURITY', 'ADMIN'] },
      { id: 'list-log', label: 'ตรวจสอบข้อมูล', icon: TableProperties, roles: ['HR', 'ADMIN'] },
      { id: 'master-employees', label: 'รายชื่อพนักงาน', icon: Users, roles: ['HR', 'ADMIN'], section: 'จัดการระบบ' },
      { id: 'master-vehicles', label: 'ยานพาหนะ', icon: Car, roles: ['HR', 'ADMIN'] },
      { id: 'settings', label: 'ตั้งค่าอัตราจ่าย', icon: Settings, roles: ['HR', 'ADMIN'] },
    ];
    
    return allItems.filter(item => item.roles.includes(user.role));
  }, [user.role]);

  const mobileNavItems = useMemo(() => {
    const allMobile = [
      { id: 'dashboard', label: 'หน้าแรก', icon: Home, roles: ['SECURITY', 'HR', 'ADMIN'] },
      { id: 'add-log', label: 'ลงบันทึก', icon: PlusSquare, roles: ['SECURITY', 'ADMIN'] },
      { id: 'list-log', label: 'รายการ', icon: List, roles: ['HR', 'ADMIN'] },
      { id: 'master-vehicles', label: 'ข้อมูลรถ', icon: Database, roles: ['HR', 'ADMIN'] },
    ];
    return allMobile.filter(item => item.roles.includes(user.role));
  }, [user.role]);

  return (
    <div className="flex h-screen overflow-hidden bg-[#f4f6f9]">
      {/* Sidebar - Desktop */}
      <aside className={`bg-[#1a1c23] text-[#c2c7d0] transition-all duration-300 flex-shrink-0 z-50 hidden md:flex flex-col ${sidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="h-20 flex items-center px-6 border-b border-white/5 bg-[#111318]">
          <div className="bg-blue-600 rounded-xl p-2.5 mr-3 shadow-lg shadow-blue-600/20">
             <Car className="w-6 h-6 text-white" />
          </div>
          {sidebarOpen && (
            <div className="flex flex-col">
              <span className="text-white font-black text-lg tracking-tight">VLog System</span>
              <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest leading-tight">Version 2.5 AI</span>
            </div>
          )}
        </div>

        <div className="mt-6 px-4 mb-4">
           {sidebarOpen ? (
              <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                 <div className="flex items-center mb-3">
                    <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`} className="w-10 h-10 rounded-xl bg-gray-700 mr-3 border border-white/10" alt="user" />
                    <div className="flex flex-col overflow-hidden">
                       <span className="text-white text-xs font-black truncate">{user.name}</span>
                       <span className="text-[10px] text-gray-500 font-bold flex items-center mt-0.5">
                          {user.role === 'SECURITY' ? <ShieldAlert className="w-2.5 h-2.5 mr-1 text-orange-400" /> : <ShieldCheck className="w-2.5 h-2.5 mr-1 text-green-400" />}
                          {user.role}
                       </span>
                    </div>
                 </div>
                 <button onClick={onLogout} className="w-full py-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl text-[10px] font-black transition-all flex items-center justify-center">
                    <LogOut className="w-3 h-3 mr-2" />
                    ออกจากระบบ
                 </button>
              </div>
           ) : (
              <button onClick={onLogout} className="w-12 h-12 flex items-center justify-center bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all mx-auto">
                 <LogOut className="w-5 h-5" />
              </button>
           )}
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 space-y-1 custom-scrollbar">
          {menuItems.map((item) => (
            <React.Fragment key={item.id}>
              {sidebarOpen && item.section && (
                <div className="px-3 py-4 text-[10px] font-black text-gray-600 uppercase tracking-[0.2em] mt-2">
                  {item.section}
                </div>
              )}
              <button
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center px-4 py-3.5 rounded-2xl transition-all duration-200 group ${
                  activeTab === item.id 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 font-bold' 
                    : 'hover:bg-white/5 hover:text-white text-gray-400'
                }`}
              >
                <item.icon className={`w-5 h-5 flex-shrink-0 transition-transform ${activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'}`} />
                {sidebarOpen && <span className="ml-3 text-sm">{item.label}</span>}
                {sidebarOpen && activeTab === item.id && <ChevronRight className="ml-auto w-4 h-4" />}
              </button>
            </React.Fragment>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Navbar */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b flex items-center justify-between px-6 flex-shrink-0 z-40 sticky top-0">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2.5 hover:bg-gray-100 rounded-xl text-gray-500 hidden md:block transition-all"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="md:hidden flex items-center bg-blue-600 rounded-xl p-2 mr-1 shadow-lg shadow-blue-600/20">
               <Car className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black text-gray-800 tracking-tight">
                {menuItems.find(i => i.id === activeTab)?.label || 'VLog System'}
              </h1>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5 hidden sm:block">
                Vehicle Log Management Console
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex flex-col text-right mr-2">
               <span className="text-xs font-black text-gray-800">{user.name}</span>
               <span className="text-[10px] text-blue-600 font-bold uppercase">{user.role}</span>
            </div>
            <div className="relative">
              <div className="p-2.5 hover:bg-gray-100 rounded-xl text-gray-500 cursor-pointer transition-all relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2.5 right-2.5 bg-red-500 w-2 h-2 rounded-full border-2 border-white"></span>
              </div>
            </div>
            <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`} className="w-10 h-10 rounded-2xl border-2 border-white shadow-sm bg-gray-50" alt="user" />
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-32 md:pb-8 scroll-smooth bg-[#f8fafc]">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             {children}
          </div>
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-6 left-6 right-6 bg-white/90 backdrop-blur-xl border border-gray-100 flex justify-around items-center px-4 py-3 z-50 rounded-3xl shadow-2xl">
          {mobileNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center w-12 h-12 transition-all rounded-2xl ${
                activeTab === item.id || (item.id === 'master-vehicles' && activeTab.startsWith('master'))
                  ? 'text-blue-600 bg-blue-50 font-black' 
                  : 'text-gray-400'
              }`}
            >
              <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'stroke-[3px]' : 'stroke-[1.5px]'}`} />
              <span className="text-[8px] mt-1 font-bold uppercase">{item.label}</span>
            </button>
          ))}
          <button onClick={onLogout} className="flex flex-col items-center justify-center w-12 h-12 text-red-400">
             <LogOut className="w-5 h-5 stroke-[1.5px]" />
             <span className="text-[8px] mt-1 font-bold uppercase">ออก</span>
          </button>
        </nav>
      </div>
    </div>
  );
};

export default Layout;
