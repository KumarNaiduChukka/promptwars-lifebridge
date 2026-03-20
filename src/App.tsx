/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Brain, 
  AlertTriangle, 
  Activity, 
  ShieldAlert, 
  Search, 
  Image as ImageIcon, 
  Mic, 
  Loader2, 
  ArrowRight, 
  MapPin, 
  History,
  Sun,
  Moon,
  Globe,
  LogOut,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeInput, AnalysisResult } from './services/geminiService';
import MapComponent from './components/MapComponent';
import { auth, googleProvider, logAnalysis, syncUserProfile } from './firebase';
import { signInWithPopup, onAuthStateChanged, User as FirebaseUser, signOut } from 'firebase/auth';
import ReactMarkdown from 'react-markdown';

export default function App() {
  const [input, setInput] = useState('');
  const [imageBase64, setImageBase64] = useState<string | undefined>();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        syncUserProfile(u);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageBase64(reader.result?.toString().split(',')[1]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!input.trim() && !imageBase64) {
      setError("Please provide some input (text or image) to analyze.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const analysis = await analyzeInput(input, imageBase64);
      setResult(analysis);
      await logAnalysis(user?.uid, input, analysis);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Emergency': return 'bg-red-600 text-white';
      case 'High': return 'bg-orange-500 text-white';
      case 'Medium': return 'bg-yellow-500 text-black';
      case 'Low': return 'bg-emerald-500 text-white';
      default: return 'bg-zinc-500 text-white';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Medical': return <Activity className="w-5 h-5" />;
      case 'Accident': return <ShieldAlert className="w-5 h-5" />;
      case 'Disaster': return <AlertTriangle className="w-5 h-5" />;
      default: return <Brain className="w-5 h-5" />;
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'}`}>
      {/* Header */}
      <header className={`sticky top-0 z-50 backdrop-blur-md border-b ${isDarkMode ? 'bg-zinc-950/80 border-zinc-800' : 'bg-white/80 border-zinc-200'}`}>
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-tight">LifeBridge AI</h1>
              <p className="text-[10px] uppercase tracking-widest opacity-60 font-medium">Confusion to Clarity</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            
            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-zinc-200 dark:border-zinc-800">
                <img src={user.photoURL || ''} alt="" className="w-8 h-8 rounded-full border border-zinc-200" />
                <button onClick={() => signOut(auth)} className="text-xs font-medium opacity-60 hover:opacity-100">Sign Out</button>
              </div>
            ) : (
              <button 
                onClick={() => signInWithPopup(auth, googleProvider)}
                className="flex items-center gap-2 px-4 py-1.5 bg-indigo-600 text-white rounded-full text-sm font-medium hover:bg-indigo-700 transition-all shadow-sm"
              >
                <User className="w-4 h-4" />
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Input Section */}
          <div className="lg:col-span-5 space-y-6">
            <div className={`p-6 rounded-2xl border shadow-sm ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Search className="w-5 h-5 text-indigo-500" />
                Describe the Situation
              </h2>
              
              <textarea 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g., 'My neighbor's house has smoke coming out of the windows and I hear a dog barking inside...'"
                className={`w-full h-40 p-4 rounded-xl border focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none text-sm ${
                  isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-200' : 'bg-zinc-50 border-zinc-200 text-zinc-800'
                }`}
              />

              <div className="mt-4 flex items-center gap-2">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed transition-colors text-sm font-medium ${
                    imageBase64 
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-600 dark:bg-indigo-900/20 dark:border-indigo-800 dark:text-indigo-400' 
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-800 border-zinc-300 dark:border-zinc-700 opacity-60'
                  }`}
                >
                  <ImageIcon className="w-4 h-4" />
                  {imageBase64 ? 'Image Attached' : 'Attach Image'}
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
                
                <button className="p-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 opacity-40 cursor-not-allowed">
                  <Mic className="w-5 h-5" />
                </button>
              </div>

              <button 
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="w-full mt-6 py-4 bg-indigo-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 active:scale-[0.98] transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing Situation...
                  </>
                ) : (
                  <>
                    Analyze Situation
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs flex items-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {error}
                </motion.div>
              )}
            </div>

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 dark:bg-amber-900/10 dark:border-amber-900/30">
              <p className="text-[11px] text-amber-800 dark:text-amber-200 leading-relaxed font-medium">
                🛡️ <span className="font-bold">Safety Disclaimer:</span> LifeBridge AI provides AI-generated guidance. In life-threatening emergencies, call your local emergency number (e.g., 911) immediately.
              </p>
            </div>
          </div>

          {/* Output Section */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  {/* Summary Card */}
                  <div className={`p-6 rounded-2xl border shadow-sm ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2 text-indigo-500">
                        {getCategoryIcon(result.category)}
                        <span className="text-xs font-bold uppercase tracking-wider">{result.category}</span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${getPriorityColor(result.priority)}`}>
                        {result.priority} Priority
                      </span>
                    </div>
                    <h3 className="text-xl font-bold mb-2">{result.summary}</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Insights */}
                    <div className={`p-6 rounded-2xl border shadow-sm ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
                      <h4 className="text-sm font-bold uppercase tracking-widest opacity-50 mb-4 flex items-center gap-2">
                        <Activity className="w-4 h-4" />
                        Critical Insights
                      </h4>
                      <ul className="space-y-3">
                        {result.insights.map((insight, i) => (
                          <li key={i} className="flex gap-3 text-sm leading-relaxed">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0" />
                            {insight}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Actions */}
                    <div className={`p-6 rounded-2xl border shadow-sm ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
                      <h4 className="text-sm font-bold uppercase tracking-widest opacity-50 mb-4 flex items-center gap-2">
                        <ArrowRight className="w-4 h-4" />
                        Recommended Actions
                      </h4>
                      <div className="space-y-3 text-sm prose prose-sm dark:prose-invert max-w-none">
                        {result.actions.map((action, i) => (
                          <div key={i} className="flex gap-3 items-start">
                            <span className="font-bold text-indigo-500">{i + 1}.</span>
                            <ReactMarkdown>{action}</ReactMarkdown>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Map Section */}
                  <div className={`p-6 rounded-2xl border shadow-sm ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
                    <h4 className="text-sm font-bold uppercase tracking-widest opacity-50 mb-4 flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Nearby Help & Resources
                    </h4>
                    <MapComponent category={result.category} />
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`h-full min-h-[400px] rounded-2xl border border-dashed flex flex-col items-center justify-center p-12 text-center ${
                    isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
                  }`}
                >
                  <div className="bg-indigo-100 dark:bg-indigo-900/30 p-4 rounded-full mb-6">
                    <Brain className="w-12 h-12 text-indigo-600 dark:text-indigo-400 opacity-40" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2 opacity-60">Awaiting Input</h3>
                  <p className="text-sm opacity-40 max-w-xs">
                    LifeBridge AI is ready to analyze your situation. Provide text or an image to get structured insights and actions.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <footer className={`mt-12 py-8 border-t ${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}`}>
        <div className="max-w-5xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 opacity-50 text-[11px] font-medium uppercase tracking-widest">
          <p>© 2026 LifeBridge AI. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-indigo-500 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-indigo-500 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-indigo-500 transition-colors flex items-center gap-1">
              <Globe className="w-3 h-3" />
              English
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
