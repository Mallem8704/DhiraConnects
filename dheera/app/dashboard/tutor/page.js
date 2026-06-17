// DHEERA AI Tutor Chat Screen
// File: dheera/app/dashboard/tutor/page.js

"use client";

import { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, Send, GraduationCap, ArrowRight, RotateCcw, 
  HelpCircle, Lightbulb, Compass, Code
} from 'lucide-react';
import { db } from '../../../lib/db';

export default function AITutor() {
  const chatEndRef = useRef(null);

  const [currentUser, setCurrentUser] = useState(null);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I am DHEERA, your digital campus AI Tutor. Ask me any conceptual questions, request review on project specs, or get career guidance. What are we studying today?"
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadUser() {
      const user = await db.getCurrentUser();
      setCurrentUser(user);
    }
    loadUser();
  }, []);

  const scrollToBottom = () => {
    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSendPrompt = async (promptText) => {
    const text = promptText || inputVal;
    if (!text.trim() || loading) return;

    if (!promptText) setInputVal('');
    setLoading(true);

    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    scrollToBottom();

    try {
      // Connect to our Next.js backend API calling Gemini
      const response = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: text })
      });

      if (!response.ok) throw new Error("API Failure");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let aiText = '';

      // Initialize empty AI bubble
      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        const chunk = decoder.decode(value, { stream: true });
        aiText += chunk;
        
        // Update the last bubble in-progress
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: 'assistant', content: aiText };
          return updated;
        });
        scrollToBottom();
      }
    } catch (err) {
      // Fallback response if API key is not configured yet
      const fallbackMsg = "It looks like the Gemini API Key is not set up in your environment yet. Please add `GEMINI_API_KEY` to your `.env.local` file to unlock live streaming. Here is a simulated helper output: \n\n**Backpropagation Overview:**\nBackpropagation is the core mathematical algorithm used to train neural networks by computing gradients of the loss function with respect to weights, applying the mathematical **Chain Rule** sequentially backwards from output nodes to inputs.";
      
      setMessages(prev => [...prev, { role: 'assistant', content: fallbackMsg }]);
      scrollToBottom();
    } finally {
      setLoading(false);
    }
  };

  const resetSession = () => {
    setMessages([
      {
        role: 'assistant',
        content: "Session reset. Ask me anything about engineering, computer science, or product design!"
      }
    ]);
  };

  const promptChips = [
    { title: "Explain Backprop Simply", icon: Lightbulb, prompt: "Explain backpropagation matrix derivatives in simple terms for a beginner." },
    { title: "Review my Project Tech Stack", icon: Code, prompt: "I am building an IoT dashboard called SolarGuard AI using Flutter and Python. Recommend two features I should add to make it stand out to recruiters." },
    { title: "Career Path for Product Management", icon: Compass, prompt: "What skills should a B.Com student focus on to land a Product Management role in India?" }
  ];

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden text-left bg-[#0b0f19]/50">
      
      {/* 1. Top Panel */}
      <div className="px-6 py-4 border-b border-[#1e293b] flex items-center justify-between bg-[#131926]/20 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#ff9f1c]/10 flex items-center justify-center text-[#ff9f1c]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-outfit font-bold text-lg text-[#f8fafc]">DHEERA AI Study Companion</h3>
            <p className="text-[10px] text-[#94a3b8] mt-0.5">Contextual learning assistant powered by Gemini 1.5 Flash.</p>
          </div>
        </div>
        
        <button 
          onClick={resetSession}
          className="p-2 border border-[#1e293b] rounded-lg text-[#94a3b8] hover:text-[#f8fafc] hover:bg-[#131926] transition-all"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Message History scroll area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, index) => {
          const isAI = msg.role === 'assistant';
          return (
            <div key={index} className="flex items-start gap-4 max-w-3xl">
              {isAI ? (
                <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-[#ff9f1c] to-[#2ec4b6] flex items-center justify-center text-[#0b0f19] flex-shrink-0">
                  <GraduationCap className="w-5 h-5 stroke-[2.5]" />
                </div>
              ) : (
                <img src={currentUser?.avatar_url} alt="Profile" className="w-9 h-9 rounded-full border border-[#1e293b] flex-shrink-0" />
              )}
              
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-semibold text-[#ff9f1c] mb-1">
                  {isAI ? "DHEERA AI Companion" : currentUser?.full_name}
                </h4>
                
                <div className={`p-4 text-sm leading-relaxed rounded-xl inline-block whitespace-pre-wrap ${
                  isAI 
                    ? 'bg-[#131926]/80 border border-[#1e293b] text-[#f8fafc]' 
                    : 'bg-[#1e2a78]/20 border border-[#1e2a78]/40 text-[#f8fafc]'
                }`}>
                  {msg.content}
                </div>
              </div>
            </div>
          );
        })}
        
        {loading && (
          <div className="flex items-center gap-3 max-w-3xl">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-[#ff9f1c] to-[#2ec4b6] flex items-center justify-center text-[#0b0f19] flex-shrink-0">
              <GraduationCap className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="p-3 bg-[#131926]/40 border border-[#1e293b] rounded-xl flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-t-2 border-[#ff9f1c] border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-[#94a3b8]">AI is thinking...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* 3. Bottom Prompt Panel */}
      <div className="p-6 border-t border-[#1e293b] bg-[#131926]/40 space-y-4 flex-shrink-0">
        
        {/* Suggestion Chips */}
        {messages.length === 1 && (
          <div className="space-y-2">
            <p className="text-[10px] font-semibold text-[#94a3b8] uppercase tracking-wider">Suggested study questions</p>
            <div className="flex flex-col gap-2">
              {promptChips.map((chip, idx) => {
                const Icon = chip.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSendPrompt(chip.prompt)}
                    className="flex items-center gap-3 p-3 text-xs font-semibold text-[#94a3b8] border border-[#1e293b] bg-[#0b0f19]/30 rounded-xl hover:border-[#ff9f1c]/30 hover:bg-[#0b0f19] text-left transition-all"
                  >
                    <Icon className="w-4 h-4 text-[#ff9f1c]" />
                    <span>{chip.title}</span>
                    <ArrowRight className="w-4 h-4 ml-auto text-[#1e293b] group-hover:text-[#ff9f1c]" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Input box */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSendPrompt();
          }} 
          className="flex gap-3"
        >
          <input
            type="text"
            placeholder="Type your study prompt..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            disabled={loading}
            className="flex-1 px-4 py-3.5 bg-[#0b0f19] border border-[#1e293b] rounded-xl text-sm focus:outline-none focus:border-[#ff9f1c]"
          />
          <button type="submit" className="px-5 bg-[#ff9f1c] hover:bg-[#ffa834] rounded-xl text-[#0b0f19] transition-all flex items-center justify-center">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
}
