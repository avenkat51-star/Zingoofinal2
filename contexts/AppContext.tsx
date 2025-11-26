
import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo } from 'react';
import { User, Post, Comment, Notification, Story, Group, Product, ViewState, Mood, AICompanion, Persona, PersonaType, FeedPreferences, ARExperience, VirtualEvent, GeoCircle, Memory, MemoryCluster, VaultItem, StealthConfig, IdentityCredential, IdentityDocument, Poll, PostGame, Badge, AdCampaign, UserStatus } from '../types';
import { INITIAL_POSTS, MOCK_USERS, CURRENT_USER, INITIAL_GROUPS, INITIAL_PRODUCTS, INITIAL_AR_EXPERIENCES, INITIAL_VIRTUAL_EVENTS, INITIAL_GEO_CIRCLES, INITIAL_MEMORIES, INITIAL_CLUSTERS, INITIAL_VAULT_ITEMS, INITIAL_CREDENTIALS, INITIAL_DOCUMENTS, BADGES } from '../constants';
import { analyzePostMood, generateDailyBriefing, verifyIdentityAttribute, analyzeDocument } from '../services/geminiService';

interface Message {
  id: number;
  sender: string;
  text: string;
  time: string;
}

interface AppContextType {
  // Auth
  isAuthenticated: boolean;
  currentUser: User;
  login: (email: string) => void;
  signup: (name: string, email: string) => void;
  loginWithPhone: (phoneNumber: string) => void;
  logout: () => void;
  updateUserProfile: (updates: Partial<User>) => void;
  setUserStatus: (status: UserStatus) => void;

  // Navigation & Views
  currentView: ViewState;
  setCurrentView: (view: ViewState) => void;
  viewingUser: User | null;
  navigateToProfile: (user: User) => void;
  viewingCommunity: Group | null;
  navigateToCommunity: (group: Group) => void;
  viewingGeoCircle: GeoCircle | null;
  navigateToGeoCircle: (circle: GeoCircle) => void;
  
  // Deep Linking
  viewingPostId: string | null;
  setViewingPostId: (id: string | null) => void;
  navigateToPost: (postId: string) => void;

  // Messaging
  activeConversationUser: User | null;
  setActiveConversationUser: (user: User | null) => void;
  startChat: (user: User) => void;
  blockedUsers: string[];
  blockUser: (userId: string) => void;
  unblockUser: (userId: string) => void;
  mutedUsers: string[];
  toggleMuteUser: (userId: string) => void;
  chatHistory: Record<string, Message[]>;
  clearChat: (userId: string) => void;
  sendMessage: (userId: string, text: string) => void;

  // Theme
  theme: 'light' | 'dark';
  toggleTheme: () => void;

  // Data
  posts: Post[]; // Raw posts
  filteredPosts: Post[]; // Mood filtered posts + Ads
  users: User[];
  notifications: Notification[];
  markNotificationsRead: () => void;
  stories: Story[];
  addStory: (mediaUrl: string, type: 'image' | 'video', timestamp?: number) => void;
  deleteStory: (storyId: string) => void;
  groups: Group[];
  products: Product[];
  
  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  // Mixed Reality
  arExperiences: ARExperience[];
  virtualEvents: VirtualEvent[];

  // Geo-Circles
  geoCircles: GeoCircle[];
  toggleGeoCircleJoin: (circleId: string) => void;

  // Memory Lane
  memories: Memory[];
  memoryClusters: MemoryCluster[];
  vaultItems: VaultItem[];
  addVaultItem: (title: string, content: string, type: VaultItem['type']) => void;
  isVaultUnlocked: boolean;
  hasSetPin: boolean;
  setVaultPin: (pin: string) => void;
  unlockVault: (pin: string) => boolean;
  lockVault: () => void;

  // Identity Wallet
  identityCredentials: IdentityCredential[];
  identityDocuments: IdentityDocument[];
  verifyCredential: (type: string, value: string) => Promise<boolean>;
  addIdentityDocument: (type: IdentityDocument['type'], title: string, imageBase64: string) => Promise<void>;

  // Wallet / Creator Economy / Ads
  addFunds: (amount: number) => void;
  tipUser: (userId: string, amount: number) => boolean;
  unlockPost: (postId: string) => boolean;
  createAdCampaign: (ad: Partial<AdCampaign>) => void;
  trackAdClick: (campaignId: string) => void;
  activeAds: AdCampaign[];

  // Stealth Logic
  profileVisits: Map<string, number>;
  recordProfileVisit: (userId: string) => void;

  // Feed Engine
  currentMood: Mood;
  setMood: (mood: Mood) => void;
  feedPreferences: FeedPreferences;
  updateFeedPreferences: (prefs: Partial<FeedPreferences>) => void;
  safeMode: boolean;
  toggleSafeMode: () => void;

  // AI Companion
  aiCompanion: AICompanion | null;
  createAICompanion: (data: Omit<AICompanion, 'id'>) => void;
  updateAICompanion: (data: Partial<AICompanion>) => void;
  triggerAIPost: () => Promise<void>;
  getFeedSummary: () => Promise<string>;

  // Personas
  allPersonas: Persona[];
  switchPersona: (personaId: string) => void;
  addNewPersona: (name: string, handle: string, bio: string, type: PersonaType, avatar: string) => void;

  // Actions
  createPost: (content: string, image?: string, video?: string, audio?: string, transcription?: string, stealthConfig?: StealthConfig, poll?: Poll, game?: PostGame, groupId?: string) => void;
  likePost: (postId: string) => void;
  hidePost: (postId: string) => void;
  votePoll: (postId: string, optionId: string) => void;
  addComment: (postId: string, text: string) => void;
  followUser: (userId: string) => void;
  toggleGroupJoin: (groupId: string) => void;
  addGroupMember: (groupId: string, user: User) => void;
  removeGroupMember: (groupId: string, userId: string) => void;
  startGroupCall: (groupId: string, type: 'AUDIO' | 'VIDEO') => void;
  endGroupCall: (groupId: string) => void;
  joinGroupCall: (groupId: string) => void;
  addProduct: (title: string, price: number, currency: string, description: string, category: string, image?: string, video?: string) => void;
  createGroup: (name: string, description: string, category: string, image?: string) => void;

  // Admin Actions
  deleteUser: (userId: string) => void;
  banUser: (userId: string) => void;
  deletePostGlobal: (postId: string) => void;
  verifyUser: (userId: string) => void;

  // Contact Sync
  isContactSyncOpen: boolean;
  setContactSyncOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const INITIAL_STORIES: Story[] = [
  { id: 's1', user: MOCK_USERS[0], mediaUrl: 'https://picsum.photos/id/1015/300/500', type: 'image', isViewed: false, timestamp: Date.now() - 3600000 },
  { id: 's2', user: MOCK_USERS[1], mediaUrl: 'https://picsum.photos/id/1035/300/500', type: 'image', isViewed: false, timestamp: Date.now() - 7200000 },
  { id: 's3', user: MOCK_USERS[2], mediaUrl: 'https://picsum.photos/id/1040/300/500', type: 'image', isViewed: false, timestamp: Date.now() - 10800000 },
];

const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: 'n1', type: 'LIKE', actor: MOCK_USERS[0], timestamp: '2m ago', isRead: false, post: INITIAL_POSTS[0] },
  { id: 'n2', type: 'FOLLOW', actor: MOCK_USERS[1], timestamp: '1h ago', isRead: false },
  { id: 'n3', type: 'COMMENT', actor: MOCK_USERS[2], timestamp: '3h ago', isRead: true, post: INITIAL_POSTS[1] },
  { id: 'n4', type: 'MENTION', actor: MOCK_USERS[0], timestamp: '5h ago', isRead: true, post: INITIAL_POSTS[2] },
  { id: 'n5', type: 'LIKE', actor: MOCK_USERS[2], timestamp: '1d ago', isRead: true, post: INITIAL_POSTS[0] },
];

const INITIAL_ADS: AdCampaign[] = [
  {
    id: 'ad-1',
    advertiser: { ...MOCK_USERS[0], name: 'Zingoo Premium' },
    title: 'Upgrade to Zingoo+',
    content: 'Get exclusive access to advanced AI tools, profile themes, and analytics. Start your free trial today!',
    targetUrl: 'https://zingoo.social/premium',
    ctaLabel: 'Sign Up',
    budget: 5000,
    spent: 1240,
    impressions: 15420,
    clicks: 342,
    status: 'ACTIVE',
    startDate: '2024-03-01',
    mediaUrl: 'https://picsum.photos/id/106/800/600'
  },
  {
    id: 'ad-2',
    advertiser: { ...MOCK_USERS[1], name: 'TechGear Store' },
    title: 'Latest Wireless Buds',
    content: 'Experience sound like never before. Noise cancellation, 30h battery life.',
    targetUrl: 'https://store.example.com',
    ctaLabel: 'Shop Now',
    budget: 2000,
    spent: 850,
    impressions: 8900,
    clicks: 120,
    status: 'ACTIVE',
    startDate: '2024-03-10',
    mediaUrl: 'https://picsum.photos/id/36/800/600'
  }
];

const UNWANTED_KEYWORDS = ['spam', 'buy crypto', 'hate', 'angry', 'politics', 'nsfw', 'sexual', 'nude', 'vulgar', 'violence', 'xxx', 'porn', 'adult'];

// Helper to load from local storage
const loadFromStorage = <T,>(key: string, defaultValue: T): T => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => loadFromStorage('isAuthenticated', false));
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.HOME);
  const [viewingPostId, setViewingPostId] = useState<string | null>(null);
  
  const [currentUser, setCurrentUser] = useState<User>(() => loadFromStorage('currentUser', { ...CURRENT_USER, walletBalance: 1000, status: 'ONLINE' }));
  const [allPersonas, setAllPersonas] = useState<Persona[]>(() => loadFromStorage('allPersonas', CURRENT_USER.personas || []));
  
  const [viewingUser, setViewingUser] = useState<User | null>(CURRENT_USER);
  const [viewingCommunity, setViewingCommunity] = useState<Group | null>(null);
  const [viewingGeoCircle, setViewingGeoCircle] = useState<GeoCircle | null>(null);
  
  const [activeConversationUser, setActiveConversationUser] = useState<User | null>(null);
  const [blockedUsers, setBlockedUsers] = useState<string[]>(() => loadFromStorage('blockedUsers', []));
  const [mutedUsers, setMutedUsers] = useState<string[]>(() => loadFromStorage('mutedUsers', []));
  
  const [chatHistory, setChatHistory] = useState<Record<string, Message[]>>(() => loadFromStorage('chatHistory', {
    'u2': [
       { id: 1, sender: 'them', text: 'Hey! Did you see the new update?', time: '10:30 AM' },
       { id: 2, sender: 'me', text: 'Yeah, looking great! The AI features are wild.', time: '10:32 AM' },
       { id: 3, sender: 'them', text: 'Totally. We should catch up soon.', time: '10:33 AM' }
    ],
    'u3': [
       { id: 1, sender: 'them', text: 'Are you going to the tech conference?', time: 'Yesterday' }
    ]
  }));

  const [posts, setPosts] = useState<Post[]>(() => loadFromStorage('posts', INITIAL_POSTS));
  const [activeAds, setActiveAds] = useState<AdCampaign[]>(() => loadFromStorage('activeAds', INITIAL_ADS));
  const [hiddenPostIds, setHiddenPostIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  
  // Initialize users with statuses
  const [users, setUsers] = useState<User[]>(() => loadFromStorage('users', [
    {...MOCK_USERS[0], status: 'AWAY'},
    {...MOCK_USERS[1], status: 'ONLINE'},
    {...MOCK_USERS[2], status: 'OFFLINE'},
    { id: 'u5', name: 'David Kim', handle: '@dkim', avatar: 'https://picsum.photos/id/338/150/150', followers: 120, following: 50, reputationScore: 300, joinDate: '2024-01-10', status: 'ONLINE' },
    { id: 'u6', name: 'Lisa Wong', handle: '@lisa_art', avatar: 'https://picsum.photos/id/64/150/150', followers: 3420, following: 200, reputationScore: 850, joinDate: '2023-11-05', isVerified: true, status: 'ONLINE' },
    { id: 'u7', name: 'Spam Bot', handle: '@crypto_king', avatar: 'https://picsum.photos/id/870/150/150', followers: 5, following: 5000, reputationScore: -50, joinDate: '2024-03-15', status: 'OFFLINE' }
  ]));

  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [stories, setStories] = useState<Story[]>(() => loadFromStorage('stories', INITIAL_STORIES));
  const [groups, setGroups] = useState<Group[]>(() => loadFromStorage('groups', INITIAL_GROUPS));
  const [products, setProducts] = useState<Product[]>(() => loadFromStorage('products', INITIAL_PRODUCTS));
  
  const [arExperiences, setArExperiences] = useState<ARExperience[]>(INITIAL_AR_EXPERIENCES);
  const [virtualEvents, setVirtualEvents] = useState<VirtualEvent[]>(INITIAL_VIRTUAL_EVENTS);

  const [geoCircles, setGeoCircles] = useState<GeoCircle[]>(INITIAL_GEO_CIRCLES);

  const [memories, setMemories] = useState<Memory[]>(INITIAL_MEMORIES);
  const [memoryClusters, setMemoryClusters] = useState<MemoryCluster[]>(INITIAL_CLUSTERS);
  const [vaultItems, setVaultItems] = useState<VaultItem[]>(() => loadFromStorage('vaultItems', INITIAL_VAULT_ITEMS));
  const [isVaultUnlocked, setIsVaultUnlocked] = useState(false);
  const [vaultPin, setVaultPinState] = useState<string | null>(() => loadFromStorage('vaultPin', null));

  const [identityCredentials, setIdentityCredentials] = useState<IdentityCredential[]>(INITIAL_CREDENTIALS);
  const [identityDocuments, setIdentityDocuments] = useState<IdentityDocument[]>(() => loadFromStorage('identityDocuments', INITIAL_DOCUMENTS));

  const [profileVisits, setProfileVisits] = useState<Map<string, number>>(new Map());

  const [currentMood, setCurrentMood] = useState<Mood>('ALL');
  const [safeMode, setSafeMode] = useState(true);
  const [feedPreferences, setFeedPreferences] = useState<FeedPreferences>({
    artWeight: 50,
    techWeight: 50,
    lifeWeight: 50,
    politicsWeight: 10
  });

  const [aiCompanion, setAiCompanion] = useState<AICompanion | null>(() => loadFromStorage('aiCompanion', null));
  
  const [isContactSyncOpen, setContactSyncOpen] = useState(false);

  // --- PERSISTENCE EFFECTS ---
  useEffect(() => { localStorage.setItem('isAuthenticated', JSON.stringify(isAuthenticated)); }, [isAuthenticated]);
  useEffect(() => { localStorage.setItem('currentUser', JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem('posts', JSON.stringify(posts)); }, [posts]);
  useEffect(() => { localStorage.setItem('users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('stories', JSON.stringify(stories)); }, [stories]);
  useEffect(() => { localStorage.setItem('groups', JSON.stringify(groups)); }, [groups]);
  useEffect(() => { localStorage.setItem('products', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('activeAds', JSON.stringify(activeAds)); }, [activeAds]);
  useEffect(() => { localStorage.setItem('chatHistory', JSON.stringify(chatHistory)); }, [chatHistory]);
  useEffect(() => { localStorage.setItem('blockedUsers', JSON.stringify(blockedUsers)); }, [blockedUsers]);
  useEffect(() => { localStorage.setItem('mutedUsers', JSON.stringify(mutedUsers)); }, [mutedUsers]);
  useEffect(() => { localStorage.setItem('allPersonas', JSON.stringify(allPersonas)); }, [allPersonas]);
  useEffect(() => { if (vaultPin) localStorage.setItem('vaultPin', JSON.stringify(vaultPin)); }, [vaultPin]);
  useEffect(() => { localStorage.setItem('vaultItems', JSON.stringify(vaultItems)); }, [vaultItems]);
  useEffect(() => { localStorage.setItem('identityDocuments', JSON.stringify(identityDocuments)); }, [identityDocuments]);
  useEffect(() => { if (aiCompanion) localStorage.setItem('aiCompanion', JSON.stringify(aiCompanion)); }, [aiCompanion]);

  // Cleanup stories older than 24 hours
  useEffect(() => {
    const cleanupStories = () => {
      const twentyFourHoursAgo = Date.now() - (24 * 60 * 60 * 1000);
      setStories(prev => prev.filter(s => s.timestamp && s.timestamp > twentyFourHoursAgo));
    };
    
    cleanupStories(); // Run on mount
    const interval = setInterval(cleanupStories, 60000); // Run every minute
    return () => clearInterval(interval);
  }, []);

  // --- GAMIFICATION ENGINE ---
  const checkAndAwardBadge = (updatedUser: User, badgeId: string) => {
    const badge = BADGES.find(b => b.id === badgeId);
    if (!badge) return updatedUser;
    if (updatedUser.badges?.some(b => b.id === badgeId)) return updatedUser;
    const newBadges = [...(updatedUser.badges || []), badge];
    const notification: Notification = {
      id: `notif-badge-${Date.now()}`,
      type: 'SYSTEM',
      actor: { name: 'System', handle: '@system', id: 'system', avatar: '', followers: 0, following: 0 },
      content: `Congratulations! You earned the "${badge.name}" badge.`,
      timestamp: 'Just now',
      isRead: false
    };
    setNotifications(prev => [notification, ...prev]);
    return { ...updatedUser, badges: newBadges };
  };

  const updateReputation = (amount: number) => {
    setCurrentUser(prev => ({
      ...prev,
      reputationScore: (prev.reputationScore || 0) + amount
    }));
  };

  // Daily Login Logic
  useEffect(() => {
    if (isAuthenticated) {
      const today = new Date().toISOString().split('T')[0];
      const lastLogin = currentUser.lastLoginDate;

      if (lastLogin !== today) {
        let streak = currentUser.loginStreak || 0;
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (lastLogin === yesterdayStr) {
          streak += 1;
        } else {
          streak = 1;
        }

        let updatedUser: User = {
          ...currentUser,
          lastLoginDate: today,
          loginStreak: streak,
          reputationScore: (currentUser.reputationScore || 0) + 50
        };

        if (streak >= 3) {
           updatedUser = checkAndAwardBadge(updatedUser, 'b7');
        }

        setCurrentUser(updatedUser);
        
        const notification: Notification = {
          id: `notif-login-${Date.now()}`,
          type: 'SYSTEM',
          actor: { name: 'System', handle: '@system', id: 'system', avatar: '', followers: 0, following: 0 },
          content: `Daily Login Bonus: +50 Reputation! Streak: ${streak} days.`,
          timestamp: 'Just now',
          isRead: false
        };
        setNotifications(prev => [notification, ...prev]);
      }
    }
  }, [isAuthenticated]);

  // --- ADS LOGIC ---

  const createAdCampaign = (ad: Partial<AdCampaign>) => {
    const newAd: AdCampaign = {
      id: `ad-${Date.now()}`,
      advertiser: currentUser,
      title: ad.title || 'Sponsored Post',
      content: ad.content || '',
      targetUrl: ad.targetUrl || '',
      ctaLabel: ad.ctaLabel || 'Learn More',
      budget: ad.budget || 100,
      spent: 0,
      impressions: 0,
      clicks: 0,
      status: 'ACTIVE',
      startDate: new Date().toLocaleDateString(),
      mediaUrl: ad.mediaUrl
    };
    
    // Deduct Funds
    setCurrentUser(prev => ({ ...prev, walletBalance: (prev.walletBalance || 0) - newAd.budget }));
    
    setActiveAds(prev => [newAd, ...prev]);
  };

  const trackAdClick = (campaignId: string) => {
    setActiveAds(prev => prev.map(ad => 
      ad.id === campaignId ? { ...ad, clicks: ad.clicks + 1 } : ad
    ));
  };

  const isStealthPostVisible = (post: Post): boolean => {
    if (!post.stealthConfig) return true;
    if (post.author.id === currentUser.id) return true;

    const config = post.stealthConfig;

    if (config.type === 'VISITS' && config.visitThreshold) {
      const visits = profileVisits.get(post.author.id) || 0;
      return visits >= config.visitThreshold;
    }

    if (config.type === 'TIME' && config.startHour !== undefined && config.endHour !== undefined) {
      const currentHour = new Date().getHours();
      if (config.startHour > config.endHour) {
        return currentHour >= config.startHour || currentHour < config.endHour;
      } else {
        return currentHour >= config.startHour && currentHour < config.endHour;
      }
    }

    return false;
  };

  const filteredPosts = useMemo(() => {
    let filtered = posts.filter(post => {
      if (post.groupId) return false;
      if (hiddenPostIds.has(post.id)) return false;
      if (blockedUsers.includes(post.author.id)) return false;
      if (!isStealthPostVisible(post)) return false;
      
      const contentLower = post.content.toLowerCase();
      if (safeMode) {
        if (post.isNSFW) return false;
        if (UNWANTED_KEYWORDS.some(keyword => contentLower.includes(keyword))) return false;
      }

      if (searchQuery) {
        const query = searchQuery.toLowerCase().replace(/^#/, '');
        const author = post.author.name.toLowerCase();
        const handle = post.author.handle.toLowerCase();
        const matches = contentLower.includes(query) || author.includes(query) || handle.includes(query);
        if (!matches) return false;
      }

      if (currentMood !== 'ALL' && post.mood !== currentMood) {
        return false;
      }
      
      return true;
    });

    // INJECT ADS
    if (activeAds.length > 0 && filtered.length > 0) {
       const injected: Post[] = [];
       let adIndex = 0;
       
       filtered.forEach((post, index) => {
          injected.push(post);
          // Inject ad every 5 posts
          if ((index + 1) % 5 === 0) {
             const ad = activeAds[adIndex % activeAds.length];
             
             // Convert AdCampaign to Post
             const adPost: Post = {
               id: `sponsored-${ad.id}-${index}`,
               author: ad.advertiser,
               content: `${ad.title}\n\n${ad.content}`,
               image: ad.mediaUrl,
               timestamp: 'Sponsored',
               likes: 0,
               comments: [],
               isLiked: false,
               isSponsored: true,
               ctaLabel: ad.ctaLabel,
               ctaLink: ad.targetUrl,
               adCampaignId: ad.id
             };
             
             injected.push(adPost);
             adIndex++;
          }
       });
       return injected;
    }

    return filtered;
  }, [posts, currentMood, feedPreferences, hiddenPostIds, profileVisits, searchQuery, blockedUsers, safeMode, activeAds]);

  const updateFeedPreferences = (prefs: Partial<FeedPreferences>) => {
    setFeedPreferences(prev => ({ ...prev, ...prefs }));
  };

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved === 'light') return 'light';
      return 'dark';
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const login = (email: string) => {
    setIsAuthenticated(true);
  };

  const signup = (name: string, email: string) => {
    const newUser = {
      ...CURRENT_USER,
      name: name,
      handle: `@${name.toLowerCase().replace(/\s/g, '')}`,
    };
    setCurrentUser(newUser);
    setAllPersonas(newUser.personas || []);
    setIsAuthenticated(true);
  };

  const loginWithPhone = (phoneNumber: string) => {
    setIsAuthenticated(true);
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.setItem('isAuthenticated', 'false');
  };

  const navigateToProfile = (user: User) => {
    setViewingUser(user);
    setCurrentView(ViewState.PROFILE);
  };

  const navigateToCommunity = (group: Group) => {
    setViewingCommunity(group);
    setCurrentView(ViewState.COMMUNITY_DETAIL);
  };

  const navigateToGeoCircle = (circle: GeoCircle) => {
    setViewingGeoCircle(circle);
    setCurrentView(ViewState.GEO_CIRCLE_DETAIL);
  };

  const navigateToPost = (postId: string) => {
    setSearchQuery('');
    setCurrentMood('ALL');
    setViewingPostId(postId);
    setCurrentView(ViewState.HOME);
  };

  const startChat = (user: User) => {
    setActiveConversationUser(user);
    setCurrentView(ViewState.MESSAGES);
  };

  const blockUser = (userId: string) => {
    setBlockedUsers(prev => {
        const newSet = new Set(prev);
        newSet.add(userId);
        return Array.from(newSet);
    });
  };

  const unblockUser = (userId: string) => {
    setBlockedUsers(prev => prev.filter(id => id !== userId));
  };

  const toggleMuteUser = (userId: string) => {
    setMutedUsers(prev => prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]);
  };

  const clearChat = (userId: string) => {
    setChatHistory(prev => {
      const newState = { ...prev };
      newState[userId] = [];
      return newState;
    });
  };

  const sendMessage = (userId: string, text: string) => {
     const newMessage = { 
       id: Date.now(), 
       sender: 'me', 
       text, 
       time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
     };
     setChatHistory(prev => ({
        ...prev,
        [userId]: [...(prev[userId] || []), newMessage]
     }));
  };

  const updateUserProfile = (updates: Partial<User>) => {
    const updatedUser = { ...currentUser, ...updates };
    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, ...updates } : u));
    if (viewingUser && viewingUser.id === currentUser.id) {
       setViewingUser({ ...viewingUser, ...updates });
    }
    setPosts(prev => prev.map(p => 
      p.author.id === currentUser.id 
        ? { ...p, author: { ...p.author, ...updates } } 
        : p
    ));
    setStories(prev => prev.map(s => 
       s.user.id === currentUser.id 
       ? { ...s, user: { ...s.user, ...updates } }
       : s
    ));
    setNotifications(prev => prev.map(n => 
       n.actor.id === currentUser.id 
       ? { ...n, actor: { ...n.actor, ...updates } }
       : n
    ));
  };

  const setUserStatus = (status: UserStatus) => {
    setCurrentUser(prev => ({ ...prev, status }));
  };

  const switchPersona = (personaId: string) => {
    const selected = allPersonas.find(p => p.id === personaId);
    if (selected) {
      setCurrentUser(prev => ({
        ...prev,
        id: selected.id,
        name: selected.name,
        handle: selected.handle,
        avatar: selected.avatar,
        bio: selected.bio,
        personaType: selected.type
      }));
    }
  };

  const addNewPersona = (name: string, handle: string, bio: string, type: PersonaType, avatar: string) => {
    const newPersona: Persona = {
      id: `u-persona-${Date.now()}`,
      name,
      handle: handle.startsWith('@') ? handle : `@${handle}`,
      bio,
      type,
      avatar
    };
    const updatedPersonas = [...allPersonas, newPersona];
    setAllPersonas(updatedPersonas);
    setCurrentUser(prev => ({
      ...prev,
      personas: updatedPersonas, 
      id: newPersona.id,
      name: newPersona.name,
      handle: newPersona.handle,
      avatar: newPersona.avatar,
      bio: newPersona.bio,
      personaType: newPersona.type
    }));
  };

  const createAICompanion = (data: Omit<AICompanion, 'id'>) => {
    setAiCompanion({
      ...data,
      id: `ai-${Date.now()}`
    });
  };

  const updateAICompanion = (data: Partial<AICompanion>) => {
    if (aiCompanion) {
      setAiCompanion({ ...aiCompanion, ...data });
    }
  };

  const triggerAIPost = async () => {
    // ... implementation
  };

  const getFeedSummary = async (): Promise<string> => {
    return generateDailyBriefing(posts);
  };

  const recordProfileVisit = (userId: string) => {
    if (userId === currentUser.id) return;
    setProfileVisits(prev => {
      const newMap = new Map<string, number>(prev);
      const count = newMap.get(userId) || 0;
      newMap.set(userId, count + 1);
      return newMap;
    });
  };

  const verifyCredential = async (type: string, value: string): Promise<boolean> => {
    const verification = await verifyIdentityAttribute(type, value);
    if (verification.valid) {
      const newCred: IdentityCredential = {
        id: `cred-${Date.now()}`,
        type: type as any,
        value: value,
        status: 'VERIFIED',
        verifiedAt: new Date().toLocaleDateString(),
        issuer: verification.issuer || 'Zingoo Identity'
      };
      setIdentityCredentials(prev => [...prev, newCred]);
      return true;
    }
    return false;
  };

  const addIdentityDocument = async (type: IdentityDocument['type'], title: string, imageBase64: string) => {
     const analysis = await analyzeDocument(type, imageBase64);
     const newDoc: IdentityDocument = {
       id: `doc-${Date.now()}`,
       type,
       title,
       imageUrl: `data:image/jpeg;base64,${imageBase64}`,
       status: analysis.valid ? 'VERIFIED' : 'REJECTED',
       uploadDate: new Date().toLocaleDateString(),
       extractedData: analysis.extractedData,
       aiAnalysis: analysis.analysis
     };
     setIdentityDocuments(prev => [newDoc, ...prev]);
  };

  const addFunds = (amount: number) => {
    setCurrentUser(prev => ({ ...prev, walletBalance: (prev.walletBalance || 0) + amount }));
  };

  const tipUser = (userId: string, amount: number): boolean => {
    if ((currentUser.walletBalance || 0) >= amount) {
        setCurrentUser(prev => ({ ...prev, walletBalance: (prev.walletBalance || 0) - amount }));
        return true;
    }
    return false;
  };

  const unlockPost = (postId: string): boolean => {
    const post = posts.find(p => p.id === postId);
    if (!post || !post.price) return false;
    if (tipUser(post.author.id, post.price)) {
      setPosts(prev => prev.map(p => 
        p.id === postId ? { ...p, isUnlocked: true } : p
      ));
      return true;
    }
    return false;
  };

  const createPost = async (content: string, image?: string, video?: string, audio?: string, transcription?: string, stealthConfig?: StealthConfig, poll?: Poll, game?: PostGame, groupId?: string) => {
    const tempId = Date.now().toString();
    const newPost: Post = {
      id: tempId,
      author: currentUser,
      content,
      image,
      video,
      audio,
      transcription,
      stealthConfig,
      poll,
      game,
      groupId,
      likes: 0,
      comments: [],
      timestamp: 'Just now',
      isLiked: false,
      mood: 'NEUTRAL'
    };
    setPosts(prev => [newPost, ...prev]);
    updateReputation(15);
    try {
      if (content) {
        const detectedMood = await analyzePostMood(content);
        setPosts(prev => prev.map(p => {
          if (p.id === tempId) return { ...p, mood: detectedMood };
          return p;
        }));
      }
    } catch (e) {
      console.error("Failed to analyze post mood", e);
    }
  };

  const likePost = (postId: string) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        const isLiked = !post.isLiked;
        if (isLiked && post.likes + 1 >= 5 && post.author.id === currentUser.id) {
           const updatedUser = checkAndAwardBadge(currentUser, 'b9');
           if (updatedUser !== currentUser) setCurrentUser(updatedUser);
        }
        return {
          ...post,
          likes: isLiked ? post.likes - 1 : post.likes + 1,
          isLiked: isLiked
        };
      }
      return post;
    }));
  };

  const votePoll = (postId: string, optionId: string) => {
    setPosts(posts.map(post => {
      if (post.id === postId && post.poll) {
        const poll = post.poll;
        const hasVoted = poll.options.some(opt => opt.isVoted);
        if (hasVoted) return post;
        const newPollCount = (currentUser.pollsParticipated || 0) + 1;
        let updatedUser: User = {
           ...currentUser, 
           pollsParticipated: newPollCount,
           reputationScore: (currentUser.reputationScore || 0) + 5 
        };
        if (newPollCount >= 3) {
           updatedUser = checkAndAwardBadge(updatedUser, 'b8');
        }
        setCurrentUser(updatedUser);
        return {
          ...post,
          poll: {
            ...poll,
            totalVotes: (poll.totalVotes || 0) + 1,
            options: poll.options.map(opt => 
              opt.id === optionId 
                ? { ...opt, votes: (opt.votes || 0) + 1, isVoted: true } 
                : opt
            )
          }
        };
      }
      return post;
    }));
  };

  const hidePost = (postId: string) => {
    setHiddenPostIds(prev => new Set(prev).add(postId));
  };

  const addComment = (postId: string, text: string) => {
    let author = currentUser;
    let content = text;
    if (text.includes(": ")) {
        const parts = text.split(": ");
        if (parts.length > 1) {
             content = parts.slice(1).join(": ");
             author = {
                 ...currentUser,
                 id: `sim-${Date.now()}-${Math.random()}`,
                 name: parts[0],
                 handle: `@${parts[0].replace(/\s/g, '').toLowerCase()}`,
                 avatar: `https://picsum.photos/seed/${parts[0]}/150/150`,
                 followers: 0,
                 following: 0
             };
        }
    }
    const newComment: Comment = {
      id: Date.now().toString() + Math.random(),
      author: author,
      content: content,
      timestamp: 'Just now',
      likes: 0
    };
    setPosts(posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          comments: [...post.comments, newComment]
        };
      }
      return post;
    }));
  };

  const markNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const followUser = (userId: string) => {
    setUsers(prevUsers => prevUsers.map(user => {
      if (user.id === userId) {
        return { ...user, isFollowing: !user.isFollowing };
      }
      return user;
    }));
    if (viewingUser && viewingUser.id === userId) {
      setViewingUser(prev => prev ? { ...prev, isFollowing: !prev.isFollowing } : null);
    }
  };

  const toggleGroupJoin = (groupId: string) => {
    setGroups(groups.map(group => {
      if (group.id === groupId) {
        return { 
          ...group, 
          isJoined: !group.isJoined,
          members: group.isJoined ? group.members - 1 : group.members + 1
        };
      }
      return group;
    }));
    if (viewingCommunity && viewingCommunity.id === groupId) {
       setViewingCommunity(prev => prev ? {
          ...prev, 
          isJoined: !prev.isJoined,
          members: prev.isJoined ? prev.members - 1 : prev.members + 1
       } : null);
    }
  };

  const addGroupMember = (groupId: string, user: User) => {
    setGroups(prev => prev.map(g => g.id === groupId ? { ...g, members: g.members + 1 } : g));
    if (viewingCommunity && viewingCommunity.id === groupId) {
       setViewingCommunity(prev => prev ? { ...prev, members: prev.members + 1 } : null);
    }
  };

  const removeGroupMember = (groupId: string, userId: string) => {
    setGroups(prev => prev.map(g => g.id === groupId ? { ...g, members: Math.max(0, g.members - 1) } : g));
    if (viewingCommunity && viewingCommunity.id === groupId) {
       setViewingCommunity(prev => prev ? { ...prev, members: Math.max(0, prev.members - 1) } : null);
    }
  };

  const startGroupCall = (groupId: string, type: 'AUDIO' | 'VIDEO') => {
    const callData = {
      id: `call-${Date.now()}`,
      type,
      isActive: true,
      participants: [currentUser],
      startedAt: Date.now()
    };
    setGroups(prev => prev.map(g => g.id === groupId ? { ...g, activeCall: callData } : g));
    if (viewingCommunity && viewingCommunity.id === groupId) {
      setViewingCommunity(prev => prev ? { ...prev, activeCall: callData } : null);
    }
  };

  const endGroupCall = (groupId: string) => {
    setGroups(prev => prev.map(g => {
      if (g.id === groupId) {
        const { activeCall, ...rest } = g;
        return rest;
      }
      return g;
    }));
    if (viewingCommunity && viewingCommunity.id === groupId) {
      setViewingCommunity(prev => {
        if (!prev) return null;
        const { activeCall, ...rest } = prev;
        return rest;
      });
    }
  };

  const joinGroupCall = (groupId: string) => {
    setGroups(prev => prev.map(g => {
      if (g.id === groupId && g.activeCall) {
        return {
          ...g,
          activeCall: {
            ...g.activeCall,
            participants: [...g.activeCall.participants, currentUser]
          }
        };
      }
      return g;
    }));
    if (viewingCommunity && viewingCommunity.id === groupId && viewingCommunity.activeCall) {
       setViewingCommunity(prev => prev ? {
         ...prev,
         activeCall: {
           ...prev.activeCall!,
           participants: [...prev.activeCall!.participants, currentUser]
         }
       } : null);
    }
  };

  const createGroup = (name: string, description: string, category: string, image?: string) => {
    const newGroup: Group = {
      id: `g-${Date.now()}`,
      name,
      description,
      image: image || `https://picsum.photos/seed/${name}/300/200`,
      members: 1,
      isJoined: true,
      category,
      adminIds: [currentUser.id]
    };
    setGroups(prev => [newGroup, ...prev]);
  };

  const addProduct = (title: string, price: number, currency: string, description: string, category: string, image?: string, video?: string) => {
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      seller: currentUser,
      title,
      price,
      currency,
      description,
      image,
      video,
      category,
      timestamp: 'Just now'
    };
    setProducts([newProduct, ...products]);
  };

  const toggleGeoCircleJoin = (circleId: string) => {
    setGeoCircles(prev => prev.map(gc => {
      if (gc.id === circleId) {
        return {
          ...gc,
          isJoined: !gc.isJoined,
          memberCount: gc.isJoined ? gc.memberCount - 1 : gc.memberCount + 1
        };
      }
      return gc;
    }));
    if (viewingGeoCircle && viewingGeoCircle.id === circleId) {
       setViewingGeoCircle(prev => prev ? {
          ...prev,
          isJoined: !prev.isJoined,
          memberCount: prev.isJoined ? prev.memberCount - 1 : prev.memberCount + 1
       } : null);
    }
  };

  const setVaultPin = (pin: string) => {
    setVaultPinState(pin);
    setIsVaultUnlocked(true);
  };

  const unlockVault = (pin: string) => {
    if (!vaultPin) return false;
    if (pin === vaultPin) { 
      setIsVaultUnlocked(true);
      return true;
    }
    return false;
  };

  const lockVault = () => {
    setIsVaultUnlocked(false);
  };

  const addVaultItem = (title: string, content: string, type: VaultItem['type']) => {
    const newItem: VaultItem = {
      id: `vault-${Date.now()}`,
      title,
      content,
      type,
      date: new Date().toLocaleDateString()
    };
    setVaultItems(prev => [newItem, ...prev]);
  };

  const addStory = (mediaUrl: string, type: 'image' | 'video', timestamp: number = Date.now()) => {
    const newStory: Story = {
      id: `story-${Date.now()}`,
      user: currentUser,
      mediaUrl,
      type,
      isViewed: false,
      timestamp
    };
    setStories(prev => [newStory, ...prev]);
  };

  const deleteStory = (storyId: string) => {
    setStories(prev => prev.filter(s => s.id !== storyId));
  };

  const toggleSafeMode = () => {
    setSafeMode(prev => !prev);
  };

  const deleteUser = (userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
    setPosts(prev => prev.filter(p => p.author.id !== userId));
  };

  const banUser = (userId: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isBanned: !u.isBanned } : u));
  };

  const deletePostGlobal = (postId: string) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
  };

  const verifyUser = (userId: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isVerified: !u.isVerified } : u));
  };

  return (
    <AppContext.Provider value={{
      isAuthenticated,
      currentUser,
      login,
      signup,
      loginWithPhone,
      logout,
      updateUserProfile,
      setUserStatus,
      currentView,
      setCurrentView,
      viewingUser,
      navigateToProfile,
      viewingCommunity,
      navigateToCommunity,
      viewingGeoCircle,
      navigateToGeoCircle,
      viewingPostId,
      setViewingPostId,
      navigateToPost,
      activeConversationUser,
      setActiveConversationUser,
      startChat,
      blockedUsers,
      blockUser,
      unblockUser,
      mutedUsers,
      toggleMuteUser,
      chatHistory,
      clearChat,
      sendMessage,
      theme,
      toggleTheme,
      posts, 
      filteredPosts, 
      users,
      notifications,
      markNotificationsRead,
      stories,
      addStory,
      deleteStory,
      groups,
      products,
      searchQuery,
      setSearchQuery,
      arExperiences,
      virtualEvents,
      geoCircles,
      toggleGeoCircleJoin,
      memories,
      memoryClusters,
      vaultItems,
      addVaultItem,
      isVaultUnlocked,
      hasSetPin: !!vaultPin,
      setVaultPin,
      unlockVault,
      lockVault,
      profileVisits,
      recordProfileVisit,
      currentMood,
      setMood: setCurrentMood,
      feedPreferences,
      updateFeedPreferences,
      safeMode,
      toggleSafeMode,
      aiCompanion,
      createAICompanion,
      updateAICompanion,
      triggerAIPost,
      getFeedSummary,
      createPost,
      likePost,
      hidePost,
      votePoll,
      addComment,
      followUser,
      toggleGroupJoin,
      addGroupMember,
      removeGroupMember,
      startGroupCall,
      endGroupCall,
      joinGroupCall,
      createGroup,
      addProduct,
      allPersonas,
      switchPersona,
      addNewPersona,
      addFunds,
      tipUser,
      unlockPost,
      identityCredentials,
      identityDocuments,
      verifyCredential,
      addIdentityDocument,
      deleteUser,
      banUser,
      deletePostGlobal,
      verifyUser,
      isContactSyncOpen,
      setContactSyncOpen,
      createAdCampaign,
      trackAdClick,
      activeAds
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
