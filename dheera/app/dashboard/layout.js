// DHEERA Dashboard Main Layout
// File: dheera/app/dashboard/layout.js

"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  GraduationCap, Home, Users, BookOpen, MessageSquareCode, 
  User, LogOut, Bell, Search, X, Check
} from 'lucide-react';
import { db } from '../../lib/db';

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const [currentUser, setCurrentUser] = useState(null);
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function loadUserSession() {
      const user = await db.getCurrentUser();
      if (!user) {
        router.push('/auth');
      } else {
        setCurrentUser(user);
        // Load notifications
        const notifs = await db.getNotifications();
        setNotifications(notifs);
      }
    }
    loadUserSession();
  }, [pathname]);

  const handleSignOut = () => {
    if (db.isMock) {
      router.push('/');
    }
  };

  const handleMarkAsRead = async () => {
    await db.markNotificationsAsRead();
    const updated = await db.getNotifications();
    setNotifications(updated);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center text-sm text-[#94a3b8]">
        Verifying secure connection...
      </div>
    );
  }

  const navLinks = [
    { name: "Home Feed", href: "/dashboard", icon: Home },
    { name: "Communities", href: "/dashboard/campus", icon: Users },
    { name: "Notes Library", href: "/dashboard/notes", icon: BookOpen },
    { name: "AI Study Tutor", href: "/dashboard/tutor", icon: MessageSquareCode },
    { name: "My Profile", href: `/dashboard/profile/${currentUser.id}`, icon: User }
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#0b0f19] text-[#f8fafc]">
      {/* 1. TOP HEADER (Mobile Only) */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 bg-[#131926] border-b border-[#1e293b] sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-gradient-to-tr from-[#ff9f1c] to-[#2ec4b6] flex items-center justify-center">
            <GraduationCap className="w-4 h-4 text-[#0b0f19] stroke-[2.5]" />
          </div>
          <span className="font-outfit font-bold text-lg">DHEERA</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setShowNotifDrawer(true)} className="relative text-[#94a3b8] hover:text-[#f8fafc]">
            <Bell className="w-5 h-5" />
            {notifications.some(n => !n.is_read) && (
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-[#ff9f1c] rounded-full border-2 border-[#131926]" />
            )}
          </button>
          <img src={currentUser.avatar_url} alt="Profile" className="w-7 h-7 rounded-full border border-[#1e293b]" />
        </div>
      </header>

      {/* 2. SIDEBAR NAVIGATION (Desktop Only) */}
      <aside className="hidden md:flex flex-col w-64 bg-[#131926] border-r border-[#1e293b] p-6 sticky top-0 h-screen z-30">
        {/* Brand */}
        <div className="flex items-center gap-3 mb-10">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#ff9f1c] to-[#2ec4b6] flex items-center justify-center shadow-lg shadow-[#ff9f1c]/15">
            <GraduationCap className="w-4 h-4 text-[#0b0f19] stroke-[2.5]" />
          </div>
          <span className="font-outfit font-bold text-xl tracking-tight">DHEERA</span>
        </div>

        {/* User Card */}
        <div className="flex items-center gap-3 p-3 bg-[#0b0f19]/40 border border-[#1e293b] rounded-xl mb-8">
          <img src={currentUser.avatar_url} alt="Avatar" className="w-10 h-10 rounded-full border border-[#1e293b]" />
          <div className="truncate">
            <h4 className="text-sm font-semibold text-[#f8fafc] truncate">{currentUser.full_name}</h4>
            <span className="text-[10px] text-[#94a3b8] truncate block">{currentUser.college_name || "Guest Account"}</span>
          </div>
        </div>

        {/* Links */}
        <nav className="flex-1 space-y-1.5">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                  isActive
                    ? 'bg-[#1e2a78]/40 border-l-4 border-[#ff9f1c] text-[#f8fafc]'
                    : 'text-[#94a3b8] hover:text-[#f8fafc] hover:bg-[#0b0f19]/20'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#ff9f1c]' : ''}`} />
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="border-t border-[#1e293b] pt-6 space-y-2">
          <button 
            onClick={() => setShowNotifDrawer(true)}
            className="flex items-center justify-between w-full px-4 py-2.5 text-sm font-medium text-[#94a3b8] hover:text-[#f8fafc] rounded-xl hover:bg-[#0b0f19]/20"
          >
            <span className="flex items-center gap-3"><Bell className="w-4 h-4" /> Notifications</span>
            {notifications.some(n => !n.is_read) && (
              <span className="w-2 h-2 rounded-full bg-[#ff9f1c]" />
            )}
          </button>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full px-4 py-2.5 text-sm font-medium text-red-400 hover:text-red-300 rounded-xl hover:bg-red-950/20"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* 3. MAIN WORKSPACE */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen relative pb-20 md:pb-0">
        {children}
      </main>

      {/* 4. BOTTOM NAVIGATION BAR (Mobile Only) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#131926] border-t border-[#1e293b] flex items-center justify-around z-40 px-4">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex flex-col items-center justify-center flex-1 h-full text-[10px] font-medium transition-all ${
                isActive ? 'text-[#ff9f1c]' : 'text-[#94a3b8]'
              }`}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span>{link.name.split(' ')[0]}</span>
            </Link>
          );
        })}
      </nav>

      {/* 5. NOTIFICATION DRAWER (Slide-out Overlay) */}
      {showNotifDrawer && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-end">
          <div className="w-full max-w-sm h-full bg-[#131926] border-l border-[#1e293b] flex flex-col p-6 shadow-2xl animate-slide-in">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#1e293b] pb-4 mb-4">
              <h3 className="font-outfit font-bold text-xl flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#ff9f1c]" /> Notifications
              </h3>
              <button onClick={() => setShowNotifDrawer(false)} className="text-[#94a3b8] hover:text-[#f8fafc]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-center text-[#94a3b8]">
                  <Bell className="w-8 h-8 stroke-[1.5] mb-2" />
                  <p className="text-xs">No notifications yet</p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    className={`p-3 rounded-lg border text-left transition-all ${
                      notif.is_read 
                        ? 'bg-[#0b0f19]/30 border-[#1e293b] text-[#94a3b8]' 
                        : 'bg-[#1e2a78]/10 border-[#1e2a78]/30 text-[#f8fafc]'
                    }`}
                  >
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#ff9f1c] mb-1">
                      {notif.title}
                    </h4>
                    <p className="text-sm leading-relaxed">{notif.body}</p>
                    <span className="text-[10px] text-[#94a3b8] mt-2 block">
                      {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Actions */}
            {notifications.some(n => !n.is_read) && (
              <button
                onClick={handleMarkAsRead}
                className="mt-4 w-full py-2.5 text-xs font-semibold text-[#0b0f19] bg-[#ff9f1c] rounded-lg hover:bg-[#ffa834] transition-all flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Mark All as Read
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
