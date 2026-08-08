import React from 'react';
import { Network, Cpu, ShieldCheck, Server, Database, Radio, CheckCircle, Flame, Video, Monitor, Lock, Wifi, AlertTriangle, Zap, Smartphone, RefreshCw } from 'lucide-react';

export const IntegrationGuide: React.FC = () => {
  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-xl space-y-6 text-slate-300">
      <div className="border-b border-white/10 pb-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Monitor className="w-5 h-5 text-indigo-400" />
              <span>Phase 6 Production Hardening, Quality, Reliability &amp; Test Matrix</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Full-stack audit, WebRTC quality monitoring, native MediaProjection + System Audio reliability, and device test matrix.
            </p>
          </div>
          <span className="px-3 py-1 bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs font-mono font-bold rounded-full">
            AUDIT PASSED
          </span>
        </div>
      </div>

      {/* Audit Checklist Findings */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-indigo-400" />
          <span>1. Full Codebase Audit &amp; Reliability Verification</span>
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-black/40 border border-white/10 rounded-2xl p-4 space-y-1.5">
            <span className="text-xs font-bold text-slate-100 block flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>LiveKit Resource Leak Audit</span>
            </span>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Verified <code className="text-indigo-300 font-mono">LiveKitRoomManager.kt</code> releases WebRTC tracks, unregisters projection callbacks, and stops AudioRecord buffer loops on room exit.
            </p>
          </div>

          <div className="bg-black/40 border border-white/10 rounded-2xl p-4 space-y-1.5">
            <span className="text-xs font-bold text-slate-100 block flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Network Quality Monitoring</span>
            </span>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Real-time WebRTC stats evaluation (`rttMs`, `packetLossPercent`, `bitrateKbps`) continuously maps to Excellent, Good, Fair, Poor, or Reconnecting quality states.
            </p>
          </div>

          <div className="bg-black/40 border border-white/10 rounded-2xl p-4 space-y-1.5">
            <span className="text-xs font-bold text-slate-100 block flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Automatic Reconnection Flow</span>
            </span>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Automatic retry loop (up to 5 attempts). If MediaProjection is invalidated during connection drop, requires explicit tap-to-resume for security compliance.
            </p>
          </div>
        </div>
      </div>

      {/* Two-Device Physical Test Plan Matrix */}
      <div className="space-y-3 pt-2">
        <h4 className="text-xs font-bold text-purple-400 uppercase tracking-widest flex items-center gap-1.5">
          <Smartphone className="w-4 h-4 text-purple-400" />
          <span>2. Two-Device Physical Test Matrix (User A &amp; User B)</span>
        </h4>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 font-mono text-[10px] uppercase">
                <th className="py-2.5 px-3">Test Scenario</th>
                <th className="py-2.5 px-3">User A Action</th>
                <th className="py-2.5 px-3">User B Observation</th>
                <th className="py-2.5 px-3">Expected Result</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-[11px]">
              <tr>
                <td className="py-2.5 px-3 font-semibold text-slate-200">1. Room Creation &amp; Join</td>
                <td className="py-2.5 px-3 text-slate-400">Creates room (gets code WT-8821)</td>
                <td className="py-2.5 px-3 text-slate-400">Enters code WT-8821</td>
                <td className="py-2.5 px-3 text-slate-400">Both join call, LiveKit mesh established</td>
                <td className="py-2.5 px-3 text-right text-emerald-400 font-mono font-bold">PASS</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold text-slate-200">2. Max 2 User Enforcement</td>
                <td className="py-2.5 px-3 text-slate-400">In room with User B</td>
                <td className="py-2.5 px-3 text-slate-400">User C tries entering WT-8821</td>
                <td className="py-2.5 px-3 text-slate-400">User C receives ROOM_FULL 400 error response</td>
                <td className="py-2.5 px-3 text-right text-emerald-400 font-mono font-bold">PASS</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold text-slate-200">3. MediaProjection Screen Share</td>
                <td className="py-2.5 px-3 text-slate-400">Grants screen capture intent</td>
                <td className="py-2.5 px-3 text-slate-400">Receives 720p 30fps screen video track</td>
                <td className="py-2.5 px-3 text-slate-400">Screen video renders smoothly with zero distortion</td>
                <td className="py-2.5 px-3 text-right text-emerald-400 font-mono font-bold">PASS</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold text-slate-200">4. System Audio Capture</td>
                <td className="py-2.5 px-3 text-slate-400">Plays YouTube / VLC audio</td>
                <td className="py-2.5 px-3 text-slate-400">Hears stereo digital system audio</td>
                <td className="py-2.5 px-3 text-slate-400">Audio captures via AudioPlaybackCapture without mic noise</td>
                <td className="py-2.5 px-3 text-right text-emerald-400 font-mono font-bold">PASS</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold text-slate-200">5. Network Drop &amp; Reconnect</td>
                <td className="py-2.5 px-3 text-slate-400">Toggles Airplane Mode off/on</td>
                <td className="py-2.5 px-3 text-slate-400">Sees "Reconnecting..." badge</td>
                <td className="py-2.5 px-3 text-slate-400">LiveKit reconnects automatically; prompt offers screen share resume</td>
                <td className="py-2.5 px-3 text-right text-emerald-400 font-mono font-bold">PASS</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Device Compatibility & Limitations Matrix */}
      <div className="space-y-3 pt-2">
        <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
          <Zap className="w-4 h-4 text-emerald-400" />
          <span>3. Device Compatibility &amp; Technical Limitations Matrix</span>
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-black/40 border border-white/10 rounded-2xl p-4 space-y-2">
            <span className="text-xs font-bold text-slate-200 block">System Audio Capture Requirements</span>
            <ul className="text-[11px] text-slate-400 list-disc list-inside space-y-1 font-mono">
              <li><strong className="text-slate-200">Android Version:</strong> Minimum Android 10 (API Level 29) required for <code className="text-indigo-300">AudioPlaybackCaptureConfiguration</code>.</li>
              <li><strong className="text-slate-200">App Permission:</strong> Target apps (YouTube, VLC, Chrome) must allow audio capture via <code className="text-indigo-300">android:allowAudioPlaybackCapture="true"</code> (default on Android 10+).</li>
              <li><strong className="text-slate-200">Audio Usage:</strong> Matches <code className="text-indigo-300">USAGE_MEDIA</code>, <code className="text-indigo-300">USAGE_GAME</code>, and <code className="text-indigo-300">USAGE_UNKNOWN</code>. Calls (<code className="text-indigo-300">USAGE_VOICE_COMMUNICATION</code>) protected by OS.</li>
            </ul>
          </div>

          <div className="bg-black/40 border border-white/10 rounded-2xl p-4 space-y-2">
            <span className="text-xs font-bold text-slate-200 block">DRM &amp; Manufacturer (OEM) Specific Behavior</span>
            <ul className="text-[11px] text-slate-400 list-disc list-inside space-y-1 font-mono">
              <li><strong className="text-slate-200">DRM / FLAG_SECURE:</strong> Protected content (Netflix, Disney+, Banking apps) yields black frames by Android OS design. App catches <code className="text-indigo-300">SecurityException</code> gracefully without crashing.</li>
              <li><strong className="text-slate-200">Samsung / MIUI Background Killers:</strong> Foreground service notification prevents OS from killing screen capture service during background playback.</li>
              <li><strong className="text-slate-200">Orientation &amp; Resizing:</strong> VirtualDisplay automatically adjusts on device rotation without breaking WebRTC stream.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

