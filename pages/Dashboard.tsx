import React, { useState, useRef } from 'react';
import { User, LogOut, Sparkles, UserCircle, Mail, Calendar, RefreshCw, Camera, Loader2 } from 'lucide-react';
import Button from '../components/Button';
import { generateUserBio } from '../services/geminiService';
import { updateUserAvatar } from '../services/authService';
import { BioGenerationResult, User as UserType } from '../types';

interface DashboardProps {
  user: UserType;
  onLogout: () => void;
  onUserUpdate: (user: UserType) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout, onUserUpdate }) => {
  const [bioResult, setBioResult] = useState<BioGenerationResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  
  // Avatar upload state
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerateBio = async () => {
    setIsGenerating(true);
    try {
      const result = await generateUserBio(user.name, user.email);
      setBioResult(result);
      setHasGenerated(true);
    } catch (error) {
      console.error("Failed to generate bio", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Basic validation
    if (file.size > 5 * 1024 * 1024) {
      alert("File size too large. Please choose an image under 5MB.");
      return;
    }

    if (!file.type.startsWith('image/')) {
        alert("Please select a valid image file.");
        return;
    }

    setIsUploadingAvatar(true);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      try {
        const updatedUser = await updateUserAvatar(user.id, base64String);
        if (updatedUser) {
            onUserUpdate(updatedUser);
        }
      } catch (e) {
        console.error("Failed to update avatar", e);
        alert("Failed to upload avatar. Please try again.");
      } finally {
        setIsUploadingAvatar(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-12 transition-colors duration-300">
      {/* Navigation */}
      <nav className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center text-fastapi font-bold text-2xl">
                <Sparkles className="h-6 w-6 mr-2" />
                FastAuth<span className="text-slate-800 dark:text-white">AI</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center text-sm text-slate-500 dark:text-slate-400">
                <span className="mr-2">Welcome, {user.name}</span>
                {user.avatarUrl ? (
                  <img 
                    src={user.avatarUrl} 
                    alt={user.name} 
                    className="h-8 w-8 rounded-full border border-slate-200 dark:border-slate-700 object-cover"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-fastapi/10 flex items-center justify-center text-fastapi font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <Button variant="outline" onClick={onLogout} className="!py-2">
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: User Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors duration-300">
              <div className="bg-gradient-to-r from-fastapi to-teal-500 h-32"></div>
              <div className="px-6 relative">
                {/* Avatar Container with Upload Functionality */}
                <div 
                    className="h-24 w-24 rounded-full border-4 border-white dark:border-slate-900 bg-white dark:bg-slate-800 absolute -top-12 shadow-md flex items-center justify-center overflow-hidden group cursor-pointer transition-colors duration-300"
                    onClick={handleAvatarClick}
                    title="Click to upload profile picture"
                >
                   {isUploadingAvatar ? (
                       <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                           <Loader2 className="h-8 w-8 text-white animate-spin" />
                       </div>
                   ) : (
                       <>
                           <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center z-10">
                               <Camera className="h-8 w-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                           </div>
                           {user.avatarUrl ? (
                              <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
                           ) : (
                              <UserCircle className="h-20 w-20 text-slate-300 dark:text-slate-600" />
                           )}
                       </>
                   )}
                </div>
                {/* Hidden File Input */}
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleAvatarFileChange} 
                    className="hidden" 
                    accept="image/png, image/jpeg, image/gif, image/webp"
                />
              </div>
              <div className="pt-16 pb-6 px-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{user.name}</h2>
                <p className="text-slate-500 dark:text-slate-400 font-medium">{user.email}</p>
                {user.provider && user.provider !== 'email' && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 mt-2 capitalize">
                    {user.provider} Account
                  </span>
                )}
                
                <div className="mt-6 space-y-4">
                  <div className="flex items-center text-slate-600 dark:text-slate-300">
                    <Mail className="h-5 w-5 mr-3 text-slate-400 dark:text-slate-500" />
                    <span className="text-sm">{user.email}</span>
                  </div>
                  <div className="flex items-center text-slate-600 dark:text-slate-300">
                    <Calendar className="h-5 w-5 mr-3 text-slate-400 dark:text-slate-500" />
                    <span className="text-sm">Joined {formatDate(user.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: AI Features & Stats */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* AI Generator Section */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sm:p-8 transition-colors duration-300">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center">
                    <Sparkles className="h-5 w-5 text-purple-500 mr-2" />
                    AI Profile Enhancer
                  </h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                    Use Gemini 2.5 Flash to generate a unique professional bio based on your profile data.
                  </p>
                </div>
              </div>

              {!hasGenerated && !isGenerating && (
                <div className="mt-8 text-center py-10 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                  <User className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-sm mx-auto">
                    Your profile is looking a bit empty. Let artificial intelligence draft a creative bio for you.
                  </p>
                  <Button onClick={handleGenerateBio} variant="primary">
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate AI Bio
                  </Button>
                </div>
              )}

              {isGenerating && (
                 <div className="mt-8 text-center py-12 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-fastapi mx-auto mb-4"></div>
                    <p className="text-slate-600 dark:text-slate-400 animate-pulse">Consulting Gemini 2.5 Flash...</p>
                 </div>
              )}

              {bioResult && !isGenerating && (
                <div className="mt-6 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl p-6 border border-indigo-100 dark:border-indigo-800/50">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="text-indigo-900 dark:text-indigo-200 font-semibold text-sm uppercase tracking-wider">Generated Bio</h4>
                    <button 
                      onClick={handleGenerateBio}
                      className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 text-xs flex items-center font-medium transition-colors"
                    >
                      <RefreshCw className="h-3 w-3 mr-1" />
                      Regenerate
                    </button>
                  </div>
                  
                  <p className="text-slate-800 dark:text-slate-200 text-lg leading-relaxed italic mb-6">
                    "{bioResult.bio}"
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {bioResult.keywords.map((keyword, idx) => (
                      <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700 shadow-sm">
                        #{keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Stats (Mock) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
               {[
                 { label: "Login Streak", value: "1 Day", color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-900/20" },
                 { label: "Profile Completeness", value: hasGenerated ? "100%" : "65%", color: hasGenerated ? "text-green-600 dark:text-green-400" : "text-orange-600 dark:text-orange-400", bg: hasGenerated ? "bg-green-50 dark:bg-green-900/20" : "bg-orange-50 dark:bg-orange-900/20" },
                 { label: "Security Level", value: "High", color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-50 dark:bg-purple-900/20" }
               ].map((stat, i) => (
                 <div key={i} className={`p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300 bg-white dark:bg-slate-900`}>
                    <p className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wide">{stat.label}</p>
                    <p className={`text-2xl font-bold mt-2 ${stat.color}`}>{stat.value}</p>
                 </div>
               ))}
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;