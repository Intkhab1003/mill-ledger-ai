import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const COLORS = ['#06b6d4', '#10b981', '#f59e0b']; // Cyan, Emerald, Amber

export default function DashboardAnalytics({ workers, lang, onSelectSummary, onSelectAdvance }) {
  const isUr = lang === 'ur';

  // 1. Shift ke mutabiq workers ki ginti (Pie Chart ke liye)
  const shiftCounts = ['A', 'B', 'C'].map((shift) => ({
    name: isUr ? `شفٹ ${shift}` : `Shift ${shift}`,
    value: workers.filter((w) => w.defaultShift === shift).length,
  })).filter((item) => item.value > 0);

  // 2. Daily Wage comparison (Bar Chart ke liye)
  const wageData = workers.map((w) => ({
    name: w.name.split(' ')[0], // Sirf pehla naam taake chart clean rahe
    rate: w.dailyRate,
  }));

  if (workers.length === 0) return null;

  return (
    <section className="space-y-6">
      {/* Graphs Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Bar Chart: Daily Rates */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <h3 className="text-base font-bold mb-4">
            {isUr ? 'مزدوروں کی یومیہ اجرت (روپے)' : 'Daily Wage Rates (Rs.)'}
          </h3>
          <div className="h-60 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wageData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="rate" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Workers by Shift */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <h3 className="text-base font-bold mb-4">
            {isUr ? 'شفٹ کے لحاظ سے مزدور' : 'Workers by Shift'}
          </h3>
          <div className="h-60 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={shiftCounts}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {shiftCounts.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Clean Responsive Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold">
            {isUr ? 'تمام مزدوروں کا خلاصہ ٹیبل' : 'Workers Overview Table'}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 text-start">{isUr ? 'نام' : 'Name'}</th>
                <th className="px-4 py-3 text-start">{isUr ? 'فون' : 'Phone'}</th>
                <th className="px-4 py-3 text-start">{isUr ? 'شفٹ' : 'Shift'}</th>
                <th className="px-4 py-3 text-start">{isUr ? 'یومیہ اجرت' : 'Daily Rate'}</th>
                <th className="px-4 py-3 text-start">{isUr ? 'ایکشن' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {workers.map((worker) => (
                <tr key={worker._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                  <td className="px-4 py-3 font-semibold">{worker.name}</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{worker.phone}</td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-100 text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-300">
                      {worker.defaultShift}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium">Rs. {worker.dailyRate}</td>
                  <td className="px-4 py-3 flex gap-2">
                    <button
                      onClick={() => onSelectAdvance(worker)}
                      className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium"
                    >
                      {isUr ? 'پیشگی' : 'Advance'}
                    </button>
                    <button
                      onClick={() => onSelectSummary(worker)}
                      className="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-medium"
                    >
                      {isUr ? 'تنخواہ' : 'Salary'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}