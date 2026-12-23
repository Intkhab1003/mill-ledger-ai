import DashboardAnalytics from './components/DashboardAnalytics';
import React, { useState, useEffect } from 'react';
import {
  Mic,
  Sun,
  Moon,
  Languages,
  CheckCircle,
  XCircle,
  Wallet,
  UserPlus,
  Camera,
  FileText,
  X,
} from 'lucide-react';
import API from './api';

// Bilingual Dictionary (Urdu & English)
const translations = {
  en: {
    title: 'MillLedger AI',
    subtitle: 'Smart Mill Contractor Dashboard',
    micPrompt: 'Tap & Speak (e.g. "Ali present night shift 1000 advance")',
    listening: 'Listening... Speak now',
    workersTitle: 'Active Workers',
    present: 'Present',
    absent: 'Absent',
    advance: 'Advance',
    summary: 'Salary',
    addWorker: 'Add Worker',
    scanRegister: 'Scan Parchi',
    noWorkers: 'No workers found. Click "Add Worker" to add one.',
    dailyRate: 'Daily Rate',
    shift: 'Shift',
    langBtn: 'اردو',
    themeLight: 'Light',
    themeDark: 'Dark',
    save: 'Save',
    cancel: 'Cancel',
    name: 'Full Name',
    phone: 'Phone Number',
    pinCode: '4-Digit PIN',
    amount: 'Amount (Rs.)',
    note: 'Note (Optional)',
    scanning: 'Scanning image with Gemini AI...',
    earned: 'Total Earned',
    netSalary: 'Net Payable Salary',
    payableDays: 'Payable Days',
  },
  ur: {
    title: 'مل لیجر اے آئی',
    subtitle: 'اسمارٹ ٹھیکیدار اور مزدور ڈیش بورڈ',
    micPrompt: 'بٹن دبائیں اور بولیں (مثلاً: علی کی رات کی حاضری اور 1000 پیشگی)',
    listening: 'سن رہا ہے... ابھی بولیں',
    workersTitle: 'مزدوروں کی فہرست',
    present: 'حاضر',
    absent: 'غیر حاضر',
    advance: 'پیشگی',
    summary: 'تنخواہ',
    addWorker: 'نیا مزدور',
    scanRegister: 'پرچی اسکین',
    noWorkers: 'ابھی کوئی مزدور شامل نہیں ہے۔ "نیا مزدور" پر کلک کریں۔',
    dailyRate: 'یومیہ اجرت',
    shift: 'شفٹ',
    langBtn: 'EN',
    themeLight: 'سفید',
    themeDark: 'کالا',
    save: 'محفوظ کریں',
    cancel: 'بند کریں',
    name: 'پورا نام',
    phone: 'فون نمبر',
    pinCode: '4 ہندسوں کا پن',
    amount: 'رقم (روپے)',
    note: 'تفصیل (اختیاری)',
    scanning: 'جیمنائی اے آئی سے پرچی اسکین ہو رہی ہے...',
    earned: 'کل کمائی',
    netSalary: 'خالص قابل ادائیگی تنخواہ',
    payableDays: 'کل حاضری کے دن',
  },
};

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [lang, setLang] = useState('en');
  const [workers, setWorkers] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [voiceResult, setVoiceResult] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  // Modal States
  const [showAddModal, setShowAddModal] = useState(false);
  const [advanceWorker, setAdvanceWorker] = useState(null);
  const [summaryData, setSummaryData] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

  // Form States
  const [newWorker, setNewWorker] = useState({
    name: '',
    phone: '',
    dailyRate: '',
    defaultShift: 'A',
    pinCode: '1234',
  });
  const [advanceForm, setAdvanceForm] = useState({ amount: '', note: 'Peshgi' });

  const t = translations[lang];

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  }, [lang]);

  const showToast = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3500);
  };

  const fetchWorkers = async () => {
    try {
      const res = await API.get('/workers');
      setWorkers(res.data.data || []);
    } catch (err) {
      console.error('Error fetching workers:', err.message);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, []);

  // 1. Add Worker Submit
  const handleAddWorker = async (e) => {
    e.preventDefault();
    try {
      await API.post('/workers', {
        ...newWorker,
        dailyRate: Number(newWorker.dailyRate),
      });
      setShowAddModal(false);
      setNewWorker({ name: '', phone: '', dailyRate: '', defaultShift: 'A', pinCode: '1234' });
      fetchWorkers();
      showToast(lang === 'ur' ? 'نیا مزدور محفوظ ہو گیا!' : 'Worker added successfully!');
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  // 2. Mark Attendance
  const handleMarkAttendance = async (worker, status) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      await API.post('/attendance', {
        workerId: worker._id,
        date: today,
        shift: worker.defaultShift || 'A',
        status,
      });
      showToast(
        lang === 'ur'
          ? `${worker.name} کی حاضری (${status === 'present' ? 'حاضر' : 'غیر حاضر'}) محفوظ ہو گئی!`
          : `${worker.name} marked as ${status}!`
      );
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  // 3. Save Advance (Peshgi)
  const handleAddAdvance = async (e) => {
    e.preventDefault();
    try {
      const today = new Date().toISOString().split('T')[0];
      await API.post('/advances', {
        workerId: advanceWorker._id,
        amount: Number(advanceForm.amount),
        date: today,
        note: advanceForm.note || 'Peshgi',
      });
      showToast(
        lang === 'ur'
          ? `${advanceWorker.name} کی پیشگی محفوظ ہو گئی!`
          : `Advance saved for ${advanceWorker.name}!`
      );
      setAdvanceWorker(null);
      setAdvanceForm({ amount: '', note: 'Peshgi' });
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  // 4. Fetch Monthly Salary Summary
  const handleViewSummary = async (worker) => {
    try {
      const month = new Date().toISOString().slice(0, 7); // YYYY-MM
      const res = await API.get(`/advances/summary/${worker._id}?month=${month}`);
      setSummaryData(res.data.data);
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  // 5. Voice Command Mic
  const handleVoiceCommand = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Your browser does not support Speech Recognition. Use Google Chrome.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'ur' ? 'ur-PK' : 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    recognition.onresult = async (event) => {
      const spokenText = event.results[0][0].transcript;
      setVoiceResult({ spokenText, loading: true });

      try {
        const res = await API.post('/ai/parse-voice', { text: spokenText });
        setVoiceResult({ spokenText, parsed: res.data.data, loading: false });
      } catch (err) {
        setVoiceResult({
          spokenText,
          error: 'Could not parse voice command.',
          loading: false,
        });
      }
    };

    recognition.start();
  };

  // 6. Scan Parchi / Register Image
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setIsScanning(true);
    setScanResult(null);

    try {
      const res = await API.post('/ai/scan-register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setScanResult(res.data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to scan image.');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300">
      {/* Top Navbar */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t.title}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.subtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-semibold transition"
            >
              <Languages className="w-4 h-4" />
              {t.langBtn}
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-semibold transition"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
              {darkMode ? t.themeLight : t.themeDark}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Status Toast */}
        {statusMsg && (
          <div className="p-4 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 font-medium text-center">
            {statusMsg}
          </div>
        )}

        {/* Voice Mic + Scan Parchi Row */}
        <section className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex flex-col items-center text-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-6">
            <button
              onClick={handleVoiceCommand}
              className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg transition transform active:scale-95 ${
                isListening
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'bg-cyan-600 hover:bg-cyan-500 text-white'
              }`}
            >
              <Mic className="w-10 h-10" />
            </button>

            <label className="cursor-pointer flex flex-col items-center justify-center gap-2 px-5 py-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition">
              <Camera className="w-7 h-7 text-cyan-500" />
              <span className="text-xs font-semibold">{t.scanRegister}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>

          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {isListening ? t.listening : isScanning ? t.scanning : t.micPrompt}
          </p>

          {/* AI Voice Parsed Result */}
          {voiceResult && (
            <div className="w-full max-w-xl p-4 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-start text-sm">
              <p className="text-slate-500 dark:text-slate-400">
                <strong>You said:</strong> {voiceResult.spokenText}
              </p>
              {voiceResult.loading && <p className="mt-2 text-cyan-500">AI processing...</p>}
              {voiceResult.parsed && (
                <p className="mt-2 font-semibold text-emerald-600 dark:text-emerald-400">
                  {voiceResult.parsed.confirmationUrdu}
                </p>
              )}
              {voiceResult.error && <p className="mt-2 text-red-500">{voiceResult.error}</p>}
            </div>
          )}

          {/* Scan Result Preview */}
          {scanResult && (
            <div className="w-full max-w-xl p-4 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-start text-sm space-y-2">
              <p className="font-semibold text-cyan-500">{scanResult.summaryUrdu}</p>
              {scanResult.entries?.map((item, idx) => (
                <div key={idx} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900">
                  {item.workerName} — Shift {item.shift} — {item.status || 'N/A'} — Advance: Rs. {item.advanceAmount || 0}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Workers Section Header + Add Worker Button */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">{t.workersTitle}</h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold transition"
            >
              <UserPlus className="w-4 h-4" />
              {t.addWorker}
            </button>
          </div>

          {workers.length === 0 ? (
            <p className="text-slate-500 dark:text-slate-400">{t.noWorkers}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {workers.map((worker) => (
                <div
                  key={worker._id}
                  className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4"
                >
                  <div>
                    <h3 className="text-lg font-bold">{worker.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.shift}: {worker.defaultShift} | {t.dailyRate}: Rs. {worker.dailyRate}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleMarkAttendance(worker, 'present')}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
                    >
                      <CheckCircle className="w-4 h-4" />
                      {t.present}
                    </button>

                    <button
                      onClick={() => handleMarkAttendance(worker, 'absent')}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition"
                    >
                      <XCircle className="w-4 h-4" />
                      {t.absent}
                    </button>

                    <button
                      onClick={() => setAdvanceWorker(worker)}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition"
                    >
                      <Wallet className="w-4 h-4" />
                      {t.advance}
                    </button>

                    <button
                      onClick={() => handleViewSummary(worker)}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold transition"
                    >
                      <FileText className="w-4 h-4" />
                      {t.summary}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        {/* Visual Graphs & Overview Table */}
<DashboardAnalytics
  workers={workers}
  lang={lang}
  onSelectAdvance={(w) => setAdvanceWorker(w)}
  onSelectSummary={(w) => handleViewSummary(w)}
/>
      </main>

      {/* Modal 1: Add Worker */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleAddWorker}
            className="w-full max-w-md p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">{t.addWorker}</h3>
              <button type="button" onClick={() => setShowAddModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="text"
              required
              placeholder={t.name}
              value={newWorker.name}
              onChange={(e) => setNewWorker({ ...newWorker, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
            />
            <input
              type="text"
              required
              placeholder={t.phone}
              value={newWorker.phone}
              onChange={(e) => setNewWorker({ ...newWorker, phone: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
            />
            <input
              type="number"
              required
              placeholder={t.dailyRate}
              value={newWorker.dailyRate}
              onChange={(e) => setNewWorker({ ...newWorker, dailyRate: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
            />
            <select
              value={newWorker.defaultShift}
              onChange={(e) => setNewWorker({ ...newWorker, defaultShift: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="A">Shift A</option>
              <option value="B">Shift B</option>
              <option value="C">Shift C</option>
            </select>
            <input
              type="text"
              required
              placeholder={t.pinCode}
              value={newWorker.pinCode}
              onChange={(e) => setNewWorker({ ...newWorker, pinCode: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
            />

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-cyan-600 text-white text-sm font-semibold"
              >
                {t.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 2: Add Advance */}
      {advanceWorker && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleAddAdvance}
            className="w-full max-w-sm p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                {t.advance}: {advanceWorker.name}
              </h3>
              <button type="button" onClick={() => setAdvanceWorker(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="number"
              required
              placeholder={t.amount}
              value={advanceForm.amount}
              onChange={(e) => setAdvanceForm({ ...advanceForm, amount: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
            />
            <input
              type="text"
              placeholder={t.note}
              value={advanceForm.note}
              onChange={(e) => setAdvanceForm({ ...advanceForm, note: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
            />

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setAdvanceWorker(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold"
              >
                {t.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 3: Monthly Salary Summary */}
      {summaryData && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-sm p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">{summaryData.workerName}</h3>
              <button onClick={() => setSummaryData(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">Month: {summaryData.month}</p>
            <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <p><strong>{t.payableDays}:</strong> {summaryData.totalPayableDays}</p>
              <p><strong>{t.dailyRate}:</strong> Rs. {summaryData.dailyRate}</p>
              <p><strong>{t.earned}:</strong> Rs. {summaryData.totalEarned}</p>
              <p><strong>{t.advance}:</strong> Rs. {summaryData.totalAdvance}</p>
              <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 pt-2">
                {t.netSalary}: Rs. {summaryData.netPayableSalary}
              </p>
            </div>
            {summaryData.alert && (
              <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 text-xs">
                {summaryData.alert}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}