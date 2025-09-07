'use client';

import { useState, useEffect } from 'react';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { 
  Users, 
  CreditCard, 
  Phone, 
  Clock,
  TrendingUp
} from 'lucide-react';
import { StatCard } from '@/components/ui/stat-card';

interface ReportData {
  kpi: {
    trialBooked: number;
    trialPaid: number;
    trialToPaidRate: number;
    callsTotal: number;
    avgCallDurationSec: number;
  };
  timeseries: {
    callsPerDay: Array<{
      date: string;
      count: number;
    }>;
  };
  funnel: Array<{
    stage: string;
    count: number;
  }>;
  agents: Array<{
    name: string;
    calls: number;
    talkTimeMin: number;
    dealsWon: number;
  }>;
  sources: Array<{
    source: string;
    count: number;
  }>;
}

const COLORS = ['#1e66f5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function ReportsPage() {
  const [period, setPeriod] = useState('30');
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReportData();
  }, [period]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const from = new Date();
      from.setDate(from.getDate() - parseInt(period));
      
      const response = await fetch(`/api/reports/overview?from=${from.toISOString().split('T')[0]}&to=${new Date().toISOString().split('T')[0]}`);
      if (response.ok) {
        const reportData = await response.json();
        setData(reportData);
      } else {
        // Fallback to mock data if API fails
        setData(getMockData());
      }
    } catch (error) {
      console.error('Failed to fetch report data:', error);
      setData(getMockData());
    } finally {
      setLoading(false);
    }
  };

  const getMockData = (): ReportData => ({
    kpi: {
      trialBooked: 156,
      trialPaid: 89,
      trialToPaidRate: 57.1,
      callsTotal: 342,
      avgCallDurationSec: 187
    },
    timeseries: {
      callsPerDay: Array.from({ length: parseInt(period) }, (_, i) => ({
        date: new Date(Date.now() - (parseInt(period) - i - 1) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        count: Math.floor(Math.random() * 20) + 5
      }))
    },
    funnel: [
      { stage: 'Новый', count: 120 },
      { stage: 'Оплачен_990', count: 60 },
      { stage: 'Оффер_озвучен', count: 35 },
      { stage: 'Закрыто_успешно', count: 22 }
    ],
    agents: [
      { name: 'Алия', calls: 54, talkTimeMin: 130, dealsWon: 6 },
      { name: 'Дамир', calls: 48, talkTimeMin: 115, dealsWon: 5 },
      { name: 'Айна', calls: 42, talkTimeMin: 98, dealsWon: 4 },
      { name: 'Бекзат', calls: 38, talkTimeMin: 87, dealsWon: 3 }
    ],
    sources: [
      { source: 'Ads', count: 70 },
      { source: 'Test', count: 20 },
      { source: 'Organic', count: 30 },
      { source: 'Referral', count: 15 },
      { source: 'Direct', count: 25 }
    ]
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-neutral-600">Загрузка отчетов...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <div className="text-lg text-neutral-600">Не удалось загрузить данные</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Отчеты</h1>
          <p className="text-neutral-600 mt-2">Аналитика и метрики по CRM системе</p>
        </div>
        
        {/* Period selector */}
        <div className="flex items-center space-x-2">
          <span className="text-sm text-neutral-600">Период:</span>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-3 py-2 border border-neutral-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="7">7 дней</option>
            <option value="30">30 дней</option>
            <option value="90">90 дней</option>
            <option value="365">Год</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Users}
          value={data.kpi.trialBooked}
          label="Пробник забронирован"
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          icon={CreditCard}
          value={data.kpi.trialPaid}
          label="Пробник оплачен"
          trend={{ value: 8, isPositive: true }}
        />
        <StatCard
          icon={TrendingUp}
          value={`${data.kpi.trialToPaidRate}%`}
          label="Конверсия Trial→Оплата"
          trend={{ value: 5, isPositive: true }}
        />
        <StatCard
          icon={Phone}
          value={data.kpi.callsTotal}
          label="Звонки за период"
          trend={{ value: 15, isPositive: true }}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Calls per Day */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Звонки по дням</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.timeseries.callsPerDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis 
                dataKey="date" 
                stroke="#6b7280"
                fontSize={12}
                tickFormatter={(value) => new Date(value).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })}
              />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
                labelFormatter={(value) => new Date(value).toLocaleDateString('ru-RU', { 
                  day: '2-digit', 
                  month: 'long', 
                  year: 'numeric' 
                })}
              />
              <Line 
                type="monotone" 
                dataKey="count" 
                stroke="#1e66f5" 
                strokeWidth={3}
                dot={{ fill: '#1e66f5', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Funnel */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Воронка по стадиям</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.funnel} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis type="number" stroke="#6b7280" fontSize={12} />
              <YAxis 
                type="category" 
                dataKey="stage" 
                stroke="#6b7280" 
                fontSize={12}
                width={100}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="count" fill="#1e66f5" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Agents Performance */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Лидеры менеджеров</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.agents}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="dealsWon" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Sources Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Распределение источников</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.sources}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ source, percent }) => `${source} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {data.sources.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
