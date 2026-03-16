import React, { useState } from 'react';
import { Send, User, Bot, Phone, Calendar, CheckCircle, MessageSquare } from 'lucide-react';

const ChatsList = () => {
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [chats] = useState([
    { id: 1, client: "Иван Петров", property: "Апартаменты 'Морской Бриз'", agent: "Алексей", lastMsg: "Когда можно посмотреть?", time: "10:45", unread: 2 },
    { id: 2, client: "Елена Смирнова", property: "Вилла в Красной Поляне", agent: "Марина", lastMsg: "Цена окончательная?", time: "Вчера", unread: 0 },
    { id: 3, client: "Дмитрий Волков", property: "Участок под ИЖС", agent: "Виктор", lastMsg: "Пришлите документы на почту", time: "2 дня назад", unread: 0 },
  ]);

  const [messages] = useState([
    { role: 'client', text: "Здравствуйте! Меня заинтересовали апартаменты 'Морской Бриз'.", time: "10:30" },
    { role: 'agent', text: "Здравствуйте, Иван! Отличный выбор. Это один из лучших объектов в этом районе с прямым видом на море. Что именно вас интересует?", time: "10:32" },
    { role: 'client', text: "Какая там сейчас ситуация с документами? И когда можно посмотреть?", time: "10:45" },
  ]);

  return (
    <div className="h-[calc(100vh-12rem)] flex gap-8">
      {/* Sidebar Chats */}
      <div className="w-96 bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden flex flex-col">
        <div className="p-6 border-b border-[#F3F4F6]">
          <h2 className="text-xl font-bold">Переговоры</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {chats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => setSelectedChat(chat)}
              className={`w-full p-6 flex items-start gap-4 border-b border-[#F3F4F6] transition-all hover:bg-[#F9FAFB] ${selectedChat?.id === chat.id ? 'bg-blue-50 border-l-4 border-l-[#0052FF]' : ''}`}
            >
              <div className="w-12 h-12 bg-[#F3F4F6] rounded-full flex items-center justify-center font-bold text-[#0052FF] shrink-0">
                {chat.client[0]}
              </div>
              <div className="flex-1 text-left overflow-hidden">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-[#1A1A1A] truncate">{chat.client}</span>
                  <span className="text-xs text-[#9CA3AF]">{chat.time}</span>
                </div>
                <p className="text-xs text-[#0052FF] font-medium mb-1 truncate">{chat.property}</p>
                <p className="text-sm text-[#6B7280] truncate">{chat.lastMsg}</p>
              </div>
              {chat.unread > 0 && (
                <span className="bg-[#0052FF] text-white text-[10px] font-bold px-2 py-1 rounded-full">
                  {chat.unread}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex-1 bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden flex flex-col">
        {selectedChat ? (
          <>
            <div className="p-6 border-b border-[#F3F4F6] flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#F3F4F6] rounded-full flex items-center justify-center font-bold text-[#0052FF]">
                  {selectedChat.client[0]}
                </div>
                <div>
                  <h3 className="font-bold">{selectedChat.client}</h3>
                  <p className="text-xs text-[#6B7280]">Агент: <span className="text-[#0052FF]">{selectedChat.agent}</span></p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="p-2 text-[#6B7280] hover:bg-[#F3F4F6] rounded-lg transition-all" title="Позвонить">
                  <Phone size={20} />
                </button>
                <button className="p-2 text-[#6B7280] hover:bg-[#F3F4F6] rounded-lg transition-all" title="Назначить встречу">
                  <Calendar size={20} />
                </button>
                <button className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" title="Закрыть сделку">
                  <CheckCircle size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-[#F9FAFB]">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'agent' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] flex gap-3 ${msg.role === 'agent' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'agent' ? 'bg-[#0052FF] text-white' : 'bg-white border border-[#E5E7EB] text-[#6B7280]'}`}>
                      {msg.role === 'agent' ? <Bot size={16} /> : <User size={16} />}
                    </div>
                    <div className={`p-4 rounded-2xl shadow-sm ${msg.role === 'agent' ? 'bg-[#0052FF] text-white rounded-tr-none' : 'bg-white text-[#1A1A1A] rounded-tl-none'}`}>
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                      <p className={`text-[10px] mt-2 ${msg.role === 'agent' ? 'text-blue-100' : 'text-[#9CA3AF]'}`}>{msg.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 border-t border-[#F3F4F6] bg-white">
              <div className="flex items-center gap-4 bg-[#F3F4F6] p-2 rounded-2xl">
                <input 
                  type="text" 
                  placeholder="Напишите сообщение от имени клиента..." 
                  className="flex-1 bg-transparent border-none outline-none px-4 text-sm"
                />
                <button className="bg-[#0052FF] text-white p-3 rounded-xl hover:bg-blue-700 transition-all shadow-md">
                  <Send size={18} />
                </button>
              </div>
              <p className="text-[10px] text-[#9CA3AF] mt-3 text-center uppercase tracking-widest font-bold">
                ИИ-Агент ответит автоматически в течение нескольких секунд
              </p>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-[#9CA3AF] p-8">
            <MessageSquare size={64} className="mb-4 opacity-20" />
            <p className="text-lg font-medium">Выберите чат для просмотра истории переговоров</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatsList;
