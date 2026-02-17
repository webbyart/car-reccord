
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  Car, 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  Info,
  ShieldAlert,
  Loader2,
  X,
  Save,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { StorageService } from '../services/storage';
import { Employee, Vehicle } from '../types';
import { DEPARTMENTS } from '../constants';

const MasterData: React.FC<{ type: 'employees' | 'vehicles' }> = ({ type: initialType }) => {
  const [currentType, setCurrentType] = useState<'employees' | 'vehicles'>(initialType);
  const [data, setData] = useState<any[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error', text: string, action?: () => void, actionLabel?: string } | null>(null);

  useEffect(() => {
    setCurrentType(initialType);
  }, [initialType]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (currentType === 'employees') {
        const res = await StorageService.getEmployees();
        setData(res);
      } else {
        const [vehs, emps] = await Promise.all([
          StorageService.getVehicles(),
          StorageService.getEmployees()
        ]);
        setData(vehs);
        setEmployees(emps);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentType]);

  const filteredData = useMemo(() => {
    const searchLower = searchTerm.toLowerCase();
    return data.filter(item => {
      let searchStr = '';
      if (currentType === 'employees') {
        const emp = item as Employee;
        searchStr = `${emp.fullname || ''}${emp.emp_code || ''}`;
      } else {
        const veh = item as Vehicle;
        searchStr = `${veh.license_plate || ''}${veh.brand || ''}`;
      }
      return searchStr.toLowerCase().includes(searchLower);
    });
  }, [data, currentType, searchTerm]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('คุณต้องการลบรายการนี้ใช่หรือไม่?')) return;
    setLoading(true);
    try {
      const res = currentType === 'employees' 
        ? await StorageService.deleteEmployee(id)
        : await StorageService.deleteVehicle(id);
      
      if (res.success) {
        setMsg({ type: 'success', text: 'ลบข้อมูลสำเร็จ' });
        loadData();
      } else {
        setMsg({ type: 'error', text: res.message || 'ลบข้อมูลไม่สำเร็จ' });
      }
    } catch (e) {
      setMsg({ type: 'error', text: 'เกิดข้อผิดพลาดในการลบ' });
    } finally {
      setLoading(false);
      setTimeout(() => setMsg(null), 3000);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const formData = new FormData(e.target as HTMLFormElement);
    const payload = Object.fromEntries(formData.entries());
    
    if (editItem) payload.id = editItem.id;

    try {
      const res = currentType === 'employees'
        ? await StorageService.saveEmployee(payload as any)
        : await StorageService.saveVehicle(payload as any);
      
      if (res.success) {
        setIsModalOpen(false);
        loadData();
        
        if (currentType === 'employees' && !editItem) {
          setMsg({ 
            type: 'success', 
            text: 'บันทึกพนักงานสำเร็จ!', 
            actionLabel: 'เพิ่มรถให้พนักงานคนนี้ต่อ',
            action: () => {
              setMsg(null);
              setCurrentType('vehicles');
              setEditItem({ owner_id: res.id });
              setIsModalOpen(true);
            }
          });
          setTimeout(() => setMsg(null), 10000);
        } else {
          setMsg({ type: 'success', text: 'บันทึกข้อมูลสำเร็จ' });
          setTimeout(() => setMsg(null), 3000);
        }
      } else {
        setMsg({ type: 'error', text: res.message || 'บันทึกไม่สำเร็จ' });
        setTimeout(() => setMsg(null), 3000);
      }
    } catch (e) {
      setMsg({ type: 'error', text: 'เกิดข้อผิดพลาดในการบันทึก' });
      setTimeout(() => setMsg(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  if (loading && data.length === 0) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-gray-500">
        <Loader2 className="w-10 h-10 animate-spin mb-2 text-blue-600" />
        <p>กำลังเชื่อมต่อฐานข้อมูล...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {msg && (
        <div className={`fixed top-4 right-4 z-[200] p-5 rounded-[24px] flex flex-col shadow-2xl border-l-8 animate-in slide-in-from-right-10 duration-500 max-w-sm ${msg.type === 'success' ? 'bg-white border-green-500' : 'bg-white border-red-500'}`}>
          <div className="flex items-center mb-3">
             {msg.type === 'success' ? <CheckCircle className="w-6 h-6 mr-3 text-green-500" /> : <AlertCircle className="w-6 h-6 mr-3 text-red-500" />}
             <span className="font-black text-gray-800">{msg.text}</span>
             <button onClick={() => setMsg(null)} className="ml-auto text-gray-300 hover:text-gray-500"><X className="w-4 h-4" /></button>
          </div>
          {msg.action && (
            <button 
              onClick={msg.action}
              className="w-full py-3 bg-blue-600 text-white font-black rounded-xl text-xs uppercase tracking-widest flex items-center justify-center hover:bg-blue-700 transition-all shadow-lg"
            >
               <Sparkles className="w-3 h-3 mr-2" />
               {msg.actionLabel}
               <ArrowRight className="ml-2 w-3 h-3" />
            </button>
          )}
        </div>
      )}

      <div className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 rounded-3xl shadow-2xl p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 overflow-hidden relative">
        <div className="flex items-center relative z-10">
          <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl mr-6 border border-white/20 shadow-inner">
            {currentType === 'employees' ? <Users className="w-10 h-10 text-blue-200" /> : <Car className="w-10 h-10 text-blue-200" />}
          </div>
          <div>
            <h2 className="text-3xl font-black tracking-tight">{currentType === 'employees' ? 'จัดการข้อมูลพนักงาน' : 'จัดการข้อมูลยานพาหนะ'}</h2>
            <p className="text-blue-200/70 text-sm font-medium mt-1 uppercase tracking-widest font-mono">Syncing Live with Google Sheets API</p>
          </div>
        </div>
        <div className="flex gap-3 relative z-10">
           <button 
             onClick={() => { setEditItem(null); setIsModalOpen(true); }}
             className="flex items-center px-8 py-4 bg-white text-blue-900 font-black rounded-[20px] text-sm shadow-2xl transition-all hover:-translate-y-1 active:scale-95 group"
           >
             <Plus className="w-5 h-5 mr-2 transition-transform" />
             เพิ่ม{currentType === 'employees' ? 'พนักงาน' : 'ยานพาหนะ'}
           </button>
        </div>
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
         <div className="lg:col-span-1 space-y-4">
            <div className="bg-white p-6 rounded-[28px] shadow-sm border border-gray-100">
               <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] block mb-3">Quick Search</label>
               <div className="relative group">
                  <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  <input 
                    type="text" 
                    placeholder="พิมพ์ชื่อหรือรหัส..."
                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 focus:bg-white transition-all outline-none text-sm font-bold"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
               </div>
            </div>

            <div className="bg-white p-6 rounded-[28px] shadow-sm border border-gray-100 overflow-hidden">
               <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Master View Mode</h4>
               <div className="space-y-2">
                 <button 
                   onClick={() => setCurrentType('employees')}
                   className={`w-full flex items-center p-4 rounded-2xl transition-all ${currentType === 'employees' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-gray-50 text-gray-500'}`}
                 >
                   <Users className="w-4 h-4 mr-3" />
                   <span className="text-xs font-black uppercase tracking-wider">พนักงาน</span>
                 </button>
                 <button 
                   onClick={() => setCurrentType('vehicles')}
                   className={`w-full flex items-center p-4 rounded-2xl transition-all ${currentType === 'vehicles' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-gray-50 text-gray-500'}`}
                 >
                   <Car className="w-4 h-4 mr-3" />
                   <span className="text-xs font-black uppercase tracking-wider">ยานพาหนะ</span>
                 </button>
               </div>
            </div>
         </div>

         <div className="lg:col-span-3 bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden min-h-[500px]">
            <div className="overflow-x-auto">
               <table className="w-full text-left border-collapse">
                 <thead>
                   <tr className="bg-gray-50/50 border-b border-gray-100">
                     {currentType === 'employees' ? (
                       <>
                         <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Employee Profile</th>
                         <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Dept / Position</th>
                         <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">Manage</th>
                       </>
                     ) : (
                       <>
                         <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">License Plate</th>
                         <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Model / Brand</th>
                         <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Type</th>
                         <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">Manage</th>
                       </>
                     )}
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-50">
                   {filteredData.map((item) => (
                     <tr key={item.id} className="hover:bg-blue-50/10 transition-all group">
                       {currentType === 'employees' ? (
                         <>
                           <td className="px-8 py-5">
                             <div className="flex items-center">
                               <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${item.fullname}`} className="w-11 h-11 rounded-[16px] bg-gray-100 mr-4 border-2 border-white shadow-sm" alt="" />
                               <div className="flex flex-col">
                                 <span className="text-sm font-black text-gray-900">{item.fullname}</span>
                                 <span className="text-[10px] font-bold text-blue-600 uppercase font-mono tracking-widest">{item.emp_code}</span>
                               </div>
                             </div>
                           </td>
                           <td className="px-8 py-5">
                             <div className="flex flex-col">
                               <span className="text-xs font-black text-gray-700 uppercase tracking-wide">{item.department}</span>
                               <span className="text-[10px] text-gray-400 font-bold">{item.position}</span>
                             </div>
                           </td>
                         </>
                       ) : (
                         <>
                           <td className="px-8 py-5">
                              <div className="flex items-center">
                                <div className="bg-gray-900 text-white px-3 py-2 rounded-lg mr-4 font-mono font-black text-xs shadow-lg shadow-gray-900/10">
                                   {item.license_plate}
                                </div>
                                <div className="flex flex-col">
                                  <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{item.province}</span>
                                </div>
                              </div>
                           </td>
                           <td className="px-8 py-5 text-sm font-black text-gray-700">{item.brand} {item.model}</td>
                           <td className="px-8 py-5">
                             <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${item.vehicle_type === 'รถยนต์' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-teal-50 text-teal-700 border border-teal-100'}`}>
                               {item.vehicle_type}
                             </span>
                           </td>
                         </>
                       )}
                       <td className="px-8 py-5 text-center">
                          <div className="flex items-center justify-center space-x-2 opacity-0 group-hover:opacity-100 transition-all">
                             <button 
                               onClick={() => { setEditItem(item); setIsModalOpen(true); }}
                               className="p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                             >
                                <Edit3 className="w-4 h-4" />
                             </button>
                             <button 
                               onClick={() => handleDelete(item.id)}
                               className="p-3 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                             >
                                <Trash2 className="w-4 h-4" />
                             </button>
                          </div>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
            </div>
         </div>
      </div>

      {/* Modal - Add/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-blue-900/70 backdrop-blur-xl" onClick={() => setIsModalOpen(false)}></div>
           <div className="bg-white w-full max-w-xl rounded-[40px] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in duration-300">
              <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 p-10 text-white flex items-center justify-between">
                 <div>
                    <h3 className="text-2xl font-black tracking-tight">{editItem?.id ? 'แก้ไขข้อมูล' : `เพิ่ม${currentType === 'employees' ? 'พนักงาน' : 'ยานพาหนะ'}ใหม่`}</h3>
                 </div>
                 <button onClick={() => setIsModalOpen(false)} className="p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all border border-white/5">
                    <X className="w-6 h-6" />
                 </button>
              </div>

              <form onSubmit={handleSave} className="p-10 space-y-8">
                 {currentType === 'employees' ? (
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Employee Code</label>
                         <input name="emp_code" defaultValue={editItem?.emp_code} required className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-8 focus:ring-blue-500/5 focus:bg-white transition-all outline-none" placeholder="เช่น EMP001" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                         <input name="fullname" defaultValue={editItem?.fullname} required className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-8 focus:ring-blue-500/5 focus:bg-white transition-all outline-none" placeholder="ชื่อ สกุล" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Department</label>
                         <select name="department" defaultValue={editItem?.department} required className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-8 focus:ring-blue-500/5 focus:bg-white outline-none">
                            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                         </select>
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Position</label>
                         <input name="position" defaultValue={editItem?.position} required className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-8 focus:ring-blue-500/5 focus:bg-white transition-all outline-none" placeholder="เช่น พนักงานฝ่ายผลิต" />
                      </div>
                   </div>
                 ) : (
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">License Plate</label>
                         <input name="license_plate" defaultValue={editItem?.license_plate} required className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-8 focus:ring-blue-500/5 transition-all outline-none" placeholder="เช่น กข 1234" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Province</label>
                         <input name="province" defaultValue={editItem?.province} required className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-8 focus:ring-blue-500/5 transition-all outline-none" placeholder="เช่น ชลบุรี" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Vehicle Type</label>
                         <select name="vehicle_type" defaultValue={editItem?.vehicle_type} required className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-8 focus:ring-blue-500/5 outline-none">
                            <option value="รถยนต์">รถยนต์ (90 บาท/วัน)</option>
                            <option value="อื่นๆ">ประเภทอื่นๆ (70 บาท/วัน)</option>
                         </select>
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Owner (Employee)</label>
                         <select name="owner_id" defaultValue={editItem?.owner_id} className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-8 focus:ring-blue-500/5 outline-none">
                            <option value="">-- ไม่ระบุเจ้าของ --</option>
                            {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.fullname}</option>)}
                         </select>
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Brand</label>
                         <input name="brand" defaultValue={editItem?.brand} required className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-8 focus:ring-blue-500/5 transition-all outline-none" placeholder="เช่น Toyota" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Model / Color</label>
                         <input name="model" defaultValue={editItem?.model} className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-8 focus:ring-blue-500/5 transition-all outline-none" placeholder="รุ่น หรือ สี" />
                      </div>
                   </div>
                 )}

                 <div className="flex gap-4 pt-6">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-5 bg-gray-100 text-gray-500 font-black rounded-3xl transition-all uppercase tracking-widest text-xs">ยกเลิก</button>
                    <button type="submit" disabled={saving} className="flex-[2] bg-blue-700 text-white font-black py-5 rounded-3xl shadow-xl flex items-center justify-center transition-all disabled:opacity-50 uppercase tracking-widest text-xs">
                       {saving ? <Loader2 className="w-6 h-6 animate-spin mr-3" /> : <Save className="w-6 h-6 mr-3" />}
                       {editItem?.id ? 'อัปเดตข้อมูล' : 'บันทึกข้อมูลหลัก'}
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default MasterData;
