
import React, { useState } from 'react';
import { MapPin, Glasses, Users, Calendar, ArrowRight, Play, Gamepad2, Map as MapIcon, List, X, Info, Brain, Rocket, Target, Layers } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import { ARExperience, VirtualEvent } from '../types';
import ARCameraOverlay from './ARCameraOverlay';
import Button from './Button';

const MixedRealityView: React.FC = () => {
  const { arExperiences, virtualEvents } = useAppContext();
  const [activeExperience, setActiveExperience] = useState<ARExperience | VirtualEvent | undefined>(undefined);
  const [activeMode, setActiveMode] = useState<'GEO' | 'EVENT' | 'HANGOUT' | 'GAME' | 'SCAN' | 'MULTI_GAME' | 'QUIZ' | 'WORKSHOP' | null>(null);
  
  // View States
  const [showMap, setShowMap] = useState(false);
  const [showAllEvents, setShowAllEvents] = useState(false);

  const startAR = (data: ARExperience | VirtualEvent, mode: 'GEO' | 'EVENT' | 'HANGOUT' | 'GAME' | 'MULTI_GAME' | 'QUIZ' | 'WORKSHOP') => {
    setActiveExperience(data);
    setActiveMode(mode);
  };

  const startScan = () => {
    setActiveExperience(undefined);
    setActiveMode('SCAN');
  };

  // Simulate more events for "View All"
  const displayEvents = showAllEvents 
    ? [...virtualEvents, ...virtualEvents.map((e, i) => ({...e, id: e.id + '_dup_' + i, title: 'Encore: ' + e.title}))] 
    : virtualEvents;

  return (
    <div className="max-w-5xl mx-auto pb-20 px-4">
      {activeMode && (
        <ARCameraOverlay 
          data={activeExperience} 
          mode={activeMode} 
          onClose={() => { setActiveExperience(undefined); setActiveMode(null); }} 
        />
      )}

      {/* Cyberpunk Header */}
      <div className="bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 rounded-3xl p-8 text-white mb-12 relative overflow-hidden shadow-2xl border border-white/10">
        {/* Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/30 rounded-full blur-3xl -mr-16 -mt-16"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-end">
          <div>
             <div className="flex items-center space-x-2 mb-3">
                <span className="px-3 py-1 bg-indigo-500/20 border border-indigo-500/50 rounded-full text-xs font-bold text-indigo-300 uppercase tracking-widest backdrop-blur-sm flex items-center">
                   <Glasses size={14} className="mr-2" /> Mixed Reality v2.0
                </span>
             </div>
             <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
                The Metaverse <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">Is Here</span>
             </h1>
             <p className="text-lg text-slate-300 max-w-lg leading-relaxed">
                Immerse yourself in multiplayer games, interactive workshops, and geolocation-based experiences overlaid on your world.
             </p>
          </div>
          <div className="mt-6 md:mt-0">
             <Button onClick={startScan} className="bg-white text-black hover:bg-indigo-50 border-none shadow-[0_0_20px_rgba(255,255,255,0.3)] px-8 py-4 text-lg font-bold">
                Scan Environment
             </Button>
          </div>
        </div>
      </div>

      {/* Gaming Arena Section */}
      <section className="mb-16">
        <div className="flex items-center space-x-3 mb-6">
           <div className="p-2 bg-red-500/10 rounded-lg">
              <Gamepad2 className="text-red-500" size={24} />
           </div>
           <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Gaming Arena</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {/* Multiplayer Card */}
           {arExperiences.filter(e => e.type === 'MULTI_GAME').map(game => (
             <div 
               key={game.id} 
               onClick={() => startAR(game, 'MULTI_GAME')}
               className="group relative bg-slate-900 rounded-2xl overflow-hidden cursor-pointer border border-slate-800 hover:border-red-500/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(239,68,68,0.2)]"
             >
                <div className="h-48 relative">
                   <img src={game.thumbnail} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition duration-500" alt={game.title} />
                   <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent"></div>
                   <div className="absolute top-4 left-4">
                      <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded uppercase tracking-wider animate-pulse">
                         Live Lobby
                      </span>
                   </div>
                   <div className="absolute bottom-4 left-4">
                      <h3 className="text-xl font-bold text-white mb-1">{game.title}</h3>
                      <p className="text-slate-300 text-xs flex items-center">
                         <Users size={12} className="mr-1" /> {game.participants} Players Online
                      </p>
                   </div>
                </div>
                <div className="p-4 flex justify-between items-center bg-slate-900">
                   <span className="text-slate-400 text-xs font-mono">MODE: {game.gameType}</span>
                   <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center group-hover:scale-110 transition">
                      <Play size={14} fill="currentColor" className="text-white" />
                   </div>
                </div>
             </div>
           ))}

           {/* Single Player Games */}
           {arExperiences.filter(e => e.type === 'GAME').map(game => (
             <div 
               key={game.id} 
               onClick={() => startAR(game, 'GAME')}
               className="group relative bg-white dark:bg-slate-900 rounded-2xl overflow-hidden cursor-pointer border border-slate-200 dark:border-slate-800 hover:border-yellow-500 transition shadow-sm hover:shadow-lg"
             >
                <div className="h-32 relative bg-slate-100 dark:bg-slate-800">
                   <img src={game.thumbnail} className="w-full h-full object-cover" alt={game.title} />
                   <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md p-2 rounded-full">
                      <Target size={16} className="text-yellow-400" />
                   </div>
                </div>
                <div className="p-5">
                   <h3 className="font-bold text-slate-900 dark:text-white mb-1">{game.title}</h3>
                   <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">{game.description}</p>
                   <Button size="sm" variant="secondary" className="w-full group-hover:bg-yellow-500 group-hover:text-white transition">Play Solo</Button>
                </div>
             </div>
           ))}
        </div>
      </section>

      {/* Knowledge Hub Section */}
      <section className="mb-16">
        <div className="flex items-center space-x-3 mb-6">
           <div className="p-2 bg-blue-500/10 rounded-lg">
              <Brain className="text-blue-500" size={24} />
           </div>
           <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Knowledge Hub</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           {/* Workshops */}
           {arExperiences.filter(e => e.type === 'WORKSHOP').map(workshop => (
              <div key={workshop.id} onClick={() => startAR(workshop, 'WORKSHOP')} className="flex bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-800 cursor-pointer hover:border-blue-500 transition group">
                 <div className="w-1/3 relative">
                    <img src={workshop.thumbnail} className="w-full h-full object-cover" alt="" />
                    <div className="absolute inset-0 bg-blue-600/20 group-hover:bg-transparent transition"></div>
                 </div>
                 <div className="w-2/3 p-6 flex flex-col justify-center">
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-2">Interactive Workshop</span>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{workshop.title}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{workshop.description}</p>
                    <div className="flex items-center text-slate-400 text-xs">
                       <Users size={12} className="mr-1" /> {workshop.participants} attending
                    </div>
                 </div>
              </div>
           ))}

           {/* Quizzes */}
           {arExperiences.filter(e => e.type === 'QUIZ').map(quiz => (
              <div key={quiz.id} onClick={() => startAR(quiz, 'QUIZ')} className="flex bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-800 cursor-pointer hover:border-purple-500 transition group">
                 <div className="w-1/3 relative bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
                    <Brain size={40} className="text-purple-500" />
                 </div>
                 <div className="w-2/3 p-6 flex flex-col justify-center">
                    <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-2">Geo-Quiz</span>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{quiz.title}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{quiz.description}</p>
                    <div className="flex items-center text-slate-400 text-xs">
                       <MapPin size={12} className="mr-1" /> {quiz.distance} away
                    </div>
                 </div>
              </div>
           ))}
        </div>
      </section>

      {/* Social Spaces & Events */}
      <section className="mb-16">
        <div className="flex items-center justify-between mb-6">
           <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-500/10 rounded-lg">
                 <Users className="text-green-500" size={24} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Social Spaces</h2>
           </div>
           <button onClick={() => setShowMap(!showMap)} className="text-sm font-bold text-indigo-500 hover:underline flex items-center">
              {showMap ? <List size={16} className="mr-1"/> : <MapIcon size={16} className="mr-1"/>}
              {showMap ? 'List View' : 'Map View'}
           </button>
        </div>

        {showMap ? (
           <div className="w-full h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300">
              <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=1000&auto=format&fit=crop')] bg-cover opacity-50"></div>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <div className="bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-full flex items-center">
                    <Info size={16} className="mr-2" /> Simulated AR Map View
                 </div>
              </div>
           </div>
        ) : (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Hangouts */}
              {arExperiences.filter(e => e.type === 'HANGOUT').map(space => (
                 <div key={space.id} onClick={() => startAR(space, 'HANGOUT')} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-green-500 transition cursor-pointer text-center">
                    <div className="w-16 h-16 mx-auto mb-3 rounded-full overflow-hidden ring-2 ring-green-500/50 p-1">
                       <img src={space.thumbnail} className="w-full h-full rounded-full object-cover" alt="" />
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-1">{space.title}</h3>
                    <span className="inline-block bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-xs px-2 py-0.5 rounded-full font-bold">
                       {space.participants} Online
                    </span>
                 </div>
              ))}
              
              {/* Live Events */}
              {displayEvents.map(event => (
                 <div key={event.id} onClick={() => startAR(event, 'EVENT')} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-pink-500 transition cursor-pointer text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-pink-500"></div>
                    <div className="w-16 h-16 mx-auto mb-3 rounded-full overflow-hidden bg-slate-100">
                       <img src={event.coverImage} className="w-full h-full object-cover" alt="" />
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-1">{event.title}</h3>
                    <p className="text-xs text-slate-500 mb-2">by {event.host.name}</p>
                    {event.isLive && <span className="text-[10px] font-bold text-red-500 animate-pulse">● LIVE NOW</span>}
                 </div>
              ))}
           </div>
        )}
      </section>
    </div>
  );
};

export default MixedRealityView;
