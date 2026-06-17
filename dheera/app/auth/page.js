// DHEERA Authentication Page
// File: dheera/app/auth/page.js

"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { GraduationCap, Mail, Lock, User, ArrowRight } from 'lucide-react';
import { db } from '../../lib/db';
import { mockDb } from '../../lib/mockDb';

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (tabParam === 'register') {
      setActiveTab('register');
    } else {
      setActiveTab('login');
    }
  }, [tabParam]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    try {
      if (db.isMock) {
        // Mock Auth Flow
        if (activeTab === 'login') {
          // Find if mock user exists by email prefix
          const allProfiles = mockDb.getProfiles();
          const found = allProfiles.find(p => p.id === email || p.full_name.toLowerCase().includes(email.toLowerCase()));
          if (found) {
            mockDb.setCurrentUser(found);
            router.push('/dashboard');
          } else {
            // Default to Ananya
            mockDb.setCurrentUser(allProfiles[0]);
            router.push('/dashboard');
          }
        } else {
          // Register mock user
          const newId = "user-" + Math.random().toString(36).substr(2, 9);
          const newProfile = {
            id: newId,
            full_name: fullName || "New Student",
            avatar_url: `https://api.dicebear.com/7.x/adventurer/svg?seed=${fullName || "New"}`,
            college_name: "",
            branch: "",
            graduation_year: 2027,
            bio: "Student at DHEERA",
            dhi_credits: 10
          };
          mockDb.getProfiles().push(newProfile);
          mockDb.setCurrentUser(newProfile);
          router.push('/onboarding');
        }
      } else {
        // Real Supabase Auth Flow (assuming credentials match schema)
        // In real app, we use supabaseClient.auth.signInWithPassword or signUp
        // For MVP, we mock successful sync or handle it via client SDK
        setErrorMessage("Connecting to Supabase... Please ensure your keys are configured.");
      }
    } catch (err) {
      setErrorMessage("Authentication failed. Please try guest sign-in.");
    } finally {
      setLoading(false);
    }
  };

  const loginAsGuest = (guestUser) => {
    if (db.isMock) {
      mockDb.setCurrentUser(guestUser);
      router.push('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0f19] px-6 py-12">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[#3f51b5]/15 rounded-full filter blur-[80px] -z-10" />

      <div className="w-full max-w-md bg-[#131926]/80 border border-[#1e293b] rounded-2xl p-8 shadow-xl backdrop-blur-md">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#ff9f1c] to-[#2ec4b6] flex items-center justify-center shadow-lg shadow-[#ff9f1c]/25 mb-4">
            <GraduationCap className="w-6 h-6 text-[#0b0f19] stroke-[2.5]" />
          </div>
          <h2 className="font-outfit font-bold text-3xl">Welcome to DHEERA</h2>
          <p className="text-xs text-[#94a3b8] mt-2 text-center">
            {db.isMock ? "👉 Running in Offline Sandbox Mode (No credentials needed)" : "⚡ Supabase Integration Enabled"}
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-[#1e293b] mb-6">
          <button
            onClick={() => setActiveTab('login')}
            className={`flex-1 pb-3 text-sm font-semibold text-center transition-all ${
              activeTab === 'login'
                ? 'text-[#ff9f1c] border-b-2 border-[#ff9f1c]'
                : 'text-[#94a3b8] hover:text-[#f8fafc]'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setActiveTab('register')}
            className={`flex-1 pb-3 text-sm font-semibold text-center transition-all ${
              activeTab === 'register'
                ? 'text-[#ff9f1c] border-b-2 border-[#ff9f1c]'
                : 'text-[#94a3b8] hover:text-[#f8fafc]'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Dialog */}
        {errorMessage && (
          <div className="p-3 bg-red-900/30 border border-red-500/30 text-red-200 text-xs rounded-lg mb-4 text-center">
            {errorMessage}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleAuth} className="space-y-4">
          {activeTab === 'register' && (
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#94a3b8]">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c] transition-colors"
              />
            </div>
          )}

          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#94a3b8]">
              <Mail className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder={activeTab === 'login' ? "Email or Guest Name (Ananya/Kabir)" : "Student Email"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full pl-10 pr-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c] transition-colors"
            />
          </div>

          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#94a3b8]">
              <Lock className="w-4 h-4" />
            </span>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full pl-10 pr-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c] transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="glow-button w-full py-3 text-sm font-semibold text-[#0b0f19] bg-[#ff9f1c] rounded-lg hover:bg-[#ffa834] transition-all flex items-center justify-center gap-2"
          >
            {loading ? "Authenticating..." : activeTab === 'login' ? "Sign In" : "Register"} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Guest Accounts Quick Selection (Sandbox Only) */}
        {db.isMock && activeTab === 'login' && (
          <div className="mt-8 border-t border-[#1e293b] pt-6">
            <p className="text-xs font-semibold text-[#94a3b8] mb-4 text-center uppercase tracking-wider">
              Quick Guest Sign-In
            </p>
            <div className="grid grid-cols-3 gap-2">
              {mockDb.getProfiles().map((profile) => (
                <button
                  key={profile.id}
                  onClick={() => loginAsGuest(profile)}
                  className="flex flex-col items-center p-2 rounded-lg border border-[#1e293b] bg-[#0b0f19]/40 hover:border-[#ff9f1c]/30 hover:bg-[#0b0f19] transition-all text-center"
                >
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name}
                    className="w-8 h-8 rounded-full mb-1"
                  />
                  <span className="text-[10px] font-medium text-[#f8fafc] truncate w-full">
                    {profile.full_name.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0b0f19] flex items-center justify-center text-sm">Loading...</div>}>
      <AuthContent />
    </Suspense>
  );
}
