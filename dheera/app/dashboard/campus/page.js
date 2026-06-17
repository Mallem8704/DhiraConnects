// DHEERA Campus Directory Page
// File: dheera/app/dashboard/campus/page.js

"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Users, Search, Plus, Lock, Globe, MessageSquare, 
  ArrowRight, ShieldAlert, CheckCircle2
} from 'lucide-react';
import { db } from '../../../lib/db';

export default function CampusDirectory() {
  const [currentUser, setCurrentUser] = useState(null);
  const [communities, setCommunities] = useState([]);
  const [joinedIds, setJoinedIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Create Community Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCommName, setNewCommName] = useState('');
  const [newCommDesc, setNewCommDesc] = useState('');
  const [newCommPrivate, setNewCommPrivate] = useState(false);

  // Join Request Modal state
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [selectedComm, setSelectedComm] = useState(null);
  const [joinReason, setJoinReason] = useState('');
  const [requestSentIds, setRequestSentIds] = useState([]);

  useEffect(() => {
    async function loadCommunities() {
      const user = await db.getCurrentUser();
      setCurrentUser(user);

      const comms = await db.getCommunities();
      setCommunities(comms);

      if (user) {
        // Find which communities the user is a member of
        const joined = [];
        for (const c of comms) {
          const members = await db.getCommunityMembers(c.id);
          if (members.some(m => m.profile_id === user.id)) {
            joined.push(c.id);
          }
        }
        setJoinedIds(joined);
      }
    }
    loadCommunities();
  }, [showCreateModal]);

  const handleCreateCommunity = async (e) => {
    e.preventDefault();
    if (!newCommName.trim()) return;

    const logoUrl = `https://images.unsplash.com/photo-${newCommPrivate ? '1561070791-26c113006238' : '1517694712202-14dd9538aa97'}?w=150`;

    const payload = {
      name: newCommName,
      description: newCommDesc,
      is_private: newCommPrivate,
      logo_url: logoUrl
    };

    const newC = await db.createCommunity(payload);
    if (newC) {
      setShowCreateModal(false);
      setNewCommName('');
      setNewCommDesc('');
      setNewCommPrivate(false);
    }
  };

  const openJoinRequestModal = (comm) => {
    setSelectedComm(comm);
    setJoinReason('');
    setShowJoinModal(true);
  };

  const handleSendJoinRequest = async (e) => {
    e.preventDefault();
    if (!selectedComm || !joinReason.trim()) return;

    const res = await db.requestJoinCommunity(selectedComm.id, joinReason);
    if (res) {
      setRequestSentIds([...requestSentIds, selectedComm.id]);
      setShowJoinModal(false);
      setSelectedComm(null);
    }
  };

  const handleQuickJoinPublic = async (commId) => {
    // For public communities, immediately join the member list
    if (db.isMock && currentUser) {
      const { mockDb } = require('../../../lib/mockDb');
      mockDb.getCommunityMembers(commId).push({
        community_id: commId,
        profile_id: currentUser.id,
        role: 'member'
      });
      setJoinedIds([...joinedIds, commId]);
    }
  };

  const filteredCommunities = communities.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 p-6 md:p-10 max-w-5xl w-full mx-auto space-y-8 text-left relative">
      
      {/* 1. Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1e293b] pb-6">
        <div>
          <h2 className="font-outfit font-bold text-3xl flex items-center gap-2">
            <Users className="w-8 h-8 text-[#ff9f1c]" /> Campus Directory
          </h2>
          <p className="text-sm text-[#94a3b8] mt-1">
            Discover student guilds, campus clubs, and private study sessions.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="glow-button px-5 py-3 text-sm font-semibold text-[#0b0f19] bg-[#ff9f1c] rounded-xl flex items-center justify-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" /> Create Community
        </button>
      </div>

      {/* 2. Search Box */}
      <div className="relative w-full max-w-md">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#94a3b8]">
          <Search className="w-4 h-4" />
        </span>
        <input
          type="text"
          placeholder="Search communities by name or topic..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-[#131926]/60 border border-[#1e293b] rounded-xl text-sm focus:outline-none focus:border-[#ff9f1c]"
        />
      </div>

      {/* 3. Communities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredCommunities.length === 0 ? (
          <div className="col-span-full p-12 rounded-2xl border border-[#1e293b] bg-[#131926]/20 text-center text-[#94a3b8]">
            <Users className="w-12 h-12 stroke-[1.5] mx-auto mb-3 text-[#1e293b]" />
            <h4 className="font-semibold text-base mb-1">No Communities Found</h4>
            <p className="text-xs">Try searching for other keywords or create a new community.</p>
          </div>
        ) : (
          filteredCommunities.map((comm) => {
            const isJoined = joinedIds.includes(comm.id);
            const isPending = requestSentIds.includes(comm.id);

            return (
              <div 
                key={comm.id} 
                className="bg-[#131926] border border-[#1e293b] rounded-xl p-5 hover:border-[#ff9f1c]/30 transition-all flex gap-4"
              >
                {/* Logo */}
                <div className="w-14 h-14 rounded-lg bg-[#0b0f19] overflow-hidden flex-shrink-0 border border-[#1e293b]">
                  <img src={comm.logo_url} alt="Logo" className="w-full h-full object-cover" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-outfit font-semibold text-lg text-[#f8fafc] truncate">
                        {comm.name}
                      </h4>
                      {comm.is_private ? (
                        <Lock className="w-3.5 h-3.5 text-[#ff9f1c]" />
                      ) : (
                        <Globe className="w-3.5 h-3.5 text-[#2ec4b6]" />
                      )}
                    </div>
                    <p className="text-xs text-[#94a3b8] leading-relaxed line-clamp-2 mb-4">
                      {comm.description || "No description provided."}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-[10px] font-semibold text-[#94a3b8] bg-[#0b0f19] px-2.5 py-1 rounded border border-[#1e293b] uppercase tracking-wider">
                      {comm.is_private ? 'Private Space' : 'Public Space'}
                    </span>
                    
                    {isJoined ? (
                      <Link href={`/dashboard/campus/${comm.id}`} className="px-4 py-2 text-xs font-semibold text-[#0b0f19] bg-[#2ec4b6] rounded-lg hover:bg-[#34dbcb] transition-all flex items-center gap-1">
                        Open <MessageSquare className="w-3.5 h-3.5" />
                      </Link>
                    ) : isPending ? (
                      <span className="px-3 py-2 text-xs font-semibold text-[#ff9f1c] bg-[#ff9f1c]/10 rounded-lg border border-[#ff9f1c]/20 flex items-center gap-1">
                        Pending <ShieldAlert className="w-3.5 h-3.5" />
                      </span>
                    ) : comm.is_private ? (
                      <button
                        onClick={() => openJoinRequestModal(comm)}
                        className="px-4 py-2 text-xs font-semibold text-[#ff9f1c] border border-[#ff9f1c]/30 rounded-lg hover:bg-[#ff9f1c]/10 transition-all flex items-center gap-1"
                      >
                        Request <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleQuickJoinPublic(comm.id)}
                        className="px-4 py-2 text-xs font-semibold text-[#f8fafc] border border-[#1e293b] bg-[#0b0f19] rounded-lg hover:bg-[#131926] transition-all flex items-center gap-1"
                      >
                        Join <Plus className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 4. CREATE COMMUNITY MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-[#131926] border border-[#1e293b] rounded-2xl p-6 shadow-2xl animate-fade-in text-left">
            <h3 className="font-outfit font-bold text-2xl mb-4">Create New Guild</h3>
            <form onSubmit={handleCreateCommunity} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Guild Name</label>
                <input
                  type="text"
                  placeholder="e.g., Kadiri Tech Club"
                  value={newCommName}
                  onChange={(e) => setNewCommName(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Description</label>
                <textarea
                  placeholder="What is this guild about?"
                  value={newCommDesc}
                  onChange={(e) => setNewCommDesc(e.target.value)}
                  rows="3"
                  className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-[#0b0f19]/40 border border-[#1e293b] rounded-lg">
                <div>
                  <h4 className="text-xs font-semibold">Make Community Private</h4>
                  <p className="text-[10px] text-[#94a3b8]">Requires admins to approve new membership.</p>
                </div>
                <input
                  type="checkbox"
                  checked={newCommPrivate}
                  onChange={(e) => setNewCommPrivate(e.target.checked)}
                  className="w-4 h-4 accent-[#ff9f1c]"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-[#1e293b]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 text-xs font-semibold text-[#f8fafc] border border-[#1e293b] rounded-lg hover:bg-[#131926] transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 text-xs font-semibold text-[#0b0f19] bg-[#ff9f1c] rounded-lg hover:bg-[#ffa834] transition-all"
                >
                  Create Guild
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. REQUEST TO JOIN MODAL */}
      {showJoinModal && selectedComm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-[#131926] border border-[#1e293b] rounded-2xl p-6 shadow-2xl animate-fade-in text-left">
            <h3 className="font-outfit font-bold text-2xl mb-2">Request to Join</h3>
            <p className="text-xs text-[#94a3b8] mb-4">
              Enter your reason to join <span className="font-bold text-[#f8fafc]">{selectedComm.name}</span>.
            </p>
            <form onSubmit={handleSendJoinRequest} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Join Reason</label>
                <textarea
                  placeholder="e.g. I am a third-year designer wishing to participate in mocks."
                  value={joinReason}
                  onChange={(e) => setJoinReason(e.target.value)}
                  required
                  rows="3"
                  className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-[#1e293b]">
                <button
                  type="button"
                  onClick={() => {
                    setShowJoinModal(false);
                    setSelectedComm(null);
                  }}
                  className="flex-1 py-2.5 text-xs font-semibold text-[#f8fafc] border border-[#1e293b] rounded-lg hover:bg-[#131926] transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 text-xs font-semibold text-[#0b0f19] bg-[#ff9f1c] rounded-lg hover:bg-[#ffa834] transition-all"
                >
                  Send Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
