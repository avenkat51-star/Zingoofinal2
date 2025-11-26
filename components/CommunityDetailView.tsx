
import React, { useState } from 'react';
import { ArrowLeft, Users, CheckCircle, Plus, Search, Shield, Phone, Video, Trash2, Mic, MicOff, VideoOff, PhoneOff } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import { ViewState, User } from '../types';
import Button from './Button';
import PostCard from './PostCard';
import CreatePost from './CreatePost';
import Avatar from './Avatar';

const CommunityDetailView: React.FC = () => {
  const { 
    viewingCommunity, 
    toggleGroupJoin, 
    setCurrentView, 
    posts, 
    currentUser, 
    createPost, 
    likePost, 
    addComment,
    users, // Get all users to add to group
    addGroupMember,
    removeGroupMember,
    startGroupCall,
    joinGroupCall,
    endGroupCall
  } = useAppContext();

  const [activeTab, setActiveTab] = useState<'FEED' | 'MEMBERS'>('FEED');
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [memberSearchQuery, setMemberSearchQuery] = useState('');

  if (!viewingCommunity) return null;

  // Filter posts for this specific community
  const communityPosts = posts.filter(p => p.groupId === viewingCommunity.id);
  const isAdmin = viewingCommunity.adminIds.includes(currentUser.id);
  
  // Simulate members list (since we don't have a full member list in Group type, we'll use users array + logic)
  // In a real app, `viewingCommunity.members` would be an array of Users.
  // Here we mock it by taking some users from the global list.
  const mockMembers = users.slice(0, Math.min(users.length, viewingCommunity.members > 10 ? 10 : viewingCommunity.members)); 

  const handleCreateGroupPost = (content: string, image?: string, video?: string, audio?: string, transcription?: string, stealthConfig?: any, poll?: any, game?: any) => {
    createPost(content, image, video, audio, transcription, stealthConfig, poll, game, viewingCommunity.id);
  };

  const handleAddMember = (user: User) => {
     addGroupMember(viewingCommunity.id, user);
     setShowAddMemberModal(false);
  };

  const handleRemoveMember = (userId: string) => {
     if(window.confirm("Remove this user from the group?")) {
        removeGroupMember(viewingCommunity.id, userId);
     }
  };

  const toggleCall = (type: 'AUDIO' | 'VIDEO') => {
     if (viewingCommunity.activeCall) {
        // If call active, join or leave logic? 
        // For simplicity, if admin clicks start again, maybe end it?
        // Let's assume buttons change based on state.
     } else {
        startGroupCall(viewingCommunity.id, type);
     }
  };

  // Filter users to add
  const usersToAdd = users.filter(u => 
     !mockMembers.find(m => m.id === u.id) && // Not already a member (mock check)
     (u.name.toLowerCase().includes(memberSearchQuery.toLowerCase()) || u.handle.includes(memberSearchQuery))
  );

  return (
    <div className="max-w-4xl mx-auto pb-20 relative">
      
      {/* Add Member Modal */}
      {showAddMemberModal && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md p-6 shadow-2xl border border-slate-100 dark:border-slate-800 animate-in zoom-in duration-200">
               <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add Members</h3>
                  <button onClick={() => setShowAddMemberModal(false)} className="text-slate-400 hover:text-slate-600"><Plus size={24} className="rotate-45" /></button>
               </div>
               <input 
                  type="text" 
                  placeholder="Search users..." 
                  value={memberSearchQuery}
                  onChange={(e) => setMemberSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 mb-4 bg-slate-100 dark:bg-slate-800 rounded-xl border-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
               />
               <div className="max-h-60 overflow-y-auto space-y-2">
                  {usersToAdd.map(user => (
                     <div key={user.id} className="flex items-center justify-between p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition">
                        <div className="flex items-center space-x-3">
                           <Avatar src={user.avatar} alt={user.name} size="sm" />
                           <div>
                              <p className="text-sm font-bold text-slate-900 dark:text-white">{user.name}</p>
                              <p className="text-xs text-slate-500">{user.handle}</p>
                           </div>
                        </div>
                        <button onClick={() => handleAddMember(user)} className="p-1.5 bg-indigo-100 text-indigo-600 rounded-full hover:bg-indigo-200">
                           <Plus size={16} />
                        </button>
                     </div>
                  ))}
                  {usersToAdd.length === 0 && <p className="text-center text-slate-500 py-4">No users found.</p>}
               </div>
            </div>
         </div>
      )}

      {/* Back Button */}
      <button 
        onClick={() => setCurrentView(ViewState.COMMUNITIES)}
        className="flex items-center text-slate-500 hover:text-indigo-600 mb-4 transition font-medium"
      >
        <ArrowLeft size={20} className="mr-1" /> Back to Communities
      </button>

      {/* Cover Image Header */}
      <div className="relative h-64 rounded-2xl overflow-hidden mb-6 group">
        <img 
          src={viewingCommunity.image} 
          alt={viewingCommunity.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
        
        <div className="absolute bottom-0 left-0 p-6 w-full">
           <div className="flex justify-between items-end">
              <div>
                 <span className="inline-block bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded-md mb-2 border border-indigo-500/50">
                    {viewingCommunity.category}
                 </span>
                 <h1 className="text-3xl font-bold text-white mb-2">{viewingCommunity.name}</h1>
                 <div className="flex items-center text-slate-200 text-sm">
                    <Users size={16} className="mr-1.5" />
                    {viewingCommunity.members.toLocaleString()} members
                 </div>
              </div>
              
              <div className="flex space-x-2">
                 {viewingCommunity.isJoined && !viewingCommunity.activeCall && (
                    <>
                        <button onClick={() => toggleCall('AUDIO')} className="bg-white/20 backdrop-blur-md hover:bg-white/30 text-white p-3 rounded-full transition">
                           <Phone size={20} />
                        </button>
                        <button onClick={() => toggleCall('VIDEO')} className="bg-white/20 backdrop-blur-md hover:bg-white/30 text-white p-3 rounded-full transition">
                           <Video size={20} />
                        </button>
                    </>
                 )}
                 
                 <Button 
                  onClick={() => toggleGroupJoin(viewingCommunity.id)}
                  className={`shadow-lg ${viewingCommunity.isJoined ? 'bg-white text-slate-800 hover:bg-slate-100' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
                 >
                  {viewingCommunity.isJoined ? (
                      <span className="flex items-center"><CheckCircle size={18} className="mr-2 text-green-500" /> Joined</span>
                  ) : (
                      <span className="flex items-center"><Plus size={18} className="mr-2" /> Join Community</span>
                  )}
                 </Button>
              </div>
           </div>
        </div>
      </div>

      {/* Active Call Banner */}
      {viewingCommunity.activeCall && viewingCommunity.activeCall.isActive && (
         <div className="bg-green-600 text-white p-4 rounded-2xl mb-6 flex items-center justify-between shadow-lg shadow-green-500/20 animate-pulse">
            <div className="flex items-center">
               <div className="p-2 bg-white/20 rounded-full mr-3">
                  {viewingCommunity.activeCall.type === 'VIDEO' ? <Video size={20} /> : <Phone size={20} />}
               </div>
               <div>
                  <h3 className="font-bold">Group {viewingCommunity.activeCall.type === 'VIDEO' ? 'Video' : 'Audio'} Call in Progress</h3>
                  <p className="text-xs text-green-100">{viewingCommunity.activeCall.participants.length} participants</p>
               </div>
            </div>
            <div className="flex space-x-2">
                {viewingCommunity.activeCall.participants.some(p => p.id === currentUser.id) ? (
                   <button 
                     onClick={() => endGroupCall(viewingCommunity.id)} 
                     className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-bold text-sm transition shadow-sm flex items-center"
                   >
                      <PhoneOff size={16} className="mr-2" /> Leave
                   </button>
                ) : (
                   <button 
                     onClick={() => joinGroupCall(viewingCommunity.id)} 
                     className="bg-white text-green-700 hover:bg-green-50 px-4 py-2 rounded-lg font-bold text-sm transition shadow-sm"
                   >
                      Join Call
                   </button>
                )}
            </div>
         </div>
      )}

      {/* Active Call UI (Simulated Overlay) */}
      {viewingCommunity.activeCall && viewingCommunity.activeCall.participants.some(p => p.id === currentUser.id) && (
         <div className="bg-slate-900 rounded-2xl mb-6 overflow-hidden border border-slate-800 aspect-video relative group">
            <div className="absolute top-4 left-4 bg-black/50 px-3 py-1 rounded-full text-white text-xs font-mono flex items-center">
               <span className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span> Live
            </div>
            <div className="grid grid-cols-4 gap-4 p-8 h-full items-center justify-center">
               {viewingCommunity.activeCall.participants.map(p => (
                  <div key={p.id} className="flex flex-col items-center">
                     <div className="relative">
                        <Avatar src={p.avatar} alt={p.name} size="lg" className={`w-20 h-20 border-4 ${p.id === currentUser.id ? 'border-green-500' : 'border-indigo-500'} shadow-lg`} />
                        <div className="absolute bottom-0 right-0 bg-slate-800 p-1 rounded-full border border-slate-600">
                           <Mic size={12} className="text-white" />
                        </div>
                     </div>
                     <span className="text-white text-xs mt-2 font-semibold">{p.name}</span>
                  </div>
               ))}
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent flex justify-center space-x-4 opacity-0 group-hover:opacity-100 transition-opacity">
               <button className="p-3 rounded-full bg-slate-700 text-white hover:bg-slate-600"><MicOff size={20}/></button>
               <button className="p-3 rounded-full bg-slate-700 text-white hover:bg-slate-600"><VideoOff size={20}/></button>
               <button 
                  onClick={() => endGroupCall(viewingCommunity.id)}
                  className="p-3 rounded-full bg-red-600 text-white hover:bg-red-700"
               >
                  <PhoneOff size={20}/>
               </button>
            </div>
         </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-100 dark:border-slate-800 mb-6">
         <button 
            onClick={() => setActiveTab('FEED')}
            className={`pb-3 px-4 font-semibold text-sm transition ${activeTab === 'FEED' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
         >
            Discussion
         </button>
         <button 
            onClick={() => setActiveTab('MEMBERS')}
            className={`pb-3 px-4 font-semibold text-sm transition ${activeTab === 'MEMBERS' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
         >
            Members ({viewingCommunity.members})
         </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Main Content */}
         <div className="lg:col-span-2">
            
            {activeTab === 'FEED' && (
               <>
                  {/* Description */}
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 mb-6 shadow-sm">
                     <h3 className="font-bold text-slate-900 dark:text-white mb-2">About</h3>
                     <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                        {viewingCommunity.description}
                     </p>
                  </div>

                  {/* Create Post Area (Only if joined) */}
                  {viewingCommunity.isJoined ? (
                     <div className="mb-6">
                        <CreatePost currentUser={currentUser} onPostCreate={handleCreateGroupPost} />
                     </div>
                  ) : (
                     <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-900/30 mb-6 text-center">
                        <p className="text-indigo-800 dark:text-indigo-200 font-medium">Join this community to start posting and interacting!</p>
                     </div>
                  )}

                  {/* Feed */}
                  <h3 className="font-bold text-slate-900 dark:text-white mb-4 text-lg">Community Feed</h3>
                  <div className="space-y-6">
                     {communityPosts.length > 0 ? (
                        communityPosts.map(post => (
                           <PostCard 
                              key={post.id} 
                              post={post} 
                              onLike={likePost} 
                              onAddComment={addComment} 
                           />
                        ))
                     ) : (
                        <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                           <div className="w-16 h-16 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                              <Search size={32} className="text-slate-400" />
                           </div>
                           <h3 className="font-bold text-slate-700 dark:text-slate-300">No posts yet</h3>
                           <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Be the first to share something in this community!</p>
                        </div>
                     )}
                  </div>
               </>
            )}

            {activeTab === 'MEMBERS' && (
               <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden">
                  <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                     <h3 className="font-bold text-slate-900 dark:text-white">All Members</h3>
                     {isAdmin && (
                        <Button size="sm" onClick={() => setShowAddMemberModal(true)} leftIcon={<Plus size={16}/>}>
                           Add Member
                        </Button>
                     )}
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                     {mockMembers.map(member => {
                        const isMemberAdmin = viewingCommunity.adminIds.includes(member.id);
                        return (
                           <div key={member.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                              <div className="flex items-center space-x-3">
                                 <Avatar src={member.avatar} alt={member.name} />
                                 <div>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center">
                                       {member.name}
                                       {isMemberAdmin && <Shield size={14} className="ml-1 text-indigo-500" fill="currentColor" />}
                                    </p>
                                    <p className="text-xs text-slate-500">{member.handle}</p>
                                 </div>
                              </div>
                              {isAdmin && member.id !== currentUser.id && (
                                 <button 
                                    onClick={() => handleRemoveMember(member.id)}
                                    className="text-slate-400 hover:text-red-500 p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition"
                                    title="Remove Member"
                                 >
                                    <Trash2 size={18} />
                                 </button>
                              )}
                           </div>
                        );
                     })}
                  </div>
               </div>
            )}
         </div>

         {/* Sidebar Info */}
         <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
               <h3 className="font-bold text-slate-900 dark:text-white mb-4">Community Rules</h3>
               <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400 list-disc pl-4">
                  <li>Be respectful and kind to others.</li>
                  <li>No spam or self-promotion.</li>
                  <li>Keep discussions relevant to the topic.</li>
                  <li>Report unsafe or inappropriate content.</li>
               </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
               <h3 className="font-bold text-slate-900 dark:text-white mb-4">Admins</h3>
               <div className="flex items-center space-x-3 mb-3">
                  <div className="relative">
                     <Avatar src={currentUser.avatar} alt={currentUser.name} size="sm" />
                     <div className="absolute -bottom-1 -right-1 bg-indigo-600 text-white rounded-full p-0.5 border border-white dark:border-slate-900">
                        <Shield size={10} />
                     </div>
                  </div>
                  <div>
                     <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center">
                        {currentUser.name} <span className="ml-2 text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded uppercase font-bold">You</span>
                     </p>
                     <p className="text-xs text-slate-500">Community Lead</p>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default CommunityDetailView;
