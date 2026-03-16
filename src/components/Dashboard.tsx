import React from 'react';
import { TrendingUp, Users, Building2, MessageSquare, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const StatCard = ({ title, value, change, icon: Icon, color }: any) => (
  <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-sm">
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
      <div className={`flex items-center gap-1 text-sm font-medium ${change >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
        {change >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
        {Math.abs(change)}%
      </div>
    </div>
    <h3 className="text-[#6B7280] text-sm font-medium mb-1">{title}</h3>
    <p className="text-2xl font-bold text-[#1A1A1A]">{value}</p>
  </div>
);

const Dashboard = () => {
  const marketInsights = [
    { district: "Центральный", price: "350k", demand: "Высокий", trend: "up" },
    { district: "Адлер", price: "280k", demand: "Экстремальный", trend: "up" },
    { district: "Красная Поляна", price: "450k", demand: "Средний", trend: "stable" },
    { district: "Хоста", price: "220k", demand: "Средний", trend: "up" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">Обзор системы</h1>
        <p className="text-[#6B7280]">Мониторинг автономных ИИ-риелторов и рыночной конъюнктуры</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Активные агенты" value="12" change={8} icon={Users} color="bg-[#0052FF]" />
        <StatCard title="Объекты в продаже" value="148" change={12} icon={Building2} color="bg-[#7C3AED]" />
        <StatCard title="Активные переговоры" value="42" change={-3} icon={MessageSquare} color="bg-[#F59E0B]" />
        <StatCard title="Сделок за месяц" value="18" change={24} icon={TrendingUp} color="bg-[#10B981]" />
      </div>

      <div className="bg-white p-8 rounded-2xl border border-[#E5E7EB] shadow-sm">
        <h2 className="text-xl font-bold mb-6">Геотаргетинг: Аналитика по районам Сочи</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {marketInsights.map((item, i) => (
            <div key={i} className="p-4 rounded-xl bg-[#F9FAFB] border border-[#F3F4F6]">
              <p className="text-xs font-bold text-[#6B7280] uppercase mb-1">{item.district}</p>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-lg font-bold text-[#1A1A1A]">{item.price} <span className="text-xs font-normal">₽/м²</span></p>
                  <p className={`text-xs font-medium ${item.demand === 'Экстремальный' ? 'text-red-500' : 'text-emerald-600'}`}>
                    Спрос: {item.demand}
                  </p>
                </div>
                <div className={`p-1.5 rounded-lg ${item.trend === 'up' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'}`}>
                  {item.trend === 'up' ? <ArrowUpRight size={16} /> : <TrendingUp size={16} />}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-2xl border border-[#E5E7EB] shadow-sm">
          <h2 className="text-xl font-bold mb-6">Последние действия агентов</h2>
          <div className="space-y-6">
            {[
              { agent: "Алексей (Сочи Центр)", action: "Опубликовал объявление", target: "Апартаменты 'Морской Бриз'", time: "5 мин назад" },
              { agent: "Марина (Адлер)", action: "Ведет переговоры", target: "Дом в Красной Поляне", time: "12 мин назад" },
              { agent: "Виктор (Инвест)", action: "Обновил цену", target: "ЖК 'Сияние'", time: "45 мин назад" },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-4 pb-6 border-b border-[#F3F4F6] last:border-0 last:pb-0">
                <div className="w-10 h-10 bg-[#F3F4F6] rounded-full flex items-center justify-center font-bold text-[#0052FF]">
                  {item.agent[0]}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[#1A1A1A]">{item.agent}</p>
                  <p className="text-sm text-[#6B7280]">{item.action} <span className="text-[#0052FF] font-medium">{item.target}</span></p>
                </div>
                <span className="text-xs text-[#9CA3AF]">{item.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-[#E5E7EB] shadow-sm">
          <h2 className="text-xl font-bold mb-6">Эффективность платформ</h2>
          <div className="space-y-6">
            {[
              { platform: "Avito", listings: 85, leads: 320, color: "bg-blue-500" },
              { platform: "Cian", listings: 42, leads: 210, color: "bg-red-500" },
              { platform: "DomClick", listings: 21, leads: 95, color: "bg-green-500" },
            ].map((item, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold">{item.platform}</span>
                  <span className="text-[#6B7280]">{item.leads} лидов</span>
                </div>
                <div className="h-2 w-full bg-[#F3F4F6] rounded-full overflow-hidden">
                  <div className={`h-full ${item.color}`} style={{ width: `${(item.leads / 400) * 100}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
