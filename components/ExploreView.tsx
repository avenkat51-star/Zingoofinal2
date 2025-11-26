
import React, { useEffect, useState, useRef } from 'react';
import { Search, Sparkles, Briefcase, Globe, Heart, MapPin, DollarSign, ExternalLink, Pause, Play, Zap, Newspaper, TrendingUp, Monitor, Palette, Coins, Rocket, Brain, ArrowRight, Radar, Users, UserPlus, Check, CheckCircle, Plus } from 'lucide-react';
import { generateExploreFeed, generateTopicOverview } from '../services/geminiService';
import { ExploreItem, NewsItem, JobItem, Post, User, Group } from '../types';
import { useAppContext } from '../contexts/AppContext';
import Avatar from './Avatar';
import Button from './Button';

const TOPICS = [
  { id: 'Technology', label: 'Tech', icon: Monitor },
  { id: 'Business', label: 'Business', icon: TrendingUp },
  { id: 'Design', label: 'Design', icon: Palette },
  { id: 'Crypto', label: 'Crypto', icon: Coins },
  { id: 'Startups', label: 'Startups', icon: Rocket },
  { id: 'Science', label: 'Science', icon: Zap },
  { id: 'World', label: 'World', icon: Globe },
];

const ExploreView: React.FC = () => {
  const { searchQuery, users, groups, followUser, toggleGroupJoin, navigateToProfile, navigateToCommunity } = useAppContext();
  const [items, setItems] = useState<ExploreItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState<'all' | 'people' | 'communities' | 'news' | 'jobs' | 'social'>('all');
  const [activeTopic, setActiveTopic] = useState<string>('Technology');
  const [searchInput, setSearchInput] = useState('');
  
  // Local Search Results
  const [foundUsers, setFoundUsers] = useState<User[]>([]);
  const [foundGroups, setFoundGroups] = useState<Group[]>([]);

  // AI & Live Updates State
  const [isLiveMode, setIsLiveMode] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isInsightLoading, setIsInsightLoading] = useState(false);
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const updateIntervalRef = useRef<number | null>(null);

  // Sync with Global Search Query (e.g. from Trending Click)
  useEffect(() => {
    if (searchQuery) {
       setActiveTopic(searchQuery);
       setSearchInput(searchQuery);
       setActiveType('all');
    }
  }, [searchQuery]);

  // Perform Local Search (Users & Groups)
  const performLocalSearch = (query: string) => {
    const normalizedQuery = query.toLowerCase().trim();
    if (!normalizedQuery) {
        setFoundUsers([]);
        setFoundGroups([]);
        return;
    }

    const matchingUsers = users.filter(u => 
        u.name.toLowerCase().includes(normalizedQuery) || 
        u.handle.toLowerCase().includes(normalizedQuery)
    );
    setFoundUsers(matchingUsers);

    const matchingGroups = groups.filter(g => 
        g.name.toLowerCase().includes(normalizedQuery) || 
        g.category.toLowerCase().includes(normalizedQuery) ||
        g.description.toLowerCase().includes(normalizedQuery)
    );
    setFoundGroups(matchingGroups);
  };

  // Handle real-time input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     const val = e.target.value;
     setSearchInput(val);
     performLocalSearch(val); // Instant local search
  };

  // Fetch Content (AI + Local)
  const fetchContent = async (topic: string, count: number = 9, append: boolean = false) => {
    if (!append) setLoading(true);
    else setIsUpdating(true);

    // Ensure local search is consistent
    performLocalSearch(topic);

    if (!append) {
        // Fetch AI Insight concurrently if full reload
        setIsInsightLoading(true);
        generateTopicOverview(topic).then(insight => {
            setAiInsight(insight);
            setIsInsightLoading(false);
        });
    }

    const data = await generateExploreFeed(topic, count);
    
    // Ensure data integrity & add fallback avatars
    const enrichedData = data.map((item: any) => {
       if (item.type === 'social') {
          if (!item.author) item.author = { name: 'Superb User', handle: '@user', avatar: '' };
          if (!item.author.avatar) item.author.avatar = `https://picsum.photos/seed/${item.author.handle || 'random'}/150/150`;
       }
       return item;
    });
    
    if (append) {
       setItems(prev => [...enrichedData, ...prev]); // Prepend new items for "Live" feel
       setIsUpdating(false);
    } else {
       setItems(enrichedData);
       setLoading(false);
    }
  };

  // Initial Fetch on Topic Change
  useEffect(() => {
    fetchContent(activeTopic);
  }, [activeTopic]);

  // Automatic Live Updates Logic
  useEffect(() => {
    if (isLiveMode && !loading) {
       // Fetch 1 new item every 8 seconds to simulate live feed based on CURRENT topic/search
       updateIntervalRef.current = window.setInterval(() => {
          fetchContent(activeTopic, 1, true);
       }, 8000);
    } else {
       if (updateIntervalRef.current) clearInterval(updateIntervalRef.current);
    }

    return () => {
       if (updateIntervalRef.current) clearInterval(updateIntervalRef.current);
    };
  }, [isLiveMode, activeTopic, loading]);

  const handleSearch = (e: React.FormEvent) => {
     e.preventDefault();
     if (!searchInput.trim()) return;
     
     setActiveTopic(searchInput);
     setActiveType('all');
     setIsLiveMode(true);
  };

  const handleTopicChipClick = (topicId: string) => {
     setActiveTopic(topicId);
     setSearchInput(topicId); // Update search input visually
  };

  // Filter Logic
  const showPeople = (activeType === 'all' || activeType === 'people') && foundUsers.length > 0;
  const showGroups = (activeType === 'all' || activeType === 'communities') && foundGroups.length > 0;
  const filteredItems = items.filter(item => activeType === 'all' || item.type === activeType);

  // --- Render Components ---

  const renderSocialCard = (item: Post & { type: 'social' }) => {
    if (!item.author) return null;
    return (
      <div key={item.id} className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden mb-6 break-inside-avoid hover:shadow-lg dark:hover:shadow-indigo-900/20 transition-all duration-500 animate-in fade-in slide-in-from-bottom-4">
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Avatar src={item.author.avatar} alt={item.author.name} size="sm" />
              <div>
                 <p className="text-sm font-bold text-slate-900 dark:text-white">{item.author.name}</p>
                 <p className="text-xs text-slate-500">{item.timestamp || 'Just now'}</p>
              </div>
            </div>
            <div className="bg-indigo-50 dark:bg-indigo-900/30 p-1.5 rounded-full">
               <Sparkles size={14} className="text-indigo-600 dark:text-indigo-400" />
            </div>
          </div>
          <p className="text-slate-800 dark:text-slate-200 text-sm mb-3 leading-relaxed">{item.content}</p>
          {item.image && (
             <div className="rounded-xl overflow-hidden mb-3 shadow-inner">
                <img src={item.image} alt="Content" className="w-full h-auto object-cover" />
             </div>
          )}
          <div className="flex items-center space-x-4 text-xs text-slate-500 dark:text-slate-400">
             <span className="flex items-center"><Heart size={14} className="mr-1" /> {item.likes}</span>
             <span className="flex items-center">AI Generated</span>
          </div>
        </div>
      </div>
    );
  };

  const renderNewsCard = (item: NewsItem) => (
    <div key={item.id} className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden mb-6 break-inside-avoid relative group animate-in fade-in slide-in-from-bottom-4 duration-500 hover:border-indigo-200 dark:hover:border-slate-700 transition">
      <div className="relative h-48 overflow-hidden">
         <img src={item.imageUrl} alt="News" className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
         <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
         <div className="absolute bottom-3 left-3 right-3">
            <div className="flex items-center space-x-2 mb-1">
               <span className="bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">LIVE</span>
               <span className="text-indigo-200 text-[10px] font-bold uppercase tracking-wider">{item.source}</span>
            </div>
            <h3 className="font-bold text-white leading-tight hover:underline cursor-pointer">
               {item.headline}
            </h3>
         </div>
      </div>
      <div className="p-4">
         <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 mb-3">{item.summary}</p>
         <div className="flex justify-between items-center pt-2 border-t border-slate-50 dark:border-slate-800">
            <span className="text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full">{item.category}</span>
            <button className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition">
               <ExternalLink size={14} />
            </button>
         </div>
      </div>
    </div>
  );

  const renderJobCard = (item: JobItem) => (
    <div key={item.id} className="bg-gradient-to-br from-indigo-50 to-white dark:from-slate-800 dark:to-slate-900 rounded-2xl shadow-sm border border-indigo-100 dark:border-slate-700 p-5 mb-6 break-inside-avoid relative hover:shadow-md transition animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-start mb-3">
         <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white dark:bg-slate-700 rounded-xl shadow-sm flex items-center justify-center text-indigo-600 dark:text-indigo-400 ring-1 ring-indigo-50 dark:ring-slate-600">
               <Briefcase size={20} />
            </div>
            <div>
               <h3 className="font-bold text-slate-900 dark:text-white text-sm">{item.title}</h3>
               <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{item.company}</p>
            </div>
         </div>
      </div>
      
      <div className="flex items-center space-x-4 mb-4 text-xs">
         <div className="flex items-center text-slate-500 dark:text-slate-400">
            <MapPin size={12} className="mr-1" />
            {item.location}
         </div>
         <div className="flex items-center text-green-600 dark:text-green-400 font-bold">
            <DollarSign size={12} className="mr-1" />
            {item.salary}
         </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
         {item.tags?.slice(0, 3).map(tag => (
           <span key={tag} className="px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-[10px] font-medium text-slate-600 dark:text-slate-300">
             {tag}
           </span>
         ))}
      </div>

      <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 rounded-xl transition shadow-lg shadow-indigo-200 dark:shadow-none flex items-center justify-center">
        Apply Now <ArrowRight size={12} className="ml-1"/>
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-2rem)] flex flex-col pb-20 px-4 md:px-0">
      {/* New Hero Search Header */}
      <div className="mb-8 relative">
         <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 rounded-3xl blur-3xl -z-10"></div>
         
         <div className="text-center mb-6 pt-4">
            <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400 mb-2">
               Superb Intelligence
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
               Real-time AI discovery engine powered by Gemini
            </p>
         </div>

         <div className="max-w-2xl mx-auto relative group z-20">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-500"></div>
            <form onSubmit={handleSearch} className="relative flex items-center bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-2">
               <div className="pl-4 pr-2 text-indigo-500 animate-pulse">
                  <Sparkles size={24} />
               </div>
               <input 
                 autoFocus
                 type="text" 
                 value={searchInput}
                 onChange={handleInputChange}
                 placeholder="Ask anything or search people, pages, topics..."
                 className="flex-1 bg-transparent border-none outline-none text-lg text-slate-900 dark:text-white placeholder-slate-400 px-2"
               />
               <button 
                 type="submit"
                 className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-xl transition-all hover:scale-105 shadow-md"
               >
                  <Search size={20} />
               </button>
            </form>
         </div>

         {/* Topic Chips */}
         <div className="flex justify-center mt-6 space-x-3 overflow-x-auto pb-2 no-scrollbar">
            {TOPICS.map(topic => {
               const Icon = topic.icon;
               const isActive = activeTopic === topic.id;
               return (
                  <button
                     key={topic.id}
                     onClick={() => handleTopicChipClick(topic.id)}
                     className={`flex-shrink-0 flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium transition border ${
                        isActive 
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-indigo-300 dark:hover:border-slate-600'
                     }`}
                  >
                     <Icon size={14} />
                     <span>{topic.label}</span>
                  </button>
               );
            })}
         </div>
      </div>

      <div className="flex items-center justify-between mb-4 overflow-x-auto no-scrollbar">
         <div className="flex items-center space-x-2 shrink-0 mr-4">
            <Radar size={18} className={isLiveMode ? "text-red-500 animate-pulse" : "text-slate-400"} />
            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
               {isLiveMode ? 'Live Feed' : 'Feed Paused'}
            </span>
            {isUpdating && <span className="text-xs text-indigo-500 animate-bounce ml-2">New items...</span>}
         </div>
         
         <div className="flex space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg shrink-0">
            {(['all', 'people', 'communities', 'news', 'jobs', 'social'] as const).map(type => (
               <button
                  key={type}
                  onClick={() => setActiveType(type)}
                  className={`px-3 py-1 rounded-md text-xs font-bold transition capitalize ${
                  activeType === type 
                     ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm' 
                     : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                  }`}
               >
                  {type === 'communities' ? 'Groups' : type}
               </button>
            ))}
         </div>
      </div>

      {/* AI Insight Section */}
      {!loading && (
         <div className="mb-6 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-2xl p-1 shadow-lg">
               <div className="bg-white dark:bg-slate-900 rounded-xl p-5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-3 opacity-10">
                     <Brain size={100} className="text-indigo-500" />
                  </div>
                  <h3 className="text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider mb-2 flex items-center">
                     <Sparkles size={12} className="mr-1" /> Superb AI Analysis
                  </h3>
                  {isInsightLoading ? (
                     <div className="flex items-center space-x-2 text-slate-500">
                        <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></span>
                        <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce delay-100"></span>
                        <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce delay-200"></span>
                        <span className="text-sm">Analyzing global trends for {activeTopic}...</span>
                     </div>
                  ) : (
                     <p className="text-slate-800 dark:text-slate-200 text-sm leading-relaxed font-medium">
                        {aiInsight}
                     </p>
                  )}
               </div>
            </div>
         </div>
      )}

      {/* Content Area */}
      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center space-y-6 text-slate-400 min-h-[300px]">
          <div className="relative">
             <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center animate-ping absolute opacity-75"></div>
             <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center relative">
                <Sparkles size={32} className="text-indigo-500 animate-spin" />
             </div>
          </div>
          <p className="font-medium animate-pulse">Curating live {activeTopic} feed...</p>
        </div>
      ) : (
        <div 
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto pr-2 custom-scrollbar"
        >
           {/* Local People Results */}
           {showPeople && (
              <div className="mb-8">
                 <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center">
                    <Users size={20} className="mr-2 text-indigo-500" /> People
                 </h3>
                 <div className="flex space-x-4 overflow-x-auto pb-4 no-scrollbar">
                    {foundUsers.map(user => (
                       <div key={user.id} className="flex-shrink-0 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col items-center text-center shadow-sm hover:shadow-md transition cursor-pointer" onClick={() => navigateToProfile(user)}>
                          <Avatar src={user.avatar} alt={user.name} size="lg" className="mb-2" />
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate w-full">{user.name}</h4>
                          <p className="text-xs text-slate-500 mb-3">{user.handle}</p>
                          <Button 
                             size="sm" 
                             className="w-full text-xs" 
                             variant={user.isFollowing ? "secondary" : "primary"}
                             onClick={(e) => { e.stopPropagation(); followUser(user.id); }}
                          >
                             {user.isFollowing ? "Following" : "Follow"}
                          </Button>
                       </div>
                    ))}
                 </div>
              </div>
           )}

           {/* Local Group Results */}
           {showGroups && (
              <div className="mb-8">
                 <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center">
                    <Briefcase size={20} className="mr-2 text-green-500" /> Communities
                 </h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {foundGroups.map(group => (
                       <div key={group.id} className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-sm hover:shadow-md transition cursor-pointer" onClick={() => navigateToCommunity(group)}>
                          <img src={group.image} alt={group.name} className="w-16 h-16 rounded-lg object-cover mr-4" />
                          <div className="flex-1 min-w-0">
                             <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate">{group.name}</h4>
                             <p className="text-xs text-slate-500">{group.members} members • {group.category}</p>
                          </div>
                          <Button 
                             size="sm" 
                             variant={group.isJoined ? "ghost" : "secondary"}
                             onClick={(e) => { e.stopPropagation(); toggleGroupJoin(group.id); }}
                             className="ml-2"
                          >
                             {group.isJoined ? <CheckCircle size={16} /> : <Plus size={16} />}
                          </Button>
                       </div>
                    ))}
                 </div>
              </div>
           )}

           {/* Global Content Grid */}
           {(activeType === 'all' || ['news', 'jobs', 'social'].includes(activeType)) && (
              <div className="columns-1 md:columns-2 lg:columns-3 gap-6 pb-20 space-y-6">
                 {filteredItems.map((item) => {
                   if (item.type === 'social') return renderSocialCard(item as any);
                   if (item.type === 'news') return renderNewsCard(item as any);
                   if (item.type === 'job') return renderJobCard(item as any);
                   return null;
                 })}
              </div>
           )}
           
           {!loading && filteredItems.length === 0 && !showPeople && !showGroups && (
              <div className="text-center py-20 text-slate-400">
                 <Newspaper size={48} className="mx-auto mb-4 opacity-50" />
                 <p>No results found for "{activeTopic}".</p>
                 <p className="text-sm mt-2">Try searching for a different topic, person, or community.</p>
              </div>
           )}
        </div>
      )}
    </div>
  );
};

export default ExploreView;
