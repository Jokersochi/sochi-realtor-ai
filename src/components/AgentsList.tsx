import React, { useState, useEffect } from 'react';
import { Plus, Shield, Zap, MessageCircle, MoreVertical, X, Loader2, Sparkles, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, addDoc, getDocs, query } from 'firebase/firestore';
import { suggestPersonality } from '../services/geminiService';

const AgentsList = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [agents, setAgents] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    personality: '',
  });

  const fetchAgents = async () => {
    try {
      const q = query(collection(db, 'agents'));
      const querySnapshot = await getDocs(q);
      const agentsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAgents(agentsData);
    } catch (error) {
      console.error("Error fetching agents:", error);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const newAgent = {
        ...formData,
        status: 'Idle',
        stats: {
          listingsCount: 0,
          dealsClosed: 0
        }
      };
      
      await addDoc(collection(db, 'agents'), newAgent);
      await fetchAgents();
      
      setIsModalOpen(false);
      setFormData({
        name: '',
        specialization: '',
        personality: '',
      });
    } catch (error) {
      console.error("Error adding agent:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestPersonality = async () => {
    if (!formData.specialization.trim()) {
      alert("Сначала укажите специализацию агента");
      return;
    }
    setIsSuggesting(true);
    const suggestion = await suggestPersonality(formData.specialization, formData.personality);
    if (suggestion) {
      setFormData(prev => ({ ...prev, personality: suggestion.trim() }));
    }
    setIsSuggesting(false);
  };

  const filteredAgents = agents.filter(agent => {
    const query = searchQuery.toLowerCase();
    return (
      agent.name.toLowerCase().includes(query) ||
      agent.specialization.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">ИИ-Агенты</h1>
          <p className="text-[#6B7280]">Управление вашим штатом цифровых риелторов</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#0052FF] text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
        >
          <Plus size={20} />
          Создать агента
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl border border-[#E5E7EB] shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9CA3AF]" size={20} />
          <input
            type="text"
            placeholder="Поиск по имени или специализации..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredAgents.length > 0 ? filteredAgents.map((agent) => (
          <div key={agent.id} className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden hover:shadow-lg hover:scale-[1.02] transition-all duration-300 group">
            <div className="p-6">
              <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 bg-[#F3F4F6] rounded-2xl flex items-center justify-center overflow-hidden border border-[#E5E7EB] shadow-inner">
                  <img 
                    src={`https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(agent.name + agent.specialization)}&backgroundColor=b6e3f4,c0aede,d1d4f9`} 
                    alt={agent.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                    agent.status === 'Active' ? 'bg-emerald-100 text-emerald-700' :
                    agent.status === 'Negotiating' ? 'bg-amber-100 text-amber-700' :
                    agent.status === 'Idle' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      agent.status === 'Active' ? 'bg-emerald-500 animate-pulse' :
                      agent.status === 'Negotiating' ? 'bg-amber-500 animate-pulse' :
                      agent.status === 'Idle' ? 'bg-blue-500' :
                      'bg-gray-500'
                    }`} />
                    {agent.status || 'Idle'}
                  </span>
                  <button className="p-2 text-[#9CA3AF] hover:bg-[#F3F4F6] rounded-lg transition-all">
                    <MoreVertical size={18} />
                  </button>
                </div>
              </div>

              <h3 className="text-xl font-bold text-[#1A1A1A] mb-1">{agent.name}</h3>
              <p className="text-sm text-[#0052FF] font-medium mb-4">{agent.specialization}</p>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                  <Shield size={16} />
                  <span>Характер: {agent.personality}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                  <Zap size={16} />
                  <span>Сделок: {agent.stats?.dealsClosed || 0}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                  <MessageCircle size={16} />
                  <span>Объектов: {agent.stats?.listingsCount || 0}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button className="flex-1 bg-[#F3F4F6] text-[#1A1A1A] py-3 rounded-xl font-semibold hover:bg-[#E5E7EB] transition-all">
                  Настройки
                </button>
                <button className="flex-1 bg-[#0052FF] text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-all">
                  Логи ИИ
                </button>
              </div>
            </div>
          </div>
        )) : (
          <div className="col-span-full py-20 text-center text-[#9CA3AF]">
            {searchQuery ? 'Агенты не найдены по вашему запросу.' : 'Пока нет созданных агентов. Нажмите "Создать агента", чтобы начать.'}
          </div>
        )}
      </div>

      {/* Create Agent Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-[#F3F4F6] flex items-center justify-between">
                <h2 className="text-2xl font-bold">Новый ИИ-Агент</h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-[#F3F4F6] rounded-full transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#6B7280]">Имя агента</label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Напр: Алексей"
                      className="w-full p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#6B7280]">Специализация</label>
                    <input
                      required
                      type="text"
                      value={formData.specialization}
                      onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                      placeholder="Напр: Центральный Сочи, Элитная недвижимость"
                      className="w-full p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-semibold text-[#6B7280]">Характер / Тон общения</label>
                      <button
                        type="button"
                        onClick={handleSuggestPersonality}
                        disabled={isSuggesting || !formData.specialization.trim()}
                        className="flex items-center gap-1.5 text-xs font-bold text-[#0052FF] hover:text-blue-700 transition-all disabled:opacity-50"
                      >
                        {isSuggesting ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                        {formData.personality ? 'Улучшить ИИ' : 'Предложить ИИ'}
                      </button>
                    </div>
                    <textarea
                      required
                      rows={3}
                      value={formData.personality}
                      onChange={(e) => setFormData({ ...formData, personality: e.target.value })}
                      placeholder="Напр: Профессиональный, вежливый, делает упор на аналитику..."
                      className="w-full p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 p-4 bg-[#F3F4F6] text-[#1A1A1A] font-bold rounded-xl hover:bg-[#E5E7EB] transition-all"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 p-4 bg-[#0052FF] text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
                    Создать агента
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AgentsList;
