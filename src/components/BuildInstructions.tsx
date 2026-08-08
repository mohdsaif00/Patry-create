import React, { useState } from 'react';
import { Terminal, Download, Cpu, CheckCircle2, Server, Database, Video, Monitor, Play, Loader2 } from 'lucide-react';

export const BuildInstructions: React.FC = () => {
  const [testResults, setTestResults] = useState<any | null>(null);
  const [isRunningTests, setIsRunningTests] = useState(false);

  const handleRunApiTests = async () => {
    setIsRunningTests(true);
    try {
      const res = await fetch('/api/test-suite');
      const data = await res.json();
      setTestResults(data);
    } catch (err) {
      setTestResults({
        success: false,
        results: [{ name: 'Test Runner Connection', category: 'Backend', passed: false, durationMs: 0, details: 'Failed to reach /api/test-suite' }]
      });
    } finally {
      setIsRunningTests(false);
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-xl text-slate-300 space-y-5">
      <div className="border-b border-white/10 pb-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Terminal className="w-5 h-5 text-indigo-400" />
          <span>Phase 6 Production Verification &amp; Automated Test Execution</span>
        </h3>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          Automated API test runner, physical device verification checklist, and APK build commands.
        </p>
      </div>

      {/* Interactive Automated Test Suite Runner */}
      <div className="bg-black/40 p-4 rounded-2xl border border-indigo-500/30 backdrop-blur-md space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-slate-100 text-xs flex items-center gap-2">
              <Play className="w-3.5 h-3.5 text-indigo-400" />
              <span>Automated Backend &amp; Room Security Test Suite</span>
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Runs bcrypt auth, room WT-code generator, 2-user capacity rule (`ROOM_FULL`), and LiveKit token tests.
            </p>
          </div>
          <button
            onClick={handleRunApiTests}
            disabled={isRunningTests}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-indigo-600/30 border border-indigo-400/30"
          >
            {isRunningTests ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isRunningTests ? 'Running Tests...' : 'Run Automated Tests'}</span>
          </button>
        </div>

        {testResults && (
          <div className="bg-[#08080A] rounded-xl p-3 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold border-b border-white/10 pb-2">
              <span className="text-slate-200">
                Suite Result: {testResults.passedCount} / {testResults.totalCount} Passed
              </span>
              <span className={testResults.success ? 'text-emerald-400 font-mono font-bold' : 'text-rose-400 font-mono font-bold'}>
                {testResults.success ? 'ALL TESTS PASSED' : 'TESTS FAILED'}
              </span>
            </div>
            <div className="space-y-1.5 pt-1">
              {testResults.results?.map((r: any, idx: number) => (
                <div key={idx} className="flex items-start justify-between text-[11px] py-1 border-b border-white/5 last:border-0">
                  <div>
                    <span className="font-semibold text-slate-200">{r.name}</span>
                    <p className="text-[10px] text-slate-400">{r.details}</p>
                  </div>
                  <span className={`font-mono text-[10px] font-bold ${r.passed ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {r.passed ? 'PASSED' : 'FAILED'} ({r.durationMs}ms)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4 text-xs">
        {/* Step 1: Physical Device Setup */}
        <div className="flex items-start gap-3.5 bg-black/40 p-4 rounded-2xl border border-white/10 backdrop-blur-md">
          <div className="w-7 h-7 rounded-xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">1</div>
          <div className="flex-1">
            <h4 className="font-bold text-slate-200 text-xs flex items-center gap-2">
              <Monitor className="w-3.5 h-3.5 text-indigo-400" />
              <span>Build APK &amp; Launch on 2 Android Devices (or Emulators)</span>
            </h4>
            <div className="bg-[#08080A] font-mono p-2.5 rounded-xl text-indigo-300 my-2 border border-white/10 text-[11px] space-y-1">
              <div>./gradlew assembleDebug</div>
              <div>adb install -r app/build/outputs/apk/debug/app-debug.apk</div>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Verify <code className="text-indigo-300 font-mono">FOREGROUND_SERVICE_MEDIA_PROJECTION</code> permission is declared in <code className="text-slate-300 font-mono">AndroidManifest.xml</code>.
            </p>
          </div>
        </div>

        {/* Step 2: Manual Testing Checklist */}
        <div className="flex items-start gap-3.5 bg-black/40 p-4 rounded-2xl border border-white/10 backdrop-blur-md">
          <div className="w-7 h-7 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">2</div>
          <div className="flex-1">
            <h4 className="font-bold text-slate-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Manual Production Quality Checklist</span>
            </h4>
            <ul className="text-slate-400 text-[11px] space-y-1.5 mt-2 list-disc list-inside">
              <li><strong>Join Room:</strong> Enter room code <code className="text-indigo-300 font-mono font-bold">WT-8821</code> on User A and User B devices.</li>
              <li><strong>Screen &amp; System Audio Share:</strong> User A taps 🖥 Screen Share. Grants permission, plays YouTube/VLC. User B hears digital stereo system audio and sees 720p screen video.</li>
              <li><strong>Network Drop Simulation:</strong> Toggle Airplane mode on User A. Verify "Reconnecting..." badge appears and auto-restores when reconnected.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

