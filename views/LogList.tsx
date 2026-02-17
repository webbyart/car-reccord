
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Download, 
  FileSpreadsheet, 
  Trash2, 
  Edit3, 
  Filter,
  CalendarDays,
  Loader2,
  Users,
  ChevronDown,
  LayoutList,
  UserCheck
} from 'lucide-react';
import { StorageService } from '../services/storage';
import { DrivingLog, Employee, Vehicle } from '../types';
import { calculatePeriod, formatThaiDate, formatCurrency, DEPARTMENTS } from '../constants';
import { parseISO } from 'date-fns';

type ViewMode = 'LIST' | 'SUMMARY';

const LogList: React.FC = () => {
  const [logs, setLogs] = useState<DrivingLog[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('LIST');
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPeriod, setFilterPeriod] = useState(calculatePeriod(new Date()).label);
  const [filterDept, setFilterDept] = useState('');
  
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const [lgs, emps, vehs] = await Promise.all([
          StorageService.getLogs(),
          StorageService.getEmployees(),
          StorageService.getVehicles()
        ]);
        setLogs(lgs.sort((a, b) => new Date(b.drive_date).getTime() - new Date(a.drive_date).getTime()));
        setEmployees(emps);
        setVehicles(vehs);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('คุณต้องการลบรายการนี้ใช่หรือไม่?')) {
      await StorageService.deleteLog(id);
      setLogs(prev => prev.filter(l => l.id !== id));
    }
  };

  const availablePeriods = useMemo(() => {
    const periods = new Set<string>();
    logs.forEach(l => {
      const p = calculatePeriod(parseISO(l.drive_date));
      periods.add(p.label);
    });
    periods.add(calculatePeriod(new Date()).label);
    return Array.from(periods).sort().reverse();
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const searchLower = searchTerm.toLowerCase();
    return logs.filter(log => {
      const emp = employees.find(e => String(e.id) === String(log.employee_id));
      const veh = vehicles.find(v => String(v.id) === String(log.vehicle_id));
      
      const matchesSearch = 
        (emp?.fullname || '').toLowerCase().includes(searchLower) ||
        (emp?.emp_code || '').toLowerCase().includes(searchLower) ||
        (veh?.license_plate || '').toLowerCase().includes(searchLower);
      
      const period = calculatePeriod(parseISO(log.drive_date));
      const matchesPeriod = !filterPeriod || period.label === filterPeriod;
      
      const matchesDept = !filterDept || emp?.department === filterDept;

      return matchesSearch && matchesPeriod && matchesDept;
    });
  }, [logs, employees, vehicles, searchTerm, filterPeriod, filterDept]);

  // สรุปยอดรายบุคคล
  const employeeSummaries = useMemo(() => {
    const summaryMap: Record<string, { 
      employee: Employee; 
      count: number; 
      total: number;
      vehicles: Set<string>;
    }> = {};

    filteredLogs.forEach(log => {
      const empId = String(log.employee_id);
      if (!summaryMap[empId]) {
        const emp = employees.find(e => String(e.id) === empId);
        if (emp) {
          summaryMap[empId] = {
            employee: emp,
            count: 0,
            total: 0,
            vehicles: new Set()
          };
        }
      }
      if (summaryMap[empId]) {
        summaryMap[empId].count += 1;
        summaryMap[empId].total += Number(log.total_cost);
        const veh = vehicles.find(v => String(v.id) === String(log.vehicle_id));
        if (veh) summaryMap[empId].vehicles.add(veh.license_plate);
      }
    });

    return Object.values(summaryMap).sort((a, b) => b.total - a.total);
  }, [filteredLogs, employees, vehicles]);

  const totals = useMemo(() => {
    const sum = filteredLogs.reduce((acc, log) => acc + Number(log.total_cost), 0);
    return {
      count: filteredLogs.length,
      cost: sum
    };
  }, [filteredLogs]);

  const exportToExcel = () => {
    const headers = ["ลำดับ", "รหัสพนักงาน", "ชื่อ-นามสกุล", "แผนก", "จำนวนวัน", "รวมยอดเบิก (บาท)"];
    const rows = employeeSummaries.map((s, idx) => [
      idx + 1,
      s.employee.emp_code,
      s.employee.fullname,
      s.employee.department,
      s.count,
      s.total
    ]);

    let csvContent = "\uFEFF"; // BOM for Thai Excel
    csvContent += headers.join(",") + "\n";
    rows.forEach(row => {
      csvContent += row.join(",") + "\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `รายงานเบิกค่าใช้รถ_${filterPeriod || 'ทั้งหมด'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-gray-500">
        <Loader2 className="w-10 h-10 animate-spin mb-2 text-blue-600" />
        <p className="text-sm">กำลังโหลดข้อมูลจากระบบ...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Search & Mode Switcher */}
      <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-col lg:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
            <Search className="w-4 h-4" />
          </div>
          <input 
            type="text" 
            placeholder="ค้นหาพนักงานหรือทะเบียนรถ..."
            className="block w-full pl-12 pr-4 py-3 border border-gray-100 rounded-2xl bg-gray-50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all outline-none text-sm font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center bg-gray-100 p-1 rounded-2xl w-full lg:w-auto">
          <button 
            onClick={() => setViewMode('LIST')}
            className={`flex-1 lg:flex-none flex items-center justify-center px-4 py-2 rounded-xl text-xs font-bold transition-all ${viewMode === 'LIST' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <LayoutList className="w-4 h-4 mr-2" />
            รายการละเอียด
          </button>
          <button 
            onClick={() => setViewMode('SUMMARY')}
            className={`flex-1 lg:flex-none flex items-center justify-center px-4 py-2 rounded-xl text-xs font-bold transition-all ${viewMode === 'SUMMARY' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <UserCheck className="w-4 h-4 mr-2" />
            สรุปรายคน
          </button>
        </div>

        <div className="flex items-center gap-2 w-full lg:w-auto">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex-1 lg:flex-none flex items-center justify-center px-4 py-3 border rounded-2xl text-xs font-bold transition-all ${showFilters ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white border-gray-100 text-gray-600 hover:bg-gray-50'}`}
          >
            <Filter className="w-4 h-4 mr-2" />
            ตัวกรอง
            <ChevronDown className={`ml-2 w-3 h-3 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
          <button 
            onClick={exportToExcel}
            className="flex-1 lg:flex-none flex items-center justify-center px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-2xl text-xs font-bold shadow-lg shadow-green-200 transition-all active:scale-95"
          >
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            ส่งออก Excel
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="bg-white p-6 rounded-3xl border border-blue-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-top-4 duration-300">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-blue-800 uppercase tracking-widest ml-1">เลือกรอบเดือน</label>
            <select 
              className="w-full p-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-blue-500/5 focus:bg-white transition-all"
              value={filterPeriod}
              onChange={(e) => setFilterPeriod(e.target.value)}
            >
              <option value="">ทั้งหมด</option>
              {availablePeriods.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-blue-800 uppercase tracking-widest ml-1">เลือกแผนก</label>
            <select 
              className="w-full p-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-blue-500/5 focus:bg-white transition-all"
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
            >
              <option value="">ทั้งหมด</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
      )}

      {/* Summary Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-6 rounded-3xl text-white shadow-xl shadow-blue-900/10">
           <p className="text-blue-200 text-[10px] font-black uppercase tracking-widest mb-1">ยอดรวมยอดเบิกทั้งหมด (รอบนี้)</p>
           <h2 className="text-3xl font-black">{formatCurrency(totals.cost)}</h2>
           <div className="mt-2 text-xs text-blue-100 font-medium">คำนวณจาก {totals.count} รายการใช้งาน</div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
           <div>
              <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">จำนวนผู้เบิกเงิน</p>
              <h2 className="text-3xl font-black text-gray-800">{employeeSummaries.length} <span className="text-sm font-medium text-gray-400 ml-1">คน</span></h2>
           </div>
           <div className="p-4 bg-blue-50 rounded-2xl">
              <Users className="w-8 h-8 text-blue-600" />
           </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          {viewMode === 'LIST' ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">วันที่ใช้งาน</th>
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">พนักงาน</th>
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">ยอดเบิก</th>
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredLogs.map((log) => {
                  const emp = employees.find(e => String(e.id) === String(log.employee_id));
                  const veh = vehicles.find(v => String(v.id) === String(log.vehicle_id));
                  return (
                    <tr key={log.id} className="hover:bg-blue-50/20 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-gray-900">{formatThaiDate(log.drive_date)}</span>
                          <span className="text-[10px] text-gray-400 flex items-center mt-0.5">
                            <CalendarDays className="w-3 h-3 mr-1" />
                            {calculatePeriod(parseISO(log.drive_date)).label}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${emp?.fullname}`} className="w-8 h-8 rounded-full bg-gray-100 mr-3 border border-gray-50" alt="" />
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-gray-800">{emp?.fullname || 'N/A'}</span>
                            <span className="text-[10px] text-gray-400 font-bold uppercase">{veh?.license_plate} ({veh?.brand})</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-sm font-black text-blue-700 bg-blue-50 px-2.5 py-1.5 rounded-xl">{formatCurrency(log.total_cost)}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(log.id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">พนักงาน</th>
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">แผนก</th>
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">จำนวนวัน</th>
                  <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">ยอดเบิกรวม</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {employeeSummaries.map((summary) => (
                  <tr key={summary.employee.id} className="hover:bg-blue-50/20 transition-colors">
                    <td className="px-6 py-5">
                       <div className="flex items-center">
                          <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${summary.employee.fullname}`} className="w-10 h-10 rounded-2xl bg-gray-100 mr-4 border-2 border-white shadow-sm" alt="" />
                          <div className="flex flex-col">
                            <span className="text-sm font-black text-gray-900">{summary.employee.fullname}</span>
                            <span className="text-[10px] text-gray-400 font-bold uppercase">{summary.employee.emp_code}</span>
                          </div>
                       </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-xs font-bold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full">{summary.employee.department}</span>
                    </td>
                    <td className="px-6 py-5 text-center">
                       <div className="inline-flex flex-col items-center">
                          <span className="text-sm font-black text-gray-800">{summary.count} วัน</span>
                          <span className="text-[10px] text-gray-400 font-bold uppercase truncate max-w-[120px]">
                            {Array.from(summary.vehicles).join(', ')}
                          </span>
                       </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <span className="text-base font-black text-green-700 bg-green-50 px-4 py-2 rounded-2xl border border-green-100">{formatCurrency(summary.total)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {filteredLogs.length === 0 && (
          <div className="px-6 py-24 text-center">
            <div className="flex flex-col items-center justify-center text-gray-400">
              <div className="p-6 bg-gray-50 rounded-full mb-4">
                 <FileSpreadsheet className="w-12 h-12 opacity-20" />
              </div>
              <p className="font-bold text-gray-800">ไม่พบข้อมูลตามเงื่อนไขที่เลือก</p>
              <p className="text-sm text-gray-400 mt-1">กรุณาลองเปลี่ยนรอบเดือน หรือแผนกดูอีกครั้ง</p>
              <button 
                onClick={() => {setSearchTerm(''); setFilterDept(''); setFilterPeriod('');}}
                className="mt-6 text-blue-600 text-sm font-black hover:bg-blue-50 px-6 py-3 rounded-2xl border border-blue-100 transition-all"
              >
                ล้างตัวกรองทั้งหมด
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LogList;
