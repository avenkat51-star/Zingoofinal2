
import React, { useState, useEffect, useRef } from 'react';
import { Phone, Video, Search, MoreVertical, Send, ArrowLeft, Ban, BellOff, Bell, User as UserIcon, Trash2, Unlock, MessageCircle, CheckCircle, Image as ImageIcon, Paperclip, X, FileText, Film } from 'lucide-react';
import { User, UserStatus } from '../types';
import Avatar from './Avatar';
import Button from './Button';
import { useAppContext } from '../contexts/AppContext';

interface MessagesViewProps {
  onStartCall: (user: User, video: boolean) => void;
}

const MessagesView: React.FC<MessagesViewProps> = ({ onStartCall }) => {
  const { 
    activeConversationUser, 
    setActiveConversationUser, 
    navigateToProfile, 
    users, 
    blockedUsers, 
    blockUser, 
    unblockUser,
    mutedUsers,
    toggleMuteUser,
    chatHistory,
    clearChat,
    sendMessage
  } = useAppContext();
  
  const [messageText, setMessageText] = useState('');
  const [showChatMenu, setShowChatMenu] = useState(false);

  // Attachment State
  const [attachment, setAttachment] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [attachmentType, setAttachmentType] = useState<'image' | 'video' | 'file' | null>(null);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Get messages from context for active user
  const messages = activeConversationUser ? (chatHistory[activeConversationUser.id] || []) : [];

  const isBlocked = activeConversationUser ? blockedUsers.includes(activeConversationUser.id) : false;
  const isMuted = activeConversationUser ? mutedUsers.includes(activeConversationUser.id) : false;

  // Scroll to bottom on new message
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, activeConversationUser]);

  const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAttachment(file);
      setPreviewUrl(URL.createObjectURL(file));
      setAttachmentType(file.type.startsWith('video/') ? 'video' : 'image');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAttachment(file);
      setPreviewUrl(null);
      setAttachmentType('file');
    }
  };

  const clearAttachment = () => {
    setAttachment(null);
    setPreviewUrl(null);
    setAttachmentType(null);
    if (imageInputRef.current) imageInputRef.current.value = '';
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!messageText.trim() && !attachment) || !activeConversationUser) return;
    
    if (attachment) {
        // Simulate sending media by using a special prefix text
        // In a real app, this would be a file upload returning a URL
        let content = '';
        if (attachmentType === 'image') content = `[IMAGE]${previewUrl}`;
        else if (attachmentType === 'video') content = `[VIDEO]${previewUrl}`;
        else content = `[FILE]${attachment.name}`;

        sendMessage(activeConversationUser.id, content);
        
        // If there is also text, send it as a separate message for better bubble layout
        if (messageText.trim()) {
            setTimeout(() => sendMessage(activeConversationUser.id, messageText), 50);
        }
    } else {
        sendMessage(activeConversationUser.id, messageText);
    }

    setMessageText('');
    clearAttachment();
  };

  const handleBlockUser = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent bubbling
    setShowChatMenu(false);
    if (activeConversationUser && window.confirm(`Are you sure you want to block ${activeConversationUser.name}? You will no longer receive messages from them.`)) {
        blockUser(activeConversationUser.id);
    }
  };

  const handleUnblockUser = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent bubbling
    setShowChatMenu(false);
    if (activeConversationUser && window.confirm(`Unblock ${activeConversationUser.name}?`)) {
        unblockUser(activeConversationUser.id);
    }
  };

  const handleClearChat = (e: React.MouseEvent) => {
      e.stopPropagation();
      setShowChatMenu(false);
      if (activeConversationUser && window.confirm("Are you sure you want to clear this conversation? This action cannot be undone.")) {
          clearChat(activeConversationUser.id);
      }
  };

  const handleMuteNotifications = (e: React.MouseEvent) => {
      e.stopPropagation();
      setShowChatMenu(false);
      if (activeConversationUser) {
          toggleMuteUser(activeConversationUser.id);
      }
  };

  const handleViewProfile = () => {
      if (activeConversationUser) {
          navigateToProfile(activeConversationUser);
          setShowChatMenu(false);
      }
  };

  const getStatusColor = (status?: UserStatus) => {
    switch(status) {
      case 'ONLINE': return 'bg-green-500';
      case 'AWAY': return 'bg-yellow-500';
      case 'OFFLINE': return 'bg-slate-400 border-2 border-white dark:border-slate-800 box-border'; // Gray or hollow
      default: return 'bg-slate-400';
    }
  };

  const getStatusText = (status?: UserStatus) => {
    switch(status) {
        case 'ONLINE': return 'Online';
        case 'AWAY': return 'Away';
        case 'OFFLINE': return 'Offline';
        default: return 'Offline';
    }
  };

  const renderMessageContent = (text: string) => {
    if (text.startsWith('[IMAGE]')) {
        return <img src={text.replace('[IMAGE]', '')} alt="attachment" className="rounded-lg max-w-xs max-h-60 object-cover w-full" />;
    }
    if (text.startsWith('[VIDEO]')) {
        return <video src={text.replace('[VIDEO]', '')} controls className="rounded-lg max-w-xs max-h-60 w-full bg-black" />;
    }
    if (text.startsWith('[FILE]')) {
        return (
            <div className="flex items-center space-x-3 bg-black/5 dark:bg-white/10 p-3 rounded-xl max-w-xs">
                <div className="p-2 bg-slate-200 dark:bg-slate-700 rounded-lg">
                    <FileText size={20} className="text-slate-600 dark:text-slate-300" />
                </div>
                <div className="overflow-hidden">
                    <p className="text-sm font-medium truncate underline">{text.replace('[FILE]', '')}</p>
                    <p className="text-xs opacity-70">File Attachment</p>
                </div>
            </div>
        );
    }
    return <p className="text-sm whitespace-pre-wrap">{text}</p>;
  };

  return (
    <div className="flex h-[calc(100vh-6rem)] md:h-[calc(100vh-2rem)] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors duration-300">
      {/* Contact List */}
      <div className={`w-full md:w-80 border-r border-slate-200 dark:border-slate-800 flex-col ${activeConversationUser ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Messages</h2>
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search messages..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-full text-sm border-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white placeholder-slate-400"
            />
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {users.slice(0, 5).map(user => {
            const isUserBlocked = blockedUsers.includes(user.id);
            const isUserMuted = mutedUsers.includes(user.id);
            const userMessages = chatHistory[user.id] || [];
            const lastMessage = userMessages.length > 0 ? userMessages[userMessages.length - 1].text : 'Start a conversation';
            const displayMessage = lastMessage.startsWith('[') ? 'Sent an attachment' : lastMessage;
            const lastTime = userMessages.length > 0 ? userMessages[userMessages.length - 1].time : '';

            return (
                <div 
                key={user.id}
                onClick={() => setActiveConversationUser(user)}
                className={`p-4 flex items-center space-x-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition ${activeConversationUser?.id === user.id ? 'bg-indigo-50/50 dark:bg-indigo-900/20' : ''}`}
                >
                <div className="relative">
                    <Avatar src={user.avatar} alt={user.name} />
                    <div className={`absolute bottom-0 right-0 w-3 h-3 border-2 border-white dark:border-slate-900 rounded-full ${getStatusColor(user.status)}`}></div>
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                    <div className="flex items-center space-x-1 overflow-hidden">
                        <span className={`font-semibold text-sm truncate ${activeConversationUser?.id === user.id ? 'text-indigo-900 dark:text-indigo-300' : 'text-slate-900 dark:text-white'}`}>{user.name}</span>
                        {isUserMuted && <BellOff size={12} className="text-slate-400" />}
                    </div>
                    <span className="text-xs text-slate-400">{lastTime}</span>
                    </div>
                    <p className={`text-xs truncate ${isUserBlocked ? 'text-red-500 italic font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>
                        {isUserBlocked ? 'Blocked' : displayMessage}
                    </p>
                </div>
                </div>
            );
          })}
        </div>
      </div>

      {/* Chat Area */}
      <div className={`flex-1 flex-col min-w-0 ${activeConversationUser ? 'flex' : 'hidden md:flex'}`}>
        {activeConversationUser ? (
          <>
            {/* Chat Header */}
            <div className="p-3 md:p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center space-x-3 cursor-pointer" onClick={handleViewProfile}>
                {/* Back Button for Mobile */}
                <button 
                  onClick={(e) => { e.stopPropagation(); setActiveConversationUser(null); }}
                  className="md:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"
                >
                  <ArrowLeft size={20} />
                </button>

                <div className="relative">
                   <Avatar src={activeConversationUser.avatar} alt={activeConversationUser.name} />
                   <div className={`absolute bottom-0 right-0 w-3 h-3 border-2 border-white dark:border-slate-900 rounded-full ${getStatusColor(activeConversationUser.status)}`}></div>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white leading-tight flex items-center">
                      {activeConversationUser.name}
                      {isMuted && <BellOff size={14} className="ml-2 text-slate-400" />}
                  </h3>
                  {isBlocked ? (
                      <p className="text-xs text-red-500 font-bold bg-red-100 dark:bg-red-900/30 px-2 py-0.5 rounded-full inline-block mt-0.5">Blocked</p>
                  ) : (
                      <p className={`text-xs font-medium ${activeConversationUser.status === 'ONLINE' ? 'text-green-600' : activeConversationUser.status === 'AWAY' ? 'text-yellow-500' : 'text-slate-400'}`}>
                         {getStatusText(activeConversationUser.status)}
                      </p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center space-x-1 md:space-x-2">
                {!isBlocked && (
                    <>
                        <button 
                        onClick={() => onStartCall(activeConversationUser, false)}
                        className="p-2 md:p-2.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-full transition"
                        title="Voice Call"
                        >
                        <Phone size={20} />
                        </button>
                        <button 
                        onClick={() => onStartCall(activeConversationUser, true)}
                        className="p-2 md:p-2.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-full transition"
                        title="Video Call"
                        >
                        <Video size={20} />
                        </button>
                    </>
                )}
                
                {/* Options Dropdown */}
                <div className="relative">
                    <button 
                        onClick={() => setShowChatMenu(!showChatMenu)}
                        className={`p-2 md:p-2.5 text-slate-600 dark:text-slate-300 rounded-full transition ${showChatMenu ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                    >
                        <MoreVertical size={20} />
                    </button>

                    {showChatMenu && (
                        <>
                            {/* Backdrop */}
                            <div className="fixed inset-0 z-10" onClick={() => setShowChatMenu(false)}></div>
                            
                            {/* Menu */}
                            <div className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-100 dark:border-slate-800 z-50 animate-in fade-in zoom-in-95 duration-100 overflow-hidden">
                                <div className="py-1">
                                    <button 
                                        onClick={handleViewProfile}
                                        className="w-full text-left px-4 py-3 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center"
                                    >
                                        <UserIcon size={16} className="mr-2.5 text-slate-400" /> View Profile
                                    </button>
                                    <button 
                                        onClick={handleMuteNotifications}
                                        className="w-full text-left px-4 py-3 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center"
                                    >
                                        {isMuted ? (
                                            <><Bell size={16} className="mr-2.5 text-slate-400" /> Unmute Notifications</>
                                        ) : (
                                            <><BellOff size={16} className="mr-2.5 text-slate-400" /> Mute Notifications</>
                                        )}
                                    </button>
                                    <button 
                                        onClick={handleClearChat}
                                        className="w-full text-left px-4 py-3 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center"
                                    >
                                        <Trash2 size={16} className="mr-2.5 text-slate-400" /> Clear Chat
                                    </button>
                                    <div className="h-px bg-slate-100 dark:bg-slate-800 my-1"></div>
                                    
                                    {isBlocked ? (
                                        <button 
                                            onClick={handleUnblockUser}
                                            className="w-full text-left px-4 py-3 text-sm text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 flex items-center font-medium"
                                        >
                                            <Unlock size={16} className="mr-2.5" /> Unblock User
                                        </button>
                                    ) : (
                                        <button 
                                            onClick={handleBlockUser}
                                            className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center font-medium"
                                        >
                                            <Ban size={16} className="mr-2.5" /> Block User
                                        </button>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>
              </div>
            </div>

            {/* Messages */}
            <div 
                ref={chatContainerRef}
                className="flex-1 p-4 md:p-6 overflow-y-auto space-y-4 md:space-y-6 bg-slate-50 dark:bg-slate-950/50"
            >
              {messages.length > 0 ? (
                  messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                      {msg.sender !== 'me' && <Avatar src={activeConversationUser.avatar} alt={activeConversationUser.name} size="sm" className="mr-2 self-end" />}
                      <div className={`max-w-[75%] md:max-w-[70%] rounded-2xl px-4 py-3 shadow-sm ${
                        msg.sender === 'me' 
                          ? 'bg-indigo-600 text-white rounded-br-none' 
                          : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none'
                      }`}>
                        {renderMessageContent(msg.text)}
                        <p className={`text-[10px] mt-1 text-right ${msg.sender === 'me' ? 'text-indigo-200' : 'text-slate-400'}`}>{msg.time}</p>
                      </div>
                    </div>
                  ))
              ) : (
                  <div className="flex h-full items-center justify-center text-slate-400 text-sm flex-col">
                      <MessageCircle size={40} className="mb-2 opacity-20" />
                      <p className="mb-1 font-medium">No messages yet.</p>
                      <p className="text-xs opacity-70">Start the conversation!</p>
                  </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-3 md:p-4 pb-24 md:pb-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 relative">
              {attachment && (
                  <div className="absolute bottom-full left-0 right-0 bg-white dark:bg-slate-900 p-3 border-t border-slate-100 dark:border-slate-800 flex items-center animate-in slide-in-from-bottom-2">
                      <div className="relative">
                          {attachmentType === 'image' && <img src={previewUrl!} className="h-16 w-16 object-cover rounded-lg" alt="Preview" />}
                          {attachmentType === 'video' && <video src={previewUrl!} className="h-16 w-16 object-cover rounded-lg" />}
                          {attachmentType === 'file' && <div className="h-16 w-16 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center text-slate-500"><FileText size={24} /></div>}
                          
                          <button 
                            onClick={clearAttachment} 
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 shadow-md hover:bg-red-600 transition"
                          >
                              <X size={12}/>
                          </button>
                      </div>
                      <div className="ml-3 min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{attachment.name}</p>
                          <p className="text-xs text-slate-500 capitalize">{attachmentType}</p>
                      </div>
                  </div>
              )}

              {isBlocked ? (
                  <div className="text-center py-6 text-slate-500 dark:text-slate-400 text-sm bg-slate-50 dark:bg-slate-800/50 rounded-xl flex flex-col items-center border-2 border-dashed border-slate-200 dark:border-slate-700">
                      <Ban size={24} className="text-red-400 mb-2" />
                      <span className="font-bold text-slate-700 dark:text-slate-200 mb-1">You have blocked this user.</span>
                      <span className="text-xs mb-3 opacity-70">You can't send messages or see their new messages.</span>
                      <button 
                        onClick={handleUnblockUser} 
                        className="px-5 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-full text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition shadow-sm flex items-center"
                      >
                        <Unlock size={12} className="mr-2" /> Unblock to send message
                      </button>
                  </div>
              ) : (
                  <form onSubmit={handleSend} className="flex items-center space-x-2">
                    <div className="flex items-center space-x-1 mr-1">
                        <button 
                            type="button"
                            onClick={() => imageInputRef.current?.click()} 
                            className="p-2.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-full transition"
                            title="Add Image/Video"
                        >
                            <ImageIcon size={20} />
                        </button>
                        <button 
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="p-2.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-full transition"
                            title="Add File"
                        >
                            <Paperclip size={20} />
                        </button>
                    </div>

                    <input 
                      type="text" 
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder={attachment ? "Add a caption..." : "Type a message..."}
                      className="flex-1 bg-slate-100 dark:bg-slate-800 border-none rounded-full px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white placeholder-slate-400 transition-all"
                    />
                    <Button type="submit" size="md" className="!px-3 !py-3 !rounded-full shadow-md" disabled={!messageText.trim() && !attachment}>
                      <Send size={18} className={messageText.trim() || attachment ? "ml-0.5" : ""} />
                    </Button>
                  </form>
              )}
              <input type="file" ref={imageInputRef} className="hidden" accept="image/*,video/*" onChange={handleMediaSelect} />
              <input type="file" ref={fileInputRef} className="hidden" accept="*" onChange={handleFileSelect} />
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
              <Search size={32} />
            </div>
            <p>Select a conversation to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessagesView;
