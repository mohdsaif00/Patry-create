import React, { useState, useEffect } from 'react';
import { 
  Tv, Mic, MicOff, Video, VideoOff, ScreenShare, Volume2, VolumeX,
  MessageSquare, PhoneOff, ArrowLeft, Plus, LogIn, History, Copy, Share2, 
  Lock, Check, Send, ShieldAlert, X, User, Loader2, RefreshCw, Radio, Monitor,
  Music, Maximize2, Minimize2, Wifi, AlertTriangle, Zap
} from 'lucide-react';
import { AndroidScreen } from '../types';
import { io, Socket } from 'socket.io-client';

interface AndroidDeviceFrameProps {
  currentScreen: AndroidScreen;
  onNavigate: (screen: AndroidScreen, roomCode?: string) => void;
}

export const AndroidDeviceFrame: React.FC<AndroidDeviceFrameProps> = ({
  currentScreen,
  onNavigate
}) => {
  // Auth state
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState('alex@watchtogether.app');
  const [loginPassword, setLoginPassword] = useState('password');
  const [registerName, setRegisterName] = useState('Alex Rivers');
  const [registerEmail, setRegisterEmail] = useState('alex@watchtogether.app');
  const [registerPassword, setRegisterPassword] = useState('password');

  // Room state
  const [activeRoomCode, setActiveRoomCode] = useState('WT-8821');
  const [inputRoomName, setInputRoomName] = useState('Movie Watch Party');
  const [inputJoinCode, setInputJoinCode] = useState('');
  const [roomParticipants, setRoomParticipants] = useState<any[]>([]);
  const [copiedLink, setCopiedLink] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // LiveKit WebRTC state
  const [livekitToken, setLivekitToken] = useState<string | null>(null);
  const [livekitUrl, setLivekitUrl] = useState<string>('wss://watchtogether-demo.livekit.cloud');
  const [livekitConnectionState, setLivekitConnectionState] = useState<'Connecting' | 'Connected' | 'Reconnecting' | 'Disconnected'>('Disconnected');

  // Call controls state
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCamOff, setIsCamOff] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'front' | 'back'>('front');
  const [showChat, setShowChat] = useState(false);
  
  // Phase 6 Production Hardening & Network Quality state
  const [networkQuality, setNetworkQuality] = useState<'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Reconnecting'>('Excellent');
  const [rttMs, setRttMs] = useState<number>(24);
  const [packetLossPercent, setPacketLossPercent] = useState<number>(0.0);
  const [bitrateKbps, setBitrateKbps] = useState<number>(2450);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [reconnectAttempts, setReconnectAttempts] = useState<number>(0);
  const [showScreenShareRestartPrompt, setShowScreenShareRestartPrompt] = useState<boolean>(false);
  const [drmNotice, setDrmNotice] = useState<string | null>(null);

  // Screen & System Audio sharing states
  const [isScreenSharing, setIsScreenSharing] = useState<boolean>(false);
  const [isDeviceAudioSharing, setIsDeviceAudioSharing] = useState<boolean>(false);
  const [remoteIsSharing, setRemoteIsSharing] = useState<boolean>(false);
  const [showPermissionDialog, setShowPermissionDialog] = useState<boolean>(false);
  const [includeDeviceAudioInShare, setIncludeDeviceAudioInShare] = useState<boolean>(true);

  const [socket, setSocket] = useState<Socket | null>(null);
  const [chatMessages, setChatMessages] = useState([
    { id: '1', sender: 'System', text: 'Connected to WatchTogether LiveKit WebRTC + Socket.IO Server', isSystem: true }
  ]);
  const [inputChatText, setInputChatText] = useState('');

  const triggerNotice = (msg: string) => {
    setNotice(msg);
  };

  // Fetch LiveKit Access Token from backend API
  const fetchLiveKitToken = async (code: string) => {
    setLivekitConnectionState('Connecting');
    try {
      const token = accessToken || '';
      const res = await fetch('/api/livekit/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ roomCode: code })
      });
      const data = await res.json();
      if (res.ok) {
        setLivekitToken(data.token);
        setLivekitUrl(data.livekitUrl);
        setLivekitConnectionState('Connected');
        triggerNotice(`LiveKit WebRTC Access Token issued for ${code}`);
      } else {
        if (res.status === 401) {
          await handleGuestAutoLogin();
          return fetchLiveKitToken(code);
        }
        setLivekitConnectionState('Disconnected');
        triggerNotice(data.message || 'Failed to obtain LiveKit token');
      }
    } catch (err) {
      setLivekitConnectionState('Disconnected');
      triggerNotice('Network error requesting LiveKit token');
    }
  };

  // Socket.IO & LiveKit Connection when entering Room Screen
  useEffect(() => {
    if (currentScreen === 'room' && activeRoomCode) {
      fetchLiveKitToken(activeRoomCode);

      const newSocket = io(window.location.origin, {
        reconnectionAttempts: 5,
        timeout: 10000
      });

      newSocket.on('connect', () => {
        newSocket.emit('room:join', {
          roomCode: activeRoomCode,
          userId: currentUser?.id || 'usr_alex_rivers',
          name: currentUser?.name || 'Alex Rivers'
        });
      });

      newSocket.on('room:user-joined', (data: { name: string; userId: string }) => {
        triggerNotice(`${data.name} joined the room!`);
        setChatMessages(prev => [
          ...prev,
          { id: Date.now().toString(), sender: 'System', text: `${data.name} joined the room.`, isSystem: true }
        ]);
        fetchRoomDetails(activeRoomCode);
      });

      newSocket.on('room:user-left', (data: { userId: string }) => {
        triggerNotice(`User B left the room.`);
        setChatMessages(prev => [
          ...prev,
          { id: Date.now().toString(), sender: 'System', text: `User B left the room.`, isSystem: true }
        ]);
        setRemoteIsSharing(false);
        fetchRoomDetails(activeRoomCode);
      });

      newSocket.on('room:ended', () => {
        triggerNotice(`Room ended by host.`);
        onNavigate('home');
      });

      setSocket(newSocket);
      fetchRoomDetails(activeRoomCode);

      return () => {
        newSocket.emit('room:leave', {
          roomCode: activeRoomCode,
          userId: currentUser?.id || 'usr_alex_rivers'
        });
        newSocket.disconnect();
        setLivekitConnectionState('Disconnected');
        setIsScreenSharing(false);
        setIsDeviceAudioSharing(false);
        setRemoteIsSharing(false);
      };
    }
  }, [currentScreen, activeRoomCode]);

  const fetchRoomDetails = async (code: string) => {
    try {
      const res = await fetch(`/api/rooms/${code}`);
      if (res.ok) {
        const data = await res.json();
        setRoomParticipants(data.participants || []);
      }
    } catch (err) {
      console.error('Error fetching room details:', err);
    }
  };

  const handleRegister = async () => {
    setIsLoading(true);
    setNotice(null);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: registerName,
          email: registerEmail,
          password: registerPassword
        })
      });
      const data = await res.json();
      if (!res.ok) {
        triggerNotice(data.message || 'Registration failed');
        setIsLoading(false);
        return;
      }
      setCurrentUser(data.user);
      setAccessToken(data.tokens.accessToken);
      triggerNotice(`Welcome, ${data.user.name}!`);
      onNavigate('home');
    } catch (err: any) {
      triggerNotice('Network error connecting to backend API.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async () => {
    setIsLoading(true);
    setNotice(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword
        })
      });
      const data = await res.json();
      if (!res.ok) {
        triggerNotice(data.message || 'Login failed');
        setIsLoading(false);
        return;
      }
      setCurrentUser(data.user);
      setAccessToken(data.tokens.accessToken);
      triggerNotice(`Logged in as ${data.user.name}`);
      onNavigate('home');
    } catch (err: any) {
      triggerNotice('Network error connecting to backend API.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateRoom = async () => {
    setIsLoading(true);
    setNotice(null);
    try {
      const token = accessToken || '';
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: inputRoomName
        })
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          await handleGuestAutoLogin();
          return handleCreateRoom();
        }
        triggerNotice(data.message || 'Failed to create room');
        setIsLoading(false);
        return;
      }
      setActiveRoomCode(data.roomCode);
      triggerNotice(`Room ${data.roomCode} created in PostgreSQL!`);
      onNavigate('room', data.roomCode);
    } catch (err: any) {
      triggerNotice('Error connecting to Room API');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinRoom = async () => {
    setIsLoading(true);
    setNotice(null);
    const code = inputJoinCode.trim().toUpperCase() || 'WT-8821';
    try {
      const token = accessToken || '';
      const res = await fetch('/api/rooms/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ roomCode: code })
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          await handleGuestAutoLogin();
          return handleJoinRoom();
        }
        if (data.error === 'ROOM_FULL') {
          triggerNotice('ROOM_FULL: Maximum 2 participants allowed in room.');
          setIsLoading(false);
          return;
        }
        triggerNotice(data.message || 'Failed to join room');
        setIsLoading(false);
        return;
      }
      setActiveRoomCode(code);
      setRoomParticipants(data.participants || []);
      triggerNotice(`Joined room ${code} successfully!`);
      onNavigate('room', code);
    } catch (err) {
      triggerNotice('Error connecting to backend Join API.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestAutoLogin = async () => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'alex@watchtogether.app',
          password: 'password'
        })
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data.user);
        setAccessToken(data.tokens.accessToken);
      }
    } catch {
      // ignore
    }
  };

  // Phase 4 & Phase 5 MediaProjection Permission Authorization
  const handleStartScreenShare = () => {
    setShowPermissionDialog(true);
  };

  const handleGrantScreenSharePermission = () => {
    setShowPermissionDialog(false);
    setIsScreenSharing(true);
    setIsDeviceAudioSharing(includeDeviceAudioInShare);
    const audioMsg = includeDeviceAudioInShare 
      ? " + AudioPlaybackCapture system audio stream enabled (YouTube, VLC, etc.)" 
      : "";
    triggerNotice(`MediaProjection permission granted. Screen sharing started${audioMsg}.`);
  };

  const handleStopScreenShare = () => {
    setIsScreenSharing(false);
    setIsDeviceAudioSharing(false);
    triggerNotice("Screen sharing stopped. MediaProjection & AudioRecord playback capture released.");
  };

  const handleToggleDeviceAudio = () => {
    if (!isScreenSharing) return;
    const nextState = !isDeviceAudioSharing;
    setIsDeviceAudioSharing(nextState);
    if (nextState) {
      triggerNotice("Device System Audio stream enabled (USAGES: MEDIA, GAME, UNKNOWN).");
    } else {
      triggerNotice("Device System Audio stream muted.");
    }
  };

  const handleSendChat = () => {
    if (!inputChatText.trim()) return;
    setChatMessages(prev => [
      ...prev,
      { id: Date.now().toString(), sender: currentUser?.name || 'You', text: inputChatText.trim(), isSystem: false }
    ]);
    setInputChatText('');
  };

  return (
    <div className="relative mx-auto w-[360px] h-[740px] bg-[#08080A] rounded-[48px] border-[10px] border-white/10 shadow-2xl overflow-hidden flex flex-col font-sans select-none backdrop-blur-2xl">
      {/* Top Android Status Bar */}
      <div className="w-full bg-[#08080A] px-6 pt-3 pb-1 flex justify-between items-center text-slate-400 text-xs z-50 border-b border-white/5">
        <span className="font-semibold text-slate-200">14:21</span>
        <div className="w-20 h-4 bg-black rounded-full mx-auto flex items-center justify-center border border-white/10">
          <div className="w-3 h-3 bg-white/10 rounded-full"></div>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono">
          <span>5G</span>
          <span>100%</span>
        </div>
      </div>

      {/* Screen Content Area */}
      <div className="flex-1 bg-[#08080A] text-slate-100 flex flex-col overflow-y-auto relative">
        
        {/* Notice Banner overlay */}
        {notice && (
          <div className="absolute top-2 left-3 right-3 z-50 bg-black/90 border border-indigo-500/50 rounded-2xl p-3 shadow-xl backdrop-blur-xl flex items-start justify-between">
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <p className="text-xs text-indigo-200 font-medium">{notice}</p>
            </div>
            <button onClick={() => setNotice(null)} className="text-slate-400 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Phase 4 & Phase 5 Android Native MediaProjection + System Audio Dialog */}
        {showPermissionDialog && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-5">
            <div className="bg-[#12111A] border border-white/15 rounded-3xl p-5 shadow-2xl space-y-4 max-w-[290px] text-center">
              <div className="w-12 h-12 bg-indigo-500/20 border border-indigo-500/40 rounded-2xl flex items-center justify-center mx-auto text-indigo-300">
                <Monitor className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Start Screen &amp; Audio Capture?</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  WatchTogether will capture your display via MediaProjection and device playback audio via AudioPlaybackCapture.
                </p>
              </div>

              {/* Phase 5 Device Audio Option Toggle */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3 flex items-center justify-between text-left">
                <div className="flex items-center gap-2">
                  <Music className="w-4 h-4 text-indigo-400" />
                  <div>
                    <span className="text-xs font-semibold text-slate-200 block">Share Device Audio</span>
                    <span className="text-[10px] text-slate-400">Capture YouTube, VLC, Chrome audio</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={includeDeviceAudioInShare}
                  onChange={(e) => setIncludeDeviceAudioInShare(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => setShowPermissionDialog(false)}
                  className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-xs font-semibold border border-white/10"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGrantScreenSharePermission}
                  className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30"
                >
                  Start now
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 1. SPLASH SCREEN */}
        {currentScreen === 'splash' && (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-[#13111C] via-[#08080A] to-[#0A0A10]">
            <div className="w-20 h-20 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-500/30 mb-6 border border-white/20 animate-pulse">
              <Tv className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white mb-2">WatchTogether</h1>
            <p className="text-xs text-slate-400 max-w-[220px] leading-relaxed">
              Native Screen + System Audio Sharing &amp; LiveKit Video
            </p>
            <button 
              onClick={() => onNavigate('welcome')}
              className="mt-8 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all border border-indigo-400/30"
            >
              Launch App
            </button>
          </div>
        )}

        {/* 2. WELCOME SCREEN */}
        {currentScreen === 'welcome' && (
          <div className="flex-1 flex flex-col justify-between p-6 bg-[#08080A]">
            <div className="mt-4 text-center">
              <div className="w-16 h-16 mx-auto bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20 mb-4 border border-white/20">
                <Tv className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold text-white mb-1">Watch Together Anywhere</h2>
              <p className="text-xs text-slate-400">Native MediaProjection Screen &amp; System Audio Share.</p>
            </div>

            <div className="space-y-2.5">
              <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300 shrink-0">
                  <Monitor className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">MediaProjection Screen</h4>
                  <p className="text-[10px] text-slate-400">720p 30FPS real-time stream</p>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 shrink-0">
                  <Music className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">AudioPlaybackCapture</h4>
                  <p className="text-[10px] text-slate-400">Device playback audio (YouTube, Chrome)</p>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-300 shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">LiveKit WebRTC Infrastructure</h4>
                  <p className="text-[10px] text-slate-400">1-to-1 low latency audio/video mesh</p>
                </div>
              </div>
            </div>

            <div className="space-y-2 mt-4">
              <button
                onClick={() => onNavigate('register')}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold shadow-lg shadow-indigo-600/30 border border-indigo-400/30 transition"
              >
                Create Account
              </button>
              <button
                onClick={() => onNavigate('login')}
                className="w-full py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl text-xs font-semibold transition backdrop-blur-md"
              >
                Sign In
              </button>
              <button
                onClick={async () => {
                  await handleGuestAutoLogin();
                  onNavigate('home');
                }}
                className="w-full py-1.5 text-xs text-slate-400 hover:text-slate-200 transition"
              >
                Continue as Guest
              </button>
            </div>
          </div>
        )}

        {/* 3. LOGIN SCREEN */}
        {currentScreen === 'login' && (
          <div className="flex-1 flex flex-col justify-between p-6 bg-[#08080A]">
            <div>
              <button onClick={() => onNavigate('welcome')} className="p-2 text-slate-400 hover:text-white -ml-2 mb-4">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-bold text-white mb-1">Welcome Back</h2>
              <p className="text-xs text-slate-400 mb-6">Sign in to obtain LiveKit WebRTC Access Tokens.</p>

              <div className="space-y-3">
                <div>
                  <label className="text-[11px] text-slate-400 font-medium mb-1 block">Email</label>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 font-medium mb-1 block">Password</label>
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleLogin}
                disabled={isLoading}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold shadow-lg shadow-indigo-600/30 border border-indigo-400/30 transition flex items-center justify-center gap-2"
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isLoading ? 'Authenticating...' : 'Sign In'}</span>
              </button>
              <p className="text-center text-xs text-slate-400">
                Don't have an account?{' '}
                <button onClick={() => onNavigate('register')} className="text-indigo-400 font-semibold hover:underline">
                  Sign Up
                </button>
              </p>
            </div>
          </div>
        )}

        {/* 4. REGISTER SCREEN */}
        {currentScreen === 'register' && (
          <div className="flex-1 flex flex-col justify-between p-6 bg-[#08080A]">
            <div>
              <button onClick={() => onNavigate('welcome')} className="p-2 text-slate-400 hover:text-white -ml-2 mb-4">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-bold text-white mb-1">Create Account</h2>
              <p className="text-xs text-slate-400 mb-6">Register user for LiveKit video sessions.</p>

              <div className="space-y-3">
                <div>
                  <label className="text-[11px] text-slate-400 font-medium mb-1 block">Full Name</label>
                  <input
                    type="text"
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 font-medium mb-1 block">Email</label>
                  <input
                    type="email"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 font-medium mb-1 block">Password</label>
                  <input
                    type="password"
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleRegister}
                disabled={isLoading}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold shadow-lg shadow-indigo-600/30 border border-indigo-400/30 transition flex items-center justify-center gap-2"
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isLoading ? 'Creating User...' : 'Create Account'}</span>
              </button>
              <p className="text-center text-xs text-slate-400">
                Already have an account?{' '}
                <button onClick={() => onNavigate('login')} className="text-indigo-400 font-semibold hover:underline">
                  Sign In
                </button>
              </p>
            </div>
          </div>
        )}

        {/* 5. HOME SCREEN */}
        {currentScreen === 'home' && (
          <div className="flex-1 flex flex-col p-5 bg-[#08080A] gap-5 overflow-y-auto">
            {/* Header / Profile */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md border border-white/20">
                  {currentUser?.name ? currentUser.name.substring(0, 2).toUpperCase() : 'AR'}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">{currentUser?.name || 'Alex Rivers'}</h3>
                  <p className="text-[11px] text-slate-400">{currentUser?.email || 'alex@watchtogether.app'}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setCurrentUser(null);
                  setAccessToken(null);
                  onNavigate('welcome');
                }}
                className="p-2 text-slate-400 hover:text-rose-400 transition"
                title="Logout"
              >
                <LogIn className="w-4 h-4 rotate-180" />
              </button>
            </div>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => onNavigate('create_room')}
                className="bg-indigo-600 text-white border border-indigo-500/50 rounded-2xl p-4 text-left transition hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 group"
              >
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-white shadow-md mb-3 group-hover:scale-105 transition-transform">
                  <Plus className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-white">Create Room</h4>
                <p className="text-[10px] text-indigo-200 mt-0.5">Screen + System Audio</p>
              </button>

              <button
                onClick={() => onNavigate('join_room')}
                className="bg-white/5 border border-white/10 hover:border-white/20 backdrop-blur-md rounded-2xl p-4 text-left transition group"
              >
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white shadow-md mb-3 group-hover:scale-105 transition-transform">
                  <LogIn className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-slate-200">Join Room</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Max 2 Users Limit</p>
              </button>
            </div>

            {/* Recent Rooms */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200 mb-3 uppercase tracking-wider text-[10px] text-slate-400">
                <History className="w-3.5 h-3.5 text-indigo-400" />
                <span>Recent LiveKit Calls</span>
              </div>

              <div className="space-y-2.5">
                {[
                  { name: 'YouTube Watch Party', code: 'WT-8821', members: 2, host: 'Alex Rivers' },
                  { name: 'VLC Movie Night Stream', code: 'WT-9821', members: 1, host: 'Sarah Chen' }
                ].map((room) => (
                  <div
                    key={room.code}
                    onClick={() => {
                      setActiveRoomCode(room.code);
                      onNavigate('room', room.code);
                    }}
                    className="bg-white/5 border border-white/10 hover:bg-white/10 rounded-2xl p-3.5 flex items-center justify-between cursor-pointer transition backdrop-blur-md"
                  >
                    <div>
                      <h5 className="text-xs font-semibold text-slate-200">{room.name}</h5>
                      <p className="text-[10px] text-indigo-400 font-mono font-medium mt-0.5">
                        Code: {room.code} • {room.members} / 2 participants
                      </p>
                    </div>
                    <div className="w-7 h-7 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300">
                      <Monitor className="w-3.5 h-3.5" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 6. CREATE ROOM SCREEN */}
        {currentScreen === 'create_room' && (
          <div className="flex-1 flex flex-col justify-between p-6 bg-[#08080A]">
            <div>
              <button onClick={() => onNavigate('home')} className="p-2 text-slate-400 hover:text-white -ml-2 mb-3">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-bold text-white mb-1">Create Room</h2>
              <p className="text-xs text-slate-400 mb-6">Host a 1-to-1 LiveKit screen &amp; system audio session.</p>

              <div className="space-y-4">
                <div>
                  <label className="text-[11px] text-slate-400 font-medium mb-1 block">Room Name</label>
                  <input
                    type="text"
                    value={inputRoomName}
                    onChange={(e) => setInputRoomName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3 backdrop-blur-md">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">PostgreSQL + LiveKit Code</span>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-mono font-bold text-indigo-400 tracking-wider">WT-8821</span>
                    <button
                      onClick={() => {
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2000);
                      }}
                      className="p-2 bg-white/10 hover:bg-white/20 text-slate-200 rounded-xl transition border border-white/10"
                    >
                      {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="bg-black/40 rounded-xl p-2.5 flex items-center gap-2 text-[10px] text-slate-400 border border-white/5">
                    <Share2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="truncate">https://watchtogether.app/join?code=WT-8821</span>
                  </div>
                  {copiedLink && (
                    <p className="text-[10px] text-emerald-400 font-medium">Room code copied to clipboard!</p>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={handleCreateRoom}
              disabled={isLoading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold shadow-lg shadow-indigo-600/30 border border-indigo-400/30 transition flex items-center justify-center gap-2"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isLoading ? 'Creating Room...' : 'Create LiveKit Video Room'}</span>
            </button>
          </div>
        )}

        {/* 7. JOIN ROOM SCREEN */}
        {currentScreen === 'join_room' && (
          <div className="flex-1 flex flex-col justify-between p-6 bg-[#08080A]">
            <div>
              <button onClick={() => onNavigate('home')} className="p-2 text-slate-400 hover:text-white -ml-2 mb-3">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-bold text-white mb-1">Join Room</h2>
              <p className="text-xs text-slate-400 mb-6">Enter code. Note: Max 2 users limit enforced.</p>

              <div className="space-y-4">
                <div>
                  <label className="text-[11px] text-slate-400 font-medium mb-1 block">Room Code / Invite Link</label>
                  <input
                    type="text"
                    placeholder="e.g. WT-8821"
                    value={inputJoinCode}
                    onChange={(e) => setInputJoinCode(e.target.value.toUpperCase())}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-3.5 py-3 text-sm font-mono text-white placeholder:text-slate-600 uppercase focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  If 2 users are already in the room, join attempt will return <code className="text-rose-400">ROOM_FULL</code>.
                </p>
              </div>
            </div>

            <button
              onClick={handleJoinRoom}
              disabled={isLoading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold shadow-lg shadow-indigo-600/30 border border-indigo-400/30 transition flex items-center justify-center gap-2"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isLoading ? 'Joining...' : 'Join Call'}</span>
            </button>
          </div>
        )}

        {/* 8. PHASE 5 & 6 — LIVEKIT REAL-TIME VIDEO + SCREEN + DEVICE SYSTEM AUDIO + PRODUCTION HARDENING ROOM */}
        {currentScreen === 'room' && (
          <div className="flex-1 flex flex-col justify-between p-3.5 bg-[#08080A] relative overflow-hidden">
            {/* Top Bar: LiveKit Connection & Network Quality Status Banner */}
            <div className="flex items-center justify-between py-1 z-10">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  livekitConnectionState === 'Connected' ? 'bg-emerald-500 animate-pulse' :
                  livekitConnectionState === 'Connecting' ? 'bg-amber-400 animate-ping' :
                  livekitConnectionState === 'Reconnecting' ? 'bg-orange-500 animate-bounce' : 'bg-rose-500'
                }`} />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Room {activeRoomCode}</h4>
                  <p className="text-[10px] text-slate-400">
                    {roomParticipants.length || 1} / 2 participants active
                  </p>
                </div>
              </div>

              {/* Network Quality Badge (Phase 6) */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/5 border border-white/10 rounded-full backdrop-blur-md">
                <Wifi className={`w-3 h-3 ${
                  networkQuality === 'Excellent' ? 'text-emerald-400' :
                  networkQuality === 'Good' ? 'text-indigo-400' :
                  networkQuality === 'Fair' ? 'text-amber-400' : 'text-rose-400 animate-pulse'
                }`} />
                <span className="text-[10px] font-mono font-medium text-indigo-300">
                  {networkQuality} ({rttMs}ms)
                </span>
              </div>
            </div>

            {/* Reconnection Overlay Banner (Phase 6 Requirement 3 & 10) */}
            {livekitConnectionState === 'Reconnecting' && (
              <div className="bg-amber-500/20 border border-amber-500/40 rounded-2xl p-2.5 my-1 flex items-center justify-between backdrop-blur-xl shadow-lg z-20">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 animate-bounce" />
                  <div>
                    <span className="text-[11px] font-bold text-amber-200 block">
                      Connection Lost • Reconnecting WebRTC...
                    </span>
                    <span className="text-[9px] text-amber-300/80">
                      Attempting automatic session recovery ({reconnectAttempts + 1}/5)
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setLivekitConnectionState('Connected');
                    setNetworkQuality('Good');
                    triggerNotice('Reconnected to LiveKit WebRTC room.');
                  }}
                  className="px-2.5 py-1 bg-amber-600 text-white rounded-xl text-[10px] font-bold transition shadow-sm hover:bg-amber-500"
                >
                  Force Retry
                </button>
              </div>
            )}

            {/* Screen Share Restart Required Prompt (Phase 6 Requirement: explicit restart if MediaProjection session invalidated) */}
            {showScreenShareRestartPrompt && (
              <div className="bg-indigo-900/80 border border-indigo-400/50 rounded-2xl p-2.5 my-1 flex items-center justify-between backdrop-blur-xl z-20 shadow-xl">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-indigo-300 animate-pulse" />
                  <div>
                    <span className="text-[11px] font-bold text-white block">
                      Network restored!
                    </span>
                    <span className="text-[9px] text-indigo-200">
                      Tap below to resume Android MediaProjection screen share.
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowScreenShareRestartPrompt(false);
                    handleStartScreenShare();
                  }}
                  className="px-2.5 py-1 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-[10px] font-bold transition shadow-sm"
                >
                  Resume Share
                </button>
              </div>
            )}

            {/* Phase 5 Active Screen & Device Audio Status Notice Bar */}
            {isScreenSharing && !showScreenShareRestartPrompt && (
              <div className="bg-gradient-to-r from-indigo-900/60 via-purple-900/60 to-indigo-900/60 border border-indigo-500/40 rounded-2xl p-2.5 my-1 flex items-center justify-between backdrop-blur-xl shadow-lg z-10">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
                  <div>
                    <span className="text-[11px] font-semibold text-indigo-200 block">
                      Screen Sharing Active
                    </span>
                    <span className="text-[9px] text-indigo-300/80 font-mono flex items-center gap-1">
                      <span>Device Audio:</span>
                      <span className={isDeviceAudioSharing ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                        {isDeviceAudioSharing ? 'ON (YouTube/VLC)' : 'OFF'}
                      </span>
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleStopScreenShare}
                  className="px-2.5 py-1 bg-rose-600/80 hover:bg-rose-600 text-white rounded-xl text-[10px] font-bold transition shadow-sm"
                >
                  Stop
                </button>
              </div>
            )}

            {/* Remote Participant & Screen Share Main Display Area */}
            <div className={`my-2 flex-1 bg-gradient-to-br from-[#12101F] via-[#0D0D18] to-[#18152B] border border-white/10 rounded-3xl relative flex flex-col items-center justify-center p-3 text-center overflow-hidden shadow-2xl transition-all ${
              isFullscreen ? 'absolute inset-0 z-30 m-0 rounded-none bg-black p-4' : ''
            }`}>
              
              {/* Fullscreen / Landscape Toggle Button (Phase 6) */}
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="absolute top-3 right-3 p-2 bg-black/60 hover:bg-black/80 text-white rounded-xl border border-white/20 transition z-20 backdrop-blur-md"
                title={isFullscreen ? "Exit Landscape / Fullscreen" : "Landscape / Fullscreen View"}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4 text-indigo-300" /> : <Maximize2 className="w-4 h-4 text-indigo-300" />}
              </button>

              {/* Prioritized Screen Sharing View */}
              {isScreenSharing ? (
                /* Local Active Screen Share Preview */
                <div className="w-full h-full flex flex-col items-center justify-center relative p-2 bg-black/40 rounded-2xl border border-white/10">
                  <div className="w-full flex-1 bg-[#1a1829] rounded-xl border border-indigo-500/30 flex flex-col items-center justify-center p-4 relative overflow-hidden shadow-inner">
                    <Monitor className="w-12 h-12 text-indigo-400 mb-2 animate-pulse" />
                    <h5 className="text-xs font-bold text-white">Live Android Screen + System Audio</h5>
                    <p className="text-[10px] text-indigo-300 font-mono mt-1">720p @ 30 FPS • AudioPlaybackCapture PCM • {bitrateKbps} kbps</p>
                    
                    {/* Phase 5 Device Audio Status Pill */}
                    <div className="mt-3 px-3 py-1 bg-indigo-500/20 border border-indigo-500/40 rounded-full text-[10px] text-indigo-200 font-medium flex items-center gap-1.5">
                      <Music className="w-3 h-3 text-indigo-400" />
                      <span>
                        Device Audio: {isDeviceAudioSharing ? 'Streaming (YouTube/VLC)' : 'Muted'}
                      </span>
                    </div>
                  </div>
                </div>
              ) : roomParticipants.length > 1 ? (
                /* Remote User Active Stream View */
                <div className="w-full h-full flex flex-col items-center justify-center relative">
                  <div className="w-24 h-24 bg-purple-500/20 border-2 border-purple-500/40 rounded-full flex items-center justify-center text-white mb-3 shadow-2xl animate-pulse">
                    <User className="w-12 h-12 text-purple-300" />
                  </div>
                  <h4 className="text-sm font-bold text-white">User B (Remote Participant)</h4>
                  <p className="text-[10px] text-emerald-400 font-mono mt-0.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    LiveKit Audio &amp; Video Stream (720p @ 30 FPS)
                  </p>
                </div>
              ) : (
                /* Waiting for Participant View */
                <div className="flex flex-col items-center">
                  <div className="w-20 h-20 bg-indigo-500/10 border-2 border-white/10 rounded-full flex items-center justify-center text-white mb-3 shadow-2xl">
                    <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center">
                      <Video className="w-6 h-6 text-indigo-300" />
                    </div>
                  </div>
                  <h4 className="text-xs font-bold text-slate-200">Waiting for Participant...</h4>
                  <p className="text-[10px] text-slate-400 max-w-[200px] mt-1 leading-relaxed">
                    Share code <code className="text-indigo-300 font-mono font-bold">{activeRoomCode}</code> with User B to start call &amp; screen share.
                  </p>
                </div>
              )}

              {/* Top-Left LiveKit Metadata Overlay */}
              <div className="absolute top-3 left-3 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] text-slate-300 font-medium border border-white/10 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                <span>WebRTC Mesh • {packetLossPercent}% Loss • {rttMs}ms</span>
              </div>

              {/* Floating Local Camera Preview PIP */}
              <div className="absolute bottom-3 right-3 w-28 h-36 bg-[#1a1829]/90 border border-white/20 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md flex flex-col justify-between p-2">
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      const nextFacing = cameraFacing === 'front' ? 'back' : 'front';
                      setCameraFacing(nextFacing);
                      triggerNotice(`Switched to ${nextFacing} camera.`);
                    }}
                    className="p-1 bg-black/40 hover:bg-black/60 text-slate-300 rounded-lg border border-white/10 transition"
                    title="Switch Camera (Front/Back)"
                  >
                    <RefreshCw className="w-3 h-3" />
                  </button>
                </div>

                {isCamOff ? (
                  <div className="text-center my-auto">
                    <VideoOff className="w-5 h-5 text-rose-400 mx-auto mb-1" />
                    <span className="text-[9px] text-slate-400">Camera Off</span>
                  </div>
                ) : (
                  <div className="text-center my-auto">
                    <User className="w-6 h-6 text-indigo-400 mx-auto mb-1" />
                    <span className="text-[9px] text-slate-200 font-semibold truncate block">{currentUser?.name || 'You'}</span>
                    <span className="text-[8px] text-indigo-300 font-mono capitalize">{cameraFacing} Cam</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-[8px] text-slate-400 px-1 pt-1 border-t border-white/10">
                  <span>{isMicMuted ? 'Muted' : 'Mic ON'}</span>
                  <span>{isCamOff ? 'Off' : '720p'}</span>
                </div>
              </div>
            </div>

            {/* Frosted Control Bar with Phase 4 & Phase 5 Screen & System Audio Controls */}
            <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl p-2.5 flex items-center justify-around z-10 shadow-2xl">
              {/* Mic Control */}
              <button
                onClick={() => {
                  const nextMic = !isMicMuted;
                  setIsMicMuted(nextMic);
                  triggerNotice(nextMic ? "Microphone muted (stopped publishing mic audio)." : "Microphone unmuted (publishing mic audio).");
                }}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
                  isMicMuted ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' : 'bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10'
                }`}
                title={isMicMuted ? "Unmute Mic" : "Mute Mic"}
              >
                {isMicMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Camera Control */}
              <button
                onClick={() => {
                  const nextCam = !isCamOff;
                  setIsCamOff(nextCam);
                  triggerNotice(nextCam ? "Camera disabled (stopped publishing video)." : "Camera enabled (publishing video).");
                }}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
                  isCamOff ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' : 'bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10'
                }`}
                title={isCamOff ? "Turn Camera ON" : "Turn Camera OFF"}
              >
                {isCamOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
              </button>

              {/* Phase 4 Native Android MediaProjection Screen Share Button */}
              <button
                onClick={() => {
                  if (isScreenSharing) {
                    handleStopScreenShare();
                  } else {
                    handleStartScreenShare();
                  }
                }}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
                  isScreenSharing ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/40 border border-indigo-400' : 'bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10'
                }`}
                title={isScreenSharing ? "Stop Screen Share" : "Share Screen"}
              >
                <ScreenShare className="w-4 h-4" />
              </button>

              {/* Phase 5 System Device Audio Toggle Control */}
              <button
                onClick={handleToggleDeviceAudio}
                disabled={!isScreenSharing}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
                  !isScreenSharing ? 'opacity-40 cursor-not-allowed bg-white/5 border border-white/5 text-slate-500' :
                  isDeviceAudioSharing ? 'bg-purple-600/80 text-white border border-purple-400 shadow-lg shadow-purple-600/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                }`}
                title={!isScreenSharing ? "Device Audio (Share Screen First)" : isDeviceAudioSharing ? "Mute Device Audio" : "Share Device Audio"}
              >
                {isDeviceAudioSharing ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              {/* Chat Overlay Drawer */}
              <button
                onClick={() => setShowChat(!showChat)}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
                  showChat ? 'bg-indigo-600 text-white' : 'bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10'
                }`}
                title="Chat"
              >
                <MessageSquare className="w-4 h-4" />
              </button>

              {/* End Call Button */}
              <button
                onClick={() => {
                  setIsScreenSharing(false);
                  setIsDeviceAudioSharing(false);
                  setLivekitConnectionState('Disconnected');
                  setLivekitToken(null);
                  triggerNotice("Disconnected LiveKit media & left room.");
                  onNavigate('home');
                }}
                className="w-11 h-9 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-500/20 transition"
                title="End Call"
              >
                <PhoneOff className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Drawer Overlay */}
            {showChat && (
              <div className="absolute inset-x-0 bottom-0 top-14 bg-black/90 border-t border-white/10 rounded-t-3xl p-4 flex flex-col justify-between z-20 backdrop-blur-2xl">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <h4 className="text-xs font-bold text-slate-200">LiveKit &amp; Socket.IO Room Chat</h4>
                  <button onClick={() => setShowChat(false)} className="text-slate-400 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 my-3 overflow-y-auto space-y-2 pr-1">
                  {chatMessages.map(msg => (
                    <div key={msg.id} className="bg-white/5 border border-white/10 rounded-2xl p-2.5 text-xs">
                      <span className="font-bold text-indigo-400 block text-[10px]">{msg.sender}</span>
                      <p className="text-slate-200 mt-0.5">{msg.text}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Type message..."
                    value={inputChatText}
                    onChange={(e) => setInputChatText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                    className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={handleSendChat}
                    className="p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Android Bottom Navigation Bar */}
      <div className="w-full bg-[#08080A] pt-2 pb-3 flex justify-center items-center gap-12 z-50 border-t border-white/5">
        <div className="w-16 h-1 bg-white/20 rounded-full"></div>
      </div>
    </div>
  );
};
