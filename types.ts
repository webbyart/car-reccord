
export type VehicleType = 'รถยนต์' | 'อื่นๆ';
export type UserRole = 'SECURITY' | 'HR' | 'ADMIN';

export interface User {
  name: string;
  role: UserRole;
  avatar?: string;
}

export interface Employee {
  id: string;
  emp_code: string;
  fullname: string;
  department: string;
  position: string;
}

export interface Vehicle {
  id: string;
  vehicle_type: VehicleType;
  brand: string;
  model: string;
  license_plate: string;
  province: string;
  color: string;
  owner_id?: string; // Links to Employee.id
}

export interface DrivingLog {
  id: string;
  employee_id: string;
  vehicle_id: string;
  drive_date: string; // ISO Date String
  period_start: string;
  period_end: string;
  rate_per_day: number;
  total_cost: number;
  note: string;
  created_at: string;
}

export interface SummaryStats {
  totalEmployees: number;
  totalVehicles: number;
  currentPeriodLogs: number;
  currentPeriodCost: number;
  todayLogs: number; // เพิ่มเติมสำหรับ รปภ.
}

export interface DepartmentStats {
  name: string;
  days: number;
}

export interface Period {
  start: Date;
  end: Date;
  label: string;
}
