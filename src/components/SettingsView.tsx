import React, { useState } from 'react';
import { PromptTemplate, ApiConfig } from '@/src/services/geminiService';
import { Plus, Trash2, Shield, Key, Check, AlertCircle, Wand2, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface SettingsViewProps {
  apiConfigs: ApiConfig[];
  onUpdateConfigs: (configs: ApiConfig[]) => void;
  outputFormat: string;
  onUpdateFormat: (format: string) => void;
  customPrompts: PromptTemplate[];
  onUpdatePrompts: (prompts: PromptTemplate[]) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ 
  apiConfigs, 
  onUpdateConfigs, 
  outputFormat, 
  onUpdateFormat,
  customPrompts,
  onUpdatePrompts
}) => {
  const [newProvider, setNewProvider] = useState('Gemini');
  const [newName, setNewName] = useState('');
  const [newKey, setNewKey] = useState('');

  // Prompt state
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pText, setPText] = useState('');
  const [pBefore, setPBefore] = useState('');
  const [pAfter, setPAfter] = useState('');

  const addConfig = () => {
    if (!newName || !newKey) return;
    const newConfig: ApiConfig = {
      id: Math.random().toString(36).substr(2, 9),
      provider: newProvider,
      name: newName,
      apiKey: newKey,
      isActive: apiConfigs.length === 0
    };
    onUpdateConfigs([...apiConfigs, newConfig]);
    setNewName('');
    setNewKey('');
  };

  const addPrompt = () => {
    if (!pName || !pText) return;
    const newPrompt: PromptTemplate = {
      id: Math.random().toString(36).substr(2, 9),
      name: pName,
      description: pDesc,
      prompt: pText,
      beforeImage: pBefore || 'https://picsum.photos/seed/before/400/400',
      afterImage: pAfter || 'https://picsum.photos/seed/after/400/400',
      category: 'restoration'
    };
    onUpdatePrompts([...customPrompts, newPrompt]);
    setPName('');
    setPDesc('');
    setPText('');
    setPBefore('');
    setPAfter('');
  };

  const removePrompt = (id: string) => {
    onUpdatePrompts(customPrompts.filter(p => p.id !== id));
  };

  const removeConfig = (id: string) => {
    onUpdateConfigs(apiConfigs.filter(c => c.id !== id));
  };

  const toggleActive = (id: string) => {
    onUpdateConfigs(apiConfigs.map(c => ({
      ...c,
      isActive: c.id === id
    })));
  };

  return (
    <div className="space-y-8">
      {/* Output Format */}
      <section>
        <h3 className="text-lg font-bold text-zinc-900 mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-emerald-600" />
          Output Preferences
        </h3>
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <label className="block text-sm font-medium text-zinc-700 mb-2">Default Format</label>
          <div className="flex gap-2">
            {['png', 'jpg', 'webp'].map((f) => (
              <button
                key={f}
                onClick={() => onUpdateFormat(f)}
                className={cn(
                  "px-6 py-2 rounded-xl border-2 transition-all font-medium uppercase text-sm",
                  outputFormat === f 
                    ? "border-emerald-500 bg-emerald-50 text-emerald-700" 
                    : "border-zinc-100 text-zinc-500 hover:border-zinc-200"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* API Keys */}
      <section>
        <h3 className="text-lg font-bold text-zinc-900 mb-4 flex items-center gap-2">
          <Key className="w-5 h-5 text-emerald-600" />
          API Integrations
        </h3>
        
        <div className="space-y-4">
          {apiConfigs.map((config) => (
            <div key={config.id} className="bg-white p-4 rounded-2xl border border-zinc-100 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center",
                  config.isActive ? "bg-emerald-100 text-emerald-600" : "bg-zinc-100 text-zinc-400"
                )}>
                  {config.isActive ? <Check className="w-5 h-5" /> : <Shield className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="font-bold text-zinc-900">{config.name}</h4>
                  <p className="text-xs text-zinc-500">{config.provider} • {config.apiKey.substring(0, 8)}••••••••</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {!config.isActive && (
                  <button 
                    onClick={() => toggleActive(config.id)}
                    className="text-xs font-bold text-emerald-600 hover:underline px-3"
                  >
                    Set Active
                  </button>
                )}
                <button 
                  onClick={() => removeConfig(config.id)}
                  className="p-2 text-zinc-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}

          {/* Add New Config */}
          <div className="bg-zinc-50 border-2 border-dashed border-zinc-200 p-6 rounded-3xl">
            <h4 className="font-bold text-zinc-900 mb-4">Add New API Provider</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-500 uppercase">Provider</label>
                <select 
                  value={newProvider}
                  onChange={(e) => setNewProvider(e.target.value)}
                  className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 ring-emerald-500/20"
                >
                  <option>Gemini</option>
                  <option>OpenAI (DALL-E)</option>
                  <option>Stability AI</option>
                  <option>Custom</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-500 uppercase">Configuration Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Production Key"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 ring-emerald-500/20"
                />
              </div>
            </div>
            <div className="space-y-1 mb-6">
              <label className="text-xs font-bold text-zinc-500 uppercase">API Key</label>
              <input 
                type="password" 
                placeholder="sk-••••••••••••••••••••••••"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 ring-emerald-500/20"
              />
            </div>
            <button 
              onClick={addConfig}
              className="w-full py-3 bg-zinc-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-800 transition-all"
            >
              <Plus className="w-4 h-4" />
              Add Configuration
            </button>
          </div>
        </div>
      </section>

      {/* Prompt Templates */}
      <section>
        <h3 className="text-lg font-bold text-zinc-900 mb-4 flex items-center gap-2">
          <Wand2 className="w-5 h-5 text-emerald-600" />
          Prompt Templates
        </h3>
        
        <div className="space-y-4">
          {customPrompts.map((prompt) => (
            <div key={prompt.id} className="bg-white p-4 rounded-2xl border border-zinc-100 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg overflow-hidden border border-zinc-100 shrink-0 flex">
                  <img src={prompt.beforeImage} className="w-1/2 h-full object-cover grayscale" />
                  <img src={prompt.afterImage} className="w-1/2 h-full object-cover" />
                </div>
                <div>
                  <h4 className="font-bold text-zinc-900">{prompt.name}</h4>
                  <p className="text-xs text-zinc-500 line-clamp-1">{prompt.description}</p>
                </div>
              </div>
              
              <button 
                onClick={() => removePrompt(prompt.id)}
                className="p-2 text-zinc-300 hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}

          <div className="bg-zinc-50 border-2 border-dashed border-zinc-200 p-6 rounded-3xl">
            <h4 className="font-bold text-zinc-900 mb-4">Create New Template</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-500 uppercase">Template Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Deep Restoration"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 ring-emerald-500/20"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-500 uppercase">Short Description</label>
                <input 
                  type="text" 
                  placeholder="What does this prompt do?"
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 ring-emerald-500/20"
                />
              </div>
            </div>
            <div className="space-y-1 mb-4">
              <label className="text-xs font-bold text-zinc-500 uppercase">Prompt Text</label>
              <textarea 
                placeholder="Describe exactly what the AI should do..."
                value={pText}
                onChange={(e) => setPText(e.target.value)}
                className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 ring-emerald-500/20 min-h-[80px]"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-500 uppercase flex items-center gap-1">
                  <ImageIcon className="w-3 h-3" /> Before Image URL
                </label>
                <input 
                  type="text" 
                  placeholder="https://..."
                  value={pBefore}
                  onChange={(e) => setPBefore(e.target.value)}
                  className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 ring-emerald-500/20"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-500 uppercase flex items-center gap-1">
                  <ImageIcon className="w-3 h-3" /> After Image URL
                </label>
                <input 
                  type="text" 
                  placeholder="https://..."
                  value={pAfter}
                  onChange={(e) => setPAfter(e.target.value)}
                  className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 ring-emerald-500/20"
                />
              </div>
            </div>
            <button 
              onClick={addPrompt}
              className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all"
            >
              <Plus className="w-4 h-4" />
              Save Template
            </button>
          </div>
        </div>
      </section>

      <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex gap-3">
        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
        <p className="text-xs text-amber-800 leading-relaxed">
          <strong>Security Note:</strong> API keys are stored in your local session for this MVP. In a production SaaS environment, these would be encrypted and stored in a secure backend database.
        </p>
      </div>
    </div>
  );
};
