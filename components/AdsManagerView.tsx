
import React, { useState, useRef } from 'react';
import { Megaphone, Plus, BarChart2, DollarSign, Target, CheckCircle, Image as ImageIcon, X, CreditCard } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import Button from './Button';
import { AdCampaign } from '../types';

const AdsManagerView: React.FC = () => {
  const { activeAds, createAdCampaign, currentUser, addFunds } = useAppContext();
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [ctaLabel, setCtaLabel] = useState<AdCampaign['ctaLabel']>('Learn More');
  const [budget, setBudget] = useState(100);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [step, setStep] = useState<'CREATE' | 'PAY'>('CREATE');
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const base64 = await fileToBase64(file);
        setMediaUrl(base64);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSubmit = () => {
    setIsProcessing(true);
    
    // Simulate Payment Processing
    setTimeout(() => {
       createAdCampaign({
          title,
          content,
          targetUrl,
          ctaLabel,
          budget,
          mediaUrl: mediaUrl || undefined
       });
       setIsProcessing(false);
       setShowCreateModal(false);
       
       // Reset
       setTitle('');
       setContent('');
       setTargetUrl('');
       setBudget(100);
       setMediaUrl(null);
       setStep('CREATE');
    }, 1500);
  };

  const totalSpend = activeAds.reduce((acc, ad) => acc + ad.spent, 0);
  const totalImpressions = activeAds.reduce((acc, ad) => acc + ad.impressions, 0);
  const totalClicks = activeAds.reduce((acc, ad) => acc + ad.clicks, 0);

  return (
    <div className="max-w-5xl mx-auto pb-20 px-4">
      <div className="flex justify-between items-center mb-8">
         <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center">
               <Megaphone className="mr-3 text-indigo-600" /> Ads Manager
            </h1>
            <p className="text-slate-500 dark:text-slate-400">Create and track your sponsored campaigns.</p>
         </div>
         <div className="flex items-center space-x-4">
            <div className="bg-indigo-50 dark:bg-indigo-900/20 px-4 py-2 rounded-xl text-indigo-700 dark:text-indigo-300 font-bold text-sm">
               Wallet: ${currentUser.walletBalance?.toLocaleString()}
            </div>
            <Button onClick={() => setShowCreateModal(true)} leftIcon={<Plus size={18}/>}>Create Campaign</Button>
         </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
         <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="flex justify-between items-start mb-4">
               <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-xl">
                  <DollarSign size={24} />
               </div>
               <span className="text-xs font-bold bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 px-2 py-1 rounded">+12%</span>
            </div>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">${totalSpend.toLocaleString()}</h3>
            <p className="text-sm text-slate-500">Total Spend</p>
         </div>

         <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="flex justify-between items-start mb-4">
               <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
                  <Target size={24} />
               </div>
               <span className="text-xs font-bold bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded">+5%</span>
            </div>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{totalImpressions.toLocaleString()}</h3>
            <p className="text-sm text-slate-500">Total Impressions</p>
         </div>

         <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="flex justify-between items-start mb-4">
               <div className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-xl">
                  <BarChart2 size={24} />
               </div>
               <span className="text-xs font-bold bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded">+2.4% CTR</span>
            </div>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{totalClicks.toLocaleString()}</h3>
            <p className="text-sm text-slate-500">Total Clicks</p>
         </div>
      </div>

      {/* Active Campaigns */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden">
         <div className="p-6 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Active Campaigns</h3>
         </div>
         
         {activeAds.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
               {activeAds.map(ad => (
                  <div key={ad.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                     <div className="flex items-start space-x-4 mb-4 md:mb-0">
                        <div className="w-16 h-16 bg-slate-200 dark:bg-slate-800 rounded-lg overflow-hidden flex-shrink-0">
                           {ad.mediaUrl ? <img src={ad.mediaUrl} className="w-full h-full object-cover" alt="" /> : <Megaphone className="m-auto text-slate-400" />}
                        </div>
                        <div>
                           <h4 className="font-bold text-slate-900 dark:text-white">{ad.title}</h4>
                           <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">{ad.content}</p>
                           <div className="flex items-center mt-2 space-x-4 text-xs text-slate-500">
                              <span className="flex items-center text-green-600"><CheckCircle size={12} className="mr-1" /> Active</span>
                              <span>Budget: ${ad.budget}</span>
                              <span>Spent: ${ad.spent}</span>
                           </div>
                        </div>
                     </div>
                     <div className="flex space-x-6 text-center md:text-right">
                        <div>
                           <p className="text-xs text-slate-500 uppercase font-bold">Impressions</p>
                           <p className="font-mono font-bold text-slate-900 dark:text-white">{ad.impressions.toLocaleString()}</p>
                        </div>
                        <div>
                           <p className="text-xs text-slate-500 uppercase font-bold">Clicks</p>
                           <p className="font-mono font-bold text-slate-900 dark:text-white">{ad.clicks.toLocaleString()}</p>
                        </div>
                        <div>
                           <p className="text-xs text-slate-500 uppercase font-bold">CTR</p>
                           <p className="font-mono font-bold text-slate-900 dark:text-white">
                              {ad.impressions > 0 ? ((ad.clicks / ad.impressions) * 100).toFixed(2) : 0}%
                           </p>
                        </div>
                     </div>
                  </div>
               ))}
            </div>
         ) : (
            <div className="p-10 text-center text-slate-400">
               <Megaphone size={48} className="mx-auto mb-4 opacity-50" />
               <p>No active campaigns. Create one to reach more people!</p>
            </div>
         )}
      </div>

      {/* Create Campaign Modal */}
      {showCreateModal && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg p-6 shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden max-h-[90vh] flex flex-col">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Create New Campaign</h3>
                  <button onClick={() => setShowCreateModal(false)}><X size={20} className="text-slate-400" /></button>
               </div>

               <div className="overflow-y-auto custom-scrollbar pr-2">
                  {step === 'CREATE' ? (
                     <div className="space-y-4">
                        <div>
                           <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Campaign Title</label>
                           <input 
                              type="text" 
                              value={title}
                              onChange={(e) => setTitle(e.target.value)}
                              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
                              placeholder="e.g. Summer Sale"
                           />
                        </div>
                        <div>
                           <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Ad Content</label>
                           <textarea 
                              value={content}
                              onChange={(e) => setContent(e.target.value)}
                              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white h-24 resize-none"
                              placeholder="What do you want to say?"
                           />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Budget ($)</label>
                              <input 
                                 type="number" 
                                 value={budget}
                                 onChange={(e) => setBudget(Number(e.target.value))}
                                 className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
                              />
                           </div>
                           <div>
                              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Call to Action</label>
                              <select 
                                 value={ctaLabel}
                                 onChange={(e) => setCtaLabel(e.target.value as any)}
                                 className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
                              >
                                 <option>Learn More</option>
                                 <option>Shop Now</option>
                                 <option>Sign Up</option>
                                 <option>Get Offer</option>
                                 <option>Download</option>
                              </select>
                           </div>
                        </div>
                        <div>
                           <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Target URL</label>
                           <input 
                              type="url" 
                              value={targetUrl}
                              onChange={(e) => setTargetUrl(e.target.value)}
                              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
                              placeholder="https://"
                           />
                        </div>
                        
                        <div 
                           onClick={() => fileInputRef.current?.click()}
                           className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl h-32 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
                        >
                           {mediaUrl ? (
                              <img src={mediaUrl} className="h-full object-contain" alt="Preview" />
                           ) : (
                              <>
                                 <ImageIcon className="text-slate-400 mb-2" />
                                 <span className="text-sm text-slate-500">Upload Creative</span>
                              </>
                           )}
                        </div>
                        <input type="file" ref={fileInputRef} className="hidden" onChange={handleImageSelect} accept="image/*" />

                        <Button className="w-full mt-4" onClick={() => setStep('PAY')}>Proceed to Payment</Button>
                     </div>
                  ) : (
                     <div className="text-center py-6 space-y-6">
                        <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto text-indigo-600">
                           <CreditCard size={40} />
                        </div>
                        <div>
                           <h4 className="text-xl font-bold text-slate-900 dark:text-white">Confirm Payment</h4>
                           <p className="text-slate-500 mt-2">Budget: ${budget}</p>
                           <p className="text-sm text-slate-400">Current Balance: ${currentUser.walletBalance}</p>
                        </div>
                        
                        {currentUser.walletBalance && currentUser.walletBalance < budget ? (
                           <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm">
                              Insufficient funds. Please add money to your wallet.
                           </div>
                        ) : (
                           <Button 
                              className="w-full" 
                              onClick={handleSubmit}
                              isLoading={isProcessing}
                           >
                              {isProcessing ? 'Processing...' : `Pay $${budget} & Launch`}
                           </Button>
                        )}
                        
                        <button 
                           onClick={() => setStep('CREATE')}
                           className="text-sm text-slate-500 hover:text-slate-800 dark:hover:text-white"
                        >
                           Back to Edit
                        </button>
                     </div>
                  )}
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default AdsManagerView;
