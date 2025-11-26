
import React, { useState, useEffect } from 'react';
import { Menu, Globe, Leaf, Flame, Brain, Layers, X, Search, Home, Users, ShoppingBag, MessageSquare, User as UserIcon, Moon, Sun, LogOut, Shield, Lock, Zap, ArrowLeft, Briefcase, Megaphone } from 'lucide-react';
import { AppProvider, useAppContext } from './contexts/AppContext';
import { ViewState, User, Mood, Group, UserStatus } from './types';

// Components
import Sidebar from './components/Sidebar';
import RightBar from './components/RightBar';
import CreatePost from './components/CreatePost';
import PostCard from './components/PostCard';
import Avatar from './components/Avatar';
import MessagesView from './components/MessagesView';
import LiveCallModal from './components/LiveCallModal';
import AuthScreen from './components/AuthScreen';
import Stories from './components/Stories';
import NotificationsView from './components/NotificationsView';
import ExploreView from './components/ExploreView';
import CommunitiesView from './components/CommunitiesView';
import CommunityDetailView from './components/CommunityDetailView';
import MarketplaceView from './components/MarketplaceView';
import AICompanionView from './components/AICompanionView';
import MixedRealityView from './components/MixedRealityView';
import VoiceRoomsView from './components/VoiceRoomsView'; 
import GeoCirclesView from './components/GeoCirclesView';
import GeoCircleDetailView from './components/GeoCircleDetailView'; 
import MemoryLaneView from './components/MemoryLaneView'; 
import IdentityWalletView from './components/IdentityWalletView'; 
import ProfileView from './components/ProfileView';
import SuggestedFriendsTicker from './components/SuggestedFriendsTicker';
import SyncContactsModal from './components/SyncContactsModal';
import AdsManagerView from './components/AdsManagerView';

const MoodSelector: React.FC = () => {
  const { currentMood, setMood } = useAppContext();

  const moods: { id: Mood; label: string; icon: React.ElementType; color: string }[] = [
    { id: 'ALL', label: 'All', icon: Layers, color: 'text-slate-500' },
    { id: 'RELAX', label: 'Relax', icon: Leaf, color: 'text-emerald-500' },
    { id: 'INSPIRE', label: 'Inspire', icon: Flame, color: 'text-orange-500' },
    { id: 'FOCUS', label: 'Focus', icon: Brain, color: 'text-indigo-500' },
  ];

  return (
    <div className="flex space-x-2 mb-6 overflow-x-auto no-scrollbar pb-1">
      {moods.map((m) => {
        const Icon = m.icon;
        const isActive = currentMood === m.id;
        return (
          <button
            key={m.id}
            onClick={() => setMood(m.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-semibold transition-all border ${
              isActive
                ? 'bg-white dark:bg-slate-800 border-indigo-500 ring-1 ring-indigo-500 shadow-sm'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Icon size={16} className={isActive ? 'text-indigo-600 dark:text-indigo-400' : m.color} />
            <span className={isActive ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}>{m.label}</span>
          </button>
        );
      })}
    </div>
  );
};

const MainLayout: React.FC = () => {
  const { 
    currentUser, 
    filteredPosts, 
    createPost, 
    likePost, 
    addComment,
    currentView,
    setCurrentView,
    searchQuery,
    setSearchQuery,
    setMood,
    viewingPostId,
    setViewingPostId,
    activeConversationUser,
    theme,
    toggleTheme,
    logout,
    safeMode,
    toggleSafeMode,
    users,
    groups,
    navigateToProfile,
    navigateToCommunity,
    setUserStatus
  } = useAppContext();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Mobile Search State
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');
  const [filteredMobileResults, setFilteredMobileResults] = useState<{users: User[], groups: Group[]}>({ users: [], groups: [] });

  // Call State
  const [isCallOpen, setIsCallOpen] = useState(false);
  const [callTarget, setCallTarget] = useState<User | null>(null);
  const [isVideoCall, setIsVideoCall] = useState(false);

  // Scroll to specific post when navigated from notification
  useEffect(() => {
    if (viewingPostId && currentView === ViewState.HOME) {
      setTimeout(() => {
        const element = document.getElementById(`post-${viewingPostId}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.classList.add('ring-2', 'ring-indigo-500', 'ring-offset-2', 'dark:ring-offset-slate-950', 'transition-all', 'duration-500');
          setTimeout(() => {
            element.classList.remove('ring-2', 'ring-indigo-500', 'ring-offset-2', 'dark:ring-offset-slate-950');
            setViewingPostId(null);
          }, 2000);
        }
      }, 300);
    }
  }, [viewingPostId, currentView, filteredPosts]);

  // Live Search Filtering for Mobile Header
  useEffect(() => {
    if (mobileSearchQuery.trim()) {
      const query = mobileSearchQuery.toLowerCase();
      const matchedUsers = users.filter(u => 
        u.name.toLowerCase().includes(query) || 
        u.handle.toLowerCase().includes(query)
      ).slice(0, 3);
      
      const matchedGroups = groups.filter(g => 
        g.name.toLowerCase().includes(query) || 
        g.category.toLowerCase().includes(query)
      ).slice(0, 3);
      
      setFilteredMobileResults({ users: matchedUsers, groups: matchedGroups });
    } else {
      setFilteredMobileResults({ users: [], groups: [] });
    }
  }, [mobileSearchQuery, users, groups]);

  const handleMobileSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mobileSearchQuery.trim()) {
      setSearchQuery(mobileSearchQuery);
      setCurrentView(ViewState.EXPLORE);
      setIsMobileSearchOpen(false);
      setMobileSearchQuery('');
    }
  };

  const startCall = (user: User, video: boolean) => {
    setCallTarget(user);
    setIsVideoCall(video);
    setIsCallOpen(true);
  };

  const handleStatusChange = (status: UserStatus) => {
    setUserStatus(status);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex justify-center transition-colors duration-300">
      {/* Global Modals */}
      <SyncContactsModal />

      {/* Main Container constrained to max width */}
      <div className="w-full max-w-7xl flex relative">
        
        {/* Left Sidebar */}
        <Sidebar currentView={currentView} onChangeView={setCurrentView} />

        {/* Mobile Header */}
        <div className="md:hidden fixed top-0 left-0 right-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 z-50 px-4 flex items-center shadow-sm transition-colors duration-300 h-16">
           {/* Brand - Always Visible */}
           <div className="flex items-center space-x-2 shrink-0 mr-2" onClick={() => { setCurrentView(ViewState.HOME); setIsMobileSearchOpen(false); setMobileSearchQuery(''); }}>
             <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-indigo-200 dark:shadow-none shadow-sm">
               <Zap size={20} fill="currentColor" className="text-yellow-300" />
             </div>
             <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                Zingoo
             </span>
           </div>

           {isMobileSearchOpen ? (
              <div className="flex-1 flex items-center animate-in fade-in slide-in-from-right-5 duration-200 min-w-0 ml-2">
                  <form onSubmit={handleMobileSearchSubmit} className="flex-1 relative">
                      <input 
                          autoFocus
                          type="text" 
                          value={mobileSearchQuery}
                          onChange={(e) => setMobileSearchQuery(e.target.value)}
                          placeholder="Search..."
                          className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-full py-2 pl-4 pr-8 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 transition-all placeholder-slate-400"
                      />
                      <button type="button" onClick={() => { setIsMobileSearchOpen(false); setMobileSearchQuery(''); }} className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5">
                          <X size={16} />
                      </button>
                  </form>
              </div>
           ) : (
              <>
                 <div className="flex-1"></div>
                 
                 <div className="flex items-center space-x-1">
                    <button 
                      onClick={() => setIsMobileSearchOpen(true)}
                      className="w-10 h-10 flex items-center justify-center rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    >
                       <Search size={24} />
                    </button>

                    <button 
                      onClick={() => setCurrentView(ViewState.MESSAGES)} 
                      className={`w-10 h-10 flex items-center justify-center rounded-full transition relative shrink-0 ${currentView === ViewState.MESSAGES ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                    >
                      <MessageSquare size={24} />
                      <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-900"></span>
                    </button>
                 </div>
              </>
           )}

           {/* Dropdown Results Overlay */}
           {isMobileSearchOpen && mobileSearchQuery.trim() && (filteredMobileResults.users.length > 0 || filteredMobileResults.groups.length > 0) && (
              <div className="absolute top-full left-0 right-0 bg-white dark:bg-slate-900 shadow-xl border-b border-slate-200 dark:border-slate-800 max-h-[60vh] overflow-y-auto z-50 animate-in fade-in zoom-in-95 duration-100">
                  {filteredMobileResults.users.length > 0 && (
                    <div>
                      <div className="px-4 py-2 text-xs font-bold text-slate-400 uppercase bg-slate-50 dark:bg-slate-950 flex items-center">
                        <Users size={12} className="mr-1.5" /> People
                      </div>
                      {filteredMobileResults.users.map(user => (
                        <div 
                          key={user.id} 
                          onClick={() => { navigateToProfile(user); setIsMobileSearchOpen(false); setMobileSearchQuery(''); }}
                          className="flex items-center space-x-3 p-3 px-4 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors border-b border-slate-50 dark:border-slate-800 last:border-none"
                        >
                          <Avatar src={user.avatar} alt={user.name} size="sm" />
                          <div className="overflow-hidden">
                            <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{user.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.handle}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {filteredMobileResults.groups.length > 0 && (
                    <div>
                      <div className="px-4 py-2 text-xs font-bold text-slate-400 uppercase bg-slate-50 dark:bg-slate-950 flex items-center border-t border-slate-100 dark:border-slate-800">
                        <Briefcase size={12} className="mr-1.5" /> Communities
                      </div>
                      {filteredMobileResults.groups.map(group => (
                        <div 
                          key={group.id} 
                          onClick={() => { navigateToCommunity(group); setIsMobileSearchOpen(false); setMobileSearchQuery(''); }}
                          className="flex items-center space-x-3 p-3 px-4 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors border-b border-slate-50 dark:border-slate-800 last:border-none"
                        >
                          <img src={group.image} alt={group.name} className="w-8 h-8 rounded-lg object-cover" />
                          <div className="overflow-hidden">
                            <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{group.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{group.members} members</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div 
                    onClick={handleMobileSearchSubmit}
                    className="p-3 text-center text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer border-t border-slate-100 dark:border-slate-800"
                  >
                    See all results for "{mobileSearchQuery}"
                  </div>
              </div>
           )}
        </div>

        {/* Main Feed Area */}
        <main className={`flex-1 min-w-0 border-r border-slate-200 dark:border-slate-800 md:ml-0 pt-20 md:pt-6 transition-colors duration-300 ${currentView === ViewState.MESSAGES ? 'h-[calc(100vh-5rem)] md:h-auto overflow-hidden md:overflow-visible' : ''}`}>
          <div className={`max-w-3xl mx-auto ${currentView === ViewState.MESSAGES ? 'h-full max-w-full' : 'px-4 pb-28 md:pb-20'}`}>
            
            {/* Conditional Views */}
            {currentView === ViewState.HOME && (
              <>
                 <Stories />
                 
                 {/* Auto-scrolling Suggested Friends Ticker */}
                 <SuggestedFriendsTicker />
                 
                 <CreatePost currentUser={currentUser} onPostCreate={createPost} />
                 
                 {/* Search Banner (Desktop/Tablet only as Mobile has header search) */}
                 {searchQuery && (
                   <div className="hidden md:flex items-center justify-between mb-4 bg-indigo-50 dark:bg-indigo-900/20 p-3 rounded-xl border border-indigo-100 dark:border-indigo-900/30 animate-in fade-in slide-in-from-top-2">
                      <div className="flex items-center space-x-2">
                        <Search size={16} className="text-indigo-600 dark:text-indigo-400" />
                        <span className="text-sm text-indigo-900 dark:text-indigo-100">
                           Results for <span className="font-bold">"{searchQuery}"</span>
                        </span>
                      </div>
                      <button 
                        onClick={() => setSearchQuery('')} 
                        className="p-1.5 hover:bg-white/50 dark:hover:bg-white/10 rounded-full text-indigo-700 dark:text-indigo-300 transition"
                      >
                        <X size={16} />
                      </button>
                   </div>
                 )}

                 {/* AI Mood Feed Engine */}
                 <div className="flex items-center justify-between mb-2">
                   <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">AI Feed Engine</h3>
                   <button onClick={toggleSafeMode} className={`text-[10px] px-2 py-0.5 rounded-full flex items-center font-bold transition-colors ${safeMode ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-500'}`}>
                      {safeMode ? <Shield size={10} className="mr-1" /> : <Lock size={10} className="mr-1" />}
                      {safeMode ? 'Safe Mode On' : 'Safe Mode Off'}
                   </button>
                 </div>
                 <MoodSelector />

                 {/* Posts Feed */}
                 <div className="space-y-6">
                   {filteredPosts.length > 0 ? (
                     filteredPosts.map(post => (
                       <div key={post.id} id={`post-${post.id}`} className="rounded-xl transition-all duration-300">
                         <PostCard 
                           post={post} 
                           onLike={likePost} 
                           onAddComment={addComment} 
                         />
                       </div>
                     ))
                   ) : (
                     <div className="text-center py-10 text-slate-500">
                       <p>No posts found matching your criteria.</p>
                       <button 
                         onClick={() => { setSearchQuery(''); setMood('ALL'); }} 
                         className="text-indigo-600 font-semibold mt-2"
                       >Clear Filters</button>
                     </div>
                   )}
                 </div>
              </>
            )}

            {currentView === ViewState.MESSAGES && (
              <MessagesView onStartCall={startCall} />
            )}

            {currentView === ViewState.NOTIFICATIONS && (
              <NotificationsView />
            )}

            {currentView === ViewState.EXPLORE && (
              <ExploreView />
            )}

            {currentView === ViewState.COMMUNITIES && (
              <CommunitiesView />
            )}

            {currentView === ViewState.COMMUNITY_DETAIL && (
              <CommunityDetailView />
            )}

            {currentView === ViewState.VOICE_ROOMS && (
              <VoiceRoomsView />
            )}
            
            {currentView === ViewState.GEO_CIRCLES && (
              <GeoCirclesView />
            )}

            {currentView === ViewState.GEO_CIRCLE_DETAIL && (
              <GeoCircleDetailView />
            )}

            {currentView === ViewState.MARKETPLACE && (
              <MarketplaceView />
            )}

            {currentView === ViewState.ADS_MANAGER && (
              <AdsManagerView />
            )}

            {currentView === ViewState.AI_COMPANION && (
              <AICompanionView />
            )}
            
            {currentView === ViewState.MIXED_REALITY && (
              <MixedRealityView />
            )}

            {currentView === ViewState.MEMORY_LANE && (
              <MemoryLaneView />
            )}

            {currentView === ViewState.IDENTITY_WALLET && (
              <IdentityWalletView />
            )}

            {currentView === ViewState.SETTINGS && (
              <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden transition-colors duration-300">
                <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
                  <p className="text-slate-500 dark:text-slate-400">Manage your account preferences</p>
                </div>
                <div className="p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white">Private Account</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Only followers can see your posts</p>
                    </div>
                    <div className="w-12 h-6 bg-slate-200 dark:bg-slate-700 rounded-full relative cursor-pointer">
                      <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 left-0.5 shadow-sm"></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white">Notifications</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Push notifications for new activities</p>
                    </div>
                    <div className="w-12 h-6 bg-indigo-600 rounded-full relative cursor-pointer">
                      <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 right-0.5 shadow-sm"></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentView === ViewState.PROFILE && (
              <ProfileView />
            )}

          </div>
        </main>

        {/* Right Sidebar */}
        <div className={currentView === ViewState.MESSAGES ? 'hidden xl:block' : ''}>
           <RightBar />
        </div>

      </div>
      
      {/* Creative Mobile Bottom Navigation Bar (Docked & Gap Free) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50">
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 flex justify-between items-center h-16 px-6 relative shadow-[0_-4px_20px_rgba(0,0,0,0.05)] dark:shadow-none pb-safe">
          <button 
            onClick={() => { setCurrentView(ViewState.HOME); setIsMobileMenuOpen(false); }} 
            className={`relative flex flex-col items-center justify-center transition-all duration-300 ${currentView === ViewState.HOME ? 'text-indigo-600 -translate-y-1' : 'text-slate-400'}`}
          >
            <Home size={22} strokeWidth={currentView === ViewState.HOME ? 2.5 : 2} />
            {currentView === ViewState.HOME && <span className="w-1 h-1 bg-indigo-600 rounded-full absolute -bottom-2"></span>}
          </button>
          <button 
            onClick={() => { setCurrentView(ViewState.COMMUNITIES); setIsMobileMenuOpen(false); }} 
            className={`relative flex flex-col items-center justify-center transition-all duration-300 ${currentView === ViewState.COMMUNITIES ? 'text-indigo-600 -translate-y-1' : 'text-slate-400'}`}
          >
            <Users size={22} strokeWidth={currentView === ViewState.COMMUNITIES ? 2.5 : 2} />
            {currentView === ViewState.COMMUNITIES && <span className="w-1 h-1 bg-indigo-600 rounded-full absolute -bottom-2"></span>}
          </button>
          
          {/* Floating Action Button (Center) */}
          <div className="relative -top-8">
             <button 
               onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
               className="w-14 h-14 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-full shadow-lg shadow-indigo-600/30 flex items-center justify-center text-white transform transition active:scale-95 border-4 border-white dark:border-slate-900"
             >
                <Menu size={24} strokeWidth={2.5} className={`transition-transform duration-300 ${isMobileMenuOpen ? 'rotate-90' : ''}`} />
             </button>
          </div>

          <button 
            onClick={() => { setCurrentView(ViewState.MARKETPLACE); setIsMobileMenuOpen(false); }} 
            className={`relative flex flex-col items-center justify-center transition-all duration-300 ${currentView === ViewState.MARKETPLACE ? 'text-indigo-600 -translate-y-1' : 'text-slate-400'}`}
          >
            <ShoppingBag size={22} strokeWidth={currentView === ViewState.MARKETPLACE ? 2.5 : 2} />
            {currentView === ViewState.MARKETPLACE && <span className="w-1 h-1 bg-indigo-600 rounded-full absolute -bottom-2"></span>}
          </button>
          <button 
            onClick={() => { navigateToProfile(currentUser); setIsMobileMenuOpen(false); }} 
            className={`relative flex flex-col items-center justify-center transition-all duration-300 ${currentView === ViewState.PROFILE ? 'text-indigo-600 -translate-y-1' : 'text-slate-400'}`}
          >
            <UserIcon size={22} strokeWidth={currentView === ViewState.PROFILE ? 2.5 : 2} />
            {currentView === ViewState.PROFILE && <span className="w-1 h-1 bg-indigo-600 rounded-full absolute -bottom-2"></span>}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay (Extended) */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl transition-all duration-300 pt-24 pb-24 overflow-y-auto animate-in slide-in-from-bottom-10">
           <div className="px-6 space-y-8">
              {/* Status Selector */}
              <div>
                 <h3 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-wider">Set Status</h3>
                 <div className="grid grid-cols-3 gap-3">
                    <button 
                      onClick={() => handleStatusChange('ONLINE')}
                      className={`py-2.5 rounded-xl text-sm font-bold border transition-colors flex flex-col items-center justify-center gap-1 ${currentUser.status === 'ONLINE' ? 'bg-green-50 text-green-600 border-green-200 dark:bg-green-900/20 dark:border-green-900' : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                    >
                       <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                       Online
                    </button>
                    <button 
                      onClick={() => handleStatusChange('AWAY')}
                      className={`py-2.5 rounded-xl text-sm font-bold border transition-colors flex flex-col items-center justify-center gap-1 ${currentUser.status === 'AWAY' ? 'bg-yellow-50 text-yellow-600 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-900' : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                    >
                       <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                       Away
                    </button>
                    <button 
                      onClick={() => handleStatusChange('OFFLINE')}
                      className={`py-2.5 rounded-xl text-sm font-bold border transition-colors flex flex-col items-center justify-center gap-1 ${currentUser.status === 'OFFLINE' ? 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:border-slate-600' : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                    >
                       <div className="w-3 h-3 border-2 border-slate-400 rounded-full"></div>
                       Invisible
                    </button>
                 </div>
              </div>

              <div>
                 <h3 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-wider">Explore</h3>
                 <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => {setCurrentView(ViewState.VOICE_ROOMS); setIsMobileMenuOpen(false)}}
                      className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800"
                    >
                       <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full flex items-center justify-center mb-2">
                          <Zap size={20} />
                       </div>
                       <span className="font-semibold text-sm text-slate-900 dark:text-white">Voice Rooms</span>
                    </button>
                    <button 
                      onClick={() => {setCurrentView(ViewState.GEO_CIRCLES); setIsMobileMenuOpen(false)}}
                      className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800"
                    >
                       <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mb-2">
                          <Leaf size={20} />
                       </div>
                       <span className="font-semibold text-sm text-slate-900 dark:text-white">Geo Circles</span>
                    </button>
                    <button 
                      onClick={() => {setCurrentView(ViewState.MIXED_REALITY); setIsMobileMenuOpen(false)}}
                      className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800"
                    >
                       <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center mb-2">
                          <Layers size={20} />
                       </div>
                       <span className="font-semibold text-sm text-slate-900 dark:text-white">Mixed Reality</span>
                    </button>
                    <button 
                      onClick={() => {setCurrentView(ViewState.MEMORY_LANE); setIsMobileMenuOpen(false)}}
                      className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800"
                    >
                       <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 rounded-full flex items-center justify-center mb-2">
                          <Flame size={20} />
                       </div>
                       <span className="font-semibold text-sm text-slate-900 dark:text-white">Memories</span>
                    </button>
                 </div>
              </div>

              <div>
                 <h3 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-wider">Personal</h3>
                 <div className="space-y-2">
                    <button 
                      onClick={() => {setCurrentView(ViewState.AI_COMPANION); setIsMobileMenuOpen(false)}}
                      className="flex items-center space-x-4 w-full p-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800 transition shadow-sm"
                    >
                       <Brain size={20} className="text-indigo-500" />
                       <span className="text-base font-bold text-slate-900 dark:text-white">AI Companion</span>
                    </button>
                    <button 
                      onClick={() => {setCurrentView(ViewState.ADS_MANAGER); setIsMobileMenuOpen(false)}}
                      className="flex items-center space-x-4 w-full p-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800 transition shadow-sm"
                    >
                       <Megaphone size={20} className="text-orange-500" />
                       <span className="text-base font-bold text-slate-900 dark:text-white">Ad Campaigns</span>
                    </button>
                    <button 
                      onClick={() => {setCurrentView(ViewState.IDENTITY_WALLET); setIsMobileMenuOpen(false)}}
                      className="flex items-center space-x-4 w-full p-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800 transition shadow-sm"
                    >
                       <UserIcon size={20} className="text-blue-500" />
                       <span className="text-base font-bold text-slate-900 dark:text-white">Digital ID</span>
                    </button>
                 </div>
              </div>

              {/* Settings Section */}
              <div>
                 <h3 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-wider">Settings & Preferences</h3>
                 <div className="space-y-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                    
                    {/* Safe Mode Toggle */}
                    <div className="flex items-center justify-between">
                       <div className="flex items-center space-x-3">
                          <Shield size={20} className={safeMode ? "text-green-500" : "text-slate-400"} />
                          <span className="font-medium text-slate-900 dark:text-white">Safe Mode</span>
                       </div>
                       <div 
                         onClick={toggleSafeMode}
                         className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${safeMode ? 'bg-green-500' : 'bg-slate-200 dark:bg-slate-700'}`}
                       >
                          <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-all ${safeMode ? 'left-6' : 'left-0.5'}`}></div>
                       </div>
                    </div>

                    {/* Dark Mode Toggle */}
                    <div className="flex items-center justify-between">
                       <div className="flex items-center space-x-3">
                          {theme === 'dark' ? <Moon size={20} className="text-indigo-400"/> : <Sun size={20} className="text-orange-400"/>}
                          <span className="font-medium text-slate-900 dark:text-white">Dark Mode</span>
                       </div>
                       <div 
                         onClick={toggleTheme}
                         className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${theme === 'dark' ? 'bg-indigo-600' : 'bg-slate-200'}`}
                       >
                          <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-all ${theme === 'dark' ? 'left-6' : 'left-0.5'}`}></div>
                       </div>
                    </div>

                    <div className="h-px bg-slate-100 dark:bg-slate-800"></div>

                    {/* Logout */}
                    <button 
                       onClick={logout}
                       className="flex items-center space-x-3 w-full text-red-500 font-medium"
                    >
                       <LogOut size={20} />
                       <span>Sign Out</span>
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Live Call Modal */}
      {isCallOpen && callTarget && (
        <LiveCallModal 
          isOpen={isCallOpen}
          targetUser={callTarget}
          initialVideoEnabled={isVideoCall}
          onClose={() => setIsCallOpen(false)}
        />
      )}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAppContext();
  return isAuthenticated ? <MainLayout /> : <AuthScreen />;
}

export default App;
