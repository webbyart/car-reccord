
import { Employee, Vehicle, DrivingLog, SummaryStats, DepartmentStats } from '../types';
import { calculatePeriod } from '../constants';
import { isWithinInterval, parseISO, isSameDay } from 'date-fns';

/**
 * URL ที่ได้จากการ Deploy Google Apps Script เป็น Web App
 */
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzoHK64kUdYXV2FeZX6TfaU8jZ4vP1pQWp0KCsCBc5ruVAi98B6XHIPj6tphuIHmV1geA/exec';

const fetchData = async (action: string) => {
  try {
    const response = await fetch(`${SCRIPT_URL}?action=${action}`);
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
  } catch (error) {
    console.error('Fetch Error:', error);
    return [];
  }
};

const postData = async (action: string, data?: any, id?: string) => {
  try {
    // ใช้เทคนิคการส่งแบบดั้งเดิมแต่กำหนด redirect: follow เพื่อรองรับ GAS 302
    const response = await fetch(SCRIPT_URL, {
      method: 'POST',
      body: JSON.stringify({ action, data, id }),
      redirect: 'follow', // จำเป็นสำหรับ Google Apps Script
      headers: {
        'Content-Type': 'text/plain;charset=utf-8', // ใช้ text/plain เพื่อเลี่ยง Preflight OPTIONS
      },
    });
    
    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Post Error:', error);
    return { success: false, message: 'การเชื่อมต่อผิดพลาด หรือ URL Web App ไม่ถูกต้อง' };
  }
};

export const StorageService = {
  getEmployees: async (): Promise<Employee[]> => {
    return await fetchData('getEmployees');
  },
  saveEmployee: async (employee: Partial<Employee>) => {
    return await postData('saveEmployee', employee);
  },
  deleteEmployee: async (id: string) => {
    return await postData('deleteEmployee', null, id);
  },

  getVehicles: async (): Promise<Vehicle[]> => {
    return await fetchData('getVehicles');
  },
  saveVehicle: async (vehicle: Partial<Vehicle>) => {
    return await postData('saveVehicle', vehicle);
  },
  deleteVehicle: async (id: string) => {
    return await postData('deleteVehicle', null, id);
  },

  getLogs: async (): Promise<DrivingLog[]> => {
    return await fetchData('getLogs');
  },

  getSettings: async (): Promise<Record<string, any>> => {
    const settingsArray = await fetchData('getSettings');
    const settingsMap: Record<string, any> = {};
    if (Array.isArray(settingsArray)) {
      settingsArray.forEach((s: any) => {
        settingsMap[s.key] = s.value;
      });
    }
    return settingsMap;
  },

  updateSettings: async (settings: Record<string, any>): Promise<{ success: boolean }> => {
    return await postData('updateSettings', settings);
  },

  saveLog: async (log: Omit<DrivingLog, 'id' | 'created_at'>): Promise<{ success: boolean; message: string }> => {
    const result = await postData('saveLog', log);
    return result.success 
      ? { success: true, message: 'บันทึกข้อมูลสำเร็จ' }
      : { success: false, message: result.message || 'บันทึกไม่สำเร็จ' };
  },

  deleteLog: async (id: string) => {
    return await postData('deleteLog', null, id);
  },

  getSummaryStats: async (): Promise<SummaryStats> => {
    const [employees, vehicles, logs] = await Promise.all([
      StorageService.getEmployees(),
      StorageService.getVehicles(),
      StorageService.getLogs()
    ]);
    
    const currentPeriod = calculatePeriod(new Date());
    const today = new Date();

    const currentLogs = Array.isArray(logs) ? logs.filter(l => 
      isWithinInterval(parseISO(l.drive_date), {
        start: currentPeriod.start,
        end: currentPeriod.end
      })
    ) : [];

    const todayLogs = Array.isArray(logs) ? logs.filter(l => isSameDay(parseISO(l.drive_date), today)) : [];
    const currentCost = currentLogs.reduce((sum, l) => sum + Number(l.total_cost), 0);

    return {
      totalEmployees: employees.length,
      totalVehicles: vehicles.length,
      currentPeriodLogs: currentLogs.length,
      currentPeriodCost: currentCost,
      todayLogs: todayLogs.length
    };
  },

  getDepartmentStats: async (): Promise<DepartmentStats[]> => {
    const [employees, logs] = await Promise.all([
      StorageService.getEmployees(),
      StorageService.getLogs()
    ]);
    
    const currentPeriod = calculatePeriod(new Date());

    const currentLogs = Array.isArray(logs) ? logs.filter(l => 
      isWithinInterval(parseISO(l.drive_date), {
        start: currentPeriod.start,
        end: currentPeriod.end
      })
    ) : [];

    const statsMap: Record<string, number> = {};
    currentLogs.forEach(log => {
      const emp = employees.find(e => String(e.id) === String(log.employee_id));
      if (emp) {
        statsMap[emp.department] = (statsMap[emp.department] || 0) + 1;
      }
    });

    return Object.entries(statsMap).map(([name, days]) => ({ name, days }));
  }
};
