import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, Sparkles, AlertCircle, RefreshCw, Key, ArrowRight, CheckCircle2, History as HistoryIcon, Settings as SettingsIcon, LayoutDashboard, Wand2 } from 'lucide-react';
import { Header } from './components/Header';
import { ImageUpload } from './components/ImageUpload';
import { ComparisonSlider } from './components/ComparisonSlider';
import { PromptGallery } from './components/PromptGallery';
import { HistoryList } from './components/HistoryList';
import { SettingsView } from './components/SettingsView';
import { restorePhoto, RestorationResult, HistoryItem, ApiConfig, PromptTemplate } from './services/geminiService';
import { cn } from './lib/utils';
import { DEFAULT_PROMPTS } from './constants';

// Extend window interface for AI Studio API
declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

type Tab = 'dashboard' | 'history' | 'settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [restoredImage, setRestoredImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [showKeyPrompt, setShowKeyPrompt] = useState(false);
  
  // New State for expanded features
  const [customPrompts, setCustomPrompts] = useState<PromptTemplate[]>(DEFAULT_PROMPTS);
  const [selectedPrompt, setSelectedPrompt] = useState<PromptTemplate>(DEFAULT_PROMPTS[0]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [apiConfigs, setApiConfigs] = useState<ApiConfig[]>([]);
  const [outputFormat, setOutputFormat] = useState('png');

  useEffect(() => {
    checkApiKey();
    // Load history from localStorage if available
    const savedHistory = localStorage.getItem('photorestore_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    
    const savedConfigs = localStorage.getItem('photorestore_configs');
    if (savedConfigs) setApiConfigs(JSON.parse(savedConfigs));

    const savedPrompts = localStorage.getItem('photorestore_prompts');
    if (savedPrompts) {
      const parsed = JSON.parse(savedPrompts);
      setCustomPrompts(parsed);
      setSelectedPrompt(parsed[0] || DEFAULT_PROMPTS[0]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('photorestore_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('photorestore_configs', JSON.stringify(apiConfigs));
  }, [apiConfigs]);

  useEffect(() => {
    localStorage.setItem('photorestore_prompts', JSON.stringify(customPrompts));
  }, [customPrompts]);

  const checkApiKey = async () => {
    try {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setHasApiKey(hasKey);
      if (!hasKey && apiConfigs.length === 0) setShowKeyPrompt(true);
    } catch (err) {
      console.error('Error checking API key:', err);
    }
  };

  const handleSelectKey = async () => {
    try {
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
      setShowKeyPrompt(false);
    } catch (err) {
      console.error('Error opening key selector:', err);
    }
  };

  const handleImageSelect = (file: File, base64: string) => {
    setOriginalImage(base64);
    setRestoredImage(null);
    setError(null);
  };

  const handleRestore = async () => {
    if (!originalImage) return;
    
    // Check if we have any active API key (either from AI Studio or custom configs)
    const activeCustomConfig = apiConfigs.find(c => c.isActive);
    if (!hasApiKey && !activeCustomConfig) {
      setShowKeyPrompt(true);
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Use the active custom API key if available, otherwise the service will use the environment variable
      const activeCustomConfig = apiConfigs.find(c => c.isActive);
      const result: RestorationResult = await restorePhoto(
        originalImage, 
        selectedPrompt.prompt, 
        activeCustomConfig?.apiKey
      );
      setRestoredImage(result.imageUrl);

      // Add to history
      const newItem: HistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        originalUrl: originalImage,
        restoredUrl: result.imageUrl,
        promptName: selectedPrompt.name,
        timestamp: Date.now(),
        format: outputFormat
      };
      setHistory(prev => [newItem, ...prev]);

    } catch (err: any) {
      console.error('Restoration failed:', err);
      setError(err.message || 'Failed to restore photo. Please try again.');
      
      if (err.message?.includes('Requested entity was not found')) {
        setHasApiKey(false);
        setShowKeyPrompt(true);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!restoredImage) return;
    const link = document.createElement('a');
    link.href = restoredImage;
    link.download = `restored-${Date.now()}.${outputFormat}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const reset = () => {
    setOriginalImage(null);
    setRestoredImage(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900">
      <Header activeTab={activeTab} onTabChange={(tab) => setActiveTab(tab as Tab)} />

      <main className="max-w-7xl mx-auto px-4 py-12">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="mb-12 text-center">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                  Professional <span className="text-emerald-600">AI Photo Restoration</span>
                </h1>
                <p className="text-lg text-zinc-500 max-w-2xl mx-auto">
                  Restore old, damaged, or blurry photos in seconds using state-of-the-art AI technology.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Upload & Prompt Selection */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-200">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <UploadIcon className="w-5 h-5 text-emerald-600" />
                      1. Upload Photo
                    </h2>
                    <ImageUpload onImageSelect={handleImageSelect} />
                  </div>

                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-200">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Wand2 className="w-5 h-5 text-emerald-600" />
                      2. Select Treatment
                    </h2>
                    <PromptGallery 
                      prompts={customPrompts} 
                      selectedId={selectedPrompt.id} 
                      onSelect={setSelectedPrompt} 
                    />

                    <div className="mt-8 space-y-3">
                      <button
                        onClick={handleRestore}
                        disabled={!originalImage || isProcessing}
                        className={cn(
                          "w-full py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-600/10",
                          !originalImage || isProcessing
                            ? "bg-zinc-100 text-zinc-400 cursor-not-allowed"
                            : "bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.98]"
                        )}
                      >
                        {isProcessing ? (
                          <>
                            <RefreshCw className="w-5 h-5 animate-spin" />
                            Restoring...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-5 h-5" />
                            Process Photo
                          </>
                        )}
                      </button>

                      {restoredImage && (
                        <button
                          onClick={handleDownload}
                          className="w-full py-4 bg-white border border-zinc-200 text-zinc-700 rounded-2xl font-semibold flex items-center justify-center gap-2 hover:bg-zinc-50 transition-all active:scale-[0.98]"
                        >
                          <Download className="w-5 h-5" />
                          Download Result (.{outputFormat})
                        </button>
                      )}

                      {originalImage && (
                        <button
                          onClick={reset}
                          className="w-full py-2 text-sm text-zinc-400 hover:text-zinc-600 transition-colors"
                        >
                          Clear All
                        </button>
                      )}
                    </div>
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-red-900">Restoration Error</span>
                        <span className="text-xs text-red-700">{error}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Preview/Comparison */}
                <div className="lg:col-span-7">
                  <div className="bg-white p-4 rounded-3xl shadow-sm border border-zinc-200 min-h-[500px] flex flex-col sticky top-24">
                    <div className="flex items-center justify-between mb-4 px-2">
                      <h2 className="text-lg font-semibold">Preview</h2>
                      {restoredImage && (
                        <span className="text-xs font-medium bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                          {selectedPrompt.name} Applied
                        </span>
                      )}
                    </div>

                    <div className="flex-1 flex items-center justify-center bg-zinc-50 rounded-2xl overflow-hidden border border-zinc-100">
                      {restoredImage && originalImage ? (
                        <ComparisonSlider before={originalImage} after={restoredImage} />
                      ) : originalImage ? (
                        <div className="relative group w-full h-full flex items-center justify-center p-8">
                          <img 
                            src={originalImage} 
                            alt="Original" 
                            className="max-h-[600px] rounded-xl shadow-lg object-contain"
                          />
                          {isProcessing && (
                            <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] flex flex-col items-center justify-center text-white">
                              <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin mb-4" />
                              <p className="font-medium">Analyzing & Processing...</p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex flex-col items-center text-zinc-400 p-12 text-center">
                          <div className="w-20 h-20 border-2 border-dashed border-zinc-200 rounded-full flex items-center justify-center mb-4">
                            <ImageIcon className="w-8 h-8" />
                          </div>
                          <p className="text-sm">Upload a photo to see the preview here</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-3xl mx-auto"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="text-3xl font-bold text-zinc-900">Restoration History</h1>
                  <p className="text-zinc-500">View and download your past creations</p>
                </div>
                <div className="bg-zinc-100 px-4 py-2 rounded-xl text-sm font-bold text-zinc-600">
                  {history.length} Items
                </div>
              </div>
              <HistoryList items={history} onDelete={deleteHistoryItem} />
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-3xl mx-auto"
            >
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-zinc-900">Admin Settings</h1>
                <p className="text-zinc-500">Configure your API keys and output preferences</p>
              </div>
              <SettingsView 
                apiConfigs={apiConfigs} 
                onUpdateConfigs={setApiConfigs} 
                outputFormat={outputFormat}
                onUpdateFormat={setOutputFormat}
                customPrompts={customPrompts}
                onUpdatePrompts={setCustomPrompts}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* API Key Modal */}
      <AnimatePresence>
        {showKeyPrompt && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm" 
              onClick={() => setShowKeyPrompt(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-md rounded-[32px] p-8 shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Key className="w-32 h-32" />
              </div>
              
              <div className="relative z-10">
                <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mb-6">
                  <Key className="w-7 h-7 text-emerald-600" />
                </div>
                
                <h2 className="text-2xl font-bold text-zinc-900 mb-2">API Key Required</h2>
                <p className="text-zinc-500 mb-8 leading-relaxed">
                  To use the high-quality Gemini 3 Pro Image model, you need to select a paid Google Cloud project API key or configure one in settings.
                </p>

                <div className="space-y-4">
                  <button
                    onClick={handleSelectKey}
                    className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-semibold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all active:scale-[0.98]"
                  >
                    Select AI Studio Key
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => {
                      setShowKeyPrompt(false);
                      setActiveTab('settings');
                    }}
                    className="w-full py-4 bg-zinc-100 text-zinc-900 rounded-2xl font-semibold flex items-center justify-center gap-2 hover:bg-zinc-200 transition-all active:scale-[0.98]"
                  >
                    Configure Custom Key
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

const UploadIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
  </svg>
);

const ImageIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);
