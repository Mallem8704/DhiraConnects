// DHEERA Dashboard Home Feed
// File: dheera/app/dashboard/page.js

"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Sparkles, Award, ArrowUpRight, Heart, ExternalLink, 
  BookOpen, Plus, Flame, Code
} from 'lucide-react';
import { db } from '../../lib/db';
import { mockDb } from '../../lib/mockDb';

export default function DashboardFeed() {
  const [currentUser, setCurrentUser] = useState(null);
  const [projectsList, setProjectsList] = useState([]);
  const [notesCount, setNotesCount] = useState(0);

  useEffect(() => {
    async function loadFeedData() {
      const user = await db.getCurrentUser();
      setCurrentUser(user);

      // Load mock/real projects from all users for home feed exposure
      // Since db.getProjects gets projects for specific id, we retrieve mockDb projects directly for feed exposure
      const allProjects = mockDb.getProjects("6a5bc280-99fa-2cde-6b07-1abd7000a7c1"); // Kabir's projects
      setProjectsList(allProjects);

      const notes = await db.getNotes();
      setNotesCount(notes.length);
    }
    loadFeedData();
  }, []);

  if (!currentUser) return null;

  return (
    <div className="flex-1 p-6 md:p-10 max-w-5xl w-full mx-auto space-y-8 text-left">
      {/* 1. Welcoming Hero */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-r from-[#1e2a78]/25 to-[#131926] p-6 md:p-8 rounded-2xl border border-[#1e293b] relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-[#ff9f1c]/10 rounded-full filter blur-3xl -z-10" />
        
        <div>
          <h2 className="font-outfit font-bold text-3xl md:text-4xl mb-2">
            Hey, {currentUser.full_name.split(' ')[0]}!
          </h2>
          <p className="text-sm text-[#94a3b8] max-w-md leading-relaxed">
            Ready to study and build today? You have <span className="font-bold text-[#ff9f1c]">{currentUser.dhi_credits} Dhi Credits</span> remaining.
          </p>
        </div>

        <div className="flex gap-4">
          <Link href="/dashboard/tutor" className="glow-button px-4 py-2.5 text-xs font-semibold text-[#0b0f19] bg-[#ff9f1c] rounded-xl flex items-center gap-1.5 shadow-md">
            <Sparkles className="w-3.5 h-3.5" /> Ask AI Tutor
          </Link>
          <Link href="/dashboard/notes" className="px-4 py-2.5 text-xs font-semibold text-[#f8fafc] border border-[#1e293b] bg-[#131926]/60 rounded-xl hover:bg-[#131926] transition-all">
            Browse Notes
          </Link>
        </div>
      </div>

      {/* 2. Core Grid Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Columns (Main Feed Content) */}
        <div className="md:col-span-2 space-y-8">
          
          {/* Featured Student Projects */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-outfit font-bold text-xl flex items-center gap-2">
                <Code className="w-5 h-5 text-[#2ec4b6]" /> Student Showcases
              </h3>
              <Link href={`/dashboard/profile/${currentUser.id}`} className="text-xs font-semibold text-[#ff9f1c] hover:underline flex items-center gap-1">
                Post Project <Plus className="w-3.5 h-3.5" />
              </Link>
            </div>

            {projectsList.length === 0 ? (
              <div className="p-8 rounded-xl border border-[#1e293b] bg-[#131926]/40 text-center text-xs text-[#94a3b8]">
                No projects posted yet. Be the first to showcase!
              </div>
            ) : (
              projectsList.map((project) => (
                <div key={project.id} className="bg-[#131926] border border-[#1e293b] rounded-xl p-5 hover:border-[#ff9f1c]/30 transition-all space-y-4">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h4 className="font-outfit font-semibold text-lg text-[#f8fafc]">{project.title}</h4>
                      <p className="text-xs text-[#ff9f1c] mt-0.5">{project.tagline}</p>
                    </div>
                    <div className="flex gap-2">
                      {project.github_url && (
                        <a href={project.github_url} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg border border-[#1e293b] hover:bg-[#0b0f19] text-[#94a3b8] hover:text-[#f8fafc] transition-all" aria-label="GitHub Repository">
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" /><path d="M9 18c-4.51 2-5-2-7-2" /></svg>
                        </a>
                      )}
                      {project.demo_url && (
                        <a href={project.demo_url} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg border border-[#1e293b] hover:bg-[#0b0f19] text-[#94a3b8] hover:text-[#f8fafc] transition-all">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-[#94a3b8] leading-relaxed">{project.description}</p>

                  {/* Media Preview Aspect Container */}
                  {project.media_urls && project.media_urls.length > 0 && (
                    <div className="w-full h-48 rounded-lg overflow-hidden relative border border-[#1e293b]">
                      <img src={project.media_urls[0]} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}

                  {/* Badges */}
                  <div className="flex flex-wrap gap-1.5">
                    {project.tech_stack.map((tech) => (
                      <span key={tech} className="px-2 py-0.5 rounded bg-[#1e2a78]/25 text-[10px] font-semibold text-[#94a3b8] border border-[#1e2a78]/40">
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-4 pt-3 border-t border-[#1e293b] text-xs text-[#94a3b8]">
                    <button className="flex items-center gap-1.5 hover:text-red-400 transition-colors">
                      <Heart className="w-4 h-4" /> 42 Likes
                    </button>
                    <Link href={`/dashboard/profile/6a5bc280-99fa-2cde-6b07-1abd7000a7c1`} className="flex items-center gap-1 hover:text-[#ff9f1c] ml-auto">
                      View Dev Profile <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column (Side Panels) */}
        <div className="space-y-8">
          {/* Active Campus Events */}
          <div className="bg-[#131926] border border-[#1e293b] rounded-xl p-5 space-y-4">
            <h3 className="font-outfit font-semibold text-base flex items-center gap-2 text-[#ff9f1c]">
              <Award className="w-4 h-4" /> Active Campus Mocks
            </h3>
            <div className="space-y-3">
              <div className="p-3 bg-[#0b0f19]/60 border border-[#1e293b] rounded-lg text-left">
                <span className="text-[10px] font-bold text-[#2ec4b6] uppercase tracking-wider block mb-1">MOCK CODING TEST</span>
                <h4 className="text-sm font-semibold mb-1">Data Structures & Algorithms</h4>
                <p className="text-xs text-[#94a3b8]">Register to win +50 Dhi Credits.</p>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-[#1e293b]">
                  <span className="text-[10px] text-[#94a3b8]">Starts in 2 hours</span>
                  <button className="px-2.5 py-1 text-[10px] font-bold text-[#0b0f19] bg-[#ff9f1c] rounded hover:bg-[#ffa834] transition-all">
                    Register
                  </button>
                </div>
              </div>

              <div className="p-3 bg-[#0b0f19]/60 border border-[#1e293b] rounded-lg text-left">
                <span className="text-[10px] font-bold text-[#ff9f1c] uppercase tracking-wider block mb-1">UX CRITIQUE SPRINT</span>
                <h4 className="text-sm font-semibold mb-1">Landing Page Design Review</h4>
                <p className="text-xs text-[#94a3b8]">Host: Rahul Sharma (Moderator)</p>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-[#1e293b]">
                  <span className="text-[10px] text-[#94a3b8]">June 18, 5:00 PM</span>
                  <button className="px-2.5 py-1 text-[10px] font-bold text-[#f8fafc] border border-[#1e293b] bg-[#131926] rounded hover:bg-[#131926]/50 transition-all">
                    Join Call
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Library Info */}
          <div className="bg-gradient-to-br from-[#1e2a78]/15 to-[#131926] border border-[#1e293b] rounded-xl p-5 space-y-3">
            <h3 className="font-outfit font-semibold text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#2ec4b6]" /> Shared Library
            </h3>
            <p className="text-xs text-[#94a3b8] leading-relaxed">
              We currently have <span className="font-bold text-[#f8fafc]">{notesCount}</span> verified notes in our library shared by your seniors.
            </p>
            <Link href="/dashboard/notes" className="glow-button w-full py-2 text-xs font-semibold text-[#0b0f19] bg-[#2ec4b6] rounded-lg hover:bg-[#34dbcb] transition-all flex items-center justify-center gap-1">
              Search Library <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
