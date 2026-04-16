import React, { useState, useEffect } from 'react';
import { Plus, MapPin, Tag, Share2, ExternalLink, Trash2, X, Loader2, Edit, MessageSquare, Info, TrendingUp, BarChart2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { db } from '../lib/firebase';
import { collection, addDoc, getDocs, query, serverTimestamp, deleteDoc, doc, updateDoc } from 'firebase/firestore';

const PropertiesList = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [propertiesToPublish, setPropertiesToPublish] = useState<any[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['Avito', 'Cian']);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [selectedPropertyForHistory, setSelectedPropertyForHistory] = useState<any>(null);
  const [propertiesToDelete, setPropertiesToDelete] = useState<string[]>([]);
  const [selectedProperties, setSelectedProperties] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [agents, setAgents] = useState<any[]>([]);
  const [marketData, setMarketData] = useState<any>(null);
  const [isMarketDataLoading, setIsMarketDataLoading] = useState(false);
  const [filterType, setFilterType] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterDistrict, setFilterDistrict] = useState('All');
  const [properties, setProperties] = useState([
    { id: '1', title: "Апартаменты 'Морской Бриз'", price: "12,500,000", location: "Сочи, ул. Курортный проспект", district: "Центральный", type: "Apartment", status: "Published", platforms: ["Avito", "Cian"], agentId: '' },
    { id: '2', title: "Вилла в Красной Поляне", price: "85,000,000", location: "Эсто-Садок, ул. Березовая", district: "Красная Поляна", type: "House", status: "Published", platforms: ["Cian"], agentId: '' },
    { id: '3', title: "Участок под ИЖС", price: "4,200,000", location: "Хоста, мкрн. Светлый", district: "Хоста", type: "Land", status: "Draft", platforms: [], agentId: '' },
    { id: '4', title: "Офис в центре Сочи", price: "25,000,000", location: "Сочи, ул. Навагинская", district: "Центральный", type: "Commercial", status: "Published", platforms: ["Avito"], agentId: '' },
  ]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    district: '',
    type: 'Apartment',
    status: 'Draft',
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

  const fetchMarketData = async (district: string) => {
    if (!district || district === 'All') {
      setMarketData(null);
      return;
    }
    setIsMarketDataLoading(true);
    try {
      const response = await fetch(`/api/market-data?district=${encodeURIComponent(district)}`);
      if (response.ok) {
        const data = await response.json();
        setMarketData(data);
      }
    } catch (error) {
      console.error("Error fetching market data:", error);
    } finally {
      setIsMarketDataLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketData(filterDistrict);
  }, [filterDistrict]);

  useEffect(() => {
    fetchMarketData(formData.district);
  }, [formData.district]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const propertyData = {
        ...formData,
        price: Number(formData.price),
        updatedAt: new Date().toISOString()
      };
      
      if (isEditing && editingId) {
        await updateDoc(doc(db, 'properties', editingId), propertyData);
        setProperties(prev => prev.map(p => p.id === editingId ? { ...p, ...propertyData, price: formData.price } : p));
      } else {
        const newProperty = {
          ...propertyData,
          platforms: [],
          createdAt: new Date().toISOString()
        };
        const docRef = await addDoc(collection(db, 'properties'), newProperty);
        setProperties(prev => [{ id: docRef.id, ...newProperty, price: formData.price } as any, ...prev]);
      }
      
      closeModal();
    } catch (error) {
      console.error("Error saving property:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (prop: any) => {
    setFormData({
      title: prop.title,
      description: prop.description || '',
      price: prop.price.toString().replace(/,/g, ''),
      location: prop.location,
      district: prop.district || '',
      type: prop.type,
      status: prop.status || 'Draft',
      agentId: prop.agentId || agents[0]?.id || ''
    });
    setEditingId(prop.id);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditing(false);
    setEditingId(null);
    setFormData({
      title: '',
      description: '',
      price: '',
      location: '',
      district: '',
      type: 'Apartment',
      status: 'Draft',
      agentId: agents[0]?.id || ''
    });
  };

  const handlePublish = async () => {
    if (propertiesToPublish.length === 0 || selectedPlatforms.length === 0) return;
    setIsPublishing(true);
    let successCount = 0;
    let failCount = 0;
    const publishedIds: string[] = [];

    try {
      for (const prop of propertiesToPublish) {
        try {
          // 1. Call the backend API
          const response = await fetch('/api/publish', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              propertyId: prop.id,
              platforms: selectedPlatforms
            })
          });

          if (!response.ok) throw new Error('Failed to publish');

          // 2. Update Firestore
          const propertyRef = doc(db, 'properties', prop.id);
          await updateDoc(propertyRef, {
            status: 'Published',
            platforms: selectedPlatforms,
            publishedAt: new Date().toISOString()
          });
          
          successCount++;
          publishedIds.push(prop.id);
        } catch (err) {
          console.error(`Error publishing property ${prop.id}:`, err);
          failCount++;
        }
      }

      // 3. Update local state
      setProperties(prev => prev.map(p => 
        publishedIds.includes(p.id) 
          ? { ...p, status: 'Published', platforms: selectedPlatforms } 
          : p
      ));
      
      setSelectedProperties(prev => prev.filter(id => !publishedIds.includes(id)));

      if (failCount > 0) {
        alert(`Опубликовано: ${successCount}. Ошибок: ${failCount}.`);
      }

      setIsPublishModalOpen(false);
      setPropertiesToPublish([]);
    } catch (error) {
      console.error("Error in bulk publish:", error);
      alert("Произошла непредвиденная ошибка при публикации");
    } finally {
      setIsPublishing(false);
    }
  };

  const generatePriceHistory = (currentPrice: number) => {
    const history = [];
    const months = ['Сент', 'Окт', 'Ноя', 'Дек', 'Янв', 'Фев', 'Мар'];
    let basePrice = currentPrice * 0.85;
    
    for (let i = 0; i < months.length; i++) {
      const fluctuation = 1 + (Math.random() * 0.1 - 0.02); // General upward trend with some noise
      basePrice = basePrice * fluctuation;
      history.push({
        name: months[i],
        price: Math.round(basePrice)
      });
    }
    return history;
  };

  const filteredProperties = properties.filter(prop => {
    const typeMatch = filterType === 'All' || prop.type === filterType;
    const statusMatch = filterStatus === 'All' || prop.status === filterStatus;
    const districtMatch = filterDistrict === 'All' || prop.district === filterDistrict;
    return typeMatch && statusMatch && districtMatch;
  });

  const uniqueDistricts = Array.from(new Set(properties.map(p => p.district).filter(Boolean)));

  const handleDelete = async () => {
    if (propertiesToDelete.length === 0) return;
    setIsDeleting(true);
    let successCount = 0;
    let failCount = 0;
    const deletedIds: string[] = [];

    try {
      for (const id of propertiesToDelete) {
        try {
          await deleteDoc(doc(db, 'properties', id));
          successCount++;
          deletedIds.push(id);
        } catch (err) {
          console.error(`Error deleting property ${id}:`, err);
          failCount++;
        }
      }
      
      setProperties(prev => prev.filter(p => !deletedIds.includes(p.id)));
      setSelectedProperties(prev => prev.filter(id => !deletedIds.includes(id)));
      
      if (failCount > 0) {
        alert(`Удалено: ${successCount}. Ошибок: ${failCount}.`);
      }

      setIsDeleteModalOpen(false);
      setPropertiesToDelete([]);
    } catch (error) {
      console.error("Error in bulk delete:", error);
      alert("Произошла непредвиденная ошибка при удалении");
    } finally {
      setIsDeleting(false);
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

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-sm">
        <div className="flex flex-col gap-1.5 min-w-[160px]">
          <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Тип объекта</label>
          <select 
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="p-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all text-sm font-medium"
          >
            <option value="All">Все типы</option>
            <option value="Apartment">Апартаменты</option>
            <option value="House">Дом / Вилла</option>
            <option value="Land">Участок</option>
            <option value="Commercial">Коммерция</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5 min-w-[160px]">
          <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Статус</label>
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="p-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all text-sm font-medium"
          >
            <option value="All">Все статусы</option>
            <option value="Published">Опубликовано</option>
            <option value="Draft">Черновик</option>
            <option value="Sold">Продано</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5 min-w-[160px] relative group">
          <label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider flex items-center gap-1">
            Район
            {marketData && filterDistrict !== 'All' && (
              <Info size={12} className="text-[#0052FF] cursor-help" />
            )}
          </label>
          <select 
            value={filterDistrict}
            onChange={(e) => setFilterDistrict(e.target.value)}
            className="p-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all text-sm font-medium"
          >
            <option value="All">Все районы</option>
            {uniqueDistricts.map(district => (
              <option key={district} value={district}>{district}</option>
            ))}
          </select>

          {/* Market Data Tooltip */}
          {marketData && filterDistrict !== 'All' && (
            <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-[#E5E7EB] rounded-2xl shadow-xl p-4 z-50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <div className="flex items-center gap-2 mb-3 text-[#0052FF]">
                <TrendingUp size={16} />
                <span className="font-bold text-sm">Аналитика района</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-[#6B7280]">Средняя цена:</span>
                  <span className="font-bold text-[#1A1A1A]">{marketData.avgPricePerM2.toLocaleString()} ₽/м²</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#6B7280]">Спрос:</span>
                  <span className={`font-bold ${
                    marketData.demandLevel === 'Extreme' ? 'text-red-500' : 
                    marketData.demandLevel === 'High' ? 'text-orange-500' : 'text-emerald-500'
                  }`}>{marketData.demandLevel}</span>
                </div>
                <div className="pt-2 border-t border-[#F3F4F6]">
                  <p className="text-[10px] leading-relaxed text-[#6B7280] italic">
                    {marketData.trends}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <button 
          onClick={() => {
            setFilterType('All');
            setFilterStatus('All');
            setFilterDistrict('All');
          }}
          className="mt-auto mb-1 px-4 py-2 text-sm font-bold text-[#6B7280] hover:text-[#1A1A1A] transition-all"
        >
          Сбросить
        </button>
      </div>

      {/* Bulk Actions Bar */}
      {selectedProperties.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-center justify-between shadow-sm"
        >
          <div className="flex items-center gap-2 text-[#0052FF]">
            <span className="font-bold">{selectedProperties.length}</span>
            <span className="text-sm font-medium">объектов выбрано</span>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => {
                const propsToPublish = properties.filter(p => selectedProperties.includes(p.id));
                setPropertiesToPublish(propsToPublish);
                setSelectedPlatforms(['Avito', 'Cian']);
                setIsPublishModalOpen(true);
              }}
              className="px-4 py-2 bg-white text-[#0052FF] text-sm font-bold rounded-xl hover:bg-blue-100 transition-all border border-blue-200 shadow-sm flex items-center gap-2"
            >
              <Share2 size={16} />
              Опубликовать выбранные
            </button>
            <button 
              onClick={() => {
                setPropertiesToDelete(selectedProperties);
                setIsDeleteModalOpen(true);
              }}
              className="px-4 py-2 bg-white text-red-500 text-sm font-bold rounded-xl hover:bg-red-50 transition-all border border-red-200 shadow-sm flex items-center gap-2"
            >
              <Trash2 size={16} />
              Удалить выбранные
            </button>
            <button 
              onClick={() => setSelectedProperties([])}
              className="p-2 text-[#6B7280] hover:bg-white rounded-xl transition-all"
            >
              <X size={20} />
            </button>
          </div>
        </motion.div>
      )}

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
              <th className="px-6 py-4 text-sm font-semibold text-[#6B7280] w-12">
                <input 
                  type="checkbox" 
                  checked={filteredProperties.length > 0 && selectedProperties.length === filteredProperties.length}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedProperties(filteredProperties.map(p => p.id));
                    } else {
                      setSelectedProperties([]);
                    }
                  }}
                  className="w-4 h-4 rounded border-[#D1D5DB] text-[#0052FF] focus:ring-[#0052FF]"
                />
              </th>
              <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Объект</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Цена (₽)</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Тип</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Статус</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Площадки</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#6B7280]">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3F4F6]">
            {filteredProperties.length > 0 ? filteredProperties.map((prop) => (
              <tr key={prop.id} className="hover:bg-[#F9FAFB] transition-all">
                <td className="px-6 py-4">
                  <input 
                    type="checkbox" 
                    checked={selectedProperties.includes(prop.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedProperties([...selectedProperties, prop.id]);
                      } else {
                        setSelectedProperties(selectedProperties.filter(id => id !== prop.id));
                      }
                    }}
                    className="w-4 h-4 rounded border-[#D1D5DB] text-[#0052FF] focus:ring-[#0052FF]"
                  />
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-[#1A1A1A]">{prop.title}</span>
                    <div className="flex items-center gap-1 text-xs text-[#6B7280] mt-1">
                      <MapPin size={12} />
                      {prop.location} {prop.district && <span className="text-[#0052FF] font-medium">({prop.district})</span>}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 font-semibold text-[#1A1A1A]">
                  {new Intl.NumberFormat('en-US').format(
                    typeof prop.price === 'string' 
                      ? parseFloat(prop.price.replace(/,/g, '')) 
                      : prop.price
                  )} ₽
                </td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 bg-[#F3F4F6] text-[#6B7280] rounded-lg text-xs font-medium">
                    {prop.type}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    prop.status === 'Published' ? 'bg-emerald-100 text-emerald-700' : 
                    prop.status === 'Sold' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {prop.status === 'Published' ? 'Опубликовано' : 
                     prop.status === 'Sold' ? 'Продано' : 'Черновик'}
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
                    <button 
                      onClick={() => {
                        setSelectedPropertyForHistory(prop);
                        setIsHistoryModalOpen(true);
                      }}
                      title="История цены" 
                      className="p-2 text-indigo-500 hover:bg-indigo-50 rounded-lg transition-all"
                    >
                      <BarChart2 size={18} />
                    </button>
                    <button 
                      onClick={async () => {
                        try {
                          const chatData = {
                            client: "Новый Клиент",
                            property: prop.title,
                            district: prop.district || '',
                            price: prop.price,
                            agentId: prop.agentId || '',
                            agentName: agents.find(a => a.id === prop.agentId)?.name || 'Агент',
                            lastMsg: "Здравствуйте! Меня заинтересовал этот объект.",
                            lastUpdated: serverTimestamp(),
                            unread: 0
                          };
                          const chatRef = await addDoc(collection(db, 'chats'), chatData);
                          await addDoc(collection(db, `chats/${chatRef.id}/messages`), {
                            role: 'client',
                            text: "Здравствуйте! Меня заинтересовал этот объект.",
                            timestamp: serverTimestamp(),
                            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          });
                          alert("Переговоры начаты! Перейдите во вкладку 'Переговоры'.");
                        } catch (error) {
                          console.error("Error starting negotiation:", error);
                        }
                      }}
                      title="Начать переговоры" 
                      className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-all"
                    >
                      <MessageSquare size={18} />
                    </button>
                    <button 
                      onClick={() => handleEdit(prop)}
                      title="Редактировать" 
                      className="p-2 text-amber-500 hover:bg-amber-50 rounded-lg transition-all"
                    >
                      <Edit size={18} />
                    </button>
                    <button 
                      onClick={() => {
                        setPropertiesToPublish([prop]);
                        setSelectedPlatforms(prop.platforms.length > 0 ? prop.platforms : ['Avito', 'Cian']);
                        setIsPublishModalOpen(true);
                      }}
                      title="Опубликовать" 
                      className="p-2 text-[#0052FF] hover:bg-blue-50 rounded-lg transition-all"
                    >
                      <Share2 size={18} />
                    </button>
                    <button title="Просмотр" className="p-2 text-[#6B7280] hover:bg-[#F3F4F6] rounded-lg transition-all">
                      <ExternalLink size={18} />
                    </button>
                    <button 
                      onClick={() => {
                        setPropertiesToDelete([prop.id]);
                        setIsDeleteModalOpen(true);
                      }}
                      title="Удалить" 
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-[#6B7280] italic">
                  Объекты не найдены по выбранным фильтрам
                </td>
              </tr>
            )}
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
                <h2 className="text-2xl font-bold">{isEditing ? 'Редактировать объект' : 'Новый объект'}</h2>
                <button 
                  onClick={closeModal}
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

                  <div className="space-y-2 relative group">
                    <label className="text-sm font-semibold text-[#6B7280] flex items-center gap-1">
                      Район
                      {marketData && formData.district && (
                        <Info size={14} className="text-[#0052FF] cursor-help" />
                      )}
                    </label>
                    <input
                      required
                      type="text"
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      placeholder="Напр: Центральный"
                      className="w-full p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all"
                    />

                    {/* Market Data Info Box */}
                    {marketData && formData.district && (
                      <div className="absolute top-full left-0 mt-2 w-full bg-blue-50 border border-blue-100 rounded-2xl p-4 z-50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <div className="flex items-center gap-2 mb-2 text-[#0052FF]">
                          <TrendingUp size={14} />
                          <span className="font-bold text-xs">Рыночные данные: {formData.district}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          <div className="bg-white p-2 rounded-lg border border-blue-50">
                            <p className="text-[#6B7280] mb-1">Цена за м²</p>
                            <p className="font-bold text-[#1A1A1A]">{marketData.avgPricePerM2.toLocaleString()} ₽</p>
                          </div>
                          <div className="bg-white p-2 rounded-lg border border-blue-50">
                            <p className="text-[#6B7280] mb-1">Уровень спроса</p>
                            <p className="font-bold text-[#1A1A1A]">{marketData.demandLevel}</p>
                          </div>
                          <div className="col-span-2 bg-white p-2 rounded-lg border border-blue-50">
                            <p className="text-[#6B7280] mb-1">Тренды</p>
                            <p className="text-[#1A1A1A] italic">{marketData.trends}</p>
                          </div>
                        </div>
                      </div>
                    )}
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
                    <label className="text-sm font-semibold text-[#6B7280]">Статус</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl outline-none focus:border-[#0052FF] transition-all appearance-none"
                    >
                      <option value="Draft">Черновик</option>
                      <option value="Published">Опубликовано</option>
                      <option value="Sold">Продано</option>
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
                    onClick={closeModal}
                    className="flex-1 p-4 bg-[#F3F4F6] text-[#1A1A1A] font-bold rounded-xl hover:bg-[#E5E7EB] transition-all"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 p-4 bg-[#0052FF] text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isLoading ? <Loader2 className="animate-spin" size={20} /> : (isEditing ? <Edit size={20} /> : <Plus size={20} />)}
                    {isEditing ? 'Сохранить изменения' : 'Создать объект'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Price History Modal */}
      <AnimatePresence>
        {isHistoryModalOpen && selectedPropertyForHistory && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsHistoryModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-8"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#1A1A1A]">Динамика цены</h2>
                  <p className="text-sm text-[#6B7280]">{selectedPropertyForHistory.title}</p>
                </div>
                <button 
                  onClick={() => setIsHistoryModalOpen(false)}
                  className="p-2 hover:bg-[#F3F4F6] rounded-full transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="h-[300px] w-full mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={generatePriceHistory(
                    typeof selectedPropertyForHistory.price === 'string' 
                      ? parseFloat(selectedPropertyForHistory.price.replace(/,/g, '')) 
                      : selectedPropertyForHistory.price
                  )}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0052FF" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#0052FF" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 12, fill: '#6B7280' }}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 12, fill: '#6B7280' }}
                      tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '12px', 
                        border: 'none', 
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                        padding: '12px'
                      }}
                      formatter={(value: number) => [`${value.toLocaleString()} ₽`, 'Цена']}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="price" 
                      stroke="#0052FF" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorPrice)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="bg-[#F9FAFB] p-4 rounded-2xl border border-[#E5E7EB]">
                  <p className="text-[10px] font-bold text-[#6B7280] uppercase mb-1">Тренды</p>
                  <p className="text-sm font-bold text-emerald-600">+12.4% за полгода</p>
                </div>
                <div className="bg-[#F9FAFB] p-4 rounded-2xl border border-[#E5E7EB]">
                  <p className="text-[10px] font-bold text-[#6B7280] uppercase mb-1">Прогноз</p>
                  <p className="text-sm font-bold text-[#0052FF]">Стабильный рост</p>
                </div>
                <div className="bg-[#F9FAFB] p-4 rounded-2xl border border-[#E5E7EB]">
                  <p className="text-[10px] font-bold text-[#6B7280] uppercase mb-1">Ликвидность</p>
                  <p className="text-sm font-bold text-amber-600">Высокая</p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleteModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDeleteModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 text-center"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 size={32} />
              </div>
              <h2 className="text-2xl font-bold mb-2">Удалить {propertiesToDelete.length > 1 ? 'объекты' : 'объект'}?</h2>
              <p className="text-[#6B7280] mb-8">
                Вы уверены, что хотите удалить {propertiesToDelete.length > 1 ? `выбранные объекты (${propertiesToDelete.length} шт.)` : 'этот объект'}? Это действие нельзя будет отменить.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="flex-1 p-4 bg-[#F3F4F6] text-[#1A1A1A] font-bold rounded-xl hover:bg-[#E5E7EB] transition-all"
                >
                  Отмена
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="flex-1 p-4 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-all shadow-lg shadow-red-200 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isDeleting ? <Loader2 className="animate-spin" size={20} /> : null}
                  Удалить
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Publish Modal */}
      <AnimatePresence>
        {isPublishModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPublishModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-8"
            >
              <div className="w-16 h-16 bg-blue-50 text-[#0052FF] rounded-full flex items-center justify-center mx-auto mb-6">
                <Share2 size={32} />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-center">Публикация {propertiesToPublish.length > 1 ? 'объектов' : 'объекта'}</h2>
              <p className="text-[#6B7280] mb-6 text-center text-sm">
                Выберите платформы для автоматической выгрузки {propertiesToPublish.length > 1 ? `объявлений (${propertiesToPublish.length} шт.)` : 'объявления'}:
              </p>
              
              <div className="space-y-3 mb-8">
                {['Avito', 'Cian', 'Yandex Realty', 'DomClick'].map(platform => (
                  <label key={platform} className="flex items-center gap-3 p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl cursor-pointer hover:border-[#0052FF] transition-all">
                    <input 
                      type="checkbox"
                      checked={selectedPlatforms.includes(platform)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedPlatforms([...selectedPlatforms, platform]);
                        } else {
                          setSelectedPlatforms(selectedPlatforms.filter(p => p !== platform));
                        }
                      }}
                      className="w-5 h-5 rounded border-[#D1D5DB] text-[#0052FF] focus:ring-[#0052FF]"
                    />
                    <span className="font-semibold text-[#1A1A1A]">{platform}</span>
                  </label>
                ))}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setIsPublishModalOpen(false)}
                  className="flex-1 p-4 bg-[#F3F4F6] text-[#1A1A1A] font-bold rounded-xl hover:bg-[#E5E7EB] transition-all"
                >
                  Отмена
                </button>
                <button
                  onClick={handlePublish}
                  disabled={isPublishing || selectedPlatforms.length === 0}
                  className="flex-1 p-4 bg-[#0052FF] text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isPublishing ? <Loader2 className="animate-spin" size={20} /> : null}
                  Опубликовать
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PropertiesList;
