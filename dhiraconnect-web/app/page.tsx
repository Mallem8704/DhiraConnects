// DhiraConnect Chat Workspace
// File: dhiraconnect-web/app/page.tsx

"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { mockData, User, Chat, Message } from '../lib/mockData';
import { initSocket, disconnectSocket, joinChatRoom, sendTypingStatus, sendRealtimeMessage, emitMessageReceipt } from '../lib/socket';

// Custom inline SVG icons for lucide alternatives to avoid Turbopack casing bugs
const ShieldIcon = () => (
  <svg className="w-6 h-6 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
);

const SearchIcon = () => (
  <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const SendIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
  </svg>
);

const SparklesIcon = () => (
  <svg className="w-4 h-4 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
);

const CloseIcon = () => (
  <svg className="w-5 h-5 text-gray-400 hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const VerifiedIcon = () => (
  <svg className="w-3.5 h-3.5 text-[#2481cc] fill-current" viewBox="0 0 24 24">
    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
  </svg>
);

const InfoIcon = () => (
  <svg className="w-5 h-5 text-gray-400 hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const BackIcon = () => (
  <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
  </svg>
);

const SettingsIcon = () => (
  <svg className="w-5 h-5 text-gray-400 hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const TrashIcon = () => (
  <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

export default function ChatWorkspace() {
  const router = useRouter();
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Core App states
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  
  // Sidebar view filters
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'direct' | 'group' | 'channel'>('all');

  // Interactive Panel control
  const [showRightDrawer, setShowRightDrawer] = useState(false);
  const [mobileView, setMobileView] = useState<'sidebar' | 'chat'>('sidebar');

  // Input states
  const [messageInput, setMessageInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [typingUsers, setTypingUsers] = useState<Record<string, string>>({}); // roomId -> text

  // AI Drawer states
  const [aiSummary, setAiSummary] = useState('');
  const [aiTutorMsg, setAiTutorMsg] = useState('');
  const [aiTutorHistory, setAiTutorHistory] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    { role: 'assistant', content: 'Hello! I am Dheera, your AI companion. I can summarize this channel discussions or explain coding problems. Ask me anything!' }
  ]);
  const [aiLoading, setAiLoading] = useState(false);

  // Authenticate user at startup
  useEffect(() => {
    const user = mockData.getCurrentUser();
    if (!user) {
      router.push('/auth');
      return;
    }
    setCurrentUser(user);
    setChats(mockData.getChats());

    // Connect WebSockets
    const socket = initSocket(user.id, user.display_name);

    // Join room for presence status
    socket.on('presence_status', (data: { userId: string; status: 'online' | 'offline' }) => {
      setChats(prev => prev.map(c => {
        // If direct message chat with target user, update last message or local state
        return c;
      }));
    });

    // Handle incoming real-time messages
    socket.on('new_message', (data: { roomId: string; message: Message }) => {
      // If we are currently viewing this chat, add message
      if (selectedChat && selectedChat.id === data.roomId) {
        setMessages(prev => {
          if (prev.some(m => m.id === data.message.id)) return prev;
          return [...prev, data.message];
        });
        // Send receipt
        emitMessageReceipt(data.message.id, data.roomId, 'read');
      } else {
        // Increment unread count
        setChats(prev => prev.map(c => {
          if (c.id === data.roomId) {
            return {
              ...c,
              unread_count: c.unread_count + 1,
              last_message: `${data.message.sender_name}: ${data.message.content}`
            };
          }
          return c;
        }));
      }
      scrollToBottom();
    });

    // Handle typing broadcasts
    socket.on('typing_broadcast', (data: { userId: string; username: string; isTyping: boolean; roomId: string }) => {
      if (data.userId === user.id) return;
      
      setTypingUsers(prev => {
        const next = { ...prev };
        if (data.isTyping) {
          next[data.roomId] = `${data.username} is typing...`;
        } else {
          delete next[data.roomId];
        }
        return next;
      });
    });

    return () => {
      disconnectSocket();
    };
  }, [router, selectedChat]);

  // Scroll to bottom when message list changes
  useEffect(() => {
    scrollToBottom();
  }, [messages, typingUsers]);

  const scrollToBottom = () => {
    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleSelectChat = (chat: Chat) => {
    setSelectedChat(chat);
    setMessages(mockData.getMessages(chat.id));
    joinChatRoom(chat.id);
    
    // Reset unread count
    setChats(prev => prev.map(c => {
      if (c.id === chat.id) return { ...c, unread_count: 0 };
      return c;
    }));

    setMobileView('chat');
    setShowRightDrawer(false);
    setAiSummary('');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedChat || !currentUser) return;

    // Send local mock data sync
    const newMsg = mockData.sendMessage(selectedChat.id, messageInput);
    setMessages(prev => [...prev, newMsg]);
    setMessageInput('');
    scrollToBottom();

    // Trigger typing stop
    sendTypingStatus(selectedChat.id, false);
    setIsTyping(false);

    // Emit socket message
    sendRealtimeMessage(selectedChat.id, newMsg);

    // Simulate real-time bot response for groups/directs to make sandbox feel alive!
    if (selectedChat.type === 'direct') {
      setTimeout(() => {
        const replyMsg: Message = {
          id: 'msg-' + Math.random().toString(36).substr(2, 9),
          chat_id: selectedChat.id,
          sender_id: 'user-2',
          sender_name: selectedChat.name,
          content: `Thanks for the updates! We should review the design tokens on Friday.`,
          type: 'text',
          status: 'read',
          created_at: new Date().toISOString()
        };
        setMessages(prev => [...prev, replyMsg]);
        scrollToBottom();
      }, 2500);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);
    if (!selectedChat) return;

    if (!isTyping) {
      setIsTyping(true);
      sendTypingStatus(selectedChat.id, true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      sendTypingStatus(selectedChat.id, false);
    }, 2000);
  };

  // Ask AI Companion in the sidebar drawer
  const handleAskAITutor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTutorMsg.trim()) return;

    const userPrompt = aiTutorMsg;
    setAiTutorMsg('');
    setAiTutorHistory(prev => [...prev, { role: 'user', content: userPrompt }]);
    setAiLoading(true);

    try {
      // Connect to server AI tutor endpoint (or fall back to Next.js route if built)
      const response = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userPrompt })
      });
      const text = await response.text();
      setAiTutorHistory(prev => [...prev, { role: 'assistant', content: text || "API returned an empty response." }]);
    } catch (err) {
      // Mock AI Tutor response if no API keys are loaded
      setTimeout(() => {
        const mockResponse = "To implement structured routes in Express with Node.js and TypeScript, ensure you define types for your `Request` and `Response` interfaces. Here is a basic router instance: \n\n```typescript\nimport { Router, Request, Response } from 'express';\nconst router = Router();\nrouter.get('/health', (req: Request, res: Response) => {\n  res.json({ ok: true });\n});\n```";
        setAiTutorHistory(prev => [...prev, { role: 'assistant', content: mockResponse }]);
      }, 1200);
    } finally {
      setAiLoading(false);
    }
  };

  // Summarize channel chat using Gemini REST route
  const handleSummarizeChannel = async () => {
    if (!selectedChat || messages.length === 0) return;
    setAiLoading(true);
    setAiSummary('');

    const formattedLogs = messages.map(m => `${m.sender_name}: ${m.content}`);

    try {
      const response = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: formattedLogs })
      });
      const data = await response.json();
      setAiSummary(data.summary || "Summary generation returned empty payload.");
    } catch (err) {
      setTimeout(() => {
        const mockSummary = "• **Realtime endpoints discussion**: Rahul asked about the socket server endpoints configured on port 5001.\n• **Docker configuration**: Kabir confirmed that the PostgreSQL/Mongo/Redis docker configurations are completed.\n• **Next steps**: Setup client helpers in frontend web project to sync views.";
        setAiSummary(mockSummary);
      }, 1000);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSignOut = () => {
    mockData.setCurrentUser({} as any);
    router.push('/auth');
  };

  // Filter chats based on query and tabs
  const filteredChats = chats.filter(chat => {
    const matchesQuery = chat.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === 'all' || chat.type === activeTab;
    return matchesQuery && matchesTab;
  });

  return (
    <div className="h-screen w-screen flex bg-[#0e1621] text-[#f5f5f7] font-sans overflow-hidden select-none">
      {/* 1. LEFT SIDEBAR PANEL */}
      <aside className={`w-full md:w-80 flex-shrink-0 bg-[#17212b] border-r border-[#101921] flex flex-col h-full transition-all ${
        mobileView === 'chat' ? 'hidden md:flex' : 'flex'
      }`}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-[#101921] flex items-center justify-between">
          <div className="flex items-center gap-3">
            {currentUser && (
              <img
                src={currentUser.avatar_url}
                alt="Avatar"
                className="w-9 h-9 rounded-full border border-gray-700 cursor-pointer"
                onClick={() => setShowRightDrawer(true)}
              />
            )}
            <div>
              <h1 className="font-outfit font-bold text-lg leading-tight text-white">DhiraConnect</h1>
              <span className="text-[10px] text-sky-400 font-semibold tracking-wider uppercase">Sandbox Portal</span>
            </div>
          </div>
          <button 
            onClick={handleSignOut} 
            className="p-1.5 rounded-lg hover:bg-[#2b5278]/20 text-gray-400 hover:text-red-400 transition-colors"
            title="Log Out"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>

        {/* Search thread input */}
        <div className="px-4 py-3">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <SearchIcon />
            </span>
            <input
              type="text"
              placeholder="Search chats..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0e1621] border border-[#101921] pl-9 pr-4 py-2 rounded-xl text-xs focus:outline-none focus:border-[#2f94e3] text-white transition-colors placeholder-gray-500"
            />
          </div>
        </div>

        {/* Tab Filters */}
        <div className="flex border-b border-[#101921] px-2 text-xs text-gray-400 font-semibold">
          {(['all', 'direct', 'group', 'channel'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 text-center border-b-2 capitalize transition-all ${
                activeTab === tab 
                  ? 'text-[#2f94e3] border-[#2f94e3]' 
                  : 'border-transparent hover:text-white'
              }`}
            >
              {tab === 'direct' ? 'DMs' : tab}
            </button>
          ))}
        </div>

        {/* Chat Thread list */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#101921]/30">
          {filteredChats.length === 0 ? (
            <div className="p-8 text-center text-xs text-gray-500">
              No active discussions found.
            </div>
          ) : (
            filteredChats.map(chat => {
              const isSelected = selectedChat?.id === chat.id;
              const hasTyping = typingUsers[chat.id];
              return (
                <div
                  key={chat.id}
                  onClick={() => handleSelectChat(chat)}
                  className={`flex gap-3 px-4 py-3 cursor-pointer items-center transition-all ${
                    isSelected ? 'bg-[#2b5278] text-white' : 'hover:bg-[#182533]/40'
                  }`}
                >
                  <img
                    src={chat.avatar_url}
                    alt={chat.name}
                    className="w-11 h-11 rounded-full object-cover flex-shrink-0"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <h4 className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-[#f5f5f7]'}`}>
                        {chat.name}
                      </h4>
                      <span className={`text-[9px] ${isSelected ? 'text-sky-300' : 'text-gray-500'}`}>
                        {chat.last_message_time || ''}
                      </span>
                    </div>

                    <p className={`text-[11px] truncate leading-normal ${
                      isSelected ? 'text-sky-200' : 'text-gray-400'
                    }`}>
                      {hasTyping ? (
                        <span className="text-[#2f94e3] italic font-medium">{hasTyping}</span>
                      ) : (
                        chat.last_message || 'No messages yet'
                      )}
                    </p>
                  </div>

                  {chat.unread_count > 0 && (
                    <span className="w-5 h-5 rounded-full bg-[#2481cc] text-[10px] font-bold text-white flex items-center justify-center flex-shrink-0">
                      {chat.unread_count}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* 2. MAIN CHAT PANE */}
      <main className={`flex-1 bg-[#0e1621] flex flex-col h-full transition-all relative ${
        mobileView === 'sidebar' ? 'hidden md:flex' : 'flex'
      }`}>
        {selectedChat ? (
          <>
            {/* Chat Pane Header */}
            <div className="px-5 py-3.5 border-b border-[#101921] bg-[#17212b] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setMobileView('sidebar')} 
                  className="md:hidden p-1 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  <BackIcon />
                </button>
                <img
                  src={selectedChat.avatar_url}
                  alt={selectedChat.name}
                  className="w-10 h-10 rounded-full object-cover cursor-pointer"
                  onClick={() => setShowRightDrawer(true)}
                />
                <div className="cursor-pointer" onClick={() => setShowRightDrawer(true)}>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1">
                    {selectedChat.name}
                  </h3>
                  <span className="text-[10px] text-[#2f94e3] font-semibold">
                    {typingUsers[selectedChat.id] ? (
                      <span className="italic animate-pulse">{typingUsers[selectedChat.id]}</span>
                    ) : selectedChat.type === 'direct' ? (
                      'online'
                    ) : (
                      `${selectedChat.members_count || 12} members`
                    )}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {selectedChat.type !== 'direct' && (
                  <button
                    onClick={handleSummarizeChannel}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2481cc]/15 hover:bg-[#2481cc]/30 text-[#2f94e3] rounded-lg text-xs font-semibold transition-all border border-[#2481cc]/30"
                  >
                    <SparklesIcon /> Summarize AI
                  </button>
                )}
                <button 
                  onClick={() => setShowRightDrawer(!showRightDrawer)} 
                  className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
                >
                  <InfoIcon />
                </button>
              </div>
            </div>

            {/* AI Summary Banner (if generated) */}
            {aiSummary && (
              <div className="mx-6 mt-4 p-4 bg-[#17212b] border border-[#2481cc]/30 rounded-xl relative animate-fade-in text-left">
                <button 
                  onClick={() => setAiSummary('')} 
                  className="absolute top-2.5 right-2.5 p-1 rounded hover:bg-gray-800 transition-colors"
                >
                  <CloseIcon />
                </button>
                <h4 className="text-xs font-bold text-[#2f94e3] flex items-center gap-1 mb-2">
                  <SparklesIcon /> Gemini Discussion Summary
                </h4>
                <div className="text-xs text-gray-300 space-y-1.5 leading-relaxed whitespace-pre-line">
                  {aiSummary}
                </div>
              </div>
            )}

            {/* Messages scrolling list */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                  <span className="text-sm">No messages here yet.</span>
                  <span className="text-[10px] mt-1">Send a greeting message to start the room.</span>
                </div>
              ) : (
                messages.map((msg, index) => {
                  const isOwn = msg.sender_id === currentUser?.id;
                  return (
                    <div 
                      key={msg.id} 
                      className={`flex items-start gap-2.5 max-w-[80%] ${
                        isOwn ? 'ml-auto flex-row-reverse text-right' : 'text-left'
                      }`}
                    >
                      {!isOwn && (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-sky-400 to-[#2481cc] flex items-center justify-center text-[11px] font-bold text-[#0e1621] flex-shrink-0">
                          {msg.sender_name.charAt(0)}
                        </div>
                      )}
                      
                      <div className="flex flex-col min-w-0">
                        {!isOwn && (
                          <span className="text-[10px] text-gray-400 font-semibold mb-1 px-1">
                            {msg.sender_name}
                          </span>
                        )}
                        
                        <div className={`p-3 text-xs leading-relaxed rounded-2xl whitespace-pre-wrap select-text ${
                          isOwn ? 'bubble-sent' : 'bubble-received'
                        }`}>
                          {msg.content}
                        </div>
                        
                        <span className="text-[9px] text-gray-500 mt-1 px-1">
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {isOwn && (
                            <span className="ml-1 text-[#2f94e3] font-bold">✓✓</span>
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Message bar footer */}
            <form onSubmit={handleSendMessage} className="p-4 bg-[#17212b] border-t border-[#101921] flex gap-3">
              <input
                type="text"
                placeholder={selectedChat.type === 'channel' ? "Broadcast as channel..." : "Type your message..."}
                value={messageInput}
                onChange={handleInputChange}
                className="flex-1 bg-[#0e1621] border border-[#101921] text-xs text-white rounded-xl px-4 py-3.5 focus:outline-none focus:border-[#2f94e3] placeholder-gray-500 transition-colors"
              />
              <button 
                type="submit"
                className="px-4.5 bg-[#2481cc] hover:bg-[#2f94e3] rounded-xl text-white flex items-center justify-center shadow transition-all active:scale-95"
              >
                <SendIcon />
              </button>
            </form>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#2f94e3] to-[#2481cc] flex items-center justify-center shadow-lg shadow-[#2481cc]/15 mb-4 opacity-50">
              <ShieldIcon />
            </div>
            <h3 className="font-outfit font-bold text-lg text-white">Select a Chat to Start Messaging</h3>
            <p className="text-xs text-gray-400 mt-1.5 max-w-sm px-6">
              Pick an active group thread, announcement channel, or peer DM from the left sidebar panel to begin collaborating.
            </p>
          </div>
        )}
      </main>

      {/* 3. RIGHT DRAWER / AI COMPANION DRAWER */}
      {showRightDrawer && selectedChat && (
        <aside className="w-full md:w-80 flex-shrink-0 bg-[#17212b] border-l border-[#101921] flex flex-col h-full animate-slide text-left">
          {/* Header */}
          <div className="p-4 border-b border-[#101921] flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Group Details</h3>
            <button onClick={() => setShowRightDrawer(false)}>
              <CloseIcon />
            </button>
          </div>

          {/* Chat profile banner */}
          <div className="p-6 border-b border-[#101921] flex flex-col items-center text-center">
            <img
              src={selectedChat.avatar_url}
              alt={selectedChat.name}
              className="w-20 h-20 rounded-full object-cover mb-3 border-2 border-gray-700"
            />
            <h4 className="text-base font-bold text-white">{selectedChat.name}</h4>
            <span className="text-xs text-gray-400 mt-1 capitalize">{selectedChat.type} room</span>
          </div>

          {/* AI Tutor Chat Companion section */}
          <div className="flex-1 flex flex-col min-h-0 bg-[#0e1621]/40">
            <div className="px-4 py-3 border-b border-[#101921] flex items-center gap-1 text-sky-400 font-bold text-xs uppercase tracking-wider bg-[#17212b]/50">
              <SparklesIcon /> Dheera AI Companion
            </div>

            {/* Conversation Log */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {aiTutorHistory.map((bubble, i) => {
                const isAI = bubble.role === 'assistant';
                return (
                  <div key={i} className="text-left space-y-1">
                    <span className={`text-[9px] font-bold uppercase tracking-wider block ${
                      isAI ? 'text-sky-400' : 'text-purple-400'
                    }`}>
                      {isAI ? 'Dheera AI' : 'You'}
                    </span>
                    <p className={`p-2.5 rounded-xl text-[11px] leading-relaxed whitespace-pre-wrap ${
                      isAI 
                        ? 'bg-[#17212b] border border-[#101921] text-gray-200' 
                        : 'bg-purple-950/20 border border-purple-900/30 text-purple-200'
                    }`}>
                      {bubble.content}
                    </p>
                  </div>
                );
              })}
              {aiLoading && (
                <div className="flex items-center gap-2 text-[10px] text-gray-400">
                  <div className="w-3.5 h-3.5 border-2 border-t-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
                  <span>Dheera AI is working...</span>
                </div>
              )}
            </div>

            {/* Input Form */}
            <form onSubmit={handleAskAITutor} className="p-3 border-t border-[#101921] bg-[#17212b] flex gap-2">
              <input
                type="text"
                placeholder="Ask Dheera AI..."
                value={aiTutorMsg}
                onChange={(e) => setAiTutorMsg(e.target.value)}
                disabled={aiLoading}
                className="flex-1 bg-[#0e1621] border border-[#101921] text-[11px] text-white rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#2f94e3] placeholder-gray-500"
              />
              <button 
                type="submit"
                className="px-3 bg-sky-600 hover:bg-sky-500 rounded-lg text-white flex items-center justify-center transition-all active:scale-95"
              >
                <SendIcon />
              </button>
            </form>
          </div>
        </aside>
      )}
    </div>
  );
}
