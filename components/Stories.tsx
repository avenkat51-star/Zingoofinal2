
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Plus, X, Play, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import Avatar from './Avatar';
import { Story, User } from '../types';

const Stories: React.FC = () => {
  const { currentUser, stories, addStory, deleteStory, navigateToProfile } = useAppContext();
  
  // Viewer State
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [activeAuthorIndex, setActiveAuthorIndex] = useState(0);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  // Swipe State
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressInterval = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // 1. Group stories by User and sort them
  const { storyAuthors, storiesByAuthor } = useMemo(() => {
    const groups = new Map<string, Story[]>();
    const authorMap = new Map<string, User>();

    // Group stories
    stories.forEach(s => {
      if (!groups.has(s.user.id)) {
        groups.set(s.user.id, []);
        authorMap.set(s.user.id, s.user);
      }
      groups.get(s.user.id)?.push(s);
    });

    // Sort stories within groups (oldest first)
    groups.forEach((list) => list.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0)));

    // Create ordered list of authors
    const authors: User[] = [];
    
    // Current user first if they have stories
    if (groups.has(currentUser.id)) {
      authors.push(currentUser);
    }

    // Then others
    for (const [id, user] of authorMap.entries()) {
      if (id !== currentUser.id) authors.push(user);
    }

    return { storyAuthors: authors, storiesByAuthor: groups };
  }, [stories, currentUser]);

  // Derived state for current view
  const activeAuthor = storyAuthors[activeAuthorIndex];
  const currentStories = activeAuthor ? storiesByAuthor.get(activeAuthor.id) || [] : [];
  const activeStory = currentStories[currentStoryIndex];

  const myStories = storiesByAuthor.get(currentUser.id) || [];

  // Cleanup timer
  useEffect(() => {
    return () => {
      if (progressInterval.current) window.clearInterval(progressInterval.current);
    };
  }, []);

  // Progress Timer Logic
  useEffect(() => {
    if (!isViewerOpen || !activeStory || isPaused) return;

    setProgress(0);
    if (progressInterval.current) window.clearInterval(progressInterval.current);

    if (activeStory.type === 'image') {
      const DURATION = 5000; // 5 seconds per image
      const INTERVAL = 50; 
      const step = (INTERVAL / DURATION) * 100;

      progressInterval.current = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            handleNext();
            return 100;
          }
          return prev + step;
        });
      }, INTERVAL);
    } 
    // Videos handle their own progress via onTimeUpdate
  }, [activeStory, isViewerOpen, isPaused]); // Depend on activeStory ID/Index

  // Navigation Logic
  const handleNext = () => {
    // 1. Next story in current user's queue
    if (currentStoryIndex < currentStories.length - 1) {
      setCurrentStoryIndex(prev => prev + 1);
      setProgress(0);
    } 
    // 2. Next user
    else if (activeAuthorIndex < storyAuthors.length - 1) {
      setActiveAuthorIndex(prev => prev + 1);
      setCurrentStoryIndex(0);
      setProgress(0);
    } 
    // 3. End of all stories
    else {
      closeViewer();
    }
  };

  const handlePrev = () => {
    // 1. Previous story in current user's queue
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(prev => prev - 1);
      setProgress(0);
    } 
    // 2. Previous user (go to their last story)
    else if (activeAuthorIndex > 0) {
      const prevAuthorIdx = activeAuthorIndex - 1;
      const prevAuthor = storyAuthors[prevAuthorIdx];
      const prevStories = storiesByAuthor.get(prevAuthor.id) || [];
      
      setActiveAuthorIndex(prevAuthorIdx);
      setCurrentStoryIndex(Math.max(0, prevStories.length - 1));
      setProgress(0);
    } 
    // 3. Start of all stories
    else {
      setCurrentStoryIndex(0);
      setProgress(0);
    }
  };

  const openViewer = (authorId: string) => {
    const index = storyAuthors.findIndex(u => u.id === authorId);
    if (index !== -1) {
      setActiveAuthorIndex(index);
      setCurrentStoryIndex(0);
      setIsViewerOpen(true);
      setIsPaused(false);
      setProgress(0);
    }
  };

  const closeViewer = () => {
    setIsViewerOpen(false);
    setCurrentStoryIndex(0);
    setProgress(0);
    setIsPaused(false);
  };

  const handleDeleteStory = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!activeStory) return;

    if (window.confirm("Delete this story?")) {
      // If it's the only story, close viewer after delete
      if (storyAuthors.length === 1 && currentStories.length === 1) {
        closeViewer();
      } else if (currentStories.length === 1) {
         // If last story of user, but other users exist, force next user logic roughly
         // but simplify by just closing or handling gracefully
         // Simple approach: delete and let React state update
      }
      deleteStory(activeStory.id);
      // If we deleted the last story item but others remain, logic might jump. 
      // Effect hooks will handle re-render, but index bounds check is good.
      if (currentStoryIndex > 0) setCurrentStoryIndex(i => i - 1);
    }
  };

  // File Upload
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const type = file.type.startsWith('video/') ? 'video' : 'image';
      try {
        const base64 = await fileToBase64(file);
        addStory(base64, type);
      } catch (err) {
        console.error("Error converting file", err);
      }
      e.target.value = ''; 
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  // Video Handling
  const handleVideoUpdate = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    if (isPaused) return;
    const vid = e.currentTarget;
    if (vid.duration) {
      const p = (vid.currentTime / vid.duration) * 100;
      setProgress(p);
    }
  };

  const togglePause = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPaused(!isPaused);
    if (videoRef.current) {
      if (isPaused) videoRef.current.play();
      else videoRef.current.pause();
    }
  };

  // Swipe Handlers
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const onTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    const isSwipe = Math.abs(distance) > 50; 

    if (isSwipe) {
      if (distance > 0) {
        handleNext(); // Swipe Left -> Next
      } else {
        handlePrev(); // Swipe Right -> Prev
      }
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const handleProfileClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeAuthor) {
      navigateToProfile(activeAuthor);
      closeViewer();
    }
  };

  return (
    <>
      {/* Full Screen Viewer */}
      {isViewerOpen && activeStory && (
        <div 
          className="fixed inset-0 z-[60] bg-black flex flex-col items-center justify-center animate-in fade-in duration-200"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
           {/* Progress Bars */}
           <div className="absolute top-4 left-4 right-4 z-50 flex space-x-1">
             {currentStories.map((_, idx) => (
               <div key={idx} className="h-1 bg-white/30 rounded-full flex-1 overflow-hidden">
                 <div 
                   className={`h-full bg-white transition-all duration-100 ease-linear ${
                     idx < currentStoryIndex ? 'w-full' : idx === currentStoryIndex ? '' : 'w-0'
                   }`}
                   style={{ width: idx === currentStoryIndex ? `${progress}%` : undefined }}
                 ></div>
               </div>
             ))}
           </div>

           {/* Header */}
           <div className="absolute top-8 left-4 right-4 z-50 flex justify-between items-center">
             <div 
                className="flex items-center space-x-3 pointer-events-auto cursor-pointer bg-black/20 p-1 pr-3 rounded-full backdrop-blur-sm hover:bg-black/40 transition"
                onClick={handleProfileClick}
             >
               <Avatar src={activeAuthor.avatar} alt={activeAuthor.name} />
               <div>
                 <p className="text-white font-bold text-shadow text-sm hover:underline">{activeAuthor.name}</p>
                 <p className="text-white/70 text-xs">
                   {new Date(activeStory.timestamp || Date.now()).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                 </p>
               </div>
             </div>
             <div className="flex items-center space-x-4 pointer-events-auto">
                {activeAuthor.id === currentUser.id && (
                  <button 
                    onClick={handleDeleteStory}
                    className="text-white/80 hover:text-red-500 p-2 rounded-full"
                  >
                    <Trash2 size={24} />
                  </button>
                )}
                <button onClick={closeViewer} className="text-white p-2 hover:bg-white/20 rounded-full">
                  <X size={24} />
                </button>
             </div>
           </div>

           {/* Content */}
           <div className="w-full h-full relative flex items-center justify-center bg-black">
             {activeStory.type === 'video' ? (
                <video 
                   ref={videoRef}
                   src={activeStory.mediaUrl} 
                   className="w-full h-full object-contain" 
                   autoPlay 
                   playsInline
                   onTimeUpdate={handleVideoUpdate}
                   onEnded={handleNext}
                />
             ) : (
                <img src={activeStory.mediaUrl} className="w-full h-full object-contain" alt="Story" />
             )}
           </div>

           {/* Click Zones */}
           <div className="absolute inset-0 flex z-10">
              <div className="w-1/3 h-full cursor-pointer" onClick={(e) => { e.stopPropagation(); handlePrev(); }}></div>
              <div className="w-1/3 h-full cursor-pointer flex items-center justify-center" onClick={togglePause}>
                 {isPaused && <Play size={48} className="text-white/50" fill="currentColor" />}
              </div> 
              <div className="w-1/3 h-full cursor-pointer" onClick={(e) => { e.stopPropagation(); handleNext(); }}></div>
           </div>

           {/* Desktop Arrows */}
           <button className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 p-2 rounded-full hover:bg-white/30 text-white z-50 hidden md:block pointer-events-auto" onClick={(e) => { e.stopPropagation(); handlePrev(); }}>
             <ChevronLeft size={32} />
           </button>
           <button className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 p-2 rounded-full hover:bg-white/30 text-white z-50 hidden md:block pointer-events-auto" onClick={(e) => { e.stopPropagation(); handleNext(); }}>
             <ChevronRight size={32} />
           </button>
        </div>
      )}

      {/* Stories Rail */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 p-4 mb-6 overflow-x-auto no-scrollbar transition-colors duration-300">
        <div className="flex space-x-4 min-w-max">
          
          {/* My Story */}
          <div className="flex flex-col items-center space-y-2 cursor-pointer group relative">
            <div 
                className={`w-16 h-16 rounded-full p-[2px] ${myStories.length > 0 ? 'bg-gradient-to-tr from-indigo-500 to-purple-600' : 'border-2 border-slate-200 dark:border-slate-700 border-dashed'}`}
                onClick={() => myStories.length > 0 ? openViewer(currentUser.id) : triggerUpload()}
            >
                 <div className="w-full h-full rounded-full border-2 border-white dark:border-slate-900 overflow-hidden relative bg-slate-50 dark:bg-slate-800">
                    <img src={currentUser.avatar} alt="Me" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition" />
                    {myStories.length === 0 && (
                       <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                          <Plus size={20} className="text-white" />
                       </div>
                    )}
                 </div>
            </div>
            <div 
                 onClick={(e) => { e.stopPropagation(); triggerUpload(); }}
                 className="absolute bottom-5 right-0 bg-indigo-600 text-white rounded-full p-1.5 border-2 border-white dark:border-slate-900 hover:scale-110 transition z-10 shadow-sm"
            >
                <Plus size={12} strokeWidth={3} />
            </div>
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Your Story</span>
          </div>

          <input type="file" ref={fileInputRef} className="hidden" accept="image/*,video/*" onChange={handleFileSelect} onClick={(e) => (e.target as HTMLInputElement).value = ''} />

          {/* Other Users */}
          {storyAuthors.filter(u => u.id !== currentUser.id).map(user => {
            const userStories = storiesByAuthor.get(user.id) || [];
            const latestStory = userStories[userStories.length - 1]; // Show latest as thumb? Or first? Usually first unwatched.
            
            return (
              <div 
                key={user.id} 
                onClick={() => openViewer(user.id)}
                className="flex flex-col items-center space-y-2 cursor-pointer group"
              >
                <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 group-hover:from-yellow-300 group-hover:to-purple-500 transition-colors">
                  <div className="w-full h-full rounded-full border-2 border-white dark:border-slate-900 overflow-hidden relative">
                    {latestStory.type === 'video' ? (
                       <video src={latestStory.mediaUrl} className="w-full h-full object-cover" muted />
                    ) : (
                       <img src={latestStory.mediaUrl} alt={user.name} className="w-full h-full object-cover" />
                    )}
                    {latestStory.type === 'video' && (
                       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white drop-shadow-md">
                          <Play size={12} fill="currentColor" />
                       </div>
                    )}
                  </div>
                </div>
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300 w-16 truncate text-center">{user.name.split(' ')[0]}</span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default Stories;
