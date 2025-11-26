
import React, { useState } from 'react';
import { LayoutDashboard, Users, ShieldAlert, Settings, TrendingUp, Activity, Trash2, Ban, CheckCircle, Eye, Lock, Unlock, Search, AlertTriangle, MessageSquare, Shield } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import Avatar from './Avatar';
import Button from './Button';
import { ViewState } from '../types';

const AdminDashboard: React.FC = () => {
  const { 
    users, 
    posts, 
    deleteUser, 
    banUser, 
    deletePostGlobal, 
    verifyUser,
    safeMode,
    toggleSafeMode,
    setCurrentView
  } = useAppContext();

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'USERS' | 'CONTENT' | 'SETTINGS'>('OVERVIEW');
  const [userSearch, setUserSearch] = useState('');

  // --- Mock Data & Calculations ---
  const totalUsers = users.length;
  const activeUsers = Math.floor(totalUsers * 0.8);
  const totalPosts = posts.length;
  const reportedPosts = posts.filter(p => p.isNSFW || p.content.toLowerCase().includes('spam'));
  const revenue = 12450; // Mock revenue

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
    u.handle.toLowerCase().includes(userSearch.toLowerCase())
  );

  // --- Components ---

  const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
       <div className="flex justify-between items-start mb-4">
          <div>
             <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{title}</p>
             <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{value}</h3>
          </div>
          <div className={`p-2 rounded-xl ${color} bg-opacity-20`}>
             <Icon size={20} className={color.replace('bg-', 'text-')} />
          </div>
       </div>
       <div className="flex items-center text-xs">
          <span className="text-green-500 font-bold flex items-center mr-2">
             <TrendingUp size={12} className="mr-1" /> {trend}
          </span>
          <span className="text-slate-400">vs last month</span>
       </div>
    </div>
  );

  const OverviewTab = () => (
    <div className="space-y-6 animate-in fade-in duration-300">
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Users" value={totalUsers.toLocaleString()} icon={Users} color="bg-blue-500 text-blue-500" trend="+12%" />
          <StatCard title="Active Posts" value={totalPosts.toLocaleString()} icon={MessageSquare} color="bg-purple-500 text-purple-500" trend="+5%" />
          <StatCard title="Reported Content" value={reportedPosts.length} icon={ShieldAlert} color="bg-red-500 text-red-500" trend="-2%" />
          <StatCard title="Revenue" value={`$${revenue.toLocaleString()}`} icon={Activity} color="bg-green-500 text-green-500" trend="+8%" />
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Simple CSS Bar Chart for Activity */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
             <h3 className="font-bold text-slate-900 dark:text-white mb-6">User Activity</h3>
             <div className="flex items-end justify-between h-48 space-x-2">
                {[40, 60, 45, 70, 55, 80, 65, 85, 75, 90, 60, 95].map((h, i) => (
                   <div key={i} className="flex-1 flex flex-col justify-end group">
                      <div 
                        className="w-full bg-indigo-100 dark:bg-indigo-900/30 rounded-t-sm hover:bg-indigo-500 transition-all duration-300 relative"
                        style={{ height: `${h}%` }}
                      >
                         <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition">
                            {h * 10}
                         </div>
                      </div>
                   </div>
                ))}
             </div>
             <div className="flex justify-between mt-2 text-xs text-slate-400 uppercase font-bold">
                <span>Jan</span><span>Dec</span>
             </div>
          </div>

          {/* Server Health */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
             <h3 className="font-bold text-slate-900 dark:text-white mb-4">System Health</h3>
             <div className="space-y-4">
                <div>
                   <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600 dark:text-slate-400">CPU Usage</span>
                      <span className="font-bold text-slate-900 dark:text-white">42%</span>
                   </div>
                   <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: '42%' }}></div>
                   </div>
                </div>
                <div>
                   <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600 dark:text-slate-400">Memory</span>
                      <span className="font-bold text-slate-900 dark:text-white">68%</span>
                   </div>
                   <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                      <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '68%' }}></div>
                   </div>
                </div>
                <div>
                   <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600 dark:text-slate-400">Storage</span>
                      <span className="font-bold text-slate-900 dark:text-white">24%</span>
                   </div>
                   <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: '24%' }}></div>
                   </div>
                </div>
             </div>
             
             <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-start space-x-3">
                <CheckCircle size={20} className="text-green-500 mt-0.5" />
                <div>
                   <h4 className="text-sm font-bold text-slate-900 dark:text-white">All Systems Operational</h4>
                   <p className="text-xs text-slate-500">Last checked: 2 minutes ago</p>
                </div>
             </div>
          </div>
       </div>
    </div>
  );

  const UsersTab = () => (
    <div className="space-y-4 animate-in fade-in duration-300">
       <div className="flex justify-between items-center">
          <div className="relative max-w-sm w-full">
             <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
             <input 
               type="text" 
               placeholder="Search users..." 
               value={userSearch}
               onChange={(e) => setUserSearch(e.target.value)}
               className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white"
             />
          </div>
          <Button variant="secondary" size="sm">Export CSV</Button>
       </div>

       <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden">
          <table className="w-full text-sm text-left">
             <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 uppercase font-bold text-xs">
                <tr>
                   <th className="px-6 py-4">User</th>
                   <th className="px-6 py-4">Status</th>
                   <th className="px-6 py-4">Reputation</th>
                   <th className="px-6 py-4 text-right">Actions</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredUsers.map(user => (
                   <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                      <td className="px-6 py-4">
                         <div className="flex items-center space-x-3">
                            <Avatar src={user.avatar} alt={user.name} size="sm" />
                            <div>
                               <div className="font-bold text-slate-900 dark:text-white flex items-center">
                                  {user.name} 
                                  {user.isVerified && <CheckCircle size={12} className="text-blue-500 ml-1" />}
                               </div>
                               <div className="text-xs text-slate-500">{user.handle}</div>
                            </div>
                         </div>
                      </td>
                      <td className="px-6 py-4">
                         {user.isBanned ? (
                            <span className="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 text-xs font-bold px-2 py-1 rounded-full">Banned</span>
                         ) : (
                            <span className="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 text-xs font-bold px-2 py-1 rounded-full">Active</span>
                         )}
                      </td>
                      <td className="px-6 py-4 font-mono text-slate-600 dark:text-slate-300">
                         {user.reputationScore}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                         <button 
                           onClick={() => verifyUser(user.id)}
                           className={`p-1.5 rounded-lg transition ${user.isVerified ? 'text-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'text-slate-400 hover:text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                           title="Toggle Verification"
                         >
                            <CheckCircle size={16} />
                         </button>
                         <button 
                           onClick={() => banUser(user.id)}
                           className={`p-1.5 rounded-lg transition ${user.isBanned ? 'text-orange-500 bg-orange-50 dark:bg-orange-900/20' : 'text-slate-400 hover:text-orange-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                           title={user.isBanned ? "Unban" : "Ban"}
                         >
                            {user.isBanned ? <Unlock size={16} /> : <Ban size={16} />}
                         </button>
                         <button 
                           onClick={() => { if(window.confirm('Delete user?')) deleteUser(user.id) }}
                           className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                           title="Delete"
                        >
                            <Trash2 size={16} />
                         </button>
                      </td>
                   </tr>
                ))}
             </tbody>
          </table>
       </div>
    </div>
  );

  const ContentTab = () => (
    <div className="space-y-4 animate-in fade-in duration-300">
       <h3 className="font-bold text-slate-900 dark:text-white text-lg">Recent & Reported Content</h3>
       <div className="grid grid-cols-1 gap-4">
          {posts.slice(0, 10).map(post => (
             <div key={post.id} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex items-start space-x-4 group hover:shadow-md transition">
                <img src={post.image || post.author.avatar} className="w-16 h-16 object-cover rounded-lg bg-slate-100" alt="" />
                <div className="flex-1">
                   <div className="flex justify-between items-start">
                      <div>
                         <span className="font-bold text-sm text-slate-900 dark:text-white mr-2">{post.author.name}</span>
                         <span className="text-xs text-slate-500">{post.timestamp}</span>
                      </div>
                      {post.isNSFW && (
                         <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded border border-red-200">NSFW</span>
                      )}
                   </div>
                   <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">{post.content}</p>
                   <div className="mt-2 flex items-center space-x-4 text-xs text-slate-400">
                      <span>ID: {post.id}</span>
                      <span>{post.likes} Likes</span>
                   </div>
                </div>
                <div className="flex flex-col space-y-2">
                   <button 
                     onClick={() => deletePostGlobal(post.id)}
                     className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 transition"
                     title="Delete Post"
                   >
                      <Trash2 size={16} />
                   </button>
                   <button 
                     className="p-2 bg-slate-50 text-slate-500 rounded-lg hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 transition"
                     title="View Post"
                   >
                      <Eye size={16} />
                   </button>
                </div>
             </div>
          ))}
       </div>
    </div>
  );

  const SettingsTab = () => (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 animate-in fade-in duration-300">
        <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-6">System Configuration</h3>
        <div className="space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                    <h4 className="font-semibold text-slate-900 dark:text-white">Strict Safe Mode</h4>
                    <p className="text-sm text-slate-500">Automatically hide all posts detected as NSFW.</p>
                </div>
                <div 
                    onClick={toggleSafeMode}
                    className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${safeMode ? 'bg-green-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                >
                    <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-all ${safeMode ? 'left-6' : 'left-0.5'}`}></div>
                </div>
            </div>

            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                    <h4 className="font-semibold text-slate-900 dark:text-white">New User Registration</h4>
                    <p className="text-sm text-slate-500">Allow new users to sign up.</p>
                </div>
                <div className="w-12 h-6 rounded-full relative cursor-pointer bg-green-500">
                    <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 right-0.5 shadow-sm"></div>
                </div>
            </div>

            <div className="flex items-center justify-between">
                <div>
                    <h4 className="font-semibold text-slate-900 dark:text-white">Maintenance Mode</h4>
                    <p className="text-sm text-slate-500">Disable all features for non-admins.</p>
                </div>
                <div className="w-12 h-6 rounded-full relative cursor-pointer bg-slate-300 dark:bg-slate-700">
                    <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 left-0.5 shadow-sm"></div>
                </div>
            </div>
        </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto pb-20 px-4">
       <div className="flex items-center justify-between mb-8">
          <div>
             <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center">
                <Shield className="mr-3 text-indigo-600" /> Admin Panel
             </h1>
             <p className="text-slate-500 dark:text-slate-400 mt-1">Manage users, content, and system settings.</p>
          </div>
          <Button variant="ghost" onClick={() => setCurrentView(ViewState.HOME)}>Exit Panel</Button>
       </div>

       {/* Navigation */}
       <div className="flex space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mb-8 max-w-2xl">
          {[
             { id: 'OVERVIEW', label: 'Overview', icon: LayoutDashboard },
             { id: 'USERS', label: 'Users', icon: Users },
             { id: 'CONTENT', label: 'Content', icon: ShieldAlert },
             { id: 'SETTINGS', label: 'Settings', icon: Settings },
          ].map(tab => {
             const Icon = tab.icon;
             const isActive = activeTab === tab.id;
             return (
                <button
                   key={tab.id}
                   onClick={() => setActiveTab(tab.id as any)}
                   className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-lg text-sm font-bold transition ${isActive ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}
                >
                   <Icon size={16} />
                   <span className="hidden sm:inline">{tab.label}</span>
                </button>
             )
          })}
       </div>

       {/* Tab Content */}
       <div className="min-h-[500px]">
          {activeTab === 'OVERVIEW' && <OverviewTab />}
          {activeTab === 'USERS' && <UsersTab />}
          {activeTab === 'CONTENT' && <ContentTab />}
          {activeTab === 'SETTINGS' && <SettingsTab />}
       </div>
    </div>
  );
};

export default AdminDashboard;
