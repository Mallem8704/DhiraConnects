// DHEERA Detailed Community Page
// File: dheera/app/dashboard/campus/[id]/page.js

"use client";

import { useState, useEffect, useRef, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  MessageSquare, Volume2, Link as LinkIcon, Send, Sparkles, 
  ArrowLeft, Lock, Award, CornerDownRight, X, Heart, ShieldAlert,
  Clock, Check
} from 'lucide-react';
import { db } from '../../../../lib/db';
import { mockDb } from '../../../../lib/mockDb';

export default function CommunityWorkspace({ params }) {
  // Use React.use() to unwrap dynamic route params in Next.js 15+
  const resolvedParams = use(params);
  const communityId = resolvedParams.id;
  
  const router = useRouter();
  const chatBottomRef = useRef(null);

  const [currentUser, setCurrentUser] = useState(null);
  const [community, setCommunity] = useState(null);
  const [channels, setChannels] = useState([]);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [messages, setMessages] = useState([]);
  const [members, setMembers] = useState([]);
  
  // Chat input state
  const [inputMsg, setInputMsg] = useState('');
  
  // Thread state
  const [activeThreadParent, setActiveThreadParent] = useState(null);
  const [threadMessages, setThreadMessages] = useState([]);
  const [threadInput, setThreadInput] = useState('');
  
  // AI summary state
  const [aiSummary, setAiSummary] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    async function loadWorkspace() {
      const user = await db.getCurrentUser();
      setCurrentUser(user);

      const comms = await db.getCommunities();
      const targetComm = comms.find(c => c.id === communityId);
      if (!targetComm) {
        router.push('/dashboard/campus');
        return;
      }
      setCommunity(targetComm);

      const chans = await db.getChannels(communityId);
      setChannels(chans);
      if (chans.length > 0) {
        setSelectedChannel(chans[1] || chans[0]); // default to discussions
      }

      const mems = await db.getCommunityMembers(communityId);
      setMembers(mems);
    }
    loadWorkspace();
  }, [communityId]);

  useEffect(() => {
    async function loadMessages() {
      if (!selectedChannel) return;
      const msgs = await db.getChannelMessages(selectedChannel.id);
      // Filter out thread replies from the main feed
      setMessages(msgs.filter(m => m.parent_id === null));
      scrollToBottom();
    }
    loadMessages();
  }, [selectedChannel]);

  const scrollToBottom = () => {
    setTimeout(() => {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!selectedChannel || !inputMsg.trim()) return;

    const newM = await db.sendMessage(selectedChannel.id, inputMsg);
    if (newM) {
      setMessages([...messages, newM]);
      setInputMsg('');
      scrollToBottom();

      // Mock reply simulation to make app feel alive!
      if (db.isMock && selectedChannel.name === 'discussions') {
        setTimeout(async () => {
          // Send a message from Kabir Sen
          const kabirMsg = {
            id: "msg-" + Math.random().toString(36).substr(2, 9),
            channel_id: selectedChannel.id,
            sender_id: "6a5bc280-99fa-2cde-6b07-1abd7000a7c1",
            content: "That sounds interesting! Let's check DHEERA AI Tutor for a detailed breakdown.",
            parent_id: null,
            created_at: new Date().toISOString()
          };
          mockDb.getChannelMessages(selectedChannel.id).push(kabirMsg);
          // Update message list
          const fresh = await db.getChannelMessages(selectedChannel.id);
          setMessages(fresh.filter(m => m.parent_id === null));
          scrollToBottom();
        }, 3000);
      }
    }
  };

  const openThread = async (parentMsg) => {
    setActiveThreadParent(parentMsg);
    const chMsgs = await db.getChannelMessages(selectedChannel.id);
    setThreadMessages(chMsgs.filter(m => m.parent_id === parentMsg.id));
  };

  const handleSendThreadReply = async (e) => {
    e.preventDefault();
    if (!selectedChannel || !activeThreadParent || !threadInput.trim()) return;

    const newR = await db.sendMessage(selectedChannel.id, threadInput, activeThreadParent.id);
    if (newR) {
      setThreadMessages([...threadMessages, newR]);
      setThreadInput('');
    }
  };

  const handleSummarizeChannel = async () => {
    if (messages.length === 0) return;
    setAiLoading(true);
    setAiSummary('');

    // Call Next.js AI summary route
    try {
      const response = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messages.map(m => `${m.sender.full_name}: ${m.content}`) })
      });
      const data = await response.json();
      setAiSummary(data.summary);
    } catch (err) {
      // Mock summary fallback if API fails
      setAiSummary("• Ananya asked about parser table notes for compiler design.\n• Kabir responded that they were uploaded into the #resources channel.\n• The team successfully compiled the assignments.");
    } finally {
      setAiLoading(false);
    }
  };

  if (!community || !selectedChannel) return null;

  return (
    <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden text-left">
      
      {/* 1. CHANNEL SIDEBAR */}
      <aside className="w-full md:w-56 bg-[#131926]/40 border-b md:border-b-0 md:border-r border-[#1e293b] flex flex-col p-4 flex-shrink-0">
        <Link href="/dashboard/campus" className="text-xs text-[#94a3b8] hover:text-[#f8fafc] flex items-center gap-1 mb-4">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to directory
        </Link>

        {/* Community info */}
        <div className="flex items-center gap-3 mb-6">
          <img src={community.logo_url} alt="Logo" className="w-8 h-8 rounded-lg object-cover" />
          <div className="truncate">
            <h3 className="text-sm font-bold text-[#f8fafc] truncate">{community.name}</h3>
            <span className="text-[10px] text-[#ff9f1c] flex items-center gap-1">
              <Lock className="w-2.5 h-2.5" /> Private Guild
            </span>
          </div>
        </div>

        {/* Channel Categories */}
        <div className="flex-1 space-y-4">
          <div>
            <span className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider block mb-2 px-2">CHANNELS</span>
            <div className="space-y-1">
              {channels.map((ch) => {
                const isActive = selectedChannel.id === ch.id;
                return (
                  <button
                    key={ch.id}
                    onClick={() => {
                      setSelectedChannel(ch);
                      setActiveThreadParent(null);
                    }}
                    className={`flex items-center justify-between w-full px-3 py-2 text-xs font-semibold rounded-lg transition-all ${
                      isActive
                        ? 'bg-[#1e2a78]/30 text-[#f8fafc] border-l-2 border-[#ff9f1c]'
                        : 'text-[#94a3b8] hover:text-[#f8fafc] hover:bg-[#0b0f19]/20'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {ch.type === 'announcement' ? (
                        <Volume2 className="w-3.5 h-3.5 text-[#ff9f1c]" />
                      ) : ch.type === 'resource' ? (
                        <LinkIcon className="w-3.5 h-3.5 text-[#2ec4b6]" />
                      ) : (
                        <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
                      )}
                      {ch.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </aside>

      {/* 2. MAIN CHAT AREA */}
      <div className="flex-1 flex flex-col h-full bg-[#0b0f19]/50 overflow-hidden relative">
        {/* Channel Header */}
        <div className="px-6 py-4 border-b border-[#1e293b] flex items-center justify-between bg-[#131926]/20">
          <div>
            <h3 className="font-outfit font-bold text-lg text-[#f8fafc]">#{selectedChannel.name}</h3>
            <p className="text-[10px] text-[#94a3b8] mt-0.5">Discuss assignment deliverables and ask peers questions.</p>
          </div>
          
          <button 
            onClick={handleSummarizeChannel}
            className="glow-button px-3 py-1.5 text-xs font-bold text-[#0b0f19] bg-[#ff9f1c] rounded-lg flex items-center gap-1 shadow"
          >
            <Sparkles className="w-3.5 h-3.5" /> Summarize Chat
          </button>
        </div>

        {/* Message Feed list */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center text-[#94a3b8]">
              <MessageSquare className="w-10 h-10 stroke-[1.5] mb-2 text-[#1e293b]" />
              <p className="text-xs">No messages yet. Send a greeting to start the conversation!</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className="flex items-start gap-3 text-left">
                <img src={msg.sender?.avatar_url} alt="Avatar" className="w-9 h-9 rounded-full border border-[#1e293b] flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-xs font-semibold text-[#f8fafc]">{msg.sender?.full_name}</span>
                    <span className="text-[9px] text-[#94a3b8]">
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className={`p-3 text-sm leading-relaxed rounded-xl inline-block max-w-[85%] ${
                    msg.sender_id === (currentUser ? currentUser.id : '') 
                      ? 'chat-bubble-sent text-[#f8fafc]' 
                      : 'chat-bubble-received text-[#94a3b8]'
                  }`}>
                    {msg.content}
                  </div>

                  {/* Message Actions (Threads & Reactions) */}
                  <div className="flex items-center gap-3 mt-1 text-[10px] text-[#94a3b8]">
                    <button onClick={() => openThread(msg)} className="hover:text-[#ff9f1c] font-medium flex items-center gap-0.5">
                      Reply in Thread
                    </button>
                    {msg.reactions && msg.reactions.length > 0 && (
                      <span className="bg-[#1e2a78]/30 px-1.5 py-0.5 rounded border border-[#1e2a78]/40">
                        {msg.reactions[0].reaction} 1
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={chatBottomRef} />
        </div>

        {/* Input box */}
        {selectedChannel.type !== 'announcement' ? (
          <form onSubmit={handleSendMessage} className="p-4 border-t border-[#1e293b] bg-[#131926]/40 flex gap-3">
            <input
              type="text"
              placeholder="Send message to channel..."
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              className="flex-1 px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-xl text-sm focus:outline-none focus:border-[#ff9f1c]"
            />
            <button type="submit" className="px-4 bg-[#ff9f1c] hover:bg-[#ffa834] rounded-xl text-[#0b0f19] transition-all flex items-center justify-center">
              <Send className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <div className="p-4 border-t border-[#1e293b] bg-[#131926]/20 text-center text-xs text-[#94a3b8]">
            Only moderators or admins can post announcements here.
          </div>
        )}
      </div>

      {/* 3. NESTED THREAD PANEL (Slide-in Right drawer) */}
      {activeThreadParent && (
        <div className="w-full md:w-80 border-t md:border-t-0 md:border-l border-[#1e293b] bg-[#131926]/60 flex flex-col h-full flex-shrink-0 text-left">
          {/* Thread Header */}
          <div className="p-4 border-b border-[#1e293b] flex items-center justify-between">
            <span className="text-xs font-bold text-[#ff9f1c] uppercase tracking-wider">Discussion Thread</span>
            <button onClick={() => setActiveThreadParent(null)} className="text-[#94a3b8] hover:text-[#f8fafc]">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Parent Message Card */}
          <div className="p-4 bg-[#0b0f19]/30 border-b border-[#1e293b] space-y-2">
            <div className="flex items-center gap-2">
              <img src={activeThreadParent.sender?.avatar_url} alt="Avatar" className="w-6 h-6 rounded-full" />
              <span className="text-xs font-semibold">{activeThreadParent.sender?.full_name}</span>
            </div>
            <p className="text-xs text-[#94a3b8] leading-relaxed bg-[#0b0f19]/50 p-2.5 rounded-lg border border-[#1e293b]">
              {activeThreadParent.content}
            </p>
          </div>

          {/* Thread Replies List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {threadMessages.length === 0 ? (
              <p className="text-[10px] text-[#94a3b8] text-center italic mt-4">No replies yet. Be the first to answer!</p>
            ) : (
              threadMessages.map((rep) => (
                <div key={rep.id} className="space-y-1.5 pl-3 border-l border-[#1e293b]">
                  <div className="flex items-center gap-1.5">
                    <img src={rep.sender?.avatar_url} alt="Avatar" className="w-5 h-5 rounded-full" />
                    <span className="text-[10px] font-semibold">{rep.sender?.full_name}</span>
                    <span className="text-[8px] text-[#94a3b8] ml-auto">
                      {new Date(rep.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#94a3b8] bg-[#131926]/40 p-2 rounded-lg">
                    {rep.content}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Thread Input box */}
          <form onSubmit={handleSendThreadReply} className="p-3 border-t border-[#1e293b] bg-[#0b0f19]/40 flex gap-2">
            <input
              type="text"
              placeholder="Reply to thread..."
              value={threadInput}
              onChange={(e) => setThreadInput(e.target.value)}
              className="flex-1 px-3 py-2 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-xs focus:outline-none focus:border-[#ff9f1c]"
            />
            <button type="submit" className="px-3 bg-[#ff9f1c] hover:bg-[#ffa834] rounded-lg text-[#0b0f19] transition-all flex items-center justify-center">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* 4. AI SUMMARIZATION FLOATING SHEET */}
      {aiSummary && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="w-full max-w-lg bg-[#131926] border border-[#1e293b] rounded-2xl p-6 shadow-2xl animate-fade-in text-left">
            <div className="flex items-center justify-between border-b border-[#1e293b] pb-3 mb-4">
              <h3 className="font-outfit font-bold text-xl flex items-center gap-2 text-[#ff9f1c]">
                <Sparkles className="w-5 h-5" /> DHEERA AI Chat Summary
              </h3>
              <button onClick={() => setAiSummary('')} className="text-[#94a3b8] hover:text-[#f8fafc]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#0b0f19] border border-[#1e293b] p-4 rounded-xl text-sm leading-relaxed text-[#94a3b8] space-y-2 whitespace-pre-line">
              {aiSummary}
            </div>

            <button
              onClick={() => setAiSummary('')}
              className="mt-6 w-full py-2.5 text-xs font-semibold text-[#0b0f19] bg-[#ff9f1c] rounded-lg hover:bg-[#ffa834] transition-all flex items-center justify-center gap-1"
            >
              <Check className="w-4 h-4" /> Got it, close
            </button>
          </div>
        </div>
      )}

      {/* 5. AI LOADING LOADER */}
      {aiLoading && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center">
          <div className="p-5 bg-[#131926] border border-[#1e293b] rounded-xl shadow-xl flex items-center gap-3">
            <div className="w-5 h-5 rounded-full border-2 border-t-2 border-[#ff9f1c] border-t-transparent animate-spin" />
            <span className="text-xs font-semibold text-[#94a3b8]">Analyzing channel discussions...</span>
          </div>
        </div>
      )}

    </div>
  );
}
