
import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Car, 
  ClipboardList, 
  Wallet,
  TrendingUp,
  Loader2,
  Zap,
  Sparkles,
  ShieldCheck,
  CalendarCheck,
  Clock,
  ArrowRightCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { StorageService } from '../services/storage';
import { SummaryStats, DepartmentStats, User } from '../types';
import { formatCurrency } from '../constants';

const Dashboard: React.FC<{ user: User }> = ({ user }) => {
  const [stats, setStats] = useState<SummaryStats | null>(null);
  const [chartData, setChartData] = useState<DepartmentStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [summary, deptStats] = await Promise.all([
          StorageService.getSummaryStats(),
          StorageService.getDepartmentStats()
        ]);
        setStats(summary);
        setChartData(deptStats);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-gray-500">
        <Loader2 className="w-10 h-10 animate-spin mb-2 text-blue-600" />
        <p className="text-sm font-bold tracking-widest text-gray-400">CONNECTING TO DATABASE...</p>
      </div>
    );
  }

  if (!stats) return null;

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#f97316'];

  // View สำหรับ รปภ.
  if (user.role === 'SECURITY') {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="bg-gradient-to-br from-orange-600 to-red-700 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
           <div className="relative z-10">
              <div className="flex items-center space-x-2 mb-3">
                 <ShieldCheck className="w-6 h-6 text-white" />
                 <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Security Terminal</span>
              </div>
              <h2 className="text-3xl font-black mb-1">สวัสดีคุณ {user.name}</h2>
              <p className="text-white/70 text-sm font-medium">บันทึกข้อมูลการเข้า-ออกของพนักงานอย่างรวดเร็วด้วยระบบ AI</p>
           </div>
           <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex items-center">
              <div className="bg-blue-50 text-blue-600 p-6 rounded-2xl mr-6">
                 <CalendarCheck className="w-10 h-10" />
              </div>
              <div>
                 <p className="text-gray-400 text-xs font-black uppercase tracking-widest mb-1">รายการวันนี้</p>
                 <h3 className="text-4xl font-black text-gray-900">{stats.todayLogs || 0} <span className="text-lg font-bold text-gray-400">รายการ</span></h3>
              </div>
           </div>

           <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex items-center">
              <div className="bg-teal-50 text-teal-600 p-6 rounded-2xl mr-6">
                 <ClipboardList className="w-10 h-10" />
              </div>
              <div>
                 <p className="text-gray-400 text-xs font-black uppercase tracking-widest mb-1">สะสมรอบเดือนนี้</p>
                 <h3 className="text-4xl font-black text-gray-900">{stats.currentPeriodLogs} <span className="text-lg font-bold text-gray-400">รายการ</span></h3>
              </div>
           </div>
        </div>

        <div className="bg-blue-900 rounded-3xl p-8 text-white shadow-xl flex items-center justify-between group cursor-pointer hover:bg-blue-800 transition-all">
           <div className="flex items-center">
              <div className="bg-white/10 p-4 rounded-2xl mr-6">
                 <Zap className="w-8 h-8 text-yellow-400 fill-current" />
              </div>
              <div>
                 <h4 className="text-xl font-black">พร้อมลงข้อมูลใหม่?</h4>
                 <p className="text-blue-300 text-xs font-bold">กดที่ปุ่มนี้เพื่อเริ่มขั้นตอนการบันทึกข้อมูล</p>
              </div>
           </div>
           <ArrowRightCircle className="w-12 h-12 text-white opacity-20 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>
    );
  }

  // View สำหรับ HR / ADMIN
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
         <div className="flex items-center">
            <div className="bg-blue-600 p-4 rounded-2xl mr-6 shadow-xl shadow-blue-600/20">
               <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <div>
               <h2 className="text-2xl font-black text-gray-900">แผงควบคุมฝ่ายบุคคล</h2>
               <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-0.5">สรุปภาพรวมและสถิติรอบการเบิกจ่าย</p>
            </div>
         </div>
         <div className="bg-gray-50 px-6 py-4 rounded-2xl border border-gray-100 flex flex-col text-right">
            <span className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mb-1">ยอดค่าใช้จ่ายรอบปัจจุบัน</span>
            <span className="text-3xl font-black text-blue-900">{formatCurrency(stats.currentPeriodCost)}</span>
         </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { title: 'พนักงานทั้งหมด', value: stats.totalEmployees, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { title: 'รถในระบบ', value: stats.totalVehicles, icon: Car, color: 'text-teal-600', bg: 'bg-teal-50' },
          { title: 'รายการเบิก', value: stats.currentPeriodLogs, icon: ClipboardList, color: 'text-orange-600', bg: 'bg-orange-50' },
          { title: 'ลงวันนี้', value: stats.todayLogs || 0, icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map((card, idx) => (
          <div key={idx} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5 transition-all group">
            <div className={`${card.bg} ${card.color} w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}>
              <card.icon className="w-5 h-5" />
            </div>
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">{card.title}</p>
            <h3 className="text-2xl font-black text-gray-800">{card.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-50 flex items-center justify-between">
            <h3 className="font-black text-gray-800 flex items-center text-sm uppercase tracking-widest">
              <Zap className="w-5 h-5 mr-3 text-blue-500" />
              ความถี่การใช้รถรายแผนก
            </h3>
          </div>
          <div className="p-6 flex-1 h-[350px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 'bold' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 'bold' }} />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px' }}
                  />
                  <Bar dataKey="days" radius={[8, 8, 8, 8]} barSize={36}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-300">
                <ClipboardList className="w-16 h-16 mb-4 opacity-10" />
                <p className="text-xs font-bold uppercase tracking-widest">NO DATA FOR THIS PERIOD</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
          <div className="p-6 border-b border-gray-50">
            <h3 className="font-black text-gray-800 text-sm uppercase tracking-widest">การกระจายตัว (TOP % )</h3>
          </div>
          <div className="flex-1 p-6 space-y-6 overflow-y-auto max-h-[350px] custom-scrollbar">
            {chartData.map((dept, idx) => (
              <div key={dept.name} className="flex items-center space-x-4">
                <div className="w-2 h-10 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                <div className="flex-1">
                   <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-gray-800 font-black">{dept.name}</span>
                      <span className="text-blue-600 font-black">{dept.days} วัน</span>
                   </div>
                   <div className="w-full bg-gray-100 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full transition-all duration-1000 ease-in-out" 
                        style={{ 
                          width: `${(dept.days / (stats.currentPeriodLogs || 1)) * 100}%`,
                          backgroundColor: COLORS[idx % COLORS.length]
                        }}
                      ></div>
                   </div>
                </div>
              </div>
            ))}
          </div>
          <div className="p-5 bg-gray-50 border-t border-gray-100">
             <button className="w-full py-3 bg-white border border-gray-200 text-gray-600 text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white hover:border-blue-600 rounded-2xl transition-all shadow-sm">
               VIEW FULL DEPARTMENT ANALYTICS
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
