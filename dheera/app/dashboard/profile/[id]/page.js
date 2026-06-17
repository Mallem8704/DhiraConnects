// DHEERA Student Profile & Portfolio Showcase
// File: dheera/app/dashboard/profile/[id]/page.js

"use client";

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User, Award, Plus, ExternalLink, ShieldAlert,
  Landmark, BookOpen, Calendar, AlignLeft, Sparkles, X, Heart
} from 'lucide-react';
import { db } from '../../../../lib/db';

export default function StudentProfile({ params }) {
  // Use React.use() to unwrap dynamic route params in Next.js 15+
  const resolvedParams = use(params);
  const profileId = resolvedParams.id;
  
  const router = useRouter();

  const [currentUser, setCurrentUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [isOwnProfile, setIsOwnProfile] = useState(false);

  // Add Project Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [projTitle, setProjTitle] = useState('');
  const [projTagline, setProjTagline] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projGithub, setProjGithub] = useState('');
  const [projDemo, setProjDemo] = useState('');
  const [projTech, setProjTech] = useState('');
  const [uploadLoading, setUploadLoading] = useState(false);

  useEffect(() => {
    async function loadProfileData() {
      const loggedUser = await db.getCurrentUser();
      setCurrentUser(loggedUser);

      const targetProfile = await db.getProfile(profileId);
      if (!targetProfile) {
        router.push('/dashboard');
        return;
      }
      setProfile(targetProfile);
      setIsOwnProfile(loggedUser ? loggedUser.id === targetProfile.id : false);

      const projs = await db.getProjects(profileId);
      setProjects(projs);
    }
    loadProfileData();
  }, [profileId, showAddModal]);

  const handleAddProject = async (e) => {
    e.preventDefault();
    if (!projTitle.trim() || !projDesc.trim()) return;
    setUploadLoading(true);

    const techArray = projTech.split(',').map(t => t.trim()).filter(t => t !== '');
    
    // Select placeholder project image
    const mediaUrl = `https://images.unsplash.com/photo-${Math.random() > 0.5 ? '1509391366360-2e959784a276' : '1517694712202-14dd9538aa97'}?w=400`;

    const payload = {
      title: projTitle,
      tagline: projTagline,
      description: projDesc,
      github_url: projGithub || null,
      demo_url: projDemo || null,
      tech_stack: techArray,
      media_urls: [mediaUrl]
    };

    const newP = await db.addProject(payload);
    setUploadLoading(false);
    if (newP) {
      setShowAddModal(false);
      setProjTitle('');
      setProjTagline('');
      setProjDesc('');
      setProjGithub('');
      setProjDemo('');
      setProjTech('');
    }
  };

  if (!profile) return null;

  return (
    <div className="flex-1 p-6 md:p-10 max-w-4xl w-full mx-auto space-y-8 text-left relative">
      
      {/* 1. Profile Header Card */}
      <div className="bg-[#131926] border border-[#1e293b] rounded-2xl p-6 md:p-8 flex flex-col md:flex-row gap-6 items-start md:items-center relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#ff9f1c]/5 rounded-full filter blur-2xl -z-10" />

        <img src={profile.avatar_url} alt={profile.full_name} className="w-24 h-24 rounded-full border-2 border-[#ff9f1c]/40 object-cover flex-shrink-0" />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="font-outfit font-bold text-3xl text-[#f8fafc] truncate">
              {profile.full_name}
            </h2>
            <span className="flex items-center gap-1 text-xs font-bold text-[#ff9f1c] bg-[#ff9f1c]/10 border border-[#ff9f1c]/20 px-2.5 py-1 rounded-full">
              <Award className="w-3.5 h-3.5 fill-[#ff9f1c]" /> {profile.dhi_credits} Credits
            </span>
          </div>

          <p className="text-sm text-[#94a3b8] flex flex-wrap gap-x-3 gap-y-1 items-center mb-4 leading-none">
            <span className="flex items-center gap-1"><Landmark className="w-3.5 h-3.5 text-[#2ec4b6]" /> {profile.college_name || "DHEERA Digital Campus"}</span>
            <span>•</span>
            <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5 text-blue-400" /> {profile.branch || "General Studies"}</span>
            <span>•</span>
            <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#ff9f1c]" /> Class of {profile.graduation_year}</span>
          </p>

          <p className="text-sm text-[#94a3b8] italic leading-relaxed border-l-2 border-[#ff9f1c]/40 pl-3">
            "{profile.bio || "This student hasn't written a biography yet."}"
          </p>
        </div>

        {isOwnProfile && (
          <button
            onClick={() => setShowAddModal(true)}
            className="glow-button px-5 py-3 text-sm font-semibold text-[#0b0f19] bg-[#ff9f1c] rounded-xl flex items-center justify-center gap-2 self-start md:self-auto"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" /> Add Showcase
          </button>
        )}
      </div>

      {/* 2. Skill Badges */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-[#94a3b8] uppercase tracking-wider">Skills & Expertise</h3>
        <div className="flex flex-wrap gap-2">
          {profile.branch && (
            <span className="px-3 py-1 rounded-full text-xs font-medium border border-blue-500/20 bg-blue-500/5 text-blue-400">
              {profile.branch.split(' ')[0]}
            </span>
          )}
          <span className="px-3 py-1 rounded-full text-xs font-medium border border-[#ff9f1c]/20 bg-[#ff9f1c]/5 text-[#ff9f1c]">
            Structured Learning
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-medium border border-[#2ec4b6]/20 bg-[#2ec4b6]/5 text-[#2ec4b6]">
            Builder
          </span>
        </div>
      </div>

      {/* 3. Projects Showcase Section */}
      <div className="space-y-6">
        <h3 className="font-outfit font-bold text-2xl flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-[#2ec4b6]" /> Proof-of-Work Showcase
        </h3>

        {projects.length === 0 ? (
          <div className="p-12 rounded-2xl border border-[#1e293b] bg-[#131926]/40 text-center text-[#94a3b8]">
            <Award className="w-12 h-12 stroke-[1.5] mx-auto mb-3 text-[#1e293b]" />
            <h4 className="font-semibold text-base mb-1">Showcase is empty</h4>
            <p className="text-xs">
              {isOwnProfile ? "Click 'Add Showcase' above to add your first project portfolio." : "This student hasn't linked any projects yet."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((proj) => (
              <div 
                key={proj.id} 
                className="bg-[#131926] border border-[#1e293b] rounded-xl overflow-hidden hover:border-[#ff9f1c]/40 transition-all flex flex-col justify-between"
              >
                {/* Image Aspect Box */}
                {proj.media_urls && proj.media_urls.length > 0 && (
                  <div className="w-full h-44 overflow-hidden border-b border-[#1e293b]">
                    <img src={proj.media_urls[0]} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-4 mb-2">
                      <div>
                        <h4 className="font-outfit font-semibold text-lg text-[#f8fafc] leading-tight">
                          {proj.title}
                        </h4>
                        <p className="text-xs text-[#ff9f1c] mt-0.5">{proj.tagline}</p>
                      </div>
                      <div className="flex gap-2">
                        {proj.github_url && (
                          <a href={proj.github_url} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg border border-[#1e293b] hover:bg-[#0b0f19] text-[#94a3b8] hover:text-[#f8fafc] transition-all" aria-label="GitHub Repository">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" /><path d="M9 18c-4.51 2-5-2-7-2" /></svg>
                          </a>
                        )}
                        {proj.demo_url && (
                          <a href={proj.demo_url} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg border border-[#1e293b] hover:bg-[#0b0f19] text-[#94a3b8] hover:text-[#f8fafc] transition-all">
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-[#94a3b8] leading-relaxed mb-4 line-clamp-3">
                      {proj.description}
                    </p>
                  </div>

                  {/* Badges & Actions */}
                  <div className="flex flex-wrap gap-1 mt-auto pt-4 border-t border-[#1e293b]">
                    {proj.tech_stack.map(tech => (
                      <span key={tech} className="px-2 py-0.5 rounded bg-[#0b0f19] border border-[#1e293b] text-[9px] text-[#94a3b8]">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. ADD PROJECT MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-[#131926] border border-[#1e293b] rounded-2xl p-6 shadow-2xl animate-fade-in text-left">
            <h3 className="font-outfit font-bold text-2xl mb-4">Add Project to Showcase</h3>
            <form onSubmit={handleAddProject} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Project Title</label>
                <input
                  type="text"
                  placeholder="e.g. SolarGuard AI"
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Tagline</label>
                <input
                  type="text"
                  placeholder="e.g. IoT solar panel tracking system"
                  value={projTagline}
                  onChange={(e) => setProjTagline(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Description</label>
                <textarea
                  placeholder="Describe your project, features, and key challenges solved..."
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  required
                  rows="3"
                  className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">GitHub URL</label>
                  <input
                    type="url"
                    placeholder="https://github.com/..."
                    value={projGithub}
                    onChange={(e) => setProjGithub(e.target.value)}
                    className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Live Demo URL</label>
                  <input
                    type="url"
                    placeholder="https://project-demo.in"
                    value={projDemo}
                    onChange={(e) => setProjDemo(e.target.value)}
                    className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Technologies Used (comma-separated)</label>
                <input
                  type="text"
                  placeholder="Flutter, Python, GCP"
                  value={projTech}
                  onChange={(e) => setProjTech(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-[#1e293b]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 text-xs font-semibold text-[#f8fafc] border border-[#1e293b] rounded-lg hover:bg-[#131926] transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadLoading}
                  className="flex-1 py-2.5 text-xs font-semibold text-[#0b0f19] bg-[#ff9f1c] rounded-lg hover:bg-[#ffa834] transition-all"
                >
                  {uploadLoading ? "Uploading..." : "Publish Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
