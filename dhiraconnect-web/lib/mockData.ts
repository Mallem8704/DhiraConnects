// DhiraConnect Mock Data Service (Web Sandbox Mode)
// File: dhiraconnect-web/lib/mockData.ts

export interface User {
  id: string;
  email: string;
  username: string;
  display_name: string;
  avatar_url: string;
  bio: string;
  is_verified: boolean;
  status: 'online' | 'offline';
  last_seen?: string;
}

export interface Chat {
  id: string;
  name: string;
  type: 'direct' | 'group' | 'channel';
  avatar_url: string;
  username?: string;
  last_message?: string;
  last_message_time?: string;
  unread_count: number;
  members_count?: number;
}

export interface Message {
  id: string;
  chat_id: string;
  sender_id: string;
  sender_name: string;
  content: string;
  type: 'text' | 'image' | 'doc';
  status: 'sending' | 'sent' | 'delivered' | 'read';
  created_at: string;
}

let users: User[] = [
  {
    id: "user-1",
    email: "ananya@sjcit.edu.in",
    username: "ananya_rao",
    display_name: "Ananya Rao",
    avatar_url: "https://api.dicebear.com/7.x/adventurer/svg?seed=Ananya",
    bio: "Product designer and open source enthusiast.",
    is_verified: true,
    status: "online"
  },
  {
    id: "user-2",
    email: "rahul@sjcit.edu.in",
    username: "rahul_sharma",
    display_name: "Rahul Sharma",
    avatar_url: "https://api.dicebear.com/7.x/adventurer/svg?seed=Rahul",
    bio: "React Native developer. building mobile futures.",
    is_verified: false,
    status: "offline",
    last_seen: "5m ago"
  },
  {
    id: "user-3",
    email: "kabir@sjcit.edu.in",
    username: "kabir_sen",
    display_name: "Kabir Sen",
    avatar_url: "https://api.dicebear.com/7.x/adventurer/svg?seed=Kabir",
    bio: "AI Engineer | Python & Go builder",
    is_verified: true,
    status: "online"
  }
];

let chats: Chat[] = [
  {
    id: "chat-1",
    name: "Rahul Sharma",
    type: "direct",
    avatar_url: "https://api.dicebear.com/7.x/adventurer/svg?seed=Rahul",
    last_message: "Hey! Did you check the new real-time Socket.IO endpoints?",
    last_message_time: "10:15 AM",
    unread_count: 2
  },
  {
    id: "chat-2",
    name: "DhiraConnect Dev Group",
    type: "group",
    avatar_url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=100",
    last_message: "Kabir: Docker configuration is live in repository.",
    last_message_time: "9:42 AM",
    unread_count: 0,
    members_count: 154
  },
  {
    id: "chat-3",
    name: "DhiraConnect Announcements",
    type: "channel",
    avatar_url: "https://images.unsplash.com/photo-1561070791-26c113006238?w=100",
    username: "dhiraconnect_announcements",
    last_message: "New version 1.2.0 released with translation support.",
    last_message_time: "Yesterday",
    unread_count: 0,
    members_count: 8590
  }
];

let messages: Message[] = [
  {
    id: "msg-1",
    chat_id: "chat-1",
    sender_id: "user-2",
    sender_name: "Rahul Sharma",
    content: "Hey, are we working on the frontend integration today?",
    type: "text",
    status: "read",
    created_at: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: "msg-2",
    chat_id: "chat-1",
    sender_id: "user-2",
    sender_name: "Rahul Sharma",
    content: "Hey! Did you check the new real-time Socket.IO endpoints?",
    type: "text",
    status: "delivered",
    created_at: new Date(Date.now() - 600000).toISOString()
  },
  {
    id: "msg-3",
    chat_id: "chat-2",
    sender_id: "user-3",
    sender_name: "Kabir Sen",
    content: "Docker configuration is live in repository.",
    type: "text",
    status: "read",
    created_at: new Date(Date.now() - 1800000).toISOString()
  }
];

let currentUser: User = users[0]; // Default login Ananya

export const mockData = {
  getCurrentUser: () => currentUser,
  setCurrentUser: (user: User) => { currentUser = user; },
  getUsers: () => users,
  getChats: () => chats,
  getMessages: (chatId: string) => messages.filter(m => m.chat_id === chatId),
  sendMessage: (chatId: string, content: string, type: 'text' | 'image' | 'doc' = 'text') => {
    const newMsg: Message = {
      id: "msg-" + Math.random().toString(36).substr(2, 9),
      chat_id: chatId,
      sender_id: currentUser.id,
      sender_name: currentUser.display_name,
      content,
      type,
      status: "sending",
      created_at: new Date().toISOString()
    };
    messages.push(newMsg);
    
    // Update last message in chat list
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
      chat.last_message = content;
      chat.last_message_time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    
    return newMsg;
  },
  createChat: (name: string, type: 'group' | 'channel', isPrivate: boolean) => {
    const newChat: Chat = {
      id: "chat-" + Math.random().toString(36).substr(2, 9),
      name,
      type,
      avatar_url: `https://images.unsplash.com/photo-${type === 'group' ? '1517694712202-14dd9538aa97' : '1561070791-26c113006238'}?w=100`,
      unread_count: 0,
      members_count: 1
    };
    chats.push(newChat);
    return newChat;
  }
};
