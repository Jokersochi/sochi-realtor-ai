import React, { useState, useEffect } from 'react';
import { Plus, MapPin, Tag, Share2, ExternalLink, Trash2, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, addDoc, getDocs, query, serverTimestamp } from 'firebase/firestore';

const PropertiesList = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [agents, setAgents] = useState<any[]>([]);
  const [properties, setProperties] = useState([
    { id: '1', title: "Апартаменты 'Морской Бриз'", price: "12,500,000", location: "Сочи, ул. Курортный проспект", district: "Центральный", type: "Apartment", status: "Published", platforms: ["Avito", "Cian"] },
    { id: '2', title: "Вилла в Красной Поляне", price: "85,000,000", location: "Эсто-Садок, ул. Березовая", district: "Красная Поляна", type: "House", status: "Published", platforms: ["Cian"] },
    { id: '3', title: "Участок под ИЖС", price: "4,200,000", location: "Хоста, мкрн. Светлый", district: "Хоста", type: "Land", status: "Draft", platforms: [] },
    { id: '4', title: "Офис в центре Сочи", price: "25,000,000", location: "Сочи, ул. Навагинская", district: "Центральный", type: "Commercial", status: "Published", platforms: ["Avito"] },
  ]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    district: '',
    type: 'Apartment',
    agentId: ''
  });

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const q = query(collection(db, 'agents'));
        const querySnapshot = await getDocs(q);
        const agentsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setAgents(agentsData);
        if (agentsData.length > 0) {
          setFormData(prev => ({ ...prev, agentId: agentsData[0].id }));
        }
      } catch (error) {
        console.error("Error fetching agents:", error);
      }
    };
    fetchAgents();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const newProperty = {
        ...formData,
        price: Number(formData.price),
        status: 'Draft',
        platforms: [],
        createdAt: new Date().toISOString()
      };
      
      const docRef = await addDoc(collection(db, 'properties'), newProperty);
      
      // Update local state for immediate feedback
      setProperties(prev => [{ id: docRef.id, ...newProperty, price: formData.price } as any, ...prev]);
      
      setIsModalOpen(false);
      setFormData({
        title: '',
        description: '',
        price: '',
        location: '',
        district: '',
        type: 'Apartment',
        agentId: agents[0]?.id || ''
      });
    } catch (error) {
      console.error("Error adding property:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">Объекты недвижимости</h1>
          <p className="text-[#6B7280]">Каталог недвижимости под управлением ИИ</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#0052FF] text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
        >
          <Plus size={20} />
          Добавить объект
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
              <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Объект</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Цена (₽)</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Тип</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Статус</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Площадки</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3F4F6]">
            {properties.map((prop) => (
              <tr key={prop.id} className="hover:bg-[#F9FAFB] transition-all">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-[#1A1A1A]">{prop.title}</span>
                    <div className="flex items-center gap-1 text-xs text-[#6B7280] mt-1">
                      <MapPin size={12} />
                      {prop.location} {prop.district && <span className="text-[#0052FF] font-medium">({prop.district})</span>}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 font-semibold text-[#1A1A1A]">{prop.price}</td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 bg-[#F3F4F6] text-[#6B7280] rounded-lg text-xs font-medium">
                    {prop.type}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    prop.status === 'Published' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {prop.status === 'Published' ? 'Опубликовано' : 'Черновик'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    {prop.platforms.length > 0 ? prop.platforms.map(p => (
                      <span key={p} className="text-[10px] font-bold uppercase bg-blue-50 text-blue-600 px-2 py-0.5 rounded border border-blue-100">
                        {p}
                      </span>
                    )) : <span className="text-xs text-[#9CA3AF] italic">Нет публикаций</span>}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <button title="Опубликовать" className="p-2 text-[#0052FF] hover:bg-blue-50 rounded-lg transition-all">
                      <Share2 size={18} />
                    </button>
                    <button title="Просмотр" className="p-2 text-[#6B7280] hover:bg-[#F3F4F6] rounded-lg transition-all">
                      <ExternalLink size={18} />
                    </button>
                    <button title="Удалить" className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create Property Modal */}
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
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-[#F3F4F6] flex items-center justify-between">
                <h2 className="text-2xl font-bold">Новый объект</h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-[#F3F4F6] rounded-full transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2 space-y-2">
                    <label className="text-sm font-semibold text-[#6B7280]">Заголовок</label>
                    <input
                      required
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Напр: Апартаменты в центре Сочи"
                      className="w-full p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all"
                    />
                  </div>

                  <div className="col-span-2 space-y-2">
                    <label className="text-sm font-semibold text-[#6B7280]">Описание</label>
                    <textarea
                      required
                      rows={4}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Подробное описание объекта..."
                      className="w-full p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all resize-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#6B7280]">Цена (₽)</label>
                    <input
                      required
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="1000000"
                      className="w-full p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#6B7280]">Локация (Адрес)</label>
                    <input
                      required
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="Улица, дом"
                      className="w-full p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#6B7280]">Район</label>
                    <input
                      required
                      type="text"
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      placeholder="Напр: Центральный"
                      className="w-full p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#6B7280]">Тип объекта</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                      className="w-full p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all appearance-none"
                    >
                      <option value="Apartment">Апартаменты</option>
                      <option value="House">Дом / Вилла</option>
                      <option value="Land">Участок</option>
                      <option value="Commercial">Коммерция</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#6B7280]">Ответственный агент</label>
                    <select
                      required
                      value={formData.agentId}
                      onChange={(e) => setFormData({ ...formData, agentId: e.target.value })}
                      className="w-full p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all appearance-none"
                    >
                      {agents.length > 0 ? (
                        agents.map(agent => (
                          <option key={agent.id} value={agent.id}>{agent.name}</option>
                        ))
                      ) : (
                        <option value="">Нет доступных агентов</option>
                      )}
                    </select>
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
                    Создать объект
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

export default PropertiesList;
