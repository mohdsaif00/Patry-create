import React, { useState } from 'react';
import { 
  Smartphone, Code2, Cpu, Terminal, Sparkles, Layers, CheckCircle2, ShieldCheck, Tv,
  BookOpen
} from 'lucide-react';
import { AndroidDeviceFrame } from './components/AndroidDeviceFrame';
import { ProjectFileExplorer } from './components/ProjectFileExplorer';
import { IntegrationGuide } from './components/IntegrationGuide';
import { BuildInstructions } from './components/BuildInstructions';
import { AndroidScreen } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'preview' | 'code' | 'architecture' | 'instructions'>('preview');
  const [currentAndroidScreen, setCurrentAndroidScreen] = useState<AndroidScreen>('splash');

  return (
    <div className="min-h-screen bg-[#08080A] text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white relative overflow-x-hidden">
      {/* Ambient Frosted Background Light Blobs */}
      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Top Navigation Bar */}
      <header className="border-b border-white/10 bg-[#08080A]/80 backdrop-blur-2xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 border border-white/20">
              <Tv className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white tracking-tight leading-tight">WatchTogether</h1>
                <span className="hidden sm:inline-block px-2.5 py-0.5 bg-indigo-500/20 border border-indigo-500/50 text-indigo-300 text-[10px] font-mono font-medium rounded-full">
                  WT-ANDROID-001
                </span>
              </div>
              <p className="text-blue-400 font-mono text-xs uppercase tracking-widest mt-0.5">
                Native Android • Foundation Phase 1.0
              </p>
            </div>
          </div>

          {/* Badges & Tab Selector Buttons */}
          <div className="flex items-center gap-3">
            <div className="hidden lg:flex gap-2">
              <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-medium text-slate-300">KOTLIN</span>
              <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-medium text-slate-300">JETPACK COMPOSE</span>
              <span className="px-3 py-1 bg-indigo-500/20 border border-indigo-500/50 text-indigo-300 rounded-full text-[10px] font-medium">MVVM</span>
            </div>

            <div className="flex items-center gap-1 bg-white/5 border border-white/10 p-1.5 rounded-2xl backdrop-blur-xl">
              <button
                onClick={() => setActiveTab('preview')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  activeTab === 'preview' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 border border-indigo-400/30' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Compose Preview</span>
              </button>

              <button
                onClick={() => setActiveTab('code')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  activeTab === 'code' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 border border-indigo-400/30' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Source Files</span>
              </button>

              <button
                onClick={() => setActiveTab('architecture')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  activeTab === 'architecture' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 border border-indigo-400/30' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>WebRTC Roadmap</span>
              </button>

              <button
                onClick={() => setActiveTab('instructions')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  activeTab === 'instructions' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 border border-indigo-400/30' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Build Steps</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 flex flex-col z-10">
        {activeTab === 'preview' && (
          <div className="flex flex-col lg:flex-row gap-8 items-start justify-center flex-1">
            {/* Screen Controls Toolbar */}
            <div className="w-full lg:w-80 bg-white/5 border border-white/10 rounded-3xl p-5 shadow-2xl backdrop-blur-xl space-y-4">
              <div>
                <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Jetpack Compose Navigation</span>
                </h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Switch screens to view Jetpack Compose layouts in action inside the phone mockup.
                </p>
              </div>

              <div className="space-y-2">
                {[
                  { id: 'splash', name: '1. Splash Screen', desc: 'Brand intro animation' },
                  { id: 'welcome', name: '2. Welcome Screen', desc: 'Feature overview & CTAs' },
                  { id: 'login', name: '3. Login Screen', desc: 'Account authentication' },
                  { id: 'register', name: '4. Register Screen', desc: 'New user onboarding' },
                  { id: 'home', name: '5. Home Screen', desc: 'Create, Join, Recent Rooms' },
                  { id: 'create_room', name: '6. Create Room', desc: 'Code generator & share' },
                  { id: 'join_room', name: '7. Join Room', desc: 'Code input & deep links' },
                  { id: 'room', name: '8. Room / Video Call', desc: 'Remote stream & call controls' },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setCurrentAndroidScreen(s.id as AndroidScreen)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-2xl border text-xs transition-all flex items-center justify-between ${
                      currentAndroidScreen === s.id
                        ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-200 font-semibold shadow-inner'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-100 hover:bg-white/10 hover:border-white/20'
                    }`}
                  >
                    <div>
                      <span className="block font-medium">{s.name}</span>
                      <span className="text-[10px] text-slate-500 font-normal">{s.desc}</span>
                    </div>
                    {currentAndroidScreen === s.id && <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />}
                  </button>
                ))}
              </div>

              <div className="bg-black/40 p-3.5 rounded-2xl border border-white/10 text-[11px] text-slate-400 space-y-1 backdrop-blur-md">
                <span className="font-semibold text-slate-200 block">StateFlow & ViewModel</span>
                <p>All state strictly managed via Kotlin StateFlow architecture in <code className="text-indigo-300 font-mono">com.watchtogether</code>.</p>
              </div>
            </div>

            {/* Android Device Frame */}
            <div className="flex-1 flex justify-center w-full">
              <AndroidDeviceFrame
                currentScreen={currentAndroidScreen}
                onNavigate={(screen) => setCurrentAndroidScreen(screen)}
              />
            </div>
          </div>
        )}

        {activeTab === 'code' && (
          <div className="flex-1">
            <ProjectFileExplorer />
          </div>
        )}

        {activeTab === 'architecture' && (
          <div className="flex-1 max-w-4xl mx-auto w-full">
            <IntegrationGuide />
          </div>
        )}

        {activeTab === 'instructions' && (
          <div className="flex-1 max-w-4xl mx-auto w-full">
            <BuildInstructions />
          </div>
        )}
      </main>

      {/* Footer styled as Frosted Glass */}
      <footer className="mt-auto border-t border-white/10 bg-[#08080A]/80 backdrop-blur-xl py-4 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">StateFlow Reactive UI</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-500" />
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Navigation Compose</span>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 italic">Strict Android Native Foundation • UI Preview v1.0</p>
        </div>
      </footer>
    </div>
  );
}
