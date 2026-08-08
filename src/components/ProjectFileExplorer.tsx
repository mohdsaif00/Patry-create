import React, { useState } from 'react';
import { FileCode, Folder, Copy, Check, ChevronRight, ChevronDown, Terminal, FileText } from 'lucide-react';
import { androidProjectFiles } from '../data/projectFilesData';

export const ProjectFileExplorer: React.FC = () => {
  const [selectedFilePath, setSelectedFilePath] = useState(androidProjectFiles[0].path);
  const [copied, setCopied] = useState(false);

  const activeFile = androidProjectFiles.find(f => f.path === selectedFilePath) || androidProjectFiles[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-xl flex flex-col h-[740px]">
      {/* Top File Explorer Header */}
      <div className="bg-black/40 px-5 py-3.5 border-b border-white/10 flex items-center justify-between backdrop-blur-md">
        <div className="flex items-center gap-2 text-slate-200 font-bold text-xs">
          <Terminal className="w-4 h-4 text-indigo-400" />
          <span>com.watchtogether Android Source Tree</span>
        </div>
        <span className="text-[10px] bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 font-mono px-3 py-1 rounded-full font-medium">
          Kotlin / Jetpack Compose
        </span>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar File Tree */}
        <div className="w-64 border-r border-white/10 bg-black/30 backdrop-blur-md overflow-y-auto p-3 text-xs font-mono space-y-1">
          <div className="px-2 py-1 text-[10px] text-slate-400 font-semibold uppercase tracking-widest mb-1">
            Package Hierarchy
          </div>

          {androidProjectFiles.map(file => {
            const isSelected = file.path === selectedFilePath;
            return (
              <button
                key={file.path}
                onClick={() => setSelectedFilePath(file.path)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left transition ${
                  isSelected 
                    ? 'bg-indigo-600/30 border border-indigo-500/50 text-indigo-200 font-semibold shadow-inner' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                {file.type === 'kt' && <FileCode className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
                {file.type === 'gradle' && <FileText className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                {file.type === 'xml' && <FileText className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                <span className="truncate text-[11px]">{file.name}</span>
              </button>
            );
          })}
        </div>

        {/* Right Code Content Viewer */}
        <div className="flex-1 flex flex-col bg-black/60 overflow-hidden">
          <div className="bg-white/5 px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-xs backdrop-blur-md">
            <span className="font-mono text-slate-300 text-[11px] truncate">{activeFile.path}</span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-slate-300 hover:text-white px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-[10px] font-medium transition"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy File'}</span>
            </button>
          </div>

          <div className="flex-1 p-5 overflow-auto font-mono text-[11px] leading-relaxed text-slate-300 bg-[#08080A]/80">
            <pre className="whitespace-pre-wrap select-text">{activeFile.content}</pre>
          </div>
        </div>
      </div>
    </div>
  );
};
