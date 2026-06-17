// DHEERA Onboarding Page
// File: dheera/app/onboarding/page.js

"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GraduationCap, Landmark, BookOpen, Calendar, AlignLeft, Sparkles } from 'lucide-react';
import { db } from '../../lib/db';

export default function OnboardingPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(null);

  const [collegeName, setCollegeName] = useState('');
  const [branch, setBranch] = useState('');
  const [gradYear, setGradYear] = useState(2027);
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(false);

  const availableSkills = [
    "Python", "JavaScript", "React.js", "Node.js", "Figma", 
    "UI/UX Design", "Machine Learning", "FastAPI", "Data Analysis", "Golang"
  ];

  useEffect(() => {
    async function loadUser() {
      const user = await db.getCurrentUser();
      if (!user) {
        router.push('/auth');
      } else {
        setCurrentUser(user);
        setCollegeName(user.college_name || '');
        setBranch(user.branch || '');
        setGradYear(user.graduation_year || 2027);
        setBio(user.bio || '');
      }
    }
    loadUser();
  }, []);

  const handleToggleSkill = (skill) => {
    if (skills.includes(skill)) {
      setSkills(skills.filter(s => s !== skill));
    } else {
      setSkills([...skills, skill]);
    }
  };

  const handleCompleteOnboarding = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    setLoading(true);

    const updates = {
      college_name: collegeName,
      branch: branch,
      graduation_year: parseInt(gradYear),
      bio: bio,
      // Skills can be stored directly inside the profile bio or handled via tags
    };

    const success = await db.updateProfile(currentUser.id, updates);
    setLoading(false);
    if (success) {
      router.push('/dashboard');
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center text-sm text-[#94a3b8]">
        Verifying session...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0f19] px-6 py-12">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#2ec4b6]/10 rounded-full filter blur-[100px] -z-10" />

      <div className="w-full max-w-xl bg-[#131926]/80 border border-[#1e293b] rounded-2xl p-8 shadow-xl backdrop-blur-md">
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#ff9f1c] to-[#2ec4b6] flex items-center justify-center shadow-lg shadow-[#ff9f1c]/25 mb-4">
            <GraduationCap className="w-6 h-6 text-[#0b0f19] stroke-[2.5]" />
          </div>
          <h2 className="font-outfit font-bold text-3xl">Set Up Your Profile</h2>
          <p className="text-sm text-[#94a3b8] mt-2">
            Welcome, {currentUser.full_name}! Let’s link you to your digital campus ecosystem.
          </p>
        </div>

        <form onSubmit={handleCompleteOnboarding} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* College Input */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#94a3b8] flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5" /> COLLEGE NAME
              </label>
              <input
                type="text"
                placeholder="e.g., SJC Institute of Technology"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                required
                className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
              />
            </div>

            {/* Branch Input */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#94a3b8] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> MAJOR / BRANCH
              </label>
              <input
                type="text"
                placeholder="e.g., Computer Science"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                required
                className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Grad Year */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#94a3b8] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> GRADUATION YEAR
              </label>
              <input
                type="number"
                placeholder="2027"
                value={gradYear}
                onChange={(e) => setGradYear(e.target.value)}
                required
                className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
              />
            </div>

            {/* Bio Input */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#94a3b8] flex items-center gap-1.5">
                <AlignLeft className="w-3.5 h-3.5" /> SHORT BIO
              </label>
              <input
                type="text"
                placeholder="e.g., Full stack builder. UI enthusiast."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                required
                className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
              />
            </div>
          </div>

          {/* Skills Selector */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-[#94a3b8] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> SKILLS & INTERESTS
            </label>
            <div className="flex flex-wrap gap-2">
              {availableSkills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => handleToggleSkill(skill)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    skills.includes(skill)
                      ? 'border-[#ff9f1c] bg-[#ff9f1c]/10 text-[#ff9f1c]'
                      : 'border-[#1e293b] bg-[#0b0f19] text-[#94a3b8] hover:border-[#94a3b8]/40'
                  }`}
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="glow-button w-full py-3.5 text-sm font-semibold text-[#0b0f19] bg-[#ff9f1c] rounded-lg hover:bg-[#ffa834] transition-all"
          >
            {loading ? "Saving Profile..." : "Complete Setup & Enter Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}
