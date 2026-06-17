// DHEERA Database Wrapper Service
// File: dheera/lib/db.js

import { supabase, isSupabaseConfigured } from './supabase';
import { mockDb } from './mockDb';

export const db = {
  isMock: !isSupabaseConfigured,

  getCurrentUser: async () => {
    if (!isSupabaseConfigured) {
      return mockDb.getCurrentUser();
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    return db.getProfile(user.id);
  },

  getProfile: async (id) => {
    if (!isSupabaseConfigured) {
      return mockDb.getProfile(id);
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();
    if (error) return null;
    return data;
  },

  updateProfile: async (id, updates) => {
    if (!isSupabaseConfigured) {
      return mockDb.updateProfile(id, updates);
    }
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) return null;
    return data;
  },

  getCommunities: async () => {
    if (!isSupabaseConfigured) {
      return mockDb.getCommunities();
    }
    const { data, error } = await supabase
      .from('communities')
      .select('*');
    if (error) return [];
    return data;
  },

  createCommunity: async (cData) => {
    if (!isSupabaseConfigured) {
      return mockDb.createCommunity(cData);
    }
    const user = await db.getCurrentUser();
    if (!user) return null;
    const { data, error } = await supabase
      .from('communities')
      .insert([{ ...cData, creator_id: user.id }])
      .select()
      .single();
    if (error) return null;
    return data;
  },

  getCommunityMembers: async (cId) => {
    if (!isSupabaseConfigured) {
      return mockDb.getCommunityMembers(cId);
    }
    const { data, error } = await supabase
      .from('community_members')
      .select('*, profile:profiles(*)')
      .eq('community_id', cId);
    if (error) return [];
    return data;
  },

  requestJoinCommunity: async (cId, reason) => {
    if (!isSupabaseConfigured) {
      return mockDb.requestJoinCommunity(cId, reason);
    }
    const user = await db.getCurrentUser();
    if (!user) return null;
    const { data, error } = await supabase
      .from('community_join_requests')
      .insert([{ community_id: cId, profile_id: user.id, reason }])
      .select()
      .single();
    if (error) return null;
    return data;
  },

  getJoinRequests: async (cId) => {
    if (!isSupabaseConfigured) {
      return mockDb.getJoinRequests(cId);
    }
    const { data, error } = await supabase
      .from('community_join_requests')
      .select('*, profile:profiles(*)')
      .eq('community_id', cId)
      .eq('status', 'pending');
    if (error) return [];
    return data;
  },

  approveJoinRequest: async (reqId) => {
    if (!isSupabaseConfigured) {
      return mockDb.approveJoinRequest(reqId);
    }
    const { error } = await supabase
      .from('community_join_requests')
      .update({ status: 'approved' })
      .eq('id', reqId);
    return !error;
  },

  getChannels: async (cId) => {
    if (!isSupabaseConfigured) {
      return mockDb.getChannels(cId);
    }
    const { data, error } = await supabase
      .from('channels')
      .select('*')
      .eq('community_id', cId);
    if (error) return [];
    return data;
  },

  getChannelMessages: async (chId) => {
    if (!isSupabaseConfigured) {
      return mockDb.getChannelMessages(chId);
    }
    const { data, error } = await supabase
      .from('messages')
      .select('*, sender:profiles(*), reactions:message_reactions(*)')
      .eq('channel_id', chId)
      .order('created_at', { ascending: true });
    if (error) return [];
    return data;
  },

  sendMessage: async (chId, content, parentId = null) => {
    if (!isSupabaseConfigured) {
      return mockDb.sendMessage(chId, content, parentId);
    }
    const user = await db.getCurrentUser();
    if (!user) return null;
    const { data, error } = await supabase
      .from('messages')
      .insert([{ channel_id: chId, sender_id: user.id, content, parent_id: parentId }])
      .select('*, sender:profiles(*)')
      .single();
    if (error) return null;
    return data;
  },

  getNotes: async () => {
    if (!isSupabaseConfigured) {
      return mockDb.getNotes();
    }
    const { data, error } = await supabase
      .from('notes')
      .select('*, uploader:profiles(full_name)');
    if (error) return [];
    return data.map(n => ({
      ...n,
      uploader_name: n.uploader?.full_name || 'Student'
    }));
  },

  uploadNote: async (nData) => {
    if (!isSupabaseConfigured) {
      return mockDb.uploadNote(nData);
    }
    const user = await db.getCurrentUser();
    if (!user) return null;
    const { data, error } = await supabase
      .from('notes')
      .insert([{ ...nData, uploader_id: user.id }])
      .select()
      .single();
    if (error) return null;
    return data;
  },

  getProjects: async (pId) => {
    if (!isSupabaseConfigured) {
      return mockDb.getProjects(pId);
    }
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('profile_id', pId);
    if (error) return [];
    return data;
  },

  addProject: async (projData) => {
    if (!isSupabaseConfigured) {
      return mockDb.addProject(projData);
    }
    const user = await db.getCurrentUser();
    if (!user) return null;
    const { data, error } = await supabase
      .from('projects')
      .insert([{ ...projData, profile_id: user.id }])
      .select()
      .single();
    if (error) return null;
    return data;
  },

  getNotifications: async () => {
    if (!isSupabaseConfigured) {
      return mockDb.getNotifications();
    }
    const user = await db.getCurrentUser();
    if (!user) return [];
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('profile_id', user.id)
      .order('created_at', { ascending: false });
    if (error) return [];
    return data;
  },

  markNotificationsAsRead: async () => {
    if (!isSupabaseConfigured) {
      return mockDb.markNotificationsAsRead();
    }
    const user = await db.getCurrentUser();
    if (!user) return;
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('profile_id', user.id);
  }
};
