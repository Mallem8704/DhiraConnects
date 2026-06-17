// DhiraConnect Auth Page
// File: dhiraconnect-web/app/auth/page.tsx

"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { mockData, User } from '../../lib/mockData';

// Custom inline SVG icons for zero-dependency Lucide alternatives to avoid Turbopack casing issues
const ShieldIcon = () => (
  <svg className="w-6 h-6 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
);

const UserIcon = () => (
  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const LockIcon = () => (
  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
  </svg>
);

const MailIcon = () => (
  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
  </svg>
);

function AuthFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (tab === 'register') {
      setActiveTab('register');
    } else {
      setActiveTab('login');
    }
  }, [tab]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simulated verification delay
    setTimeout(() => {
      setLoading(false);
      
      // Sandbox mode registration
      if (activeTab === 'register') {
        const username = fullName.toLowerCase().replace(/\s+/g, '_');
        const newUser: User = {
          id: 'user-' + Math.random().toString(36).substr(2, 9),
          email,
          username,
          display_name: fullName || 'Guest User',
          avatar_url: `https://api.dicebear.com/7.x/adventurer/svg?seed=${fullName}`,
          bio: 'DhiraConnect Explorer',
          is_verified: false,
          status: 'online'
        };
        mockData.getUsers().push(newUser);
        mockData.setCurrentUser(newUser);
        router.push('/');
      } else {
        // Find existing user by name or email
        const allUsers = mockData.getUsers();
        const found = allUsers.find(
          u => u.email.toLowerCase() === email.toLowerCase() || 
          u.display_name.toLowerCase().includes(email.toLowerCase())
        );

        if (found) {
          mockData.setCurrentUser(found);
          router.push('/');
        } else {
          // If not found, log in as first mock user
          mockData.setCurrentUser(allUsers[0]);
          router.push('/');
        }
      }
    }, 800);
  };

  const handleGuestLogin = (user: User) => {
    mockData.setCurrentUser(user);
    router.push('/');
  };

  return (
    <div className="relative w-full max-w-md bg-[#17212b]/80 border border-[#101921] rounded-2xl p-8 shadow-2xl backdrop-blur-md">
      {/* Brand Icon Header */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#2f94e3] to-[#2481cc] flex items-center justify-center shadow-lg shadow-[#2481cc]/20 mb-3">
          <ShieldIcon />
        </div>
        <h2 className="text-3xl font-outfit font-bold text-white tracking-tight">DhiraConnect</h2>
        <p className="text-xs text-gray-400 mt-2 text-center">
          Connect Without Limits
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#101921] mb-6">
        <button
          onClick={() => setActiveTab('login')}
          className={`flex-1 pb-3 text-sm font-semibold text-center transition-all ${
            activeTab === 'login'
              ? 'text-[#2f94e3] border-b-2 border-[#2f94e3]'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Sign In
        </button>
        <button
          onClick={() => setActiveTab('register')}
          className={`flex-1 pb-3 text-sm font-semibold text-center transition-all ${
            activeTab === 'register'
              ? 'text-[#2f94e3] border-b-2 border-[#2f94e3]'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Create Account
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {activeTab === 'register' && (
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <UserIcon />
            </span>
            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full pl-10 pr-4 py-3 bg-[#0e1621] border border-[#101921] rounded-xl text-sm text-white focus:outline-none focus:border-[#2f94e3] transition-colors"
            />
          </div>
        )}

        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <MailIcon />
          </span>
          <input
            type="text"
            placeholder={activeTab === 'login' ? "Email or username" : "Email Address"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full pl-10 pr-4 py-3 bg-[#0e1621] border border-[#101921] rounded-xl text-sm text-white focus:outline-none focus:border-[#2f94e3] transition-colors"
          />
        </div>

        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <LockIcon />
          </span>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full pl-10 pr-4 py-3 bg-[#0e1621] border border-[#101921] rounded-xl text-sm text-white focus:outline-none focus:border-[#2f94e3] transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-[#2481cc] hover:bg-[#2f94e3] text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 mt-6 shadow-md"
        >
          {loading ? "Please wait..." : activeTab === 'login' ? "Sign In" : "Get Started"}
          <ArrowRightIcon />
        </button>
      </form>

      {/* Guest Users Grid */}
      {activeTab === 'login' && (
        <div className="mt-8 border-t border-[#101921] pt-6">
          <p className="text-xs font-semibold text-gray-400 mb-4 text-center uppercase tracking-widest">
            Sandbox Accounts Quick Entry
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {mockData.getUsers().map((user) => (
              <button
                key={user.id}
                onClick={() => handleGuestLogin(user)}
                className="flex flex-col items-center p-3 rounded-xl border border-[#101921] bg-[#0e1621]/40 hover:border-[#2f94e3]/30 hover:bg-[#0e1621] transition-all text-center group"
              >
                <img
                  src={user.avatar_url}
                  alt={user.display_name}
                  className="w-9 h-9 rounded-full mb-1.5 border border-transparent group-hover:border-[#2f94e3]/50 transition-all"
                />
                <span className="text-[10px] font-semibold text-gray-300 truncate w-full group-hover:text-white">
                  {user.display_name.split(' ')[0]}
                </span>
                <span className="text-[8px] text-gray-500 truncate w-full">
                  @{user.username}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AuthPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0e1621] px-6 relative overflow-hidden select-none">
      {/* Background Animated Blobs */}
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-sky-950/20 rounded-full filter blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-[#2481cc]/10 rounded-full filter blur-[120px] pointer-events-none" />

      <Suspense fallback={<div className="text-white text-sm">Initializing Secure Session...</div>}>
        <AuthFormContent />
      </Suspense>
    </div>
  );
}
