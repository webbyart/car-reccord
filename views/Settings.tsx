
import React, { useState, useEffect } from 'react';
import { Save, Settings as SettingsIcon, Wallet, RefreshCcw, CheckCircle, AlertCircle } from 'lucide-react';
import { StorageService } from '../services/storage';

const Settings: React.FC = () => {
  const [rates, setRates] = useState({
    rate_car: 90,
    rate_others: 70
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    const loadSettings = async () => {
      const settings = await StorageService.getSettings();
      if (settings.rate_car || settings.rate_others) {
        setRates({
          rate_car: Number(settings.rate_car || 90),
          rate_others: Number(settings.rate_others || 70)
        });
      }
      setLoading(false);
    };
    loadSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const result = await StorageService.updateSettings(rates);
    setSaving(false);
    if (result.success) {
      setMsg({ type: 'success', text: 'บันทึกการตั้งค่าสำเร็จ' });
    } else {
      setMsg({ type: 'error', text: 'เกิดข้อผิดพลาดในการบันทึก' });
    }
    setTimeout(() => setMsg(null), 3000);
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-gray-500">
        <RefreshCcw className="w-10 h-10 animate-spin mb-2 text-blue-600" />
        <p className="text-sm font-medium">กำลังโหลดการตั้งค่า...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-6 text-white flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold flex items-center">
              <SettingsIcon className="w-5 h-5 mr-2" />
              การตั้งค่าระบบ
            </h2>
            <p className="text-blue-200 text-xs mt-1">กำหนดค่าพื้นฐานและอัตราการจ่ายเงิน</p>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {msg && (
            <div className={`p-4 rounded-2xl flex items-center animate-in slide-in-from-top-4 duration-300 ${msg.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
              {msg.type === 'success' ? <CheckCircle className="w-5 h-5 mr-3" /> : <AlertCircle className="w-5 h-5 mr-3" />}
              <span className="text-sm font-bold">{msg.text}</span>
            </div>
          )}

          <div className="space-y-6">
            <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center">
              <Wallet className="w-4 h-4 mr-2 text-blue-500" />
              อัตราการจ่ายเงินรายวัน (บาท)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-600 ml-1">อัตราสำหรับ "รถยนต์"</label>
                <div className="relative">
                  <input 
                    type="number" 
                    className="w-full pl-4 pr-12 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all outline-none font-black text-blue-900"
                    value={rates.rate_car}
                    onChange={(e) => setRates({ ...rates, rate_car: Number(e.target.value) })}
                  />
                  <span className="absolute right-4 top-4 text-gray-400 font-bold text-sm">บาท</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-600 ml-1">อัตราสำหรับ "ประเภทอื่นๆ"</label>
                <div className="relative">
                  <input 
                    type="number" 
                    className="w-full pl-4 pr-12 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all outline-none font-black text-teal-700"
                    value={rates.rate_others}
                    onChange={(e) => setRates({ ...rates, rate_others: Number(e.target.value) })}
                  />
                  <span className="absolute right-4 top-4 text-gray-400 font-bold text-sm">บาท</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-start">
             <AlertCircle className="w-5 h-5 text-blue-500 mr-3 flex-shrink-0 mt-0.5" />
             <p className="text-[11px] text-blue-700 font-medium">
               การเปลี่ยนแปลงอัตราการจ่ายจะมีผลกับ <span className="font-bold">รายการใหม่ที่ถูกบันทึกหลังจากนี้เท่านั้น</span> รายการที่บันทึกไปแล้วในฐานข้อมูลจะยังคงใช้อัตราเดิมตามที่บันทึกไว้ ณ เวลานั้น
             </p>
          </div>
        </div>

        <div className="bg-gray-50 border-t border-gray-100 p-6">
          <button 
            disabled={saving}
            onClick={handleSave}
            className="w-full bg-blue-700 text-white font-black py-4 rounded-2xl flex items-center justify-center hover:bg-blue-800 transition-all shadow-xl shadow-blue-700/20 active:scale-95 disabled:opacity-50"
          >
            {saving ? <RefreshCcw className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
            บันทึกการตั้งค่า
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
