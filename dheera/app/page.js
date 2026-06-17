// DHEERA Landing Page
// File: dheera/app/page.js

import Link from 'next/link';
import { ArrowRight, BookOpen, Compass, Code, GraduationCap, Shield } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f19] text-[#f8fafc] overflow-hidden">
      {/* 1. Header Navigation */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-[#1e293b] relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-[#ff9f1c] to-[#2ec4b6] flex items-center justify-center shadow-lg shadow-[#ff9f1c]/25">
            <GraduationCap className="w-5 h-5 text-[#0b0f19] stroke-[2.5]" />
          </div>
          <span className="font-outfit font-bold text-2xl tracking-tight">DHEERA</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/auth" className="text-sm font-medium hover:text-[#ff9f1c] transition-colors">
            Sign In
          </Link>
          <Link href="/auth?tab=register" className="glow-button px-4 py-2 text-sm font-semibold text-[#0b0f19] bg-[#ff9f1c] rounded-lg shadow-md hover:bg-[#ffa834] transition-all">
            Join Campus
          </Link>
        </div>
      </header>

      {/* 2. Hero Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-20 md:py-32 flex flex-col items-center text-center relative z-10">
        {/* Glowing Background Blob */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-r from-[#1e2a78]/30 to-[#2ec4b6]/25 rounded-full filter blur-[100px] -z-10" />

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#1e293b] bg-[#131926]/60 text-xs font-semibold text-[#94a3b8] mb-8 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-[#ff9f1c] animate-pulse" />
          India's First Structured Skill-Based Knowledge Network
        </div>

        <h1 className="font-outfit font-bold text-5xl md:text-7xl leading-[1.1] tracking-tight max-w-4xl mb-6">
          India's <span className="gradient-text">Digital Campus</span> is Now Open.
        </h1>

        <p className="font-sans text-lg md:text-xl text-[#94a3b8] max-w-2xl mb-12 leading-relaxed">
          Escape the isolation of the exam hall. DHEERA is a platform where students learn, connect, collaborate, find opportunities, build projects, and grow together.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 mb-16">
          <Link href="/auth?tab=register" className="glow-button w-full sm:w-auto px-8 py-4 text-base font-semibold text-[#0b0f19] bg-[#ff9f1c] rounded-xl flex items-center justify-center gap-2 hover:bg-[#ffa834] transition-all">
            Get Started For Free <ArrowRight className="w-5 h-5" />
          </Link>
          <Link href="/auth" className="w-full sm:w-auto px-8 py-4 text-base font-semibold text-[#f8fafc] border border-[#1e293b] bg-[#131926]/40 rounded-xl hover:bg-[#131926]/80 transition-all">
            Enter Campus
          </Link>
        </div>

        {/* 3. Features Pillars */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full text-left mt-12">
          {/* Card 1: Peer Guilds */}
          <div className="p-8 rounded-2xl border border-[#1e293b] bg-[#131926]/40 hover:border-[#ff9f1c]/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-[#ff9f1c]/10 flex items-center justify-center text-[#ff9f1c] mb-6 group-hover:scale-110 transition-transform">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="font-outfit font-semibold text-xl mb-3">Structured Guilds</h3>
            <p className="text-[#94a3b8] text-sm leading-relaxed">
              Find study partners, create cross-college development teams, and join topic channels focused on code, design, finance, or exams.
            </p>
          </div>

          {/* Card 2: Proof of Work */}
          <div className="p-8 rounded-2xl border border-[#1e293b] bg-[#131926]/40 hover:border-[#ff9f1c]/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-[#2ec4b6]/10 flex items-center justify-center text-[#2ec4b6] mb-6 group-hover:scale-110 transition-transform">
              <Code className="w-6 h-6" />
            </div>
            <h3 className="font-outfit font-semibold text-xl mb-3">Proof-of-Work Portfolios</h3>
            <p className="text-[#94a3b8] text-sm leading-relaxed">
              Ditch text resumes. Showcase real projects, notes uploaded, and hackathon wins in a clean, visual portfolio card that recruiters trust.
            </p>
          </div>

          {/* Card 3: AI Study Companion */}
          <div className="p-8 rounded-2xl border border-[#1e293b] bg-[#131926]/40 hover:border-[#ff9f1c]/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-[#3f51b5]/10 flex items-center justify-center text-[#3f51b5] mb-6 group-hover:scale-110 transition-transform">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="font-outfit font-semibold text-xl mb-3">24/7 AI Study Tutor</h3>
            <p className="text-[#94a3b8] text-sm leading-relaxed">
              Ask DHEERA AI to summarize long channel threads, explain complex equations, or write code templates inside your collaborative workspace.
            </p>
          </div>
        </section>
      </main>

      {/* 4. Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-10 border-t border-[#1e293b] flex flex-col md:flex-row items-center justify-between text-xs text-[#94a3b8] mt-20 relative z-10">
        <p>© 2026 DHEERA Technologies. Built for India's student generation.</p>
        <div className="flex gap-6 mt-4 md:mt-0">
          <span className="hover:text-[#f8fafc] cursor-pointer">Sanskrit Roots: Dhira (धीर)</span>
          <span className="hover:text-[#f8fafc] cursor-pointer">Privacy</span>
          <span className="hover:text-[#f8fafc] cursor-pointer">Terms of Service</span>
        </div>
      </footer>
    </div>
  );
}
