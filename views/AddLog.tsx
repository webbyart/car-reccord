
import { GoogleGenAI, Type } from "@google/genai";
import { format, eachDayOfInterval } from 'date-fns';
import { 
  AlertCircle, 
  Camera, 
  Check, 
  Clock, 
  Copy, 
  FileText, 
  Loader2, 
  Maximize2, 
  RefreshCcw, 
  Save, 
  Search, 
  Sparkles, 
  Truck, 
  User, 
  X, 
  Zap 
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { calculatePeriod, formatCurrency } from '../constants';
import { StorageService } from '../services/storage';
import { Employee, Vehicle } from '../types';

type Mode = 'SINGLE' | 'RANGE';

const AddLog: React.FC = () => {
  // Master Data
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [currentRates, setCurrentRates] = useState<Record<string, number>>({ 'รถยนต์': 90, 'อื่นๆ': 70 });
  const [loadingMaster, setLoadingMaster] = useState(true);
  
  // Form State
  const [mode, setMode] = useState<Mode>('SINGLE');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [singleDate, setSingleDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [note, setNote] = useState('');
  const [isAutoFilled, setIsAutoFilled] = useState(false);
  
  // LPR Scanner State
  const [isScanning, setIsScanning] = useState(false);
  const [scanningStatus, setScanningStatus] = useState<'idle' | 'analyzing' | 'success' | 'error'>('idle');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  // UI Helpers
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const [emps, vehs, settings] = await Promise.all([
          StorageService.getEmployees(),
          StorageService.getVehicles(),
          StorageService.getSettings()
        ]);
        setEmployees(emps);
        setVehicles(vehs);
        if (settings.rate_car || settings.rate_others) {
          setCurrentRates({
            'รถยนต์': Number(settings.rate_car || 90),
            'อื่นๆ': Number(settings.rate_others || 70)
          });
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingMaster(false);
      }
    };
    init();
    return () => {
      stopScanner();
    };
  }, []);

  useEffect(() => {
    if (selectedVehicleId && vehicles.length > 0 && employees.length > 0) {
      const vehicle = vehicles.find(v => String(v.id) === String(selectedVehicleId));
      if (vehicle && vehicle.owner_id) {
        const owner = employees.find(emp => String(emp.id) === String(vehicle.owner_id));
        if (owner) {
          setSelectedEmployeeId(String(owner.id));
          setIsAutoFilled(true);
          setTimeout(() => setIsAutoFilled(false), 2000);
        }
      }
    }
  }, [selectedVehicleId, vehicles, employees]);

  const selectedVehicle = useMemo(() => 
    vehicles.find(v => String(v.id) === String(selectedVehicleId)), 
    [vehicles, selectedVehicleId]
  );

  const selectedEmployee = useMemo(() => 
    employees.find(e => String(e.id) === String(selectedEmployeeId)), 
    [employees, selectedEmployeeId]
  );

  const currentRate = useMemo(() => 
    selectedVehicle ? (currentRates[selectedVehicle.vehicle_type] || 0) : 0, 
    [selectedVehicle, currentRates]
  );

  const currentPeriod = useMemo(() => 
    calculatePeriod(new Date(mode === 'SINGLE' ? singleDate : startDate)), 
    [mode, singleDate, startDate]
  );

  const startScanner = async () => {
    setIsScanning(true);
    setScanningStatus('idle');
    
    // พยายามเข้าถึงกล้องโดยไม่สนใจ Protocol (HTTP/HTTPS)
    // หมายเหตุ: เบราว์เซอร์อาจยังบล็อกอยู่หากไม่ใช่ Secure Origin แต่เราจะปล่อยให้พยายามทำงาน
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('เบราว์เซอร์ไม่รองรับ API สำหรับเข้าถึงกล้อง');
      }

      const constraints = {
        video: {
          facingMode: 'environment', // ขอใช้งานกล้องหลัง
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        //playsInline และ muted ช่วยให้เล่นอัตโนมัติได้ง่ายขึ้นบนมือถือ
        videoRef.current.setAttribute('playsinline', 'true');
        videoRef.current.muted = true;
        await videoRef.current.play();
      }
    } catch (err) {
      console.error('Camera access error:', err);
      let errorMsg = 'ไม่สามารถเปิดกล้องได้';
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          errorMsg = 'กรุณาอนุญาตสิทธิ์การใช้งานกล้องในเบราว์เซอร์';
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          errorMsg = 'ไม่พบอุปกรณ์กล้อง';
        } else if (err.name === 'SecurityError') {
          errorMsg = 'เบราว์เซอร์บล็อกการเข้าถึงกล้องเนื่องจากความปลอดภัย (ต้องการ HTTPS)';
        } else {
          errorMsg = `ข้อผิดพลาด: ${err.message}`;
        }
      }
      setMsg({ type: 'error', text: errorMsg });
      setIsScanning(false);
    }
  };

  const stopScanner = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setScanningStatus('analyzing');
    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const base64Image = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            { text: "Extract vehicle license plate and province from this image. Return as JSON with keys 'plate' and 'province'. If not found, return empty strings." },
            { inlineData: { mimeType: 'image/jpeg', data: base64Image } }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              plate: { type: Type.STRING },
              province: { type: Type.STRING }
            }
          }
        }
      });
      
      const result = JSON.parse(response.text || '{}');
      if (result.plate) {
        const cleanPlate = result.plate.replace(/[\s-]/g, '');
        const matched = vehicles.find(v => v.license_plate.replace(/[\s-]/g, '').includes(cleanPlate));

        if (matched) {
          setSelectedVehicleId(String(matched.id));
          setScanningStatus('success');
          setMsg({ type: 'success', text: `พบรถทะเบียน: ${result.plate}` });
          setTimeout(() => stopScanner(), 1000);
        } else {
          setScanningStatus('error');
          setMsg({ type: 'error', text: `ไม่พบทะเบียน ${result.plate} ในฐานข้อมูล` });
        }
      } else {
        setScanningStatus('error');
        setMsg({ type: 'error', text: 'ไม่สามารถระบุทะเบียนรถได้ กรุณาลองใหม่' });
      }
    } catch (err) {
      console.error(err);
      setScanningStatus('error');
      setMsg({ type: 'error', text: 'AI เกิดข้อผิดพลาดในการประมวลผล' });
    }
  };

  const handleSave = async (multiple = false) => {
    if (!selectedEmployeeId || !selectedVehicleId) {
      setMsg({ type: 'error', text: 'กรุณาระบุพนักงานและรถยนต์' });
      return;
    }
    setLoading(true);
    let successCount = 0;
    const datesToSave: string[] = [];
    if (mode === 'SINGLE') datesToSave.push(singleDate);
    else if (mode === 'RANGE') {
      const days = eachDayOfInterval({ start: new Date(startDate), end: new Date(endDate) });
      days.forEach(d => datesToSave.push(format(d, 'yyyy-MM-dd')));
    }
    
    for (const d of datesToSave) {
      const period = calculatePeriod(new Date(d));
      const res = await StorageService.saveLog({
        employee_id: selectedEmployeeId,
        vehicle_id: selectedVehicleId,
        drive_date: d,
        period_start: format(period.start, 'yyyy-MM-dd'),
        period_end: format(period.end, 'yyyy-MM-dd'),
        rate_per_day: currentRate,
        total_cost: currentRate,
        note: note
      });
      if (res.success) successCount++;
    }
    
    setLoading(false);
    if (successCount > 0) {
      setMsg({ type: 'success', text: `บันทึกสำเร็จ ${successCount} รายการ` });
      if (!multiple) {
        setNote('');
        setSelectedVehicleId('');
      }
    } else {
      setMsg({ type: 'error', text: 'ไม่สามารถบันทึกได้ ข้อมูลอาจซ้ำ' });
    }
    setTimeout(() => setMsg(null), 3000);
  };

  if (loadingMaster) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-gray-500">
        <Loader2 className="w-10 h-10 animate-spin mb-2 text-blue-600" />
        <p className="text-sm font-bold uppercase tracking-widest">LOADING MASTER DATA...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4 md:space-y-6 animate-in fade-in duration-500">
      <div className="flex bg-white p-1 rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        {(['SINGLE', 'RANGE'] as Mode[]).map((m) => (
          <button key={m} onClick={() => setMode(m)} className={`flex-1 py-4 text-xs font-black uppercase tracking-widest rounded-2xl transition-all ${mode === m ? 'bg-blue-600 text-white shadow-xl shadow-blue-200' : 'text-gray-400 hover:bg-gray-50'}`}>{m === 'SINGLE' ? 'รายวัน' : 'ช่วงวันที่'}</button>
        ))}
      </div>

      <div className="bg-white rounded-[32px] shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden relative">
        <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white px-8 py-6 flex items-center justify-between">
           <div>
              <h3 className="font-black flex items-center text-xl tracking-tight">
                <Zap className="w-6 h-6 mr-3 text-yellow-400 fill-current" />
                ลงทะเบียนใช้งานรถ
              </h3>
              <p className="text-blue-300 text-xs font-bold mt-1 flex items-center opacity-80">
                <Sparkles className="w-3.5 h-3.5 mr-2 text-teal-300" />
                ระบบจะดึงชื่อพนักงานให้อัตโนมัติเมื่อเลือกทะเบียนรถ
              </p>
           </div>
           <div className="text-[11px] font-black bg-white/10 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md uppercase tracking-widest">
             {currentPeriod.label}
           </div>
        </div>

        <div className="p-8 space-y-10">
          {msg && (
            <div className={`p-4 rounded-2xl flex items-center animate-in slide-in-from-top-4 duration-300 ${msg.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
              <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
              <span className="text-sm font-bold">{msg.text}</span>
              <button onClick={() => setMsg(null)} className="ml-auto opacity-50"><X className="w-4 h-4" /></button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Vehicle Selection */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">1. ทะเบียนรถ</label>
                <button 
                  onClick={startScanner}
                  className="flex items-center text-[10px] font-black text-blue-700 bg-blue-50 px-4 py-2 rounded-full hover:bg-blue-100 transition-all border border-blue-100"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  สแกนทะเบียน
                </button>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-blue-500">
                  <Truck className="w-6 h-6" />
                </div>
                <select 
                  className={`block w-full pl-14 pr-12 py-5 bg-gray-50 border ${selectedVehicleId ? 'border-blue-400 ring-8 ring-blue-500/5' : 'border-gray-100'} rounded-[24px] focus:bg-white focus:border-blue-500 transition-all outline-none appearance-none text-sm font-bold`} 
                  value={selectedVehicleId} 
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                >
                  <option value="">-- เลือกทะเบียนรถ --</option>
                  {vehicles.map(v => <option key={v.id} value={v.id}>{v.license_plate} ({v.brand})</option>)}
                </select>
              </div>
            </div>

            {/* Employee Selection */}
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">2. ผู้ขับขี่ (พนักงาน)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-teal-500">
                  <User className="w-6 h-6" />
                </div>
                <select 
                  className={`block w-full pl-14 pr-4 py-5 bg-gray-50 border ${selectedEmployeeId ? 'border-teal-400 ring-8 ring-teal-500/5' : 'border-gray-100'} rounded-[24px] focus:bg-white focus:border-teal-500 transition-all outline-none appearance-none text-sm font-bold`} 
                  value={selectedEmployeeId} 
                  onChange={(e) => { setSelectedEmployeeId(e.target.value); setIsAutoFilled(false); }}
                >
                  <option value="">-- เลือกชื่อพนักงาน --</option>
                  {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.fullname} ({emp.emp_code})</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-10 border-t border-gray-50">
             <div className="space-y-4">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">วัน/เวลา ที่ใช้งาน</label>
                {mode === 'SINGLE' ? (
                  <input type="date" className="w-full p-5 border border-gray-100 rounded-[24px] bg-gray-50 text-sm font-black outline-none focus:border-blue-500 focus:bg-white transition-all" value={singleDate} onChange={(e) => setSingleDate(e.target.value)} />
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                     <input type="date" className="w-full p-4 border border-gray-100 rounded-2xl bg-gray-50 text-xs font-bold" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                     <input type="date" className="w-full p-4 border border-gray-100 rounded-2xl bg-gray-50 text-xs font-bold" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                  </div>
                )}
             </div>
             <div className="space-y-4">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">หมายเหตุ</label>
                <textarea 
                  rows={2} 
                  className="w-full p-5 border border-gray-100 rounded-[24px] bg-gray-50 text-sm font-medium outline-none focus:border-blue-500 focus:bg-white transition-all resize-none" 
                  placeholder="ระบุรายละเอียดเพิ่มเติม..." 
                  value={note} 
                  onChange={(e) => setNote(e.target.value)}
                ></textarea>
             </div>
          </div>
        </div>

        <div className="bg-gray-50 border-t border-gray-100 px-8 py-8 flex gap-5">
          <button 
            disabled={loading} 
            onClick={() => handleSave(false)} 
            className="flex-1 bg-blue-700 text-white font-black py-5 rounded-[24px] flex items-center justify-center hover:bg-blue-800 transition-all shadow-xl shadow-blue-700/20 active:scale-95 disabled:opacity-50 text-sm"
          >
            {loading ? <RefreshCcw className="w-6 h-6 animate-spin mr-3" /> : <Save className="w-6 h-6 mr-3" />}
            บันทึกรายการ
          </button>
        </div>
      </div>

      {/* LPR Camera Modal */}
      {isScanning && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={stopScanner}></div>
          <div className="bg-white w-full max-w-xl rounded-[40px] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in duration-300">
            <div className="relative aspect-video bg-black">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted
                className="w-full h-full object-cover"
              ></video>
              <canvas ref={canvasRef} className="hidden"></canvas>
              <div className="absolute inset-0 border-2 border-dashed border-white/50 m-12 rounded-2xl pointer-events-none"></div>
            </div>

            <div className="p-8 flex flex-col items-center gap-4">
              <div className="flex gap-4 w-full">
                <button 
                  onClick={stopScanner}
                  className="flex-1 py-4 bg-gray-100 text-gray-500 font-bold rounded-2xl hover:bg-gray-200"
                >
                  ยกเลิก
                </button>
                <button 
                  onClick={captureAndAnalyze}
                  disabled={scanningStatus === 'analyzing'}
                  className="flex-[2] py-4 bg-blue-700 text-white font-black rounded-2xl shadow-lg flex items-center justify-center disabled:opacity-50"
                >
                  {scanningStatus === 'analyzing' ? <Loader2 className="w-6 h-6 animate-spin" /> : <Camera className="w-6 h-6 mr-2" />}
                  {scanningStatus === 'analyzing' ? 'กำลังวิเคราะห์...' : 'ถ่ายรูปวิเคราะห์'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddLog;
