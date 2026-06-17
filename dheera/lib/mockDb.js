// DHEERA Mock Database Service
// File: dheera/lib/mockDb.js

let profiles = [
  {
    id: "8a7de4a2-11bc-40ef-8b29-3bdf9012a9e3",
    full_name: "Ananya Rao",
    avatar_url: "https://api.dicebear.com/7.x/adventurer/svg?seed=Ananya",
    college_name: "SJC Institute of Technology",
    branch: "Computer Science and Engineering",
    graduation_year: 2027,
    bio: "Aspiring Software Engineer interested in open-source and backend systems.",
    dhi_credits: 45
  },
  {
    id: "7b6cd391-00ab-3def-7a18-2ace8011a8d2",
    full_name: "Rahul Sharma",
    avatar_url: "https://api.dicebear.com/7.x/adventurer/svg?seed=Rahul",
    college_name: "SJC Institute of Technology",
    branch: "Information Science",
    graduation_year: 2026,
    bio: "UX designer and product builder looking to join early-stage startups.",
    dhi_credits: 20
  },
  {
    id: "6a5bc280-99fa-2cde-6b07-1abd7000a7c1",
    full_name: "Kabir Sen",
    avatar_url: "https://api.dicebear.com/7.x/adventurer/svg?seed=Kabir",
    college_name: "SJC Institute of Technology",
    branch: "Artificial Intelligence and Machine Learning",
    graduation_year: 2027,
    bio: "AI Developer working on NLP models, computer vision, and IoT dashboards.",
    dhi_credits: 60
  }
];

let communities = [
  {
    id: "c309f4a2-11bc-40ef-8b29-3bdf9012a9e3",
    name: "SJCIT Developer Guild",
    description: "Official software development community of SJC Institute of Technology. Focus on coding, projects, and hackathons.",
    logo_url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=150",
    is_private: false,
    creator_id: "6a5bc280-99fa-2cde-6b07-1abd7000a7c1"
  },
  {
    id: "d409e391-00ab-3def-7a18-2ace8011a8d2",
    name: "UI/UX Designers Hub",
    description: "Private critique space for product designers and Figma enthusiasts to share their design portfolios.",
    logo_url: "https://images.unsplash.com/photo-1561070791-26c113006238?w=150",
    is_private: true,
    creator_id: "7b6cd391-00ab-3def-7a18-2ace8011a8d2"
  }
];

let communityMembers = [
  { community_id: "c309f4a2-11bc-40ef-8b29-3bdf9012a9e3", profile_id: "6a5bc280-99fa-2cde-6b07-1abd7000a7c1", role: "admin" },
  { community_id: "c309f4a2-11bc-40ef-8b29-3bdf9012a9e3", profile_id: "8a7de4a2-11bc-40ef-8b29-3bdf9012a9e3", role: "member" },
  { community_id: "c309f4a2-11bc-40ef-8b29-3bdf9012a9e3", profile_id: "7b6cd391-00ab-3def-7a18-2ace8011a8d2", role: "moderator" },
  { community_id: "d409e391-00ab-3def-7a18-2ace8011a8d2", profile_id: "7b6cd391-00ab-3def-7a18-2ace8011a8d2", role: "admin" },
  { community_id: "d409e391-00ab-3def-7a18-2ace8011a8d2", profile_id: "8a7de4a2-11bc-40ef-8b29-3bdf9012a9e3", role: "member" }
];

let communityJoinRequests = [];

let channels = [
  { id: "chan-1", community_id: "c309f4a2-11bc-40ef-8b29-3bdf9012a9e3", name: "announcements", type: "announcement" },
  { id: "chan-2", community_id: "c309f4a2-11bc-40ef-8b29-3bdf9012a9e3", name: "discussions", type: "discussion" },
  { id: "chan-3", community_id: "c309f4a2-11bc-40ef-8b29-3bdf9012a9e3", name: "resources", type: "resource" },
  { id: "chan-4", community_id: "d409e391-00ab-3def-7a18-2ace8011a8d2", name: "announcements", type: "announcement" },
  { id: "chan-5", community_id: "d409e391-00ab-3def-7a18-2ace8011a8d2", name: "discussions", type: "discussion" }
];

let messages = [
  {
    id: "msg-101",
    channel_id: "chan-2",
    sender_id: "8a7de4a2-11bc-40ef-8b29-3bdf9012a9e3",
    content: "Hey team! Does anyone have the notes for compiler design parsing algorithms?",
    parent_id: null,
    created_at: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: "msg-102",
    channel_id: "chan-2",
    sender_id: "6a5bc280-99fa-2cde-6b07-1abd7000a7c1",
    content: "Yes Ananya, I uploaded the full parsing table notes in the resources channel. Check it out!",
    parent_id: null,
    created_at: new Date(Date.now() - 1800000).toISOString()
  },
  {
    id: "msg-103",
    channel_id: "chan-2",
    sender_id: "8a7de4a2-11bc-40ef-8b29-3bdf9012a9e3",
    content: "Found it, Kabir! The LL(1) parse table explanation is super clean. Thanks a ton.",
    parent_id: "msg-102",
    created_at: new Date(Date.now() - 900000).toISOString()
  }
];

let messageReactions = [
  { message_id: "msg-102", profile_id: "8a7de4a2-11bc-40ef-8b29-3bdf9012a9e3", reaction: "👍" }
];

let notes = [
  {
    id: "note-201",
    title: "LL(1) & LR(1) Parser Tables",
    subject: "Compiler Design (CS-402)",
    file_url: "https://your-supabase.supabase.co/storage/v1/object/public/notes-bucket/notes/compiler_parsers.pdf",
    uploader_id: "6a5bc280-99fa-2cde-6b07-1abd7000a7c1",
    uploader_name: "Kabir Sen",
    community_id: "c309f4a2-11bc-40ef-8b29-3bdf9012a9e3",
    tags: ["compilers", "parsing", "sem-4"],
    downloads_count: 12,
    created_at: new Date(Date.now() - 86400000).toISOString()
  }
];

let noteRatings = [
  { note_id: "note-201", profile_id: "8a7de4a2-11bc-40ef-8b29-3bdf9012a9e3", rating: 5 }
];

let projects = [
  {
    id: "proj-301",
    profile_id: "6a5bc280-99fa-2cde-6b07-1abd7000a7c1",
    title: "SolarGuard AI",
    tagline: "IoT-based solar panel monitoring dashboard",
    description: "An automated dashboard system that tracks the cleanliness, efficiency, and energy output of solar panels using hardware sensors and microcontrollers. Renders real-time anomalies using machine learning regression models.",
    github_url: "https://github.com/kabirsen/solarguard-ai",
    demo_url: "https://solarguard.demo.in",
    media_urls: ["https://images.unsplash.com/photo-1509391366360-2e959784a276?w=400"],
    tech_stack: ["Python", "Flutter", "TensorFlow", "Firebase"]
  }
];

let notifications = [
  {
    id: "notif-401",
    profile_id: "8a7de4a2-11bc-40ef-8b29-3bdf9012a9e3",
    title: "Mention in #discussions",
    body: "Kabir mentioned you in the #discussions channel.",
    is_read: false,
    source_type: "mention",
    source_id: "msg-102",
    created_at: new Date().toISOString()
  }
];

// Active mock session user (Ananya Rao)
let currentUser = profiles[0];

export const mockDb = {
  getCurrentUser: () => currentUser,
  setCurrentUser: (user) => { currentUser = user; },
  getProfile: (id) => profiles.find(p => p.id === id) || null,
  updateProfile: (id, updates) => {
    let pIdx = profiles.findIndex(p => p.id === id);
    if (pIdx !== -1) {
      profiles[pIdx] = { ...profiles[pIdx], ...updates };
      if (currentUser && currentUser.id === id) {
        currentUser = profiles[pIdx];
      }
      return profiles[pIdx];
    }
    return null;
  },
  getProfiles: () => profiles,
  getCommunities: () => communities,
  createCommunity: (cData) => {
    const newCommunity = {
      id: "comm-" + Math.random().toString(36).substr(2, 9),
      ...cData,
      creator_id: currentUser ? currentUser.id : "6a5bc280-99fa-2cde-6b07-1abd7000a7c1"
    };
    communities.push(newCommunity);
    // Auto channels
    channels.push(
      { id: "chan-" + Math.random().toString(36).substr(2, 9), community_id: newCommunity.id, name: "announcements", type: "announcement" },
      { id: "chan-" + Math.random().toString(36).substr(2, 9), community_id: newCommunity.id, name: "discussions", type: "discussion" },
      { id: "chan-" + Math.random().toString(36).substr(2, 9), community_id: newCommunity.id, name: "resources", type: "resource" }
    );
    // Join as admin
    if (currentUser) {
      communityMembers.push({ community_id: newCommunity.id, profile_id: currentUser.id, role: "admin" });
    }
    return newCommunity;
  },
  getCommunityMembers: (cId) => {
    return communityMembers
      .filter(m => m.community_id === cId)
      .map(m => {
        const profile = profiles.find(p => p.id === m.profile_id);
        return { ...m, profile };
      });
  },
  requestJoinCommunity: (cId, reason) => {
    if (!currentUser) return null;
    const req = {
      id: "req-" + Math.random().toString(36).substr(2, 9),
      community_id: cId,
      profile_id: currentUser.id,
      reason,
      status: "pending",
      created_at: new Date().toISOString()
    };
    communityJoinRequests.push(req);
    return req;
  },
  getJoinRequests: (cId) => {
    return communityJoinRequests
      .filter(r => r.community_id === cId)
      .map(r => {
        const profile = profiles.find(p => p.id === r.profile_id);
        return { ...r, profile };
      });
  },
  approveJoinRequest: (reqId) => {
    const reqIdx = communityJoinRequests.findIndex(r => r.id === reqId);
    if (reqIdx !== -1) {
      const req = communityJoinRequests[reqIdx];
      req.status = "approved";
      communityMembers.push({ community_id: req.community_id, profile_id: req.profile_id, role: "member" });
      communityJoinRequests.splice(reqIdx, 1);
      return true;
    }
    return false;
  },
  getChannels: (cId) => channels.filter(ch => ch.community_id === cId),
  getChannelMessages: (chId) => {
    return messages
      .filter(msg => msg.channel_id === chId)
      .map(msg => {
        const sender = profiles.find(p => p.id === msg.sender_id);
        const reactions = messageReactions.filter(r => r.message_id === msg.id);
        return { ...msg, sender, reactions };
      });
  },
  sendMessage: (chId, content, parentId = null) => {
    if (!currentUser) return null;
    const msg = {
      id: "msg-" + Math.random().toString(36).substr(2, 9),
      channel_id: chId,
      sender_id: currentUser.id,
      content,
      parent_id: parentId,
      created_at: new Date().toISOString()
    };
    messages.push(msg);
    return { ...msg, sender: currentUser, reactions: [] };
  },
  getNotes: () => notes,
  uploadNote: (nData) => {
    if (!currentUser) return null;
    const newNote = {
      id: "note-" + Math.random().toString(36).substr(2, 9),
      downloads_count: 0,
      uploader_id: currentUser.id,
      uploader_name: currentUser.full_name,
      created_at: new Date().toISOString(),
      ...nData
    };
    notes.push(newNote);
    return newNote;
  },
  getProjects: (pId) => projects.filter(p => p.profile_id === pId),
  addProject: (projData) => {
    if (!currentUser) return null;
    const proj = {
      id: "proj-" + Math.random().toString(36).substr(2, 9),
      profile_id: currentUser.id,
      created_at: new Date().toISOString(),
      ...projData
    };
    projects.push(proj);
    return proj;
  },
  getNotifications: () => notifications.filter(n => n.profile_id === (currentUser ? currentUser.id : "")),
  markNotificationsAsRead: () => {
    if (!currentUser) return;
    notifications.forEach(n => {
      if (n.profile_id === currentUser.id) n.is_read = true;
    });
  }
};
