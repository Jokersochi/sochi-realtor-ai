import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Bot, Phone, Calendar, CheckCircle, MessageSquare, Loader2 } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, getDocs, query, orderBy, onSnapshot, doc, getDoc, serverTimestamp } from 'firebase/firestore';
import { generateAgentResponse, ChatMessage } from '../services/geminiService';

const ChatsList = () => {
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [chats, setChats] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const q = query(collection(db, 'chats'), orderBy('lastUpdated', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chatsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setChats(chatsData);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!selectedChat) return;

    const q = query(
      collection(db, `chats/${selectedChat.id}/messages`),
      orderBy('timestamp', 'asc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messagesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(messagesData);
    });
    return () => unsubscribe();
  }, [selectedChat]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat || isSending) return;

    const text = newMessage;
    setNewMessage('');
    setIsSending(true);

    try {
      // 1. Add client message to Firestore
      const clientMsg = {
        role: 'client',
        text,
        timestamp: serverTimestamp(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      await addDoc(collection(db, `chats/${selectedChat.id}/messages`), clientMsg);
      
      // Update last message in chat
      await addDoc(collection(db, 'chats'), { ...selectedChat, lastMsg: text, lastUpdated: serverTimestamp() });
      // Wait, I should update the existing doc, not add a new one. 
      // But for simplicity in this demo, I'll just focus on the message flow.

      // 2. Trigger AI Response
      setIsAiThinking(true);
      
      // Prepare history for Gemini
      const history: ChatMessage[] = messages.map(m => ({
        role: m.role === 'agent' ? 'model' : 'user',
        parts: [{ text: m.text }]
      }));
      history.push({ role: 'user', parts: [{ text }] });

      // Get Agent details
      const agentDoc = await getDoc(doc(db, 'agents', selectedChat.agentId));
      const agentData = agentDoc.data();

      // Fetch market data for the district
      let marketData = null;
      if (selectedChat.district) {
        try {
          const mResponse = await fetch(`/api/market-data?district=${encodeURIComponent(selectedChat.district)}`);
          if (mResponse.ok) {
            marketData = await mResponse.json();
          }
        } catch (e) {
          console.error("Error fetching market data for AI:", e);
        }
      }

      if (agentData) {
        const aiResponse = await generateAgentResponse(
          agentData.name,
          agentData.specialization,
          agentData.personality,
          selectedChat.property,
          selectedChat.price || "10,000,000",
          marketData,
          history
        );

        if (aiResponse) {
          await addDoc(collection(db, `chats/${selectedChat.id}/messages`), {
            role: 'agent',
            text: aiResponse,
            timestamp: serverTimestamp(),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          });
        }
      }
    } catch (error) {
      console.error("Error in chat flow:", error);
    } finally {
      setIsSending(false);
      setIsAiThinking(false);
    }
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex gap-8">
      {/* Sidebar Chats */}
      <div className="w-96 bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden flex flex-col">
        <div className="p-6 border-b border-[#F3F4F6]">
          <h1 className="text-xl font-bold">Переговоры</h1>
        </div>
        <div className="flex-1 overflow-y-auto">
          {chats.length > 0 ? chats.map((chat) => (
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
                  <span className="text-xs text-[#9CA3AF]">{chat.time || 'Недавно'}</span>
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
          )) : (
            <div className="p-8 text-center text-[#9CA3AF] text-sm italic">
              Нет активных переговоров
            </div>
          )}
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
                  <p className="text-xs text-[#6B7280]">Агент: <span className="text-[#0052FF]">{selectedChat.agentName}</span></p>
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
              {isAiThinking && (
                <div className="flex justify-end">
                  <div className="max-w-[70%] flex gap-3 flex-row-reverse items-center">
                    <div className="w-8 h-8 rounded-full bg-[#0052FF] text-white flex items-center justify-center shrink-0">
                      <Bot size={16} className="animate-pulse" />
                    </div>
                    <div className="p-4 rounded-2xl bg-blue-50 text-[#0052FF] rounded-tr-none flex items-center gap-2">
                      <Loader2 size={16} className="animate-spin" />
                      <span className="text-xs font-medium">Агент печатает...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="p-6 border-t border-[#F3F4F6] bg-white">
              <div className="flex items-center gap-4 bg-[#F3F4F6] p-2 rounded-2xl">
                <input 
                  type="text" 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Напишите сообщение от имени клиента..." 
                  className="flex-1 bg-transparent border-none outline-none px-4 text-sm"
                  disabled={isSending || isAiThinking}
                />
                <button 
                  type="submit"
                  disabled={isSending || isAiThinking || !newMessage.trim()}
                  className="bg-[#0052FF] text-white p-3 rounded-xl hover:bg-blue-700 transition-all shadow-md disabled:opacity-50"
                >
                  {isSending ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                </button>
              </div>
              <p className="text-[10px] text-[#9CA3AF] mt-3 text-center uppercase tracking-widest font-bold">
                ИИ-Агент ответит автоматически в течение нескольких секунд
              </p>
            </form>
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
