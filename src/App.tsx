import { useState, useEffect, useRef } from 'react';
import { useApp } from './context/AppContext';
import { formatPrice, generateToken } from './data/mockData';
import { FakeParticipant } from './types';
import { compressLogo, compressItemImage, isValidImageType, isValidFileSize, getBase64SizeKB } from './utils/imageCompressor';

// Icons
const HomeIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const TrophyIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
);

const UserIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const StarIcon = ({ filled }: { filled: boolean }) => (
  <svg className={`w-5 h-5 ${filled ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} viewBox="0 0 24 24">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

const ReviewsIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
  </svg>
);

const PlayIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const FullscreenIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
  </svg>
);

const MinimizeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25" />
  </svg>
);

// Splash Screen Component with 5-second progress bar and wheel loading
function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const { appSettings } = useApp();
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingPhase, setLoadingPhase] = useState<'progress' | 'wheel' | 'done'>('progress');
  const [showLogo, setShowLogo] = useState(false);
  const [showText, setShowText] = useState(false);
  
  // Directly use appSettings values - splashLogo takes priority over appLogo
  const logoToShow = appSettings?.splashLogo || appSettings?.appLogo || '';
  const appName = appSettings?.appName || 'Luck Bazar Pakistan';
  
  useEffect(() => {
    // Show logo after small delay
    setTimeout(() => setShowLogo(true), 300);
    setTimeout(() => setShowText(true), 800);
    
    // Phase 1: 5-second progress bar (0-100%)
    const progressInterval = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        // Vary speed to feel natural - slower at start, faster in middle, slower at end
        const increment = prev < 20 ? 1.5 : prev < 50 ? 2.5 : prev < 80 ? 3 : prev < 95 ? 1.5 : 0.8;
        return Math.min(prev + increment, 100);
      });
    }, 50); // Update every 50ms for smooth animation

    // After 5 seconds, switch to wheel loader
    const wheelTimer = setTimeout(() => {
      setLoadingPhase('wheel');
    }, 5000);

    // Complete after wheel shows for 2 seconds
    const completeTimer = setTimeout(() => {
      setLoadingPhase('done');
      onComplete();
    }, 7000);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(wheelTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);
  
  // Wheel Loading Animation Component
  const WheelLoader = () => (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24">
        {/* Outer wheel */}
        <div className="absolute inset-0 border-4 border-yellow-400/30 rounded-full" />
        {/* Spinning segments */}
        <div className="absolute inset-0 animate-spin" style={{ animationDuration: '1s' }}>
          <div className="absolute top-0 left-1/2 w-1 h-6 bg-yellow-400 rounded -translate-x-1/2" />
          <div className="absolute bottom-0 left-1/2 w-1 h-6 bg-yellow-400 rounded -translate-x-1/2" />
          <div className="absolute left-0 top-1/2 w-6 h-1 bg-yellow-400 rounded -translate-y-1/2" />
          <div className="absolute right-0 top-1/2 w-6 h-1 bg-yellow-400 rounded -translate-y-1/2" />
        </div>
        {/* Inner spinning circle */}
        <div className="absolute inset-4 border-4 border-transparent border-t-yellow-500 border-r-yellow-500 rounded-full animate-spin" style={{ animationDuration: '0.8s' }} />
        {/* Center circle */}
        <div className="absolute inset-8 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center shadow-lg">
          <span className="text-xl">🎰</span>
        </div>
      </div>
      <p className="text-yellow-400 text-sm font-semibold mt-4 animate-pulse">Loading App...</p>
      <p className="text-emerald-300 text-xs mt-1">Please wait</p>
    </div>
  );

  return (
    <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 transition-opacity duration-500 ${loadingPhase === 'done' ? 'opacity-0' : 'opacity-100'}`}>
      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-yellow-400/20 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 4}s`,
            }}
          />
        ))}
        {/* Glowing rings */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-yellow-400/10 rounded-full animate-ping" style={{ animationDuration: '3s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] border border-yellow-400/20 rounded-full animate-ping" style={{ animationDelay: '0.5s', animationDuration: '3s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] border border-yellow-400/30 rounded-full animate-ping" style={{ animationDelay: '1s', animationDuration: '3s' }} />
      </div>
      
      {/* Progress Bar Phase */}
      {loadingPhase === 'progress' && (
        <>
          {/* Logo Container */}
          <div className={`relative transition-all duration-700 ease-out ${showLogo ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
            {/* Glow effect behind logo */}
            <div className="absolute inset-0 bg-yellow-400/30 rounded-full blur-3xl scale-150 opacity-100" />
            
            {/* Logo */}
            <div className="relative w-32 h-32 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 p-1.5 shadow-2xl">
              <div className="w-full h-full rounded-full bg-emerald-800 flex items-center justify-center overflow-hidden">
                {logoToShow ? (
                  <img 
                    src={logoToShow} 
                    alt={appName} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  /* Animated Placeholder when no logo */
                  <div className="relative w-full h-full flex items-center justify-center">
                    {/* Pulsing rings */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="absolute w-20 h-20 border-2 border-yellow-400/30 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
                      <div className="absolute w-16 h-16 border-2 border-yellow-400/40 rounded-full animate-ping" style={{ animationDuration: '2s', animationDelay: '0.3s' }} />
                    </div>
                    {/* Center trophy */}
                    <div className="relative z-10 flex flex-col items-center">
                      <span className="text-4xl animate-bounce" style={{ animationDuration: '1.5s' }}>🏆</span>
                    </div>
                    {/* Sparkles */}
                    <div className="absolute top-2 left-4 text-yellow-400 text-lg animate-pulse">✨</div>
                    <div className="absolute bottom-2 right-4 text-yellow-400 text-lg animate-pulse" style={{ animationDelay: '0.5s' }}>✨</div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* App Name */}
          <h1 className={`mt-6 text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-300 transition-all duration-700 ${showText ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            {appName}
          </h1>
          
          {/* Progress Bar */}
          <div className={`mt-8 w-64 transition-all duration-500 ${showText ? 'opacity-100' : 'opacity-0'}`}>
            {/* Progress percentage */}
            <div className="flex justify-between items-center mb-2">
              <span className="text-emerald-300 text-xs">Loading...</span>
              <span className="text-yellow-400 font-bold text-sm">{Math.round(loadingProgress)}%</span>
            </div>
            
            {/* Progress bar container */}
            <div className="w-full h-3 bg-emerald-900/50 rounded-full overflow-hidden border border-emerald-700">
              {/* Progress fill */}
              <div 
                className="h-full bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-400 rounded-full transition-all duration-100 relative overflow-hidden"
                style={{ width: `${loadingProgress}%` }}
              >
                {/* Shimmer effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
              </div>
            </div>
            
            {/* Loading messages based on progress */}
            <p className="text-emerald-400 text-xs mt-2 text-center">
              {loadingProgress < 25 ? '🔄 Initializing app...' : 
               loadingProgress < 50 ? '📦 Loading resources...' : 
               loadingProgress < 75 ? '🎰 Preparing lucky draws...' : 
               loadingProgress < 95 ? '✨ Almost ready...' : 
               '🚀 Launching!'}
            </p>
          </div>
        </>
      )}

      {/* Wheel Loading Phase */}
      {loadingPhase === 'wheel' && (
        <>
          {/* Logo - smaller */}
          <div className="mb-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 p-1 shadow-xl">
              <div className="w-full h-full rounded-full bg-emerald-800 flex items-center justify-center overflow-hidden">
                {logoToShow ? (
                  <img src={logoToShow} alt={appName} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl">🏆</span>
                )}
              </div>
            </div>
          </div>
          
          {/* Wheel Loader */}
          <WheelLoader />
          
          {/* App Name */}
          <h1 className="mt-6 text-xl font-bold text-yellow-400">
            {appName}
          </h1>
        </>
      )}
      
      {/* Version */}
      <p className="absolute bottom-6 text-emerald-500 text-xs">
        v1.0.0
      </p>
    </div>
  );
}

// Hamburger Menu Icon
const MenuIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

// Close Icon
const CloseIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('home');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [bottomTab, setBottomTab] = useState('home');
  const [showSplash, setShowSplash] = useState(true);
  const [showSideMenu, setShowSideMenu] = useState(false);
  const { user, liveDrawConfig, updateViewerCount, appSettings, logout } = useApp();

  // Register viewer when on live draw screen
  useEffect(() => {
    if (currentScreen === 'live' && liveDrawConfig?.isLive) {
      updateViewerCount(1);
      return () => updateViewerCount(-1);
    }
  }, [currentScreen, liveDrawConfig?.isLive]);

  const navigateTo = (screen: string, itemId?: string) => {
    setCurrentScreen(screen);
    if (itemId) setSelectedItemId(itemId);
  };

  // Admin routes
  if (user?.isAdmin && currentScreen.startsWith('admin')) {
    return <AdminPanel currentScreen={currentScreen} navigateTo={navigateTo} />;
  }

  // Show splash screen on first load
  if (showSplash) {
    return (
      <SplashScreen
        onComplete={() => setShowSplash(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-900 via-emerald-800 to-emerald-900">
      {/* Side Menu Overlay */}
      {showSideMenu && (
        <div 
          className="fixed inset-0 z-50 bg-black/50 transition-opacity duration-300"
          onClick={() => setShowSideMenu(false)}
        />
      )}

      {/* Side Menu Tray */}
      <div 
        className={`fixed top-0 left-0 h-full w-72 bg-gradient-to-b from-emerald-900 via-emerald-800 to-emerald-900 z-50 shadow-2xl transform transition-transform duration-300 ease-out ${
          showSideMenu ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Menu Header */}
        <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {appSettings.appLogo ? (
                <img 
                  src={appSettings.appLogo} 
                  alt={appSettings.appName} 
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-lg"
                />
              ) : (
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-emerald-900 font-bold text-lg">LB</span>
                </div>
              )}
              <div>
                <h2 className="text-emerald-900 font-bold">{appSettings.appName || 'Luck Bazar'}</h2>
                <p className="text-emerald-800 text-xs">Pakistan's #1 Lucky Draw</p>
              </div>
            </div>
            <button
              onClick={() => setShowSideMenu(false)}
              className="text-emerald-900 hover:bg-emerald-900/20 p-1 rounded-lg transition-colors"
            >
              <CloseIcon />
            </button>
          </div>
        </div>

        {/* User Info */}
        {user && (
          <div className="p-4 border-b border-emerald-700/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center text-emerald-900 font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-white font-semibold">{user.name}</p>
                <p className="text-emerald-300 text-xs">{user.email}</p>
              </div>
            </div>
          </div>
        )}

        {/* Menu Items */}
        <nav className="p-4 space-y-2">
          <button
            onClick={() => { setBottomTab('home'); navigateTo('home'); setShowSideMenu(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              currentScreen === 'home' ? 'bg-yellow-500 text-emerald-900' : 'text-white hover:bg-emerald-700'
            }`}
          >
            <HomeIcon />
            <span className="font-semibold">🏠 Home</span>
          </button>

          <button
            onClick={() => { setBottomTab('winners'); navigateTo('winners'); setShowSideMenu(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              currentScreen === 'winners' ? 'bg-yellow-500 text-emerald-900' : 'text-white hover:bg-emerald-700'
            }`}
          >
            <TrophyIcon />
            <span className="font-semibold">🏆 Winners</span>
          </button>

          <button
            onClick={() => { setBottomTab('live'); navigateTo('live'); setShowSideMenu(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              currentScreen === 'live' ? 'bg-yellow-500 text-emerald-900' : 'text-white hover:bg-emerald-700'
            }`}
          >
            <PlayIcon />
            <span className="font-semibold flex items-center gap-2">
              🔴 Live Draw
              {liveDrawConfig?.isLive && (
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              )}
            </span>
          </button>

          <button
            onClick={() => { setBottomTab('reviews'); navigateTo('reviews'); setShowSideMenu(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              currentScreen === 'reviews' ? 'bg-yellow-500 text-emerald-900' : 'text-white hover:bg-emerald-700'
            }`}
          >
            <ReviewsIcon />
            <span className="font-semibold">⭐ Reviews</span>
          </button>

          {user && (
            <button
              onClick={() => { setBottomTab('profile'); navigateTo('profile'); setShowSideMenu(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                currentScreen === 'profile' ? 'bg-yellow-500 text-emerald-900' : 'text-white hover:bg-emerald-700'
              }`}
            >
              <UserIcon />
              <span className="font-semibold">👤 Profile</span>
            </button>
          )}

          {user?.isAdmin && (
            <button
              onClick={() => { navigateTo('admin-dashboard'); setShowSideMenu(false); }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-700 hover:to-purple-800 transition-all"
            >
              <span className="text-xl">⚙️</span>
              <span className="font-semibold">Admin Panel</span>
            </button>
          )}
        </nav>

        {/* Footer Actions */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-emerald-700/50">
          {user ? (
            <button
              onClick={() => { logout(); navigateTo('home'); setShowSideMenu(false); }}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-all"
            >
              <span>🚪</span>
              <span className="font-semibold">Logout</span>
            </button>
          ) : (
            <div className="space-y-2">
              <button
                onClick={() => { navigateTo('login'); setShowSideMenu(false); }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-yellow-500 text-emerald-900 font-semibold hover:bg-yellow-400 transition-all"
              >
                <span>🔐</span>
                <span>Login</span>
              </button>
              <button
                onClick={() => { navigateTo('register'); setShowSideMenu(false); }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-700 text-white font-semibold hover:bg-emerald-600 transition-all"
              >
                <span>📝</span>
                <span>Register</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Header */}
      <header className="bg-gradient-to-r from-emerald-800 to-emerald-700 p-4 shadow-lg border-b border-yellow-500/30">
        <div className="flex items-center justify-between">
          {/* Logo and App Name - Left Aligned */}
          <div className="flex items-center gap-2">
            {appSettings.appLogo ? (
              <img 
                src={appSettings.appLogo} 
                alt={appSettings.appName} 
                className="w-9 h-9 rounded-full object-cover border-2 border-yellow-400"
              />
            ) : (
              <div className="w-9 h-9 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">
                <span className="text-emerald-900 font-bold text-xs">LB</span>
              </div>
            )}
            <div>
              <h1 className="text-yellow-400 font-bold text-base">{appSettings.appName || 'Luck Bazar'}</h1>
              <p className="text-emerald-200 text-[10px]">Pakistan's #1 Lucky Draw</p>
            </div>
          </div>

          {/* Right Side - Live Indicator & Menu Button */}
          <div className="flex items-center gap-2">
            {/* Live Indicator */}
            {liveDrawConfig?.isLive && (
              <button
                onClick={() => { setBottomTab('live'); navigateTo('live'); }}
                className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold animate-pulse flex items-center gap-1"
              >
                <span className="w-1.5 h-1.5 bg-white rounded-full" />
                LIVE
              </button>
            )}
            
            {/* Hamburger Menu Button - Right Side */}
            <button
              onClick={() => setShowSideMenu(true)}
              className="text-yellow-400 hover:bg-yellow-500/20 p-2 rounded-lg transition-colors"
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-20">
        {currentScreen === 'home' && <HomeScreen navigateTo={navigateTo} />}
        {currentScreen === 'winners' && <WinnersScreen />}
        {currentScreen === 'reviews' && <ReviewsScreen />}
        {currentScreen === 'live' && <LiveDrawScreen />}
        {currentScreen === 'profile' && <ProfileScreen navigateTo={navigateTo} />}
        {currentScreen === 'login' && <LoginScreen navigateTo={navigateTo} />}
        {currentScreen === 'register' && <RegisterScreen navigateTo={navigateTo} />}
        {currentScreen === 'itemDetail' && selectedItemId && (
          <ItemDetailScreen itemId={selectedItemId} navigateTo={navigateTo} />
        )}
        {currentScreen === 'participate' && selectedItemId && (
          <ParticipateScreen itemId={selectedItemId} navigateTo={navigateTo} />
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-emerald-900 border-t border-yellow-500/30 px-4 py-2">
        <div className="flex justify-around items-center">
          <button
            onClick={() => { setBottomTab('home'); navigateTo('home'); }}
            className={`flex flex-col items-center p-2 ${bottomTab === 'home' ? 'text-yellow-400' : 'text-emerald-300'}`}
          >
            <HomeIcon />
            <span className="text-xs mt-1">Home</span>
          </button>
          <button
            onClick={() => { setBottomTab('winners'); navigateTo('winners'); }}
            className={`flex flex-col items-center p-2 ${bottomTab === 'winners' ? 'text-yellow-400' : 'text-emerald-300'}`}
          >
            <TrophyIcon />
            <span className="text-xs mt-1">Winners</span>
          </button>
          <button
            onClick={() => { setBottomTab('live'); navigateTo('live'); }}
            className={`flex flex-col items-center p-2 relative ${bottomTab === 'live' ? 'text-yellow-400' : 'text-emerald-300'}`}
          >
            {liveDrawConfig?.isLive && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
            )}
            <PlayIcon />
            <span className="text-xs mt-1">Live</span>
          </button>
          <button
            onClick={() => { setBottomTab('reviews'); navigateTo('reviews'); }}
            className={`flex flex-col items-center p-2 ${bottomTab === 'reviews' ? 'text-yellow-400' : 'text-emerald-300'}`}
          >
            <ReviewsIcon />
            <span className="text-xs mt-1">Reviews</span>
          </button>
          <button
            onClick={() => { setBottomTab('profile'); navigateTo(user ? 'profile' : 'login'); }}
            className={`flex flex-col items-center p-2 ${bottomTab === 'profile' ? 'text-yellow-400' : 'text-emerald-300'}`}
          >
            <UserIcon />
            <span className="text-xs mt-1">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

// Live Join Feed Component - Smooth Scrolling from Bottom to Top with Auto-Draw
function LiveJoinFeed() {
  const { items, participations, fakeUsers, updateItem, addFakeWinner } = useApp();
  const [displayEntries, setDisplayEntries] = useState<Array<{
    id: string;
    userName: string;
    userCity: string;
    token: string;
    itemName: string;
    itemImage: string;
    itemId: string;
    joinedAt: string;
    isNew?: boolean;
  }>>([]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollPositionRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [totalJoined, setTotalJoined] = useState(0);
  const [newEntryId, setNewEntryId] = useState<string | null>(null);
  const isAddingEntryRef = useRef(false);
  
  // Featured entry state for slide-in animation with phases
  const [featuredEntry, setFeaturedEntry] = useState<{
    id: string;
    userName: string;
    userCity: string;
    token: string;
    itemName: string;
    itemImage: string;
  } | null>(null);
  const [featuredPhase, setFeaturedPhase] = useState<'hidden' | 'enter' | 'stay' | 'exit'>('hidden');

  // Initialize total participant count from items
  useEffect(() => {
    let total = 0;
    items.forEach(item => {
      total += (item.fakeParticipantCount || 0);
    });
    // Add real participations count
    total += participations.filter(p => p.status === 'approved').length;
    setTotalJoined(total);
  }, [items, participations]);

  // Generate initial entries from participations and fake users
  useEffect(() => {
    const fakeSchemes = items.filter(i => i.isFakeScheme && i.isActive);
    if (fakeSchemes.length === 0 || fakeUsers.length === 0) return;

    const initialEntries: typeof displayEntries = [];
    
    // Add recent approved participations
    participations
      .filter(p => p.status === 'approved' && p.token)
      .slice(-10)
      .forEach(p => {
        const item = items.find(i => i.id === p.itemId);
        if (item) {
          initialEntries.push({
            id: p.id,
            userName: p.userName,
            userCity: 'Pakistan',
            token: p.token || '',
            itemName: p.itemName,
            itemImage: item.images[0] || '',
            itemId: p.itemId,
            joinedAt: p.createdAt
          });
        }
      });

    // Add some random fake entries
    for (let i = 0; i < 10; i++) {
      const randomItem = fakeSchemes[Math.floor(Math.random() * fakeSchemes.length)];
      const randomUser = fakeUsers[Math.floor(Math.random() * fakeUsers.length)];
      if (randomItem && randomUser) {
        initialEntries.push({
          id: `init-${Date.now()}-${i}`,
          userName: randomUser.name,
          userCity: randomUser.city,
          token: Math.floor(100000 + Math.random() * 900000).toString(),
          itemName: randomItem.name,
          itemImage: randomItem.images[0] || '',
          itemId: randomItem.id,
          joinedAt: new Date(Date.now() - Math.random() * 3600000).toISOString()
        });
      }
    }

    setDisplayEntries(initialEntries.sort(() => Math.random() - 0.5));
  }, [items.length, fakeUsers.length, participations.length]);

  // Smooth continuous scrolling animation (bottom to top)
  useEffect(() => {
    if (!scrollContainerRef.current || displayEntries.length < 3) return;

    const scrollSpeed = 0.4; // Pixels per frame (slower for smaller cards)
    const entryHeight = 34; // Height of each entry (32px + 2px margin)
    const totalHeight = displayEntries.length * entryHeight;

    const animate = () => {
      if (!isAddingEntryRef.current && scrollContainerRef.current) {
        scrollPositionRef.current += scrollSpeed;
        
        // Reset scroll position for infinite loop
        if (scrollPositionRef.current >= totalHeight) {
          scrollPositionRef.current = 0;
        }
        
        scrollContainerRef.current.style.transform = `translateY(-${scrollPositionRef.current}px)`;
      }
      
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [displayEntries.length]);

  // Check if auto-draw should trigger (110% of original price collected)
  const checkAutoDrawTrigger = (item: typeof items[0]) => {
    const totalFakeParticipants = item.fakeParticipantCount || 0;
    const totalRealParticipants = participations.filter(p => p.itemId === item.id && p.status === 'approved').length;
    const allParticipants = totalFakeParticipants + totalRealParticipants;
    
    // Calculate collected amount
    const collectedAmount = allParticipants * (item.participationFee || 0);
    const targetAmount = (item.originalPrice || 0) * 1.1; // 110% of original price
    
    // If collected >= 110% of price and minimum 10 participants, trigger auto-draw
    if (collectedAmount >= targetAmount && allParticipants >= 10) {
      console.log(`🎯 AUTO-DRAW TRIGGERED for ${item.name}!`);
      
      // Select random winner from fake users
      if (fakeUsers.length > 0) {
        const winner = fakeUsers[Math.floor(Math.random() * fakeUsers.length)];
        const winnerToken = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Add winner to winners list
        addFakeWinner({
          name: winner.name,
          city: winner.city,
          prizeName: item.name,
          prizeImage: item.images?.[0] || '',
          token: winnerToken,
          wonAt: new Date().toISOString()
        });
        
        // Mark item as inactive (drawn)
        updateItem(item.id, { isActive: false });
        
        console.log(`🏆 WINNER: ${winner.name} - Token: ${winnerToken}`);
      }
    }
  };

  // Add new fake entry periodically with random timing (2-7 seconds)
  useEffect(() => {
    if (items.length === 0 || fakeUsers.length === 0) return;

    const addNewEntry = () => {
      const fakeSchemes = items.filter(i => i.isFakeScheme && i.isActive);
      if (fakeSchemes.length === 0) {
        // Schedule next attempt
        const nextDelay = 3000 + Math.random() * 4000;
        timeoutRef.current = setTimeout(addNewEntry, nextDelay);
        return;
      }

      const randomItem = fakeSchemes[Math.floor(Math.random() * fakeSchemes.length)];
      const randomUser = fakeUsers[Math.floor(Math.random() * fakeUsers.length)];
      const token = Math.floor(100000 + Math.random() * 900000).toString();
      const entryId = `live-${Date.now()}`;

      const newEntry = {
        id: entryId,
        userName: randomUser.name,
        userCity: randomUser.city,
        token,
        itemName: randomItem.name,
        itemImage: randomItem.images[0] || '',
        itemId: randomItem.id,
        joinedAt: new Date().toISOString(),
        isNew: true
      };

      // Show featured entry with slide-in animation (left → stay 1s → right)
      setFeaturedEntry({
        id: entryId,
        userName: randomUser.name,
        userCity: randomUser.city,
        token,
        itemName: randomItem.name,
        itemImage: randomItem.images[0] || ''
      });
      
      // Phase 1: Enter from left (300ms)
      setFeaturedPhase('enter');
      setTimeout(() => setFeaturedPhase('stay'), 50); // Quick transition to stay
      
      // Phase 2: Stay for 1 second
      setTimeout(() => {
        setFeaturedPhase('exit'); // Exit to right
      }, 1050);
      
      // Clear featured entry after exit animation (300ms)
      setTimeout(() => {
        setFeaturedPhase('hidden');
        setFeaturedEntry(null);
      }, 1400);

      // Pause scrolling briefly when adding new entry
      isAddingEntryRef.current = true;

      // Add new entry without disturbing animation (insert in visible area)
      setDisplayEntries(prev => {
        const updated = prev.map(e => ({ ...e, isNew: false }));
        // Insert at position 2 (visible in window)
        const insertPos = Math.min(2, updated.length);
        updated.splice(insertPos, 0, newEntry);
        return updated.slice(0, 25); // Keep max 25 entries
      });

      setNewEntryId(entryId);

      // Update participant count in database
      const newCount = (randomItem.fakeParticipantCount || 0) + 1;
      updateItem(randomItem.id, { fakeParticipantCount: newCount });

      // Update total count
      setTotalJoined(prev => prev + 1);

      // Check if auto-draw should trigger
      setTimeout(() => {
        checkAutoDrawTrigger({ ...randomItem, fakeParticipantCount: newCount });
      }, 500);

      // Clear new entry highlight and resume scrolling
      setTimeout(() => {
        setNewEntryId(null);
        isAddingEntryRef.current = false;
      }, 2000);

      // Schedule next entry with random delay (2-7 seconds)
      const delays = [2000, 2500, 3000, 3500, 4000, 5000, 6000, 7000];
      const nextDelay = delays[Math.floor(Math.random() * delays.length)];
      timeoutRef.current = setTimeout(addNewEntry, nextDelay);
    };

    // Initial delay
    const initialDelay = 2000 + Math.random() * 2000;
    timeoutRef.current = setTimeout(addNewEntry, initialDelay);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [items.length, fakeUsers.length]);

  if (displayEntries.length === 0) return null;

  // Duplicate entries for seamless infinite scroll
  const scrollEntries = [...displayEntries, ...displayEntries];

  return (
    <div className="mb-2 bg-transparent overflow-hidden relative">
      {/* Featured Entry Slide-in Animation - Glass Morphism (left → stay 1s → right) */}
      {featuredEntry && featuredPhase !== 'hidden' && (
        <div 
          className={`absolute top-1/2 -translate-y-1/2 left-0 right-0 z-30 px-1 transition-all duration-300 ease-out ${
            featuredPhase === 'enter' 
              ? '-translate-x-full opacity-0' 
              : featuredPhase === 'stay'
                ? 'translate-x-0 opacity-100'
                : 'translate-x-full opacity-0'
          }`}
        >
          <div className="bg-white/50 backdrop-blur-xl rounded-lg p-1 shadow-lg border border-white/30" style={{ height: '28px' }}>
            <div className="flex items-center gap-1 h-full">
              {/* Waving hand */}
              <span className="text-xs animate-wave drop-shadow-sm flex-shrink-0">👋</span>
              
              {/* Avatar */}
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-emerald-400/80 to-green-600/80 flex items-center justify-center text-white font-bold text-[8px] shadow ring-1 ring-white/50 flex-shrink-0">
                {featuredEntry.userName.charAt(0).toUpperCase()}
              </div>
              
              {/* Info - Ultra Compact */}
              <div className="flex items-center gap-1 flex-1 min-w-0 overflow-hidden">
                <span className="font-semibold text-gray-800 text-[8px] truncate max-w-[40px]">{featuredEntry.userName.split(' ')[0]}</span>
                <span className="text-[6px] text-gray-400">•</span>
                <span className="text-[7px] text-gray-500 truncate max-w-[30px]">{featuredEntry.userCity}</span>
                <span className="text-[6px] text-gray-400 font-mono">#{featuredEntry.token?.slice(-4)}</span>
              </div>
              
              {/* Item thumbnail */}
              {featuredEntry.itemImage && (
                <img src={featuredEntry.itemImage} alt="" className="w-4 h-4 rounded object-cover ring-1 ring-white/50 flex-shrink-0" />
              )}
              
              {/* Badge */}
              <div className="bg-green-500/80 backdrop-blur-sm text-white text-[6px] font-bold px-1 py-0.5 rounded flex-shrink-0">
                ✓
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compact Header */}
      <div className="bg-gradient-to-r from-red-600/90 via-red-500/90 to-orange-500/90 backdrop-blur-sm px-3 py-1 flex items-center justify-between rounded-t-lg mx-2">
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <span className="w-2 h-2 bg-white rounded-full animate-pulse inline-block" />
            <span className="absolute inset-0 w-2 h-2 bg-white rounded-full animate-ping" />
          </div>
          <span className="text-white font-bold text-[10px] tracking-wider">LIVE JOINING</span>
        </div>
        <span className="bg-white/20 text-white px-1.5 py-0.5 rounded-full text-[9px] font-bold">
          👥 {totalJoined.toLocaleString()}+
        </span>
      </div>

      {/* Scrolling Entries Window - Increased height, seamless bottom */}
      <div className="relative h-[140px] overflow-hidden mx-2 bg-gradient-to-b from-emerald-900/80 via-emerald-800/60 to-transparent rounded-b-lg backdrop-blur-sm">
        {/* Top gradient overlay */}
        <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-emerald-900/90 to-transparent z-10 pointer-events-none" />
        
        {/* Bottom gradient - fades into home screen */}
        <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-emerald-800 via-emerald-800/50 to-transparent z-10 pointer-events-none" />
        
        {/* Scrolling container */}
        <div 
          ref={scrollContainerRef}
          className="px-1.5 pt-0.5"
          style={{ willChange: 'transform' }}
        >
          {scrollEntries.map((entry, index) => (
            <div
              key={`${entry.id}-${index}`}
              className={`flex items-center gap-1.5 rounded-lg px-1.5 py-1 mb-0.5 transition-all duration-300 backdrop-blur-md ${
                entry.id === newEntryId
                  ? 'bg-gradient-to-r from-yellow-400/40 via-white/20 to-yellow-400/40 ring-1 ring-yellow-300/80 shadow-lg shadow-yellow-400/30 scale-[1.02]'
                  : 'bg-white/10 border border-white/10'
              }`}
              style={{ height: '32px' }}
            >
              {/* Avatar - Glass Style */}
              <div className="relative flex-shrink-0">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[9px] backdrop-blur-sm shadow-md ${
                  entry.id === newEntryId 
                    ? 'bg-gradient-to-br from-yellow-300 to-amber-500 text-emerald-900 animate-bounce ring-2 ring-white/60' 
                    : 'bg-gradient-to-br from-white/30 to-white/10 text-white border border-white/20'
                }`}>
                  {entry.userName.charAt(0).toUpperCase()}
                </div>
                {entry.id === newEntryId && (
                  <span className="absolute -top-1.5 -right-0.5 text-xs animate-wave drop-shadow-lg">👋</span>
                )}
              </div>
              
              {/* User Info - Ultra Compact Glass */}
              <div className="flex-1 min-w-0 overflow-hidden">
                <div className="flex items-center gap-1">
                  <span className={`font-bold text-[9px] truncate max-w-[45px] ${
                    entry.id === newEntryId ? 'text-yellow-200' : 'text-white/90'
                  }`}>
                    {entry.userName.split(' ')[0]}
                  </span>
                  <span className="text-white/50 text-[8px] truncate max-w-[30px]">{entry.userCity}</span>
                  {entry.id === newEntryId && (
                    <span className="text-[7px] bg-gradient-to-r from-green-400 to-emerald-400 text-emerald-900 px-1 py-0.5 rounded-full animate-pulse font-bold shadow-sm">
                      NEW✨
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <span className={`font-mono text-[8px] px-0.5 rounded ${
                    entry.id === newEntryId 
                      ? 'text-yellow-100 bg-yellow-500/40' 
                      : 'text-yellow-300/80 bg-black/20'
                  }`}>
                    #{entry.token}
                  </span>
                  <span className="text-white/40 text-[7px] truncate max-w-[35px]">
                    {entry.itemName.split(' ')[0]}
                  </span>
                </div>
              </div>
              
              {/* Item Image - Glass Style */}
              {entry.itemImage && (
                <img 
                  src={entry.itemImage} 
                  alt="" 
                  className={`w-5 h-5 rounded object-cover flex-shrink-0 ${
                    entry.id === newEntryId 
                      ? 'ring-1 ring-yellow-300/80 shadow-md' 
                      : 'opacity-60 border border-white/10'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      </div>
  );
}

// Live Participant Card Animation Component for each item - Random timing 2-7 seconds
function LiveParticipantBadge({ itemId }: { itemId: string }) {
  const { fakeUsers, participations, items, updateItem } = useApp();
  const [currentParticipant, setCurrentParticipant] = useState<{name: string; city: string} | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  // Get all participants for this item
  const itemParticipants = participations.filter(p => p.itemId === itemId && p.status === 'approved');
  const item = items.find(i => i.id === itemId);
  
  // Combine with random fake users for animation
  const allNames = [
    ...itemParticipants.map(p => ({ name: p.userName, city: 'Pakistan' })),
    ...fakeUsers.slice(0, 30).map(u => ({ name: u.name, city: u.city }))
  ];
  
  useEffect(() => {
    if (allNames.length === 0) return;
    
    // Show a random participant with random timing (2-7 seconds)
    const showParticipant = () => {
      const randomIdx = Math.floor(Math.random() * allNames.length);
      setCurrentParticipant(allNames[randomIdx]);
      setIsVisible(true);
      
      // Increase participant count occasionally
      if (item && item.isFakeScheme && Math.random() > 0.7) {
        updateItem(item.id, {
          ...item,
          fakeParticipantCount: (item.fakeParticipantCount || 0) + 1
        });
      }
      
      // Hide after 2-3 seconds
      const hideDelay = 2000 + Math.random() * 1000;
      hideTimeoutRef.current = setTimeout(() => {
        setIsVisible(false);
      }, hideDelay);
      
      // Schedule next appearance with random delay (2-7 seconds)
      const nextDelay = 2000 + Math.random() * 5000; // 2-7 seconds
      timeoutRef.current = setTimeout(showParticipant, nextDelay);
    };
    
    // Initial delay (1-3 seconds)
    const initialDelay = 1000 + Math.random() * 2000;
    timeoutRef.current = setTimeout(showParticipant, initialDelay);
    
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    };
  }, [allNames.length, itemId]);
  
  if (!currentParticipant || !isVisible) return null;
  
  return (
    <div className="absolute top-12 left-2 right-2 z-20 animate-slideInWave">
      <div className="bg-gradient-to-r from-emerald-600/95 to-emerald-700/95 backdrop-blur-sm rounded-lg px-3 py-2 shadow-lg border border-emerald-500/50 flex items-center gap-2">
        <div className="w-7 h-7 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center text-emerald-900 font-bold text-xs flex-shrink-0 animate-pulse">
          {currentParticipant.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <span className="text-white font-semibold text-xs truncate">{currentParticipant.name}</span>
            <span className="bg-yellow-500 text-emerald-900 px-1.5 py-0.5 rounded text-xs font-bold animate-bounce flex-shrink-0">
              Joined!
            </span>
          </div>
          <p className="text-emerald-200 text-xs">📍 {currentParticipant.city}</p>
        </div>
        <div className="text-lg animate-wave">👋</div>
      </div>
    </div>
  );
}

// Dynamic Participant Counter for fake schemes
function DynamicParticipantCounter({ baseCount, isFakeScheme }: { itemId: string; baseCount: number; isFakeScheme?: boolean }) {
  const [displayCount, setDisplayCount] = useState(baseCount);
  const [isIncreasing, setIsIncreasing] = useState(false);
  
  useEffect(() => {
    if (!isFakeScheme) return;
    
    // Randomly increase count every 5-15 seconds for fake schemes
    const interval = setInterval(() => {
      if (Math.random() > 0.3) { // 70% chance to increase
        setIsIncreasing(true);
        setDisplayCount(prev => prev + 1);
        
        // Remove animation after 500ms
        setTimeout(() => setIsIncreasing(false), 500);
      }
    }, 5000 + Math.random() * 10000);
    
    return () => clearInterval(interval);
  }, [isFakeScheme]);
  
  return (
    <div className={`bg-emerald-900/80 text-yellow-400 px-2 py-1 rounded-full text-xs font-semibold transition-all duration-300 ${isIncreasing ? 'scale-110 bg-yellow-500 text-emerald-900' : ''}`}>
      🎫 {displayCount} Participants
      {isIncreasing && <span className="ml-1 animate-ping">+1</span>}
    </div>
  );
}

// Promotional Slider Data - 10 Default Slides
interface PromoSlide {
  id: number | string;
  title: string;
  subtitle: string;
  gradient: string;
  textColor: string;
  icon: string;
  features: string[];
  image?: string;
}

const defaultPromoSlides: PromoSlide[] = [
  {
    id: 'default_1',
    title: '🎉 Win Amazing Prizes!',
    subtitle: 'Join lucky draws & win iPhones, Bikes, Gold & more!',
    gradient: 'from-yellow-500 via-amber-500 to-orange-500',
    textColor: 'text-emerald-900',
    icon: '🎁',
    features: ['Daily Draws', 'Instant Wins', '100% Trusted']
  },
  {
    id: 'default_2',
    title: '📱 Latest Smartphones',
    subtitle: 'Win Samsung, iPhone, Vivo & Oppo phones daily!',
    gradient: 'from-blue-500 via-purple-500 to-pink-500',
    textColor: 'text-white',
    icon: '📱',
    features: ['iPhone 15 Pro', 'Galaxy S24', 'Vivo V30']
  },
  {
    id: 'default_3',
    title: '💰 Low Entry Fees',
    subtitle: 'Start from just Rs. 100 - Everyone can participate!',
    gradient: 'from-green-500 via-emerald-500 to-teal-500',
    textColor: 'text-white',
    icon: '💰',
    features: ['Rs. 100 Entry', 'Big Prizes', 'Fair Draw']
  },
  {
    id: 'default_4',
    title: '🔴 Live Draws Daily',
    subtitle: 'Watch transparent live draws & see winners instantly!',
    gradient: 'from-red-500 via-rose-500 to-orange-500',
    textColor: 'text-white',
    icon: '🔴',
    features: ['Live Streaming', 'Real Winners', 'Transparent']
  },
  {
    id: 'default_5',
    title: '🏆 Real Winners',
    subtitle: 'Join 10,000+ winners - You could be next!',
    gradient: 'from-purple-500 via-violet-500 to-pink-500',
    textColor: 'text-white',
    icon: '🏆',
    features: ['Verified Winners', 'Real Prizes', 'Trusted']
  },
  {
    id: 'default_6',
    title: '🎁 Special Bonuses',
    subtitle: 'Get extra entries & bonus rewards on every purchase!',
    gradient: 'from-cyan-500 via-blue-500 to-indigo-500',
    textColor: 'text-white',
    icon: '🎁',
    features: ['Bonus Entry', 'Referral Rewards', 'Daily Bonus']
  },
  {
    id: 'default_7',
    title: '💎 Premium Items',
    subtitle: 'MacBooks, Gold Coins, Smart TVs & luxury items!',
    gradient: 'from-amber-400 via-yellow-500 to-orange-400',
    textColor: 'text-emerald-900',
    icon: '💎',
    features: ['MacBook Pro', 'Gold Coins', 'Smart TV']
  },
  {
    id: 'default_8',
    title: '⚡ Instant Results',
    subtitle: 'No waiting - Winners announced live on your screen!',
    gradient: 'from-rose-500 via-pink-500 to-fuchsia-500',
    textColor: 'text-white',
    icon: '⚡',
    features: ['Instant', 'Live Results', 'No Waiting']
  },
  {
    id: 'default_9',
    title: '🎯 100% Transparent',
    subtitle: 'Fair draws with live streaming - Trust guaranteed!',
    gradient: 'from-emerald-500 via-teal-500 to-cyan-500',
    textColor: 'text-white',
    icon: '🎯',
    features: ['Verified', 'Transparent', 'Fair Play']
  },
  {
    id: 'default_10',
    title: '🚀 Join Now & Win!',
    subtitle: 'Your lucky moment is just one click away!',
    gradient: 'from-violet-500 via-purple-500 to-indigo-500',
    textColor: 'text-white',
    icon: '🚀',
    features: ['Join Now', 'Win Big', 'Be Lucky']
  }
];

// Promotional Banner Slider Component
function PromoBannerSlider() {
  const { appSettings } = useApp();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [animationPhase, setAnimationPhase] = useState<'enter' | 'stay' | 'exit'>('stay');
  
  // Use database slider images if available AND not empty, otherwise use default 10 promotional slides
  const dbSliderImages = appSettings?.sliderImages || [];
  const hasDbSlides = Array.isArray(dbSliderImages) && dbSliderImages.length > 0;
  
  // Convert database slides to the same format as defaultPromoSlides
  const slides: PromoSlide[] = hasDbSlides 
    ? dbSliderImages
        .filter((d: { isActive?: boolean }) => d.isActive !== false)
        .map((slide: { id: string; imageUrl: string; title: string; subtitle: string; bgGradient: string; icon?: string }) => ({
          id: slide.id,
          title: slide.title || '🎉 Win Amazing Prizes!',
          subtitle: slide.subtitle || 'Participate now!',
          gradient: slide.bgGradient || 'from-yellow-500 via-yellow-400 to-amber-500',
          textColor: slide.bgGradient?.includes('yellow') || slide.bgGradient?.includes('amber') ? 'text-emerald-900' : 'text-white',
          icon: slide.icon || '🎁',
          features: ['Daily Draws', 'Instant Wins'],
          image: slide.imageUrl
        }))
    : defaultPromoSlides;
  
  // Auto-slide effect - image comes from left, stays, then exits to right
  useEffect(() => {
    if (slides.length === 0) return;
    
    const runSlideAnimation = () => {
      // Phase 1: Enter from left
      setAnimationPhase('enter');
      
      // Phase 2: Stay in center after 400ms
      setTimeout(() => {
        setAnimationPhase('stay');
      }, 400);
      
      // Phase 3: Exit to right after staying 2 seconds
      setTimeout(() => {
        setAnimationPhase('exit');
      }, 2400);
      
      // Phase 4: Change slide and restart after exit animation
      setTimeout(() => {
        setCurrentSlide(prev => (prev + 1) % slides.length);
      }, 2800);
    };
    
    // Start first animation
    runSlideAnimation();
    
    // Set interval for continuous animation (3 seconds per slide)
    const interval = setInterval(runSlideAnimation, 3000);
    
    return () => clearInterval(interval);
  }, [slides.length]);
  
  // Guard against empty slides
  if (slides.length === 0) {
    return null;
  }
  
  const slide = slides[currentSlide % slides.length];
  
  // Get animation class based on phase
  const getAnimationClass = () => {
    switch (animationPhase) {
      case 'enter':
        return '-translate-x-full opacity-0';
      case 'stay':
        return 'translate-x-0 opacity-100';
      case 'exit':
        return 'translate-x-full opacity-0';
      default:
        return 'translate-x-0 opacity-100';
    }
  };
  
  return (
    <div className="mb-4 relative overflow-hidden rounded-xl mx-2">
      {/* Main Slider Container - Reduced Height */}
      <div className={`relative bg-gradient-to-r ${slide.gradient} rounded-xl shadow-lg h-20 overflow-hidden`}>
        {/* Background Image from database */}
        {slide.image && (
          <img 
            src={slide.image} 
            alt={slide.title}
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
        )}
        
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -mr-6 -mt-6" />
        <div className="absolute bottom-0 left-0 w-12 h-12 bg-white/10 rounded-full -ml-4 -mb-4" />
        {!slide.image && <div className="absolute right-2 top-1/2 -translate-y-1/2 text-4xl opacity-20">{slide.icon}</div>}
        
        {/* Animated Content */}
        <div 
          className={`relative z-10 h-full p-3 flex items-center gap-3 transition-all duration-400 ease-out ${getAnimationClass()}`}
        >
          {/* Icon Box - only show if no image */}
          {!slide.image && (
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center flex-shrink-0 shadow-lg border border-white/30">
              <span className="text-2xl">{slide.icon}</span>
            </div>
          )}
          
          {/* Text Content */}
          <div className="flex-1 min-w-0">
            <h2 className={`${slide.textColor || 'text-white'} font-bold text-sm leading-tight truncate drop-shadow-lg`}>{slide.title}</h2>
            <p className={`${slide.textColor || 'text-white'} opacity-90 text-xs mt-0.5 truncate drop-shadow`}>{slide.subtitle}</p>
            
            {/* Mini Feature Tags - only show if features exist */}
            {slide.features && slide.features.length > 0 && (
              <div className="flex gap-1 mt-1">
                {slide.features.slice(0, 2).map((feature: string, idx: number) => (
                  <span 
                    key={idx} 
                    className={`px-1.5 py-0.5 rounded text-[9px] font-medium ${
                      slide.gradient?.includes('yellow') 
                        ? 'bg-emerald-800/80 text-yellow-300' 
                        : 'bg-white/20 text-white'
                    }`}
                  >
                    ✓ {feature}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black/20">
          <div 
            className="h-full bg-white/60"
            style={{ 
              width: animationPhase === 'stay' ? '100%' : '0%',
              transition: animationPhase === 'stay' ? 'width 2s linear' : 'none'
            }}
          />
        </div>
        
        {/* Slide Indicator Dots */}
        <div className="absolute bottom-1.5 right-2 flex gap-1">
          {slides.map((_: unknown, idx: number) => (
            <button
              key={idx}
              onClick={() => {
                setCurrentSlide(idx);
                setAnimationPhase('stay');
              }}
              className={`transition-all duration-200 ${
                idx === currentSlide 
                  ? 'w-3 h-1 rounded-full bg-white' 
                  : 'w-1 h-1 rounded-full bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// Home Screen
function HomeScreen({ navigateTo }: { navigateTo: (screen: string, itemId?: string) => void }) {
  const { items, getTotalParticipantCount, drawResults } = useApp();
  
  // Filter out drawn/completed schemes (those with winners declared)
  const drawnItemIds = new Set([
    ...drawResults.map(r => r.itemId),
    // Also check if any fake winner has the same item name
  ]);
  
  // Active items that haven't been drawn yet
  const activeItems = items.filter(item => 
    item.isActive && !drawnItemIds.has(item.id)
  );

  return (
    <div className="p-4">
      {/* Promotional Banner Slider */}
      <PromoBannerSlider />

      {/* Live Join Feed */}
      <LiveJoinFeed />

      {/* Active Draws */}
      <h3 className="text-yellow-400 font-bold text-lg mb-4">🔥 Active Lucky Draws</h3>
      
      {activeItems.length === 0 ? (
        <div className="bg-emerald-800/50 rounded-2xl p-8 text-center border border-yellow-500/20">
          <div className="text-5xl mb-4">🎰</div>
          <p className="text-emerald-300 text-lg font-semibold">No active draws right now</p>
          <p className="text-emerald-400 text-sm mt-2">Check back soon for new exciting prizes!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {activeItems.map(item => (
            <div
              key={item.id}
              onClick={() => navigateTo('itemDetail', item.id)}
              className="bg-emerald-800/50 rounded-2xl overflow-hidden border border-yellow-500/20 shadow-lg cursor-pointer hover:border-yellow-500/50 transition-all"
            >
              <div className="relative">
                <img
                  src={item.images[0]}
                  alt={item.name}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-2 left-2 bg-yellow-500 text-emerald-900 px-2 py-1 rounded-full text-xs font-bold">
                  {item.schemeId}
                </div>
                <div className="absolute top-2 right-2">
                  <DynamicParticipantCounter 
                    itemId={item.id} 
                    baseCount={getTotalParticipantCount(item.id)} 
                    isFakeScheme={item.isFakeScheme}
                  />
                </div>
                
                {/* Live Participant Joining Animation - Only for fake schemes */}
                {item.isFakeScheme && <LiveParticipantBadge itemId={item.id} />}
              </div>
              <div className="p-4">
                <h4 className="text-white font-bold text-lg">{item.name}</h4>
                <div className="flex justify-between items-center mt-2">
                  <div>
                    <p className="text-emerald-300 text-xs line-through">{formatPrice(item.originalPrice)}</p>
                    <p className="text-yellow-400 font-bold">Entry: {formatPrice(item.participationFee)}</p>
                  </div>
                  <button className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-emerald-900 px-4 py-2 rounded-full font-bold text-sm shadow-lg hover:shadow-yellow-500/25">
                    Participate Now →
                  </button>
                </div>
                {item.drawDate && (
                  <p className="text-emerald-400 text-xs mt-2">📅 Draw Date: {new Date(item.drawDate).toLocaleDateString()}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Winners Screen
function WinnersScreen() {
  const { fakeWinners, drawResults } = useApp();
  
  // Combine fake winners with real draw results
  const allWinners = [
    ...fakeWinners.map(w => ({
      id: w.id,
      name: w.name,
      city: w.city,
      prizeName: w.prizeName,
      prizeImage: w.prizeImage,
      token: w.token,
      wonAt: w.wonAt
    })),
    ...drawResults.map(r => ({
      id: r.id,
      name: r.winnerName,
      city: r.winnerCity || 'Pakistan',
      prizeName: r.itemName,
      prizeImage: r.prizeImage,
      token: r.winnerToken,
      wonAt: r.drawnAt
    }))
  ].sort((a, b) => new Date(b.wonAt).getTime() - new Date(a.wonAt).getTime());

  return (
    <div className="p-4">
      <h2 className="text-yellow-400 font-bold text-xl mb-4">🏆 Lucky Winners</h2>
      
      {allWinners.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-emerald-300">No winners yet. Be the first!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {allWinners.map(winner => (
            <div key={winner.id} className="bg-emerald-800/50 rounded-xl p-4 border border-yellow-500/20">
              <div className="flex items-center gap-4">
                {winner.prizeImage && (
                  <img src={winner.prizeImage} alt={winner.prizeName} className="w-16 h-16 rounded-lg object-cover" />
                )}
                <div className="flex-1">
                  <p className="text-white font-bold">{winner.name}</p>
                  <p className="text-emerald-300 text-sm">📍 {winner.city}</p>
                  <p className="text-yellow-400 text-sm font-semibold">Won: {winner.prizeName}</p>
                  <p className="text-emerald-400 text-xs">Token: #{winner.token}</p>
                </div>
                <div className="text-right">
                  <span className="bg-yellow-500 text-emerald-900 px-2 py-1 rounded-full text-xs font-bold">
                    🎉 Winner
                  </span>
                  <p className="text-emerald-400 text-xs mt-2">
                    {new Date(winner.wonAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Reviews Screen
function ReviewsScreen() {
  const { fakeReviews } = useApp();

  return (
    <div className="p-4">
      <h2 className="text-yellow-400 font-bold text-xl mb-4">⭐ Winner Reviews</h2>
      
      <div className="space-y-4">
        {fakeReviews.map(review => (
          <div key={review.id} className="bg-emerald-800/50 rounded-xl p-4 border border-yellow-500/20">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center text-emerald-900 font-bold">
                {review.userName.charAt(0)}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-white font-bold">{review.userName}</p>
                    <p className="text-emerald-300 text-xs">📍 {review.city}</p>
                  </div>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map(star => (
                      <StarIcon key={star} filled={star <= review.rating} />
                    ))}
                  </div>
                </div>
                {review.prizeName && (
                  <p className="text-yellow-400 text-sm mt-1">🏆 Won: {review.prizeName}</p>
                )}
                <p className="text-emerald-100 mt-2 text-sm">{review.comment}</p>
                <p className="text-emerald-400 text-xs mt-2">
                  {new Date(review.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Celebration Emojis Component
function CelebrationRain() {
  const emojis = ['🎉', '🎊', '🏆', '⭐', '🌟', '💫', '✨', '🎁', '🥳', '🎈', '🎀', '💰', '💵'];
  const [particles, setParticles] = useState<Array<{id: number; emoji: string; left: number; delay: number; duration: number}>>([]);
  
  useEffect(() => {
    const newParticles = Array(50).fill(0).map((_, i) => ({
      id: i,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      left: Math.random() * 100,
      delay: Math.random() * 2,
      duration: 3 + Math.random() * 2
    }));
    setParticles(newParticles);
  }, []);
  
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute text-2xl animate-fall"
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`
          }}
        >
          {p.emoji}
        </div>
      ))}
    </div>
  );
}

// Live Draw Screen (User View) - Synchronized with Admin via Firebase
function LiveDrawScreen() {
  const { liveDrawConfig, getItem, updateViewerCount } = useApp();
  const [localIndex, setLocalIndex] = useState(0);
  const [isUserFullscreen, setIsUserFullscreen] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const animationRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasRegisteredRef = useRef(false);
  const configRef = useRef(liveDrawConfig);
  
  // Keep configRef updated
  useEffect(() => {
    configRef.current = liveDrawConfig;
  }, [liveDrawConfig]);

  // Register viewer on mount - only once
  useEffect(() => {
    if (!hasRegisteredRef.current && liveDrawConfig?.isLive) {
      hasRegisteredRef.current = true;
      updateViewerCount(1);
    }
    return () => {
      if (hasRegisteredRef.current) {
        hasRegisteredRef.current = false;
        updateViewerCount(-1);
      }
    };
  }, [liveDrawConfig?.isLive]);

  // Sync animation locally based on liveDrawConfig
  // This effect runs when liveDrawConfig changes (from Firebase subscription)
  useEffect(() => {
    // Clear existing animation
    if (animationRef.current) {
      clearInterval(animationRef.current);
      animationRef.current = null;
    }

    // If no live draw, don't start animation
    if (!liveDrawConfig?.isLive) {
      console.log('👁 User LiveDraw: No live draw active');
      return;
    }

    // Get participants array
    const participants = liveDrawConfig.participants || [];
    if (participants.length === 0) {
      console.log('👁 User LiveDraw: No participants in config');
      return;
    }

    // If admin is auto-scrolling, counting down, or spinning - run local animation
    const shouldAnimate = (liveDrawConfig.autoScrolling || liveDrawConfig.isSpinning || liveDrawConfig.isCountingDown) && !liveDrawConfig.showWinner;
    
    console.log('👁 User LiveDraw: shouldAnimate=', shouldAnimate, 'autoScrolling=', liveDrawConfig.autoScrolling, 'isSpinning=', liveDrawConfig.isSpinning, 'isCountingDown=', liveDrawConfig.isCountingDown, 'showWinner=', liveDrawConfig.showWinner);
    
    if (shouldAnimate) {
      const speed = getSpeedMs(liveDrawConfig.animationSpeed || 1.0);
      const totalParticipants = participants.length;
      
      console.log('👁 User LiveDraw: Starting animation with', totalParticipants, 'participants at speed', speed, 'ms');
      
      // Start local animation that mimics admin's
      animationRef.current = setInterval(() => {
        setLocalIndex(prev => (prev + 1) % totalParticipants);
      }, speed);
    }

    return () => {
      if (animationRef.current) {
        clearInterval(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [liveDrawConfig?.isLive, liveDrawConfig?.autoScrolling, liveDrawConfig?.isSpinning, liveDrawConfig?.isCountingDown, liveDrawConfig?.showWinner, liveDrawConfig?.animationSpeed, liveDrawConfig?.participants?.length]);

  // Sync to winner when showWinner is true and show celebration
  useEffect(() => {
    if (liveDrawConfig?.showWinner && liveDrawConfig?.winner && liveDrawConfig?.participants) {
      // Stop animation
      if (animationRef.current) {
        clearInterval(animationRef.current);
        animationRef.current = null;
      }
      // Find winner index and set it
      const winnerIdx = liveDrawConfig.participants.findIndex(p => p.token === liveDrawConfig.winner?.token);
      if (winnerIdx >= 0) {
        setLocalIndex(winnerIdx);
      }
      // Show celebration
      setShowCelebration(true);
      // Hide celebration after 10 seconds
      setTimeout(() => setShowCelebration(false), 10000);
    }
  }, [liveDrawConfig?.showWinner, liveDrawConfig?.winner]);

  // Convert animation speed (0.1-2.0) to milliseconds
  const getSpeedMs = (speed: number): number => {
    return Math.max(25, Math.round(500 - (speed * 237.5)));
  };

  // Toggle user fullscreen
  const toggleUserFullscreen = () => {
    setIsUserFullscreen(!isUserFullscreen);
  };

  // Get item details
  const item = liveDrawConfig ? getItem(liveDrawConfig.itemId) : null;
  
  // Use participants from config
  const allParticipants = liveDrawConfig?.participants || [];

  // No live draw active
  if (!liveDrawConfig?.isLive) {
    return (
      <div className="p-4 text-center">
        <div className="bg-emerald-800/50 rounded-2xl p-8 border border-yellow-500/20">
          <div className="text-6xl mb-4">🎰</div>
          <h2 className="text-yellow-400 font-bold text-xl mb-2">No Live Draw</h2>
          <p className="text-emerald-300">Check back later for the next live lucky draw!</p>
        </div>
      </div>
    );
  }

  const currentIdx = localIndex;
  const animSpeed = liveDrawConfig.animationSpeed || 1.0;
  const isAnimating = liveDrawConfig.isSpinning || liveDrawConfig.autoScrolling;
  const totalParticipants = allParticipants.length || 1;
  
  // Show participants count from the scheme
  const schemeParticipants = totalParticipants;

  // Calculate offset for larger animation window
  const itemHeight = 56; // h-14 = 56px
  const containerHeight = 320; // h-80 = 320px
  const centerOffset = (containerHeight / 2) - (itemHeight / 2);
  const scrollOffset = centerOffset - (currentIdx * itemHeight);

  // Fullscreen mode (either admin enabled or user enabled)
  const isFullscreen = liveDrawConfig.isFullscreen || isUserFullscreen;
  
  if (isFullscreen) {
    const fsItemHeight = 64; // h-16 = 64px
    const fsContainerHeight = 400; // Larger container
    const fsCenterOffset = (fsContainerHeight / 2) - (fsItemHeight / 2);
    const fsScrollOffset = fsCenterOffset - (currentIdx * fsItemHeight);

    return (
      <div className="fixed inset-0 z-50 bg-gradient-to-b from-emerald-900 via-emerald-800 to-emerald-900 flex flex-col">
        {/* Celebration Rain */}
        {showCelebration && <CelebrationRain />}
        
        {/* Header */}
        <div className="p-4 flex justify-between items-center bg-emerald-900/80">
          <div className="flex items-center gap-3">
            <span className="inline-block bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold animate-pulse">
              🔴 LIVE
            </span>
            <span className="text-white font-bold truncate max-w-32">{item?.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="bg-emerald-800 text-yellow-400 px-2 py-1 rounded-full text-xs">
              👁 {liveDrawConfig.viewerCount || schemeParticipants} watching
            </span>
            <button
              onClick={toggleUserFullscreen}
              className="bg-gray-700 text-white p-2 rounded-lg"
            >
              <MinimizeIcon />
            </button>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col items-center justify-center p-4 overflow-hidden">
          {/* Winner Display */}
          {liveDrawConfig.showWinner && liveDrawConfig.winner ? (
            <div className="text-center relative">
              <div className="text-7xl mb-6 animate-bounce">🎉🏆🎉</div>
              <h2 className="text-yellow-400 font-bold text-4xl mb-4 animate-pulse">🌟 WINNER! 🌟</h2>
              <div className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-400 rounded-3xl p-8 shadow-2xl transform animate-pulse border-4 border-yellow-300">
                <p className="text-emerald-900 text-4xl font-bold">{liveDrawConfig.winner.name}</p>
                <p className="text-emerald-800 text-2xl mt-3 font-mono">🎫 Token: #{liveDrawConfig.winner.token}</p>
                {liveDrawConfig.winner.city && (
                  <p className="text-emerald-700 text-xl mt-2">📍 {liveDrawConfig.winner.city}</p>
                )}
              </div>
              <div className="mt-6 flex justify-center gap-4 text-4xl animate-bounce">
                <span>🎁</span><span>🥳</span><span>🎊</span><span>💰</span><span>🎈</span>
              </div>
              <p className="text-emerald-300 mt-4 text-2xl">Congratulations! 🎊</p>
              <p className="text-yellow-400 mt-2 text-lg">Prize: {item?.name}</p>
            </div>
          ) : (
            /* Spinning Display */
            <div className="w-full max-w-xl">
              <div className="bg-emerald-950 rounded-3xl p-6 border-4 border-yellow-500 shadow-2xl shadow-yellow-500/20">
                <div className="h-96 overflow-hidden relative">
                  {/* Gradient overlays */}
                  <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-emerald-950 to-transparent z-10 pointer-events-none" />
                  <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-emerald-950 to-transparent z-10 pointer-events-none" />
                  
                  {/* Center indicator */}
                  <div className="absolute top-1/2 left-0 right-0 transform -translate-y-1/2 h-16 border-2 border-yellow-400 bg-yellow-500/10 rounded-xl z-5 pointer-events-none" />
                  
                  {/* Scrolling container */}
                  <div 
                    className="space-y-2"
                    style={{ 
                      transform: `translateY(${fsScrollOffset}px)`,
                      transition: `transform ${getSpeedMs(animSpeed)}ms linear`
                    }}
                  >
                    {allParticipants.map((participant: FakeParticipant, idx: number) => (
                      <div
                        key={`fs-${participant.id}-${idx}`}
                        className={`h-16 flex items-center justify-center rounded-xl px-6 text-xl transition-all duration-150 ${
                          idx === currentIdx
                            ? 'bg-yellow-500 text-emerald-900 scale-110 font-bold shadow-2xl shadow-yellow-500/50 border-2 border-yellow-300'
                            : 'bg-emerald-800/50 text-emerald-300'
                        }`}
                      >
                        <span className="mr-4 font-mono text-lg">#{participant.token}</span>
                        <span className="flex-1 truncate text-center font-semibold">{participant.name}</span>
                        {participant.city && <span className="text-base ml-3">({participant.city})</span>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {/* Countdown Display in Fullscreen */}
              {liveDrawConfig.isCountingDown && liveDrawConfig.countdown > 0 && (
                <div className="mt-6 bg-gradient-to-r from-red-600 to-orange-500 rounded-2xl p-6 text-center max-w-md mx-auto">
                  <p className="text-white text-lg font-semibold mb-2">⏱️ WINNER SELECTION IN</p>
                  <div className="text-8xl font-bold text-white mb-2 font-mono animate-pulse">
                    {liveDrawConfig.countdown}
                  </div>
                  <p className="text-white/80 text-lg">seconds</p>
                  <div className="mt-4 w-full bg-white/20 rounded-full h-3">
                    <div 
                      className="bg-white h-3 rounded-full transition-all duration-1000"
                      style={{ width: `${(liveDrawConfig.countdown / 60) * 100}%` }}
                    />
                  </div>
                </div>
              )}
              {isAnimating && !liveDrawConfig.isCountingDown && (
                <p className="text-center text-yellow-400 mt-6 text-2xl animate-pulse font-bold">🎰 Selecting winner... 🎰</p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-emerald-900/80">
          <div className="flex justify-between items-center">
            <p className="text-emerald-300">Total Participants: <span className="text-yellow-400 font-bold">{totalParticipants}</span></p>
            <p className="text-emerald-300 text-sm">Scheme: <span className="text-yellow-400">{item?.schemeId}</span></p>
          </div>
        </div>
      </div>
    );
  }

  // Normal mode - Larger animation window
  return (
    <div className="p-4">
      {/* Celebration Rain */}
      {showCelebration && <CelebrationRain />}
      
      <div className="bg-gradient-to-b from-emerald-800 to-emerald-900 rounded-2xl p-4 border-2 border-yellow-500 shadow-2xl">
        {/* Header */}
        <div className="text-center mb-4">
          <div className="flex justify-center items-center gap-2 mb-3 flex-wrap">
            <span className="inline-block bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold animate-pulse">
              🔴 LIVE DRAW
            </span>
            <span className="bg-emerald-800 text-yellow-400 px-2 py-1 rounded-full text-xs">
              👁 {liveDrawConfig.viewerCount || schemeParticipants} watching
            </span>
            <button
              onClick={toggleUserFullscreen}
              className="bg-emerald-700 text-white p-1.5 rounded-lg hover:bg-emerald-600 transition-colors"
              title="Fullscreen"
            >
              <FullscreenIcon />
            </button>
          </div>
          <h2 className="text-yellow-400 font-bold text-lg">{item?.name}</h2>
          <p className="text-emerald-300 text-xs">Scheme: {item?.schemeId}</p>
        </div>

        {/* Winner Display with Celebration */}
        {liveDrawConfig.showWinner && liveDrawConfig.winner ? (
          <div className="text-center bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-400 rounded-xl p-6 mb-4 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
            <div className="text-5xl mb-3 animate-bounce">🎉🏆🎉</div>
            <p className="text-emerald-900 font-bold text-xl">🌟 WINNER! 🌟</p>
            <p className="text-emerald-800 text-2xl font-bold mt-2">{liveDrawConfig.winner.name}</p>
            <p className="text-emerald-900 text-lg font-mono">🎫 #{liveDrawConfig.winner.token}</p>
            {liveDrawConfig.winner.city && <p className="text-emerald-800">📍 {liveDrawConfig.winner.city}</p>}
            <div className="mt-3 flex justify-center gap-2 text-2xl animate-bounce">
              <span>🎁</span><span>🥳</span><span>🎊</span><span>💰</span>
            </div>
          </div>
        ) : (
          /* Spinning Display - Larger Window */
          <div className="bg-emerald-950 rounded-xl p-3 mb-4 border-2 border-yellow-500/50">
            <div className="h-80 overflow-hidden relative">
              {/* Gradient overlays */}
              <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-emerald-950 to-transparent z-10 pointer-events-none" />
              <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-emerald-950 to-transparent z-10 pointer-events-none" />
              
              {/* Center indicator line */}
              <div className="absolute top-1/2 left-0 right-0 transform -translate-y-1/2 h-14 border-2 border-yellow-400/50 bg-yellow-500/5 rounded-lg z-5 pointer-events-none" />
              
              {/* Scrolling container */}
              <div 
                className="space-y-2"
                style={{ 
                  transform: `translateY(${scrollOffset}px)`,
                  transition: `transform ${getSpeedMs(animSpeed)}ms linear`
                }}
              >
                {allParticipants.map((participant: FakeParticipant, idx: number) => (
                  <div
                    key={`norm-${participant.id}-${idx}`}
                    className={`h-14 flex items-center justify-between px-4 rounded-lg transition-all duration-150 ${
                      idx === currentIdx
                        ? 'bg-yellow-500 text-emerald-900 scale-105 font-bold shadow-lg shadow-yellow-500/50'
                        : 'bg-emerald-800/50 text-emerald-300'
                    }`}
                  >
                    <span className="font-mono text-sm">#{participant.token}</span>
                    <span className="flex-1 ml-3 truncate font-medium">{participant.name}</span>
                    {participant.city && <span className="text-xs ml-2">({participant.city})</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Countdown Display for User */}
        {liveDrawConfig.isCountingDown && liveDrawConfig.countdown > 0 && (
          <div className="bg-gradient-to-r from-red-600 to-orange-500 rounded-xl p-4 mb-4 text-center">
            <p className="text-white text-xs font-semibold mb-1">⏱️ WINNER SELECTION IN</p>
            <div className="text-5xl font-bold text-white mb-1 font-mono animate-pulse">
              {liveDrawConfig.countdown}
            </div>
            <p className="text-white/80 text-xs">seconds</p>
            <div className="mt-2 w-full bg-white/20 rounded-full h-1.5">
              <div 
                className="bg-white h-1.5 rounded-full transition-all duration-1000"
                style={{ width: `${(liveDrawConfig.countdown / 60) * 100}%` }}
              />
            </div>
          </div>
        )}

        {isAnimating && !liveDrawConfig.showWinner && !liveDrawConfig.isCountingDown && (
          <p className="text-center text-yellow-400 mb-3 animate-pulse font-bold">🎰 Selecting winner... 🎰</p>
        )}

        <div className="flex justify-between items-center text-sm">
          <p className="text-emerald-300">
            Participants: <span className="text-yellow-400 font-bold">{totalParticipants}</span>
          </p>
          <p className="text-emerald-400 text-xs">
            Speed: {animSpeed.toFixed(1)}x
          </p>
        </div>
      </div>
    </div>
  );
}

// Item Detail Screen
function ItemDetailScreen({ itemId, navigateTo }: { itemId: string; navigateTo: (screen: string, itemId?: string) => void }) {
  const { getItem, getTotalParticipantCount, user } = useApp();
  const [currentImage, setCurrentImage] = useState(0);
  const item = getItem(itemId);

  if (!item) {
    return <div className="p-4 text-white">Item not found</div>;
  }

  return (
    <div className="pb-24">
      {/* Image Gallery */}
      <div className="relative">
        <img
          src={item.images[currentImage]}
          alt={item.name}
          className="w-full h-72 object-cover"
        />
        <div className="absolute top-4 left-4 bg-yellow-500 text-emerald-900 px-3 py-1 rounded-full text-sm font-bold">
          {item.schemeId}
        </div>
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
          {item.images.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentImage(idx)}
              className={`w-3 h-3 rounded-full ${idx === currentImage ? 'bg-yellow-500' : 'bg-white/50'}`}
            />
          ))}
        </div>
      </div>

      {/* Details */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-white font-bold text-2xl">{item.name}</h1>
            <p className="text-emerald-300 text-sm">Scheme ID: {item.schemeId}</p>
          </div>
          <div className="bg-emerald-800 px-3 py-2 rounded-xl text-center">
            <p className="text-yellow-400 font-bold text-lg">{getTotalParticipantCount(item.id)}</p>
            <p className="text-emerald-300 text-xs">Participants</p>
          </div>
        </div>

        <div className="bg-emerald-800/50 rounded-xl p-4 mb-4 border border-yellow-500/20">
          <div className="flex justify-between mb-2">
            <span className="text-emerald-300">Original Price:</span>
            <span className="text-emerald-100 line-through">{formatPrice(item.originalPrice)}</span>
          </div>
          <div className="flex justify-between mb-2">
            <span className="text-emerald-300">Participation Fee:</span>
            <span className="text-yellow-400 font-bold text-xl">{formatPrice(item.participationFee)}</span>
          </div>
          {item.drawDate && (
            <div className="flex justify-between">
              <span className="text-emerald-300">Draw Date:</span>
              <span className="text-emerald-100">{new Date(item.drawDate).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        <div className="bg-emerald-800/50 rounded-xl p-4 mb-6 border border-yellow-500/20">
          <h3 className="text-yellow-400 font-bold mb-2">Description</h3>
          <p className="text-emerald-100 text-sm leading-relaxed">{item.description}</p>
        </div>

        {/* Participate Button */}
        <button
          onClick={() => {
            if (user) {
              navigateTo('participate', itemId);
            } else {
              navigateTo('login');
            }
          }}
          className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-emerald-900 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-yellow-500/25 transition-all"
        >
          🎰 Participate Now - {formatPrice(item.participationFee)}
        </button>
      </div>
    </div>
  );
}

// Download Icon
const DownloadIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);

// Participate Screen
function ParticipateScreen({ itemId, navigateTo }: { itemId: string; navigateTo: (screen: string, itemId?: string) => void }) {
  const { getItem, paymentMethods, addParticipation, user } = useApp();
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [screenshot, setScreenshot] = useState<string>('');
  const [submitted, setSubmitted] = useState(false);

  const item = getItem(itemId);
  const activeMethods = paymentMethods.filter(m => m.isActive);
  const selectedPaymentMethod = paymentMethods.find(m => m.id === selectedMethod);

  const handleSubmit = () => {
    if (!user || !item || !selectedMethod || !screenshot) return;

    addParticipation({
      userId: user.id,
      userName: user.name,
      userPhone: user.phone,
      itemId: item.id,
      itemName: item.name,
      paymentMethodId: selectedMethod,
      paymentScreenshot: screenshot
    });

    setSubmitted(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownloadQR = async () => {
    if (!selectedPaymentMethod?.qrCodeImage) return;
    
    try {
      const response = await fetch(selectedPaymentMethod.qrCodeImage);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedPaymentMethod.name}-QR-Code.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch {
      // Fallback: open in new tab
      window.open(selectedPaymentMethod.qrCodeImage, '_blank');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  if (submitted) {
    return (
      <div className="p-4 text-center">
        <div className="bg-emerald-800/50 rounded-2xl p-8 border border-yellow-500/20">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-yellow-400 font-bold text-xl mb-2">Payment Submitted!</h2>
          <p className="text-emerald-300 mb-6">
            Your participation is pending approval. You will receive your lucky draw token once payment is verified.
          </p>
          <button
            onClick={() => navigateTo('home')}
            className="bg-yellow-500 text-emerald-900 px-6 py-3 rounded-full font-bold"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!item) return null;

  return (
    <div className="p-4 pb-24">
      <h2 className="text-yellow-400 font-bold text-xl mb-4">💳 Complete Payment</h2>

      {/* Item Summary */}
      <div className="bg-emerald-800/50 rounded-xl p-4 mb-6 border border-yellow-500/20">
        <div className="flex items-center gap-4">
          <img src={item.images[0]} alt={item.name} className="w-20 h-20 rounded-lg object-cover" />
          <div>
            <p className="text-white font-bold">{item.name}</p>
            <p className="text-yellow-400 font-bold text-lg">{formatPrice(item.participationFee)}</p>
            <p className="text-emerald-300 text-xs">Scheme: {item.schemeId}</p>
          </div>
        </div>
      </div>

      {/* Payment Methods */}
      <h3 className="text-white font-semibold mb-3">Select Payment Method</h3>
      <div className="space-y-3 mb-6">
        {activeMethods.map(method => (
          <div
            key={method.id}
            onClick={() => setSelectedMethod(method.id)}
            className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
              selectedMethod === method.id
                ? 'border-yellow-500 bg-emerald-800'
                : 'border-emerald-700 bg-emerald-800/50'
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-white font-bold">{method.name}</p>
                <p className="text-emerald-300 text-sm">Account: {method.accountNumber}</p>
                <p className="text-emerald-300 text-sm">Title: {method.accountTitle}</p>
              </div>
              {selectedMethod === method.id && (
                <span className="bg-yellow-500 text-emerald-900 px-2 py-1 rounded-full text-xs font-bold">
                  Selected
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Payment Details for Selected Method */}
      {selectedPaymentMethod && (
        <div className="bg-emerald-800/50 rounded-xl p-4 mb-6 border border-yellow-500/20">
          <h3 className="text-yellow-400 font-bold mb-4 text-center">
            💳 Pay via {selectedPaymentMethod.name}
          </h3>

          {/* QR Code Section */}
          {selectedPaymentMethod.qrCodeImage && (
            <div className="bg-white rounded-xl p-4 mb-4">
              <p className="text-gray-800 font-semibold text-center mb-3 text-sm">
                📱 Scan QR Code to Pay
              </p>
              <div className="flex justify-center mb-3">
                <img 
                  src={selectedPaymentMethod.qrCodeImage} 
                  alt="Payment QR Code" 
                  className="w-48 h-48 object-contain"
                />
              </div>
              <button
                onClick={handleDownloadQR}
                className="w-full bg-emerald-600 text-white py-2 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors"
              >
                <DownloadIcon />
                Download QR Code
              </button>
            </div>
          )}

          {/* Till ID Section */}
          {selectedPaymentMethod.tillId && (
            <div className="bg-emerald-900 rounded-xl p-4 mb-4">
              <p className="text-emerald-300 text-sm text-center mb-2">
                🏪 Or Pay via Till ID / Shop ID
              </p>
              <div className="flex items-center justify-center gap-3">
                <span className="text-yellow-400 font-bold text-2xl tracking-wider">
                  {selectedPaymentMethod.tillId}
                </span>
                <button
                  onClick={() => copyToClipboard(selectedPaymentMethod.tillId || '')}
                  className="bg-yellow-500 text-emerald-900 px-3 py-1 rounded-lg text-sm font-semibold"
                >
                  Copy
                </button>
              </div>
            </div>
          )}

          {/* Account Details */}
          <div className="bg-emerald-900 rounded-xl p-4 mb-4">
            <p className="text-emerald-300 text-sm text-center mb-2">
              📞 Or Send to Account Number
            </p>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-emerald-400 text-sm">Account:</span>
                <div className="flex items-center gap-2">
                  <span className="text-white font-semibold">{selectedPaymentMethod.accountNumber}</span>
                  <button
                    onClick={() => copyToClipboard(selectedPaymentMethod.accountNumber)}
                    className="bg-emerald-700 text-emerald-200 px-2 py-0.5 rounded text-xs"
                  >
                    Copy
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-emerald-400 text-sm">Title:</span>
                <span className="text-white font-semibold">{selectedPaymentMethod.accountTitle}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-emerald-400 text-sm">Amount:</span>
                <span className="text-yellow-400 font-bold text-lg">{formatPrice(item.participationFee)}</span>
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-emerald-900/50 rounded-xl p-4">
            <p className="text-yellow-400 text-sm font-semibold mb-2">📋 Instructions:</p>
            <p className="text-emerald-200 text-sm whitespace-pre-line leading-relaxed">
              {selectedPaymentMethod.instructions}
            </p>
          </div>
        </div>
      )}

      {/* Screenshot Upload */}
      {selectedMethod && (
        <div className="mb-6">
          <h3 className="text-white font-semibold mb-3">📷 Upload Payment Screenshot</h3>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            id="screenshot-upload"
          />
          <label
            htmlFor="screenshot-upload"
            className="block w-full p-8 border-2 border-dashed border-emerald-600 rounded-xl text-center cursor-pointer hover:border-yellow-500 transition-colors"
          >
            {screenshot ? (
              <div>
                <img src={screenshot} alt="Screenshot" className="max-h-48 mx-auto rounded-lg" />
                <p className="text-emerald-300 text-sm mt-2">Tap to change screenshot</p>
              </div>
            ) : (
              <div>
                <div className="text-4xl mb-2">📷</div>
                <p className="text-emerald-300">Tap to upload payment screenshot</p>
                <p className="text-emerald-400 text-sm mt-1">PNG, JPG up to 5MB</p>
              </div>
            )}
          </label>
        </div>
      )}

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={!selectedMethod || !screenshot}
        className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
          selectedMethod && screenshot
            ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-emerald-900'
            : 'bg-emerald-700 text-emerald-400 cursor-not-allowed'
        }`}
      >
        {selectedMethod && screenshot ? '✅ Submit Payment' : 'Select method & upload screenshot'}
      </button>
    </div>
  );
}

// Profile Screen
function ProfileScreen({ navigateTo }: { navigateTo: (screen: string) => void }) {
  const { user, logout, getUserParticipations } = useApp();

  if (!user) {
    navigateTo('login');
    return null;
  }

  const myParticipations = getUserParticipations(user.id);

  const handleLogout = () => {
    logout();
    navigateTo('home');
  };

  return (
    <div className="p-4">
      {/* Profile Header */}
      <div className="bg-emerald-800/50 rounded-2xl p-6 mb-6 border border-yellow-500/20 text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl text-emerald-900 font-bold">
          {user.name.charAt(0)}
        </div>
        <h2 className="text-white font-bold text-xl">{user.name}</h2>
        <p className="text-emerald-300">{user.email}</p>
        <p className="text-emerald-300">{user.phone}</p>
        
        {user.isAdmin && (
          <button
            onClick={() => navigateTo('admin-dashboard')}
            className="mt-4 bg-yellow-500 text-emerald-900 px-6 py-2 rounded-full font-bold"
          >
            Admin Panel →
          </button>
        )}
      </div>

      {/* Participation History */}
      <h3 className="text-yellow-400 font-bold text-lg mb-4">📋 My Participations</h3>
      
      {myParticipations.length === 0 ? (
        <div className="bg-emerald-800/50 rounded-xl p-6 text-center border border-yellow-500/20">
          <p className="text-emerald-300">No participations yet.</p>
          <button
            onClick={() => navigateTo('home')}
            className="mt-4 bg-yellow-500 text-emerald-900 px-4 py-2 rounded-full font-semibold text-sm"
          >
            Browse Lucky Draws
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {myParticipations.map(p => (
            <div key={p.id} className="bg-emerald-800/50 rounded-xl p-4 border border-yellow-500/20">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-white font-bold">{p.itemName}</p>
                  <p className="text-emerald-300 text-xs">{new Date(p.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  p.status === 'approved' ? 'bg-green-500 text-white' :
                  p.status === 'rejected' ? 'bg-red-500 text-white' :
                  'bg-yellow-500 text-emerald-900'
                }`}>
                  {p.status.toUpperCase()}
                </span>
              </div>
              {p.status === 'approved' && p.token && (
                <div className="bg-emerald-900 rounded-lg p-3 mt-2">
                  <p className="text-emerald-300 text-sm">Your Lucky Token:</p>
                  <p className="text-yellow-400 font-bold text-2xl">#{p.token}</p>
                </div>
              )}
              {p.status === 'rejected' && (
                <p className="text-red-400 text-sm mt-2">Payment was rejected. Please contact support.</p>
              )}
              {p.status === 'pending' && (
                <p className="text-yellow-400 text-sm mt-2">Awaiting payment verification...</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="w-full mt-6 bg-red-500/20 text-red-400 py-3 rounded-xl font-semibold border border-red-500/30"
      >
        Logout
      </button>
    </div>
  );
}

// Eye Icons for Password Toggle
const EyeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const EyeOffIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
  </svg>
);

// Login Screen
function LoginScreen({ navigateTo }: { navigateTo: (screen: string) => void }) {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    const success = await login(email, password);
    setLoading(false);
    if (success) {
      navigateTo('home');
    } else {
      setError('Invalid email or password');
    }
  };

  return (
    <div className="p-4">
      <div className="bg-emerald-800/50 rounded-2xl p-6 border border-yellow-500/20">
        <div className="text-center mb-6">
          <div className="text-5xl mb-4">🎰</div>
          <h2 className="text-yellow-400 font-bold text-xl">Welcome Back!</h2>
          <p className="text-emerald-300 text-sm">Login to participate in lucky draws</p>
        </div>

        {error && (
          <div className="bg-red-500/20 text-red-400 p-3 rounded-lg mb-4 text-center">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-4 py-3 text-white placeholder-emerald-400 focus:border-yellow-500 outline-none"
          />
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-4 py-3 pr-12 text-white placeholder-emerald-400 focus:border-yellow-500 outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-emerald-400 hover:text-yellow-400 transition-colors"
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-emerald-900 py-3 rounded-xl font-bold disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </div>

        <p className="text-center text-emerald-300 mt-6">
          Don't have an account?{' '}
          <button onClick={() => navigateTo('register')} className="text-yellow-400 font-semibold">
            Register
          </button>
        </p>

        
      </div>
    </div>
  );
}

// Register Screen
function RegisterScreen({ navigateTo }: { navigateTo: (screen: string) => void }) {
  const { register } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !phone || !password) {
      setError('All fields are required');
      return;
    }
    setLoading(true);
    setError('');
    const success = await register(name, email, phone, password);
    setLoading(false);
    if (success) {
      navigateTo('home');
    } else {
      setError('Email already exists');
    }
  };

  return (
    <div className="p-4">
      <div className="bg-emerald-800/50 rounded-2xl p-6 border border-yellow-500/20">
        <div className="text-center mb-6">
          <div className="text-5xl mb-4">🎰</div>
          <h2 className="text-yellow-400 font-bold text-xl">Create Account</h2>
          <p className="text-emerald-300 text-sm">Join Luck Bazar Pakistan today!</p>
        </div>

        {error && (
          <div className="bg-red-500/20 text-red-400 p-3 rounded-lg mb-4 text-center">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-4 py-3 text-white placeholder-emerald-400 focus:border-yellow-500 outline-none"
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-4 py-3 text-white placeholder-emerald-400 focus:border-yellow-500 outline-none"
          />
          <input
            type="tel"
            placeholder="Phone (03XX-XXXXXXX)"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-4 py-3 text-white placeholder-emerald-400 focus:border-yellow-500 outline-none"
          />
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-4 py-3 pr-12 text-white placeholder-emerald-400 focus:border-yellow-500 outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-emerald-400 hover:text-yellow-400 transition-colors"
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
          <button
            onClick={handleRegister}
            disabled={loading}
            className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-emerald-900 py-3 rounded-xl font-bold disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </div>

        <p className="text-center text-emerald-300 mt-6">
          Already have an account?{' '}
          <button onClick={() => navigateTo('login')} className="text-yellow-400 font-semibold">
            Login
          </button>
        </p>
      </div>
    </div>
  );
}

// ============ ADMIN PANEL ============

function AdminPanel({ currentScreen, navigateTo }: { currentScreen: string; navigateTo: (screen: string) => void }) {
  const { logout } = useApp();

  const handleLogout = () => {
    logout();
    navigateTo('home');
  };

  return (
    <div className="min-h-screen bg-gray-900 overflow-x-hidden">
      {/* Admin Header */}
      <header className="bg-gray-800 p-3 border-b border-yellow-500/30">
        <div className="flex justify-between items-center max-w-full">
          <div className="min-w-0 flex-shrink">
            <h1 className="text-yellow-400 font-bold text-base truncate">Admin Panel</h1>
            <p className="text-gray-400 text-xs truncate">Luck Bazar Pakistan</p>
          </div>
          <div className="flex gap-1 flex-shrink-0">
            <button
              onClick={() => navigateTo('home')}
              className="bg-emerald-600 text-white px-2 py-1 rounded text-xs"
            >
              App
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-2 py-1 rounded text-xs"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Admin Navigation */}
      <nav className="bg-gray-800 border-b border-gray-700 overflow-x-auto scrollbar-hide">
        <div className="flex min-w-max">
          {[
            { id: 'admin-dashboard', label: '📊 Stats' },
            { id: 'admin-items', label: '📦 Items' },
            { id: 'admin-slider', label: '🖼️ Slider' },
            { id: 'admin-real-users', label: '👤 Real' },
            { id: 'admin-collection', label: '💰 $$$' },
            { id: 'admin-payments', label: '💳 Pay' },
            { id: 'admin-methods', label: '🏦 Methods' },
            { id: 'admin-live', label: '🔴 Live' },
            { id: 'admin-fake-users', label: '👥 Fake' },
            { id: 'admin-fake-reviews', label: '⭐ Reviews' },
            { id: 'admin-fake-winners', label: '🏆 Winners' },
            { id: 'admin-settings', label: '⚙️ Settings' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => navigateTo(tab.id)}
              className={`px-3 py-2 text-xs whitespace-nowrap ${
                currentScreen === tab.id
                  ? 'text-yellow-400 border-b-2 border-yellow-400 bg-gray-700'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Admin Content */}
      <main className="p-3 max-w-full overflow-x-hidden">
        <div className="max-w-4xl mx-auto">
          {currentScreen === 'admin-dashboard' && <AdminDashboard />}
          {currentScreen === 'admin-items' && <AdminItems />}
          {currentScreen === 'admin-slider' && <AdminSliderImages />}
          {currentScreen === 'admin-real-users' && <AdminRealUsers />}
          {currentScreen === 'admin-collection' && <AdminCollection />}
          {currentScreen === 'admin-payments' && <AdminPayments />}
          {currentScreen === 'admin-methods' && <AdminPaymentMethods />}
          {currentScreen === 'admin-live' && <AdminLiveDraw />}
          {currentScreen === 'admin-fake-users' && <AdminFakeUsers />}
          {currentScreen === 'admin-fake-reviews' && <AdminFakeReviews />}
          {currentScreen === 'admin-fake-winners' && <AdminFakeWinners />}
          {currentScreen === 'admin-settings' && <AdminSettings />}
        </div>
      </main>
    </div>
  );
}

// Admin Dashboard
function AdminDashboard() {
  const { items, participations, paymentMethods, fakeUsers, fakeReviews, fakeWinners } = useApp();

  const stats = [
    { label: 'Total Items', value: items.length, color: 'bg-blue-500', icon: '📦' },
    { label: 'Active Items', value: items.filter(i => i.isActive).length, color: 'bg-green-500', icon: '✅' },
    { label: 'Participations', value: participations.length, color: 'bg-purple-500', icon: '🎫' },
    { label: 'Pending', value: participations.filter(p => p.status === 'pending').length, color: 'bg-yellow-500', icon: '⏳' },
    { label: 'Approved', value: participations.filter(p => p.status === 'approved').length, color: 'bg-emerald-500', icon: '✓' },
    { label: 'Methods', value: paymentMethods.length, color: 'bg-indigo-500', icon: '💳' },
    { label: 'Fake Users', value: fakeUsers.length, color: 'bg-pink-500', icon: '👥' },
    { label: 'Reviews', value: fakeReviews.length, color: 'bg-orange-500', icon: '⭐' },
    { label: 'Winners', value: fakeWinners.length, color: 'bg-red-500', icon: '🏆' },
  ];

  return (
    <div className="w-full max-w-full overflow-hidden">
      <h2 className="text-white text-lg font-bold mb-4">📊 Dashboard Overview</h2>
      <div className="grid grid-cols-3 gap-2">
        {stats.map(stat => (
          <div key={stat.label} className={`${stat.color} rounded-xl p-3`}>
            <p className="text-white/90 text-xs truncate">{stat.icon} {stat.label}</p>
            <p className="text-white text-xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Product Image Gallery Data
const productGallery = [
  // VIVO Phones
  {
    category: 'Vivo',
    products: [
      { name: 'Vivo V30 Pro 5G', specs: '12GB RAM, 256GB, 50MP Camera', price: 125000, image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400', description: 'Vivo V30 Pro 5G with ZEISS Portrait Camera, 6.78" AMOLED Display, 120Hz refresh rate, 5000mAh battery with 80W FlashCharge.' },
      { name: 'Vivo Y100 5G', specs: '8GB RAM, 128GB, 64MP Camera', price: 45000, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400', description: 'Vivo Y100 5G with stunning design, 6.67" FHD+ Display, 5000mAh battery, 44W Flash Charge support.' },
      { name: 'Vivo X90 Pro', specs: '12GB RAM, 256GB, ZEISS Camera', price: 180000, image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=400', description: 'Vivo X90 Pro flagship with ZEISS co-engineered camera system, Dimensity 9200, 6.78" 2K E6 AMOLED display.' },
      { name: 'Vivo V29e 5G', specs: '8GB RAM, 256GB, 64MP OIS', price: 65000, image: 'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400', description: 'Vivo V29e with Aura Light Portrait, 6.67" 3D Curved Display, 44W FlashCharge, Slim & Premium Design.' },
    ]
  },
  // OPPO Phones
  {
    category: 'Oppo',
    products: [
      { name: 'OPPO Reno 11 Pro 5G', specs: '12GB RAM, 256GB, 50MP', price: 110000, image: 'https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400', description: 'OPPO Reno 11 Pro with Dimensity 8200, 6.7" AMOLED curved display, 80W SUPERVOOC charging.' },
      { name: 'OPPO Find X6 Pro', specs: '16GB RAM, 512GB, Hasselblad', price: 220000, image: 'https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=400', description: 'OPPO Find X6 Pro flagship with Hasselblad Camera, Snapdragon 8 Gen 2, 6.82" 2K LTPO3 AMOLED.' },
      { name: 'OPPO A98 5G', specs: '8GB RAM, 256GB, 64MP', price: 55000, image: 'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=400', description: 'OPPO A98 5G with 67W SUPERVOOC, 6.72" FHD+ 120Hz display, 5000mAh battery.' },
      { name: 'OPPO F25 Pro', specs: '8GB RAM, 128GB, 64MP OIS', price: 48000, image: 'https://images.unsplash.com/photo-1580910051074-3eb694886f7b?w=400', description: 'OPPO F25 Pro with IP65 rating, 6.7" 120Hz AMOLED, 67W SUPERVOOC fast charging.' },
    ]
  },
  // Infinix Phones
  {
    category: 'Infinix',
    products: [
      { name: 'Infinix Zero 30 5G', specs: '12GB RAM, 256GB, 108MP', price: 65000, image: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=400', description: 'Infinix Zero 30 5G with 4K Vlogging front camera, 6.78" 3D curved AMOLED, 68W fast charging.' },
      { name: 'Infinix GT 20 Pro', specs: '8GB RAM, 256GB, Gaming', price: 75000, image: 'https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=400', description: 'Infinix GT 20 Pro Gaming phone with Dimensity 8200, RGB Cyberpunk design, 6.78" 144Hz display.' },
      { name: 'Infinix Note 40 Pro', specs: '8GB RAM, 256GB, 108MP', price: 55000, image: 'https://images.unsplash.com/photo-1567581935884-3349723552ca?w=400', description: 'Infinix Note 40 Pro with wireless MagCharge, 6.78" 3D curved AMOLED, 100W All-Round FastCharge.' },
      { name: 'Infinix Hot 40 Pro', specs: '8GB RAM, 256GB, 108MP', price: 38000, image: 'https://images.unsplash.com/photo-1520923642038-b4259acecbd7?w=400', description: 'Infinix Hot 40 Pro with 108MP camera, 6.78" FHD+ 120Hz display, JBL sound system.' },
    ]
  },
  // Samsung Phones
  {
    category: 'Samsung',
    products: [
      { name: 'Samsung Galaxy S24 Ultra', specs: '12GB RAM, 512GB, 200MP', price: 420000, image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400', description: 'Samsung Galaxy S24 Ultra with Galaxy AI, Snapdragon 8 Gen 3, 6.8" QHD+ Dynamic AMOLED, S Pen included.' },
      { name: 'Samsung Galaxy Z Fold 5', specs: '12GB RAM, 512GB, Foldable', price: 480000, image: 'https://images.unsplash.com/photo-1628744448840-55bdb2497bd4?w=400', description: 'Samsung Galaxy Z Fold 5 foldable with Flex Mode, 7.6" Dynamic AMOLED 2X, IPX8 water resistance.' },
      { name: 'Samsung Galaxy A55 5G', specs: '8GB RAM, 256GB, 50MP OIS', price: 85000, image: 'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=400', description: 'Samsung Galaxy A55 5G with Exynos 1480, 6.6" Super AMOLED 120Hz, IP67 rating.' },
      { name: 'Samsung Galaxy M55 5G', specs: '8GB RAM, 128GB, 50MP', price: 55000, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400', description: 'Samsung Galaxy M55 5G with Snapdragon 7 Gen 1, 6.7" Super AMOLED+ 120Hz, 5000mAh.' },
    ]
  },
  // HP Laptops
  {
    category: 'HP Laptops',
    products: [
      { name: 'HP Pavilion 15', specs: 'i7 13th Gen, 16GB, 512GB SSD', price: 195000, image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400', description: 'HP Pavilion 15 with Intel Core i7-1355U, 15.6" FHD IPS, Intel Iris Xe Graphics, Windows 11.' },
      { name: 'HP Spectre x360', specs: 'i7 13th Gen, 16GB, 1TB SSD', price: 350000, image: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=400', description: 'HP Spectre x360 2-in-1 with OLED touchscreen, Intel Evo, 13.5" 3K2K display, premium design.' },
      { name: 'HP Victus Gaming', specs: 'i7 13th Gen, RTX 4060, 16GB', price: 280000, image: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400', description: 'HP Victus 16 Gaming Laptop with NVIDIA RTX 4060, 16.1" FHD 144Hz, RGB keyboard.' },
      { name: 'HP EliteBook 840 G9', specs: 'i5 12th Gen, 16GB, 512GB', price: 220000, image: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=400', description: 'HP EliteBook 840 G9 business laptop with 14" FHD, Intel vPro, Sure View privacy screen.' },
    ]
  },
  // Dell Laptops
  {
    category: 'Dell Laptops',
    products: [
      { name: 'Dell XPS 15', specs: 'i7 13th Gen, 32GB, 1TB SSD', price: 380000, image: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400', description: 'Dell XPS 15 with 15.6" 3.5K OLED, NVIDIA RTX 4060, InfinityEdge display, premium aluminum.' },
      { name: 'Dell Inspiron 16', specs: 'i7 13th Gen, 16GB, 512GB', price: 175000, image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400', description: 'Dell Inspiron 16 with 16" FHD+ display, ComfortView Plus, long battery life, thin design.' },
      { name: 'Dell Alienware m16', specs: 'i9 13th Gen, RTX 4080, 32GB', price: 550000, image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400', description: 'Dell Alienware m16 R1 Gaming with 16" QHD+ 240Hz, NVIDIA RTX 4080, Cryo-tech cooling.' },
      { name: 'Dell Latitude 7440', specs: 'i7 13th Gen, 16GB, 512GB', price: 250000, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400', description: 'Dell Latitude 7440 business ultrabook with 14" FHD, Intel vPro, SafeShutter camera.' },
    ]
  },
  // Samsung Laptops
  {
    category: 'Samsung Laptops',
    products: [
      { name: 'Samsung Galaxy Book 4 Pro', specs: 'i7 Ultra, 16GB, 512GB', price: 320000, image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400', description: 'Samsung Galaxy Book 4 Pro with 16" 3K AMOLED, Intel Core Ultra 7, Galaxy AI features.' },
      { name: 'Samsung Galaxy Book 4 360', specs: 'i7 Ultra, 16GB, 512GB', price: 290000, image: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=400', description: 'Samsung Galaxy Book 4 360 2-in-1 with 15.6" FHD AMOLED, S Pen included, 360° hinge.' },
      { name: 'Samsung Galaxy Book Go', specs: 'Snapdragon 7c, 8GB, 128GB', price: 85000, image: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=400', description: 'Samsung Galaxy Book Go with LTE connectivity, 14" FHD, all-day battery, lightweight.' },
    ]
  },
  // Apple Laptops
  {
    category: 'Apple MacBooks',
    products: [
      { name: 'MacBook Air M3', specs: 'M3 Chip, 8GB, 256GB SSD', price: 350000, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400', description: 'Apple MacBook Air with M3 chip, 13.6" Liquid Retina, 18-hour battery, MagSafe charging.' },
      { name: 'MacBook Pro 14" M3 Pro', specs: 'M3 Pro, 18GB, 512GB SSD', price: 550000, image: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=400', description: 'Apple MacBook Pro 14" with M3 Pro chip, Liquid Retina XDR display, up to 22 hours battery.' },
      { name: 'MacBook Pro 16" M3 Max', specs: 'M3 Max, 36GB, 1TB SSD', price: 850000, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400', description: 'Apple MacBook Pro 16" with M3 Max chip, Liquid Retina XDR, 40-core GPU, studio-quality mics.' },
    ]
  },
  // Apple Watches
  {
    category: 'Apple Watches',
    products: [
      { name: 'Apple Watch Series 9', specs: '45mm, GPS, Always-On', price: 130000, image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400', description: 'Apple Watch Series 9 with S9 SiP, Double Tap gesture, Always-On Retina display, Carbon Neutral.' },
      { name: 'Apple Watch Ultra 2', specs: '49mm, Titanium, GPS+Cellular', price: 250000, image: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=400', description: 'Apple Watch Ultra 2 with titanium case, 36-hour battery, 3000 nits display, precision GPS.' },
      { name: 'Apple Watch SE (2nd Gen)', specs: '44mm, GPS, Swim Proof', price: 75000, image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=400', description: 'Apple Watch SE with S8 chip, crash detection, swim proof, fitness tracking, Family Setup.' },
    ]
  },
  // iPhones
  {
    category: 'Apple iPhones',
    products: [
      { name: 'iPhone 15 Pro Max', specs: '256GB, A17 Pro, Titanium', price: 520000, image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400', description: 'iPhone 15 Pro Max with A17 Pro chip, titanium design, 48MP camera, Action Button, USB-C.' },
      { name: 'iPhone 15 Pro', specs: '128GB, A17 Pro, Titanium', price: 420000, image: 'https://images.unsplash.com/photo-1678652197831-2d180705cd2c?w=400', description: 'iPhone 15 Pro with titanium design, A17 Pro chip, 48MP main camera, ProMotion display.' },
      { name: 'iPhone 15', specs: '128GB, A16 Bionic, Dynamic Island', price: 310000, image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400', description: 'iPhone 15 with A16 Bionic, Dynamic Island, 48MP camera, USB-C, Ceramic Shield.' },
      { name: 'iPhone 14', specs: '128GB, A15 Bionic', price: 250000, image: 'https://images.unsplash.com/photo-1591337676887-a217a6970a8a?w=400', description: 'iPhone 14 with A15 Bionic chip, 12MP dual camera, Super Retina XDR display.' },
    ]
  }
];

// Admin Items
function AdminItems() {
  const { items, addItem, updateItem, deleteItem, generateAutoFakeUsers } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [form, setForm] = useState({
    name: '',
    description: '',
    images: [''],
    originalPrice: 0,
    participationFee: 0,
    isActive: true,
    drawDate: '',
    fakeParticipantCount: 0,
    isFakeScheme: false,
    autoGenerateCount: 20
  });

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUrl(type);
    setTimeout(() => setCopiedUrl(''), 2000);
  };

  const useProduct = (product: typeof productGallery[0]['products'][0]) => {
    setForm({
      ...form,
      name: product.name,
      description: product.description,
      images: [product.image],
      originalPrice: product.price,
      participationFee: Math.round(product.price * 0.01), // 1% of price as fee
      isFakeScheme: false,
      autoGenerateCount: 20
    });
    setShowGallery(false);
    setShowForm(true);
  };

  const resetForm = () => {
    setForm({
      name: '',
      description: '',
      images: [''],
      originalPrice: 0,
      participationFee: 0,
      isActive: true,
      drawDate: '',
      fakeParticipantCount: 0,
      isFakeScheme: false,
      autoGenerateCount: 20
    });
    setEditingId(null);
    setShowForm(false);
    setIsGenerating(false);
    setGenerationProgress(0);
  };

  const handleSubmit = async () => {
    if (editingId) {
      await updateItem(editingId, form);
      resetForm();
    } else {
      // Create the item first
      await addItem(form);
      
      // If it's a fake scheme, auto-generate users after item is created
      if (form.isFakeScheme && form.autoGenerateCount > 0) {
        setIsGenerating(true);
        setGenerationProgress(0);
        
        // Find the newly created item (last one with matching name)
        // We need a small delay to ensure item is added
        setTimeout(async () => {
          const newItem = items.find(i => i.name === form.name);
          if (newItem) {
            // Generate users in batches
            const batchSize = 5;
            const totalBatches = Math.ceil(form.autoGenerateCount / batchSize);
            
            for (let batch = 0; batch < totalBatches; batch++) {
              await generateAutoFakeUsers(newItem.id, Math.min(batchSize, form.autoGenerateCount - (batch * batchSize)));
              setGenerationProgress(Math.round(((batch + 1) / totalBatches) * 100));
            }
          }
          resetForm();
        }, 500);
      } else {
        resetForm();
      }
    }
  };

  const handleEdit = (item: typeof items[0]) => {
    setForm({
      name: item.name,
      description: item.description,
      images: item.images,
      originalPrice: item.originalPrice,
      participationFee: item.participationFee,
      isActive: item.isActive,
      drawDate: item.drawDate || '',
      fakeParticipantCount: item.fakeParticipantCount || 0,
      isFakeScheme: item.isFakeScheme || false,
      autoGenerateCount: item.autoGenerateCount || 20
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    await deleteItem(id);
  };

  return (
    <div className="w-full max-w-full overflow-hidden">
      <div className="flex justify-between items-center mb-4 gap-2">
        <h2 className="text-white text-lg font-bold truncate">Manage Items</h2>
        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={() => { setShowGallery(!showGallery); setShowForm(false); }}
            className={`px-3 py-1.5 rounded-lg font-semibold text-sm whitespace-nowrap ${showGallery ? 'bg-emerald-500 text-white' : 'bg-emerald-600 text-white'}`}
          >
            📱 Gallery
          </button>
          <button
            onClick={() => { setShowForm(true); setShowGallery(false); }}
            className="bg-yellow-500 text-gray-900 px-3 py-1.5 rounded-lg font-semibold text-sm whitespace-nowrap"
          >
            + Add
          </button>
        </div>
      </div>

      {/* Product Image Gallery */}
      {showGallery && (
        <div className="bg-gray-800 rounded-xl p-4 mb-4 border border-yellow-500/50 w-full overflow-hidden">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-yellow-400 font-bold text-sm">📱 Product Image Gallery</h3>
            <button
              onClick={() => setShowGallery(false)}
              className="text-gray-400 hover:text-white text-xl"
            >
              ✕
            </button>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-1 mb-4">
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-2 py-1 rounded text-xs ${!selectedCategory ? 'bg-yellow-500 text-gray-900' : 'bg-gray-700 text-gray-300'}`}
            >
              All
            </button>
            {productGallery.map(cat => (
              <button
                key={cat.category}
                onClick={() => setSelectedCategory(cat.category)}
                className={`px-2 py-1 rounded text-xs ${selectedCategory === cat.category ? 'bg-yellow-500 text-gray-900' : 'bg-gray-700 text-gray-300'}`}
              >
                {cat.category}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          <div className="max-h-96 overflow-y-auto space-y-4">
            {productGallery
              .filter(cat => !selectedCategory || cat.category === selectedCategory)
              .map(cat => (
                <div key={cat.category}>
                  <h4 className="text-emerald-400 font-semibold text-xs mb-2 sticky top-0 bg-gray-800 py-1">
                    {cat.category}
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {cat.products.map((product, idx) => (
                      <div
                        key={`${cat.category}-${idx}`}
                        className="bg-gray-700 rounded-lg p-2 border border-gray-600 hover:border-yellow-500 transition-all"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-20 object-cover rounded mb-2"
                        />
                        <p className="text-white text-xs font-semibold truncate">{product.name}</p>
                        <p className="text-gray-400 text-xs truncate">{product.specs}</p>
                        <p className="text-yellow-400 text-xs font-bold">Rs. {product.price.toLocaleString()}</p>
                        
                        <div className="flex gap-1 mt-2">
                          <button
                            onClick={() => useProduct(product)}
                            className="flex-1 bg-yellow-500 text-gray-900 px-2 py-1 rounded text-xs font-semibold"
                          >
                            Use Item
                          </button>
                          <button
                            onClick={() => copyToClipboard(product.image, `${cat.category}-${idx}`)}
                            className={`px-2 py-1 rounded text-xs ${copiedUrl === `${cat.category}-${idx}` ? 'bg-green-500 text-white' : 'bg-gray-600 text-gray-300'}`}
                          >
                            {copiedUrl === `${cat.category}-${idx}` ? '✓' : '📋'}
                          </button>
                        </div>

                        {/* Copy individual fields */}
                        <div className="mt-2 space-y-1">
                          <button
                            onClick={() => copyToClipboard(product.image, `img-${cat.category}-${idx}`)}
                            className="w-full text-left text-xs text-gray-400 hover:text-yellow-400 truncate"
                          >
                            {copiedUrl === `img-${cat.category}-${idx}` ? '✓ URL Copied!' : '📷 Copy Image URL'}
                          </button>
                          <button
                            onClick={() => copyToClipboard(product.description, `desc-${cat.category}-${idx}`)}
                            className="w-full text-left text-xs text-gray-400 hover:text-yellow-400 truncate"
                          >
                            {copiedUrl === `desc-${cat.category}-${idx}` ? '✓ Copied!' : '📝 Copy Description'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {showForm && (
        <div className="bg-gray-800 rounded-xl p-4 mb-4 border border-gray-700 w-full overflow-hidden">
          <h3 className="text-white font-bold mb-3 text-sm">
            {editingId ? 'Edit Item' : 'New Item'}
          </h3>
          <div className="space-y-3">
            <div>
              <label className="text-gray-400 text-xs block mb-1">Item Name</label>
              <input
                type="text"
                placeholder="Enter item name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="bg-gray-700 text-white rounded-lg px-3 py-2 outline-none w-full text-sm"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs block mb-1">Description</label>
              <textarea
                placeholder="Item description"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                className="bg-gray-700 text-white rounded-lg px-3 py-2 outline-none w-full text-sm resize-none"
                rows={3}
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs block mb-1">Item Images</label>
              
              {/* Image Upload Option */}
              <div className="mb-2">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={async (e) => {
                    const files = e.target.files;
                    if (!files) return;
                    
                    const newImages: string[] = [...form.images.filter(img => img.trim())];
                    
                    for (const file of Array.from(files)) {
                      if (isValidImageType(file) && isValidFileSize(file, 5)) {
                        try {
                          const compressed = await compressItemImage(file);
                          newImages.push(compressed);
                        } catch (error) {
                          console.error('Error compressing image:', error);
                        }
                      }
                    }
                    
                    setForm({ ...form, images: newImages });
                  }}
                  className="hidden"
                  id="item-images-upload"
                />
                <label
                  htmlFor="item-images-upload"
                  className="block w-full p-3 border-2 border-dashed border-gray-600 rounded-lg text-center cursor-pointer hover:border-yellow-500 transition-colors"
                >
                  <span className="text-gray-400 text-xs">📷 Click to upload images (auto-compressed)</span>
                  <p className="text-gray-500 text-xs mt-1">PNG, JPG (max 5MB each)</p>
                </label>
              </div>

              {/* Uploaded Images Preview */}
              {form.images.some(img => img.startsWith('data:')) && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {form.images.filter(img => img.startsWith('data:')).map((img, idx) => (
                    <div key={`uploaded-${idx}`} className="relative">
                      <img src={img} alt={`Uploaded ${idx + 1}`} className="w-16 h-16 object-cover rounded-lg border border-gray-600" />
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, images: form.images.filter((_, i) => form.images.indexOf(img) !== i) })}
                        className="absolute -top-1 -right-1 bg-red-500 text-white w-5 h-5 rounded-full text-xs flex items-center justify-center"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* URL Input */}
              <p className="text-gray-500 text-xs mb-1">Or enter image URLs (one per line):</p>
              <textarea
                placeholder="https://example.com/image.jpg"
                value={form.images.filter(img => !img.startsWith('data:')).join('\n')}
                onChange={e => {
                  const uploadedImages = form.images.filter(img => img.startsWith('data:'));
                  const urlImages = e.target.value.split('\n').filter(Boolean);
                  setForm({ ...form, images: [...uploadedImages, ...urlImages] });
                }}
                className="bg-gray-700 text-white rounded-lg px-3 py-2 outline-none w-full text-sm resize-none"
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Original Price</label>
                <input
                  type="number"
                  value={form.originalPrice}
                  onChange={e => setForm({ ...form, originalPrice: Number(e.target.value) })}
                  className="bg-gray-700 text-white rounded-lg px-3 py-2 outline-none w-full text-sm"
                />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Entry Fee</label>
                <input
                  type="number"
                  value={form.participationFee}
                  onChange={e => setForm({ ...form, participationFee: Number(e.target.value) })}
                  className="bg-gray-700 text-white rounded-lg px-3 py-2 outline-none w-full text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Draw Date</label>
                <input
                  type="date"
                  value={form.drawDate}
                  onChange={e => setForm({ ...form, drawDate: e.target.value })}
                  className="bg-gray-700 text-white rounded-lg px-3 py-2 outline-none w-full text-sm"
                />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Fake Count</label>
                <input
                  type="number"
                  value={form.fakeParticipantCount}
                  onChange={e => setForm({ ...form, fakeParticipantCount: Number(e.target.value) })}
                  className="bg-gray-700 text-white rounded-lg px-3 py-2 outline-none w-full text-sm"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-white text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={e => setForm({ ...form, isActive: e.target.checked })}
                className="w-4 h-4"
              />
              Active (visible to users)
            </label>

            {/* Fake Scheme Toggle */}
            {!editingId && (
              <div className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 rounded-xl p-3 border border-purple-500/30">
                <label className="flex items-center gap-2 text-white text-sm">
                  <input
                    type="checkbox"
                    checked={form.isFakeScheme}
                    onChange={e => setForm({ ...form, isFakeScheme: e.target.checked })}
                    className="w-4 h-4 accent-purple-500"
                  />
                  <span className="text-purple-300">🎭 Fake Scheme</span>
                </label>
                <p className="text-purple-400 text-xs mt-1 ml-6">
                  Auto-generate fake participants when created
                </p>
                
                {form.isFakeScheme && (
                  <div className="mt-3 ml-6">
                    <label className="text-purple-300 text-xs block mb-1">
                      Auto-generate participants count
                    </label>
                    <input
                      type="number"
                      min="5"
                      max="100"
                      value={form.autoGenerateCount}
                      onChange={e => setForm({ ...form, autoGenerateCount: Math.max(5, Math.min(100, Number(e.target.value))) })}
                      className="bg-purple-900/50 text-white rounded-lg px-3 py-2 w-full text-sm border border-purple-500/50 focus:border-yellow-500 outline-none"
                    />
                    <p className="text-purple-400 text-xs mt-1">
                      ✨ These users will auto-join with unique tokens and appear in Live Feed!
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Generation Progress */}
            {isGenerating && (
              <div className="bg-emerald-900/50 rounded-xl p-3 border border-emerald-500/30">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-emerald-300 text-sm">⚡ Generating participants...</span>
                  <span className="text-yellow-400 font-bold text-sm">{generationProgress}%</span>
                </div>
                <div className="w-full bg-emerald-700 rounded-full h-2">
                  <div
                    className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${generationProgress}%` }}
                  />
                </div>
                <p className="text-emerald-400 text-xs mt-2 text-center animate-pulse">
                  Creating fake users and adding to Live Feed...
                </p>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleSubmit}
                disabled={isGenerating}
                className={`px-4 py-2 rounded-lg font-semibold text-sm flex-1 ${
                  isGenerating ? 'bg-gray-600 text-gray-400' : 'bg-yellow-500 text-gray-900'
                }`}
              >
                {isGenerating ? '⏳ Creating...' : editingId ? 'Update' : form.isFakeScheme ? `Create & Generate ${form.autoGenerateCount} Users` : 'Create'}
              </button>
              <button
                onClick={resetForm}
                disabled={isGenerating}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Items List */}
      <div className="space-y-3">
        {items.map(item => (
          <div key={item.id} className="bg-gray-800 rounded-xl p-3 border border-gray-700">
            <div className="flex gap-3">
              <img src={item.images[0]} alt={item.name} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
              <div className="flex-1 min-w-0 overflow-hidden">
                <div className="flex flex-wrap gap-1 mb-1">
                  <span className="bg-yellow-500 text-gray-900 px-1.5 py-0.5 rounded text-xs font-bold">
                    {item.schemeId}
                  </span>
                  <span className={`px-1.5 py-0.5 rounded text-xs ${item.isActive ? 'bg-green-500' : 'bg-red-500'} text-white`}>
                    {item.isActive ? 'Active' : 'Off'}
                  </span>
                </div>
                <h3 className="text-white font-bold text-sm truncate">{item.name}</h3>
                <p className="text-gray-400 text-xs truncate">
                  Price: {formatPrice(item.originalPrice)} | Fee: {formatPrice(item.participationFee)}
                </p>
                <p className="text-gray-500 text-xs">Fake: {item.fakeParticipantCount || 0}</p>
                <div className="flex gap-3 mt-2">
                  <button onClick={() => handleEdit(item)} className="text-blue-400 text-xs">Edit</button>
                  <button onClick={() => handleDelete(item.id)} className="text-red-400 text-xs">Delete</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Admin Payments
function AdminPayments() {
  const { participations, approveParticipation, rejectParticipation } = useApp();
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  const filteredParticipations = participations.filter(p => 
    filter === 'all' ? true : p.status === filter
  );

  return (
    <div className="w-full max-w-full overflow-hidden">
      <h2 className="text-white text-lg font-bold mb-4">💳 Payment Verification</h2>

      {/* Filter Tabs */}
      <div className="flex gap-1 mb-4 overflow-x-auto">
        {[
          { id: 'all', label: 'All' },
          { id: 'pending', label: `Pending (${participations.filter(p => p.status === 'pending').length})` },
          { id: 'approved', label: 'Approved' },
          { id: 'rejected', label: 'Rejected' }
        ].map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id as typeof filter)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
              filter === f.id ? 'bg-yellow-500 text-gray-900' : 'bg-gray-700 text-gray-300'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Participations List */}
      <div className="space-y-3">
        {filteredParticipations.map(p => (
          <div key={p.id} className="bg-gray-800 rounded-xl p-3 border border-gray-700">
            <div className="flex justify-between items-start gap-2 mb-2">
              <div className="min-w-0 flex-1">
                <p className="text-white font-bold text-sm truncate">{p.userName}</p>
                <p className="text-gray-400 text-xs">{p.userPhone}</p>
                <p className="text-gray-400 text-xs truncate">Item: {p.itemName}</p>
                <p className="text-gray-500 text-xs">{new Date(p.createdAt).toLocaleString()}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-bold flex-shrink-0 ${
                p.status === 'approved' ? 'bg-green-500' :
                p.status === 'rejected' ? 'bg-red-500' :
                'bg-yellow-500 text-gray-900'
              }`}>
                {p.status.toUpperCase()}
                {p.token && ` #${p.token}`}
              </span>
            </div>

            {/* Screenshot */}
            {p.paymentScreenshot && (
              <div className="mb-3">
                <img
                  src={p.paymentScreenshot}
                  alt="Payment Screenshot"
                  className="max-h-40 rounded-lg border border-gray-600 w-auto"
                />
              </div>
            )}

            {/* Actions */}
            {p.status === 'pending' && (
              <div className="flex gap-2">
                <button
                  onClick={() => approveParticipation(p.id)}
                  className="bg-green-500 text-white px-3 py-2 rounded-lg font-semibold text-xs flex-1"
                >
                  ✓ Approve
                </button>
                <button
                  onClick={() => rejectParticipation(p.id)}
                  className="bg-red-500 text-white px-3 py-2 rounded-lg font-semibold text-xs flex-1"
                >
                  ✗ Reject
                </button>
              </div>
            )}
          </div>
        ))}

        {filteredParticipations.length === 0 && (
          <div className="text-center py-8 text-gray-400 text-sm">
            No {filter} participations found.
          </div>
        )}
      </div>
    </div>
  );
}

// Admin Payment Methods
function AdminPaymentMethods() {
  const { paymentMethods, addPaymentMethod, updatePaymentMethod, deletePaymentMethod } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    accountTitle: '',
    accountNumber: '',
    tillId: '',
    qrCodeImage: '',
    instructions: '',
    isActive: true
  });

  const resetForm = () => {
    setForm({ name: '', accountTitle: '', accountNumber: '', tillId: '', qrCodeImage: '', instructions: '', isActive: true });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = () => {
    if (editingId) {
      updatePaymentMethod(editingId, form);
    } else {
      addPaymentMethod(form);
    }
    resetForm();
  };

  const handleEdit = (method: typeof paymentMethods[0]) => {
    setForm({
      name: method.name,
      accountTitle: method.accountTitle,
      accountNumber: method.accountNumber,
      tillId: method.tillId || '',
      qrCodeImage: method.qrCodeImage || '',
      instructions: method.instructions,
      isActive: method.isActive
    });
    setEditingId(method.id);
    setShowForm(true);
  };

  const handleQRUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm({ ...form, qrCodeImage: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full max-w-full overflow-hidden">
      <div className="flex justify-between items-center mb-4 gap-2">
        <h2 className="text-white text-lg font-bold truncate">Payment Methods</h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-yellow-500 text-gray-900 px-3 py-1.5 rounded-lg font-semibold text-sm whitespace-nowrap flex-shrink-0"
        >
          + Add
        </button>
      </div>

      {showForm && (
        <div className="bg-gray-800 rounded-xl p-4 mb-4 border border-gray-700 w-full overflow-hidden">
          <h3 className="text-white font-bold mb-3 text-sm">{editingId ? 'Edit' : 'Add'} Payment Method</h3>
          <div className="space-y-3">
            <div>
              <label className="text-gray-400 text-xs block mb-1">Method Name</label>
              <input
                type="text"
                placeholder="e.g., JazzCash, EasyPaisa"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="bg-gray-700 text-white rounded-lg px-3 py-2 outline-none w-full text-sm"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs block mb-1">Account Title</label>
              <input
                type="text"
                placeholder="Account holder name"
                value={form.accountTitle}
                onChange={e => setForm({ ...form, accountTitle: e.target.value })}
                className="bg-gray-700 text-white rounded-lg px-3 py-2 outline-none w-full text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Account Number</label>
                <input
                  type="text"
                  placeholder="03XX-XXXXXXX"
                  value={form.accountNumber}
                  onChange={e => setForm({ ...form, accountNumber: e.target.value })}
                  className="bg-gray-700 text-white rounded-lg px-3 py-2 outline-none w-full text-sm"
                />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Till ID / Shop ID</label>
                <input
                  type="text"
                  placeholder="e.g., 8847291"
                  value={form.tillId}
                  onChange={e => setForm({ ...form, tillId: e.target.value })}
                  className="bg-gray-700 text-white rounded-lg px-3 py-2 outline-none w-full text-sm"
                />
              </div>
            </div>
            
            {/* QR Code Upload */}
            <div>
              <label className="text-gray-400 text-xs block mb-1">QR Code Image</label>
              <div className="flex gap-2 items-start">
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleQRUpload}
                    className="hidden"
                    id="qr-upload"
                  />
                  <label
                    htmlFor="qr-upload"
                    className="block w-full p-3 border-2 border-dashed border-gray-600 rounded-lg text-center cursor-pointer hover:border-yellow-500 transition-colors"
                  >
                    {form.qrCodeImage ? (
                      <div className="flex items-center justify-center gap-2">
                        <img src={form.qrCodeImage} alt="QR Code" className="w-16 h-16 object-contain rounded" />
                        <span className="text-green-400 text-xs">✓ QR Uploaded</span>
                      </div>
                    ) : (
                      <div>
                        <p className="text-gray-400 text-xs">📷 Upload QR Code</p>
                        <p className="text-gray-500 text-xs">PNG, JPG</p>
                      </div>
                    )}
                  </label>
                </div>
                {form.qrCodeImage && (
                  <button
                    onClick={() => setForm({ ...form, qrCodeImage: '' })}
                    className="bg-red-500/20 text-red-400 px-2 py-1 rounded text-xs"
                  >
                    Remove
                  </button>
                )}
              </div>
              <p className="text-gray-500 text-xs mt-1">Or paste URL:</p>
              <input
                type="text"
                placeholder="https://... (QR code image URL)"
                value={form.qrCodeImage.startsWith('data:') ? '' : form.qrCodeImage}
                onChange={e => setForm({ ...form, qrCodeImage: e.target.value })}
                className="bg-gray-700 text-white rounded-lg px-3 py-2 outline-none w-full text-sm mt-1"
              />
            </div>

            <div>
              <label className="text-gray-400 text-xs block mb-1">Instructions</label>
              <textarea
                placeholder="Payment instructions for users (mention QR code or Till ID if available)"
                value={form.instructions}
                onChange={e => setForm({ ...form, instructions: e.target.value })}
                className="bg-gray-700 text-white rounded-lg px-3 py-2 outline-none w-full text-sm resize-none"
                rows={3}
              />
            </div>
            <label className="flex items-center gap-2 text-white text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={e => setForm({ ...form, isActive: e.target.checked })}
                className="w-4 h-4"
              />
              Active
            </label>
            <div className="flex gap-2 pt-2">
              <button onClick={handleSubmit} className="bg-yellow-500 text-gray-900 px-4 py-2 rounded-lg font-semibold text-sm flex-1">
                {editingId ? 'Update' : 'Create'}
              </button>
              <button onClick={resetForm} className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm flex-1">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {paymentMethods.map(method => (
          <div key={method.id} className="bg-gray-800 rounded-xl p-3 border border-gray-700">
            <div className="flex gap-3">
              {method.qrCodeImage && (
                <img src={method.qrCodeImage} alt="QR" className="w-14 h-14 rounded-lg object-contain bg-white p-1 flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1 mb-1">
                  <h3 className="text-white font-bold text-sm">{method.name}</h3>
                  <span className={`px-1.5 py-0.5 rounded text-xs ${method.isActive ? 'bg-green-500' : 'bg-red-500'}`}>
                    {method.isActive ? 'On' : 'Off'}
                  </span>
                </div>
                <p className="text-gray-400 text-xs truncate">Acc: {method.accountNumber}</p>
                {method.tillId && (
                  <p className="text-yellow-400 text-xs">Till ID: {method.tillId}</p>
                )}
                <p className="text-gray-400 text-xs truncate">Title: {method.accountTitle}</p>
              </div>
              <div className="flex flex-col gap-1 flex-shrink-0">
                <button onClick={() => handleEdit(method)} className="text-blue-400 text-xs">Edit</button>
                <button onClick={() => deletePaymentMethod(method.id)} className="text-red-400 text-xs">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Admin Live Draw with speed control, fullscreen, viewer count
function AdminLiveDraw() {
  const { 
    items, 
    getApprovedParticipations, 
    liveDrawConfig, 
    setLiveDrawConfig, 
    generateFakeParticipants, 
    addFakeWinner,
    getItem
  } = useApp();
  
  const [selectedItemId, setSelectedItemId] = useState('');
  const [fakeCount, setFakeCount] = useState(50);
  const [preSelectedToken, setPreSelectedToken] = useState('');
  const [animationSpeed, setAnimationSpeed] = useState(1.0);
  const [localIndex, setLocalIndex] = useState(0);
  
  // Local countdown state (not dependent on Firebase)
  const [localCountdown, setLocalCountdown] = useState(0);
  const [isLocalCountingDown, setIsLocalCountingDown] = useState(false);
  const [isLocalSpinning, setIsLocalSpinning] = useState(false);

  // Refs for intervals
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const spinTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoScrollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const liveDrawConfigRef = useRef(liveDrawConfig);
  
  // Keep config ref updated
  useEffect(() => {
    liveDrawConfigRef.current = liveDrawConfig;
  }, [liveDrawConfig]);

  const activeItems = items.filter(i => i.isActive);
  const realParticipants = selectedItemId ? getApprovedParticipations(selectedItemId) : [];
  const allParticipants: FakeParticipant[] = liveDrawConfig?.participants || [];

  // Convert animation speed (0.1-2.0) to milliseconds
  const getSpeedMs = (speed: number): number => {
    return Math.max(25, Math.round(500 - (speed * 237.5)));
  };

  // Clear all intervals helper
  const clearAllIntervals = () => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (spinTimeoutRef.current) {
      clearTimeout(spinTimeoutRef.current);
      spinTimeoutRef.current = null;
    }
    if (autoScrollIntervalRef.current) {
      clearInterval(autoScrollIntervalRef.current);
      autoScrollIntervalRef.current = null;
    }
  };

  // Start live draw
  const startLiveDraw = () => {
    if (!selectedItemId) return;
    
    clearAllIntervals();
    
    const fakeParticipants = generateFakeParticipants(fakeCount);
    const combinedParticipants: FakeParticipant[] = [
      ...realParticipants.map(p => ({
        id: p.id,
        name: p.userName,
        token: p.token || '',
        city: 'Pakistan'
      })),
      ...fakeParticipants
    ];
    
    // Check if we have any participants
    if (combinedParticipants.length === 0) {
      alert('Please add some participants first (real or fake)');
      return;
    }
    
    setLocalIndex(0);
    setLocalCountdown(0);
    setIsLocalCountingDown(false);
    setIsLocalSpinning(false);
    
    // Note: preSelectedWinnerToken is optional - if empty, winner will be random
    setLiveDrawConfig({
      itemId: selectedItemId,
      preSelectedWinnerId: preSelectedToken ? 'manual' : undefined,
      preSelectedWinnerToken: preSelectedToken || undefined,
      includeFakeParticipants: true,
      fakeParticipants,
      participants: combinedParticipants,
      isLive: true,
      startedAt: new Date().toISOString(),
      animationSpeed,
      isSpinning: false,
      currentIndex: 0,
      winner: null,
      showWinner: false,
      isFullscreen: false,
      viewerCount: 0,
      autoScrolling: true,
      countdown: 0,
      isCountingDown: false
    });
    
    console.log('Live Draw Started with', combinedParticipants.length, 'participants');
    console.log('Pre-selected winner:', preSelectedToken || 'NONE (Random)');
  };

  // Auto-scrolling effect - uses refs to avoid re-creating interval on every state change
  useEffect(() => {
    // Don't restart if we're spinning, counting down, or showing winner
    if (isLocalSpinning || isLocalCountingDown) {
      return;
    }
    
    const config = liveDrawConfigRef.current;
    
    if (config?.isLive && config?.autoScrolling && !config?.showWinner) {
      const speed = getSpeedMs(config.animationSpeed);
      const totalParticipants = (config.participants?.length) || 1;
      
      // Only create a new interval if we don't have one
      if (!autoScrollIntervalRef.current) {
        console.log('🔄 Admin: Starting auto-scroll with', totalParticipants, 'participants');
        autoScrollIntervalRef.current = setInterval(() => {
          const currentConfig = liveDrawConfigRef.current;
          if (currentConfig?.participants?.length) {
            setLocalIndex(prev => (prev + 1) % currentConfig.participants.length);
          }
        }, speed);
      }
    } else {
      // Stop auto-scroll if conditions are not met
      if (autoScrollIntervalRef.current && !isLocalSpinning && !isLocalCountingDown) {
        clearInterval(autoScrollIntervalRef.current);
        autoScrollIntervalRef.current = null;
      }
    }

    return () => {
      // Only cleanup if we're not spinning or counting down
      if (autoScrollIntervalRef.current && !isLocalSpinning && !isLocalCountingDown) {
        clearInterval(autoScrollIntervalRef.current);
        autoScrollIntervalRef.current = null;
      }
    };
  }, [liveDrawConfig?.isLive, liveDrawConfig?.autoScrolling, liveDrawConfig?.showWinner, liveDrawConfig?.animationSpeed, isLocalSpinning, isLocalCountingDown]);

  // Stop live draw
  const stopLiveDraw = () => {
    clearAllIntervals();
    setLocalCountdown(0);
    setIsLocalCountingDown(false);
    setIsLocalSpinning(false);
    setLocalIndex(0);
    setLiveDrawConfig(null);
  };

  // Toggle fullscreen
  const toggleFullscreen = () => {
    if (liveDrawConfig) {
      setLiveDrawConfig({
        ...liveDrawConfig,
        isFullscreen: !liveDrawConfig.isFullscreen
      });
    }
  };

  // Update animation speed
  const updateAnimationSpeed = (speed: number) => {
    setAnimationSpeed(speed);
    if (liveDrawConfig) {
      setLiveDrawConfig({
        ...liveDrawConfig,
        animationSpeed: speed
      });
    }
  };

  // Start spin with 60 second countdown
  const startSpin = () => {
    const participants = liveDrawConfig?.participants || allParticipants;
    
    if (participants.length === 0) {
      alert('No participants! Please start the live draw first.');
      return;
    }
    
    if (!liveDrawConfig) {
      alert('Live draw not active!');
      return;
    }
    
    console.log('🕐 Starting 60 second countdown with', participants.length, 'participants');
    
    clearAllIntervals();
    
    // Start local countdown
    setLocalCountdown(60);
    setIsLocalCountingDown(true);
    setIsLocalSpinning(false);
    
    // Update Firebase for user sync
    setLiveDrawConfig({
      ...liveDrawConfig,
      isCountingDown: true,
      countdown: 60,
      isSpinning: false,
      showWinner: false,
      winner: null,
      autoScrolling: true // Keep scrolling during countdown
    });
    
    // Use a ref to track countdown value (avoids closure issues)
    let countValue = 60;
    
    countdownIntervalRef.current = setInterval(() => {
      countValue -= 1;
      console.log('⏱️ Countdown:', countValue);
      
      setLocalCountdown(countValue);
      
      // Sync to Firebase every second
      setLiveDrawConfig(prev => {
        if (!prev) return prev;
        return { 
          ...prev, 
          countdown: countValue, 
          isCountingDown: countValue > 0 
        };
      });
      
      if (countValue <= 0) {
        console.log('⏱️ Countdown complete! Starting spin...');
        
        // Stop countdown interval
        if (countdownIntervalRef.current) {
          clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
        
        setIsLocalCountingDown(false);
        setLocalCountdown(0);
        
        // Start spin animation after brief delay
        setTimeout(() => {
          console.log('🎰 Calling executeSpinAnimation...');
          executeSpinAnimation();
        }, 500);
      }
    }, 1000);
  };

  // Execute spin animation - FIXED VERSION
  const executeSpinAnimation = () => {
    // Get participants from current config
    const participants = liveDrawConfig?.participants || allParticipants;
    
    if (participants.length === 0) {
      console.log('No participants for spin!');
      alert('No participants found!');
      setIsLocalSpinning(false);
      return;
    }
    
    console.log('🎰 executeSpinAnimation called with', participants.length, 'participants');
    
    // Stop auto-scrolling first
    if (autoScrollIntervalRef.current) {
      clearInterval(autoScrollIntervalRef.current);
      autoScrollIntervalRef.current = null;
    }
    
    setIsLocalSpinning(true);
    setIsLocalCountingDown(false);
    setLocalCountdown(0);
    
    // Update Firebase immediately
    setLiveDrawConfig(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        isSpinning: true,
        isCountingDown: false,
        countdown: 0,
        autoScrolling: false,
        showWinner: false,
        winner: null
      };
    });
    
    // Determine winner BEFORE animation starts
    let winnerIdx: number;
    let finalWinner: FakeParticipant;
    
    if (preSelectedToken) {
      const idx = participants.findIndex(p => p.token === preSelectedToken);
      if (idx >= 0) {
        winnerIdx = idx;
        finalWinner = participants[idx];
        console.log('🎯 Pre-selected winner:', finalWinner.name, 'at index', winnerIdx);
      } else {
        winnerIdx = Math.floor(Math.random() * participants.length);
        finalWinner = participants[winnerIdx];
        console.log('⚠️ Pre-selected token not found, random winner:', finalWinner.name);
      }
    } else {
      winnerIdx = Math.floor(Math.random() * participants.length);
      finalWinner = participants[winnerIdx];
      console.log('🎲 Random winner:', finalWinner.name, 'at index', winnerIdx);
    }
    
    // Animation variables
    const baseSpeed = getSpeedMs(liveDrawConfig?.animationSpeed || 1.0);
    let currentIdx = localIndex;
    let currentSpeed = Math.max(30, baseSpeed / 2); // Start fast
    const totalSpins = 60 + Math.floor(Math.random() * 30); // Total iterations
    let spinCount = 0;
    
    console.log('🎰 Starting spin animation: totalSpins=', totalSpins, 'baseSpeed=', baseSpeed);
    
    // The spin animation function
    const animateSpin = () => {
      spinCount++;
      currentIdx = (currentIdx + 1) % participants.length;
      setLocalIndex(currentIdx);
      
      // Calculate slowdown - exponential slowdown in last 30%
      const progress = spinCount / totalSpins;
      
      if (progress > 0.7) {
        // Slow down phase - exponential increase in delay
        const slowdownFactor = Math.pow((progress - 0.7) / 0.3, 2);
        currentSpeed = baseSpeed + (slowdownFactor * 400);
      }
      
      // Check if we should stop
      if (spinCount >= totalSpins) {
        console.log('🎯 Spin complete! Final index:', currentIdx, '-> moving to winner index:', winnerIdx);
        
        // Land on winner with final animation
        const stepsToWinner = (winnerIdx - currentIdx + participants.length) % participants.length;
        
        if (stepsToWinner > 0 && stepsToWinner <= 5) {
          // Animate to winner position
          let step = 0;
          const landOnWinner = () => {
            step++;
            currentIdx = (currentIdx + 1) % participants.length;
            setLocalIndex(currentIdx);
            
            if (step >= stepsToWinner) {
              // Final winner declaration
              declareWinner();
            } else {
              spinTimeoutRef.current = setTimeout(landOnWinner, 200 + (step * 100));
            }
          };
          spinTimeoutRef.current = setTimeout(landOnWinner, 300);
        } else {
          // Jump directly to winner
          setLocalIndex(winnerIdx);
          setTimeout(declareWinner, 500);
        }
        return;
      }
      
      // Continue spinning
      spinTimeoutRef.current = setTimeout(animateSpin, currentSpeed);
    };
    
    // Declare winner function
    const declareWinner = () => {
      console.log('🏆 DECLARING WINNER:', finalWinner.name, 'Token:', finalWinner.token);
      
      setIsLocalSpinning(false);
      setLocalIndex(winnerIdx);
      
      // Update Firebase with winner
      setLiveDrawConfig(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          isSpinning: false,
          showWinner: true,
          winner: finalWinner,
          currentIndex: winnerIdx,
          autoScrolling: false
        };
      });
      
      // Add winner to fake winners list
      const item = getItem(liveDrawConfig?.itemId || selectedItemId);
      if (item && finalWinner) {
        console.log('📝 Adding winner to list:', finalWinner.name);
        addFakeWinner({
          name: finalWinner.name,
          city: finalWinner.city || 'Pakistan',
          prizeName: item.name,
          prizeImage: item.images[0] || '',
          token: finalWinner.token,
          wonAt: new Date().toISOString()
        });
      }
    };
    
    // Start the animation after a small delay
    console.log('🚀 Starting spin animation...');
    spinTimeoutRef.current = setTimeout(animateSpin, currentSpeed);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearAllIntervals();
    };
  }, []);

  return (
    <div className="w-full max-w-full overflow-hidden">
      <h2 className="text-white text-lg font-bold mb-4">🔴 Live Draw Control</h2>

      {!liveDrawConfig?.isLive ? (
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <h3 className="text-white font-bold mb-3 text-sm">Setup Live Draw</h3>
          
          <div className="space-y-3">
            <div>
              <label className="text-gray-400 text-xs block mb-1">Select Item</label>
              <select
                value={selectedItemId}
                onChange={e => setSelectedItemId(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm"
              >
                <option value="">-- Select Item --</option>
                {activeItems.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.schemeId} - {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-gray-400 text-xs block mb-1">Fake Participants</label>
              <input
                type="number"
                value={fakeCount}
                onChange={e => setFakeCount(Number(e.target.value))}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm"
              />
            </div>
            
            {/* Animation Speed Slider */}
            <div>
              <label className="text-gray-400 text-xs block mb-2">
                Animation Speed: <span className="text-yellow-400 font-bold">{animationSpeed.toFixed(1)}</span>
                <span className="text-gray-500 ml-2">
                  ({animationSpeed <= 0.3 ? '🐢 Very Slow' : animationSpeed <= 0.6 ? '🐌 Slow' : animationSpeed <= 1.0 ? '🚶 Normal' : animationSpeed <= 1.5 ? '🏃 Fast' : '🚀 Very Fast'})
                </span>
              </label>
              <div className="bg-gray-700 rounded-lg p-3">
                <input
                  type="range"
                  min="0.1"
                  max="2.0"
                  step="0.1"
                  value={animationSpeed}
                  onChange={e => setAnimationSpeed(Number(e.target.value))}
                  className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0.1</span>
                  <span>0.5</span>
                  <span>1.0</span>
                  <span>1.5</span>
                  <span>2.0</span>
                </div>
              </div>
              <p className="text-gray-500 text-xs mt-1">⬅️ Slower | Faster ➡️</p>
            </div>

            <div>
              <label className="text-gray-400 text-xs block mb-1">🎯 Pre-Select Winner Token (Optional - For Rigged Draw)</label>
              <input
                type="text"
                placeholder="Leave empty for RANDOM winner"
                value={preSelectedToken}
                onChange={e => setPreSelectedToken(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm"
              />
              {preSelectedToken ? (
                <p className="text-yellow-400 text-xs mt-1">
                  ⚠️ RIGGED: Token #{preSelectedToken} will win!
                </p>
              ) : (
                <p className="text-emerald-400 text-xs mt-1">
                  🎲 Winner will be selected RANDOMLY from all participants
                </p>
              )}
            </div>

            {selectedItemId && realParticipants.length > 0 && (
              <div className="bg-gray-900 rounded-lg p-3">
                <p className="text-gray-400 text-xs mb-2">Real Participants ({realParticipants.length}):</p>
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {realParticipants.map(p => (
                    <div key={p.id} className="flex justify-between text-xs py-1 border-b border-gray-700">
                      <span className="text-white truncate">{p.userName}</span>
                      <button 
                        onClick={() => setPreSelectedToken(p.token || '')}
                        className="text-yellow-400 flex-shrink-0 ml-2 hover:text-yellow-300"
                      >
                        #{p.token} ← Select
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={startLiveDraw}
              disabled={!selectedItemId}
              className={`w-full py-3 rounded-lg font-bold text-sm ${
                selectedItemId ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-500/30' : 'bg-gray-600 text-gray-400'
              }`}
            >
              🔴 Start Live Draw {preSelectedToken ? '(Rigged)' : '(Random)'}
            </button>
            {selectedItemId && (
              <p className="text-center text-gray-400 text-xs mt-2">
                {fakeCount > 0 ? `Will generate ${fakeCount} fake participants` : 'No fake participants'} + {realParticipants.length} real participants
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-gray-800 rounded-xl p-4 border-2 border-red-500">
          {/* Live Header */}
          <div className="flex justify-between items-center mb-4 gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
              <span className="text-red-400 font-bold text-sm">LIVE</span>
              <span className="bg-emerald-700 text-emerald-200 px-2 py-0.5 rounded text-xs">
                👁 {liveDrawConfig.viewerCount} watching
              </span>
            </div>
            <div className="flex gap-1">
              <button
                onClick={toggleFullscreen}
                className="bg-gray-700 text-white px-2 py-1 rounded text-xs flex items-center gap-1"
              >
                {liveDrawConfig.isFullscreen ? <MinimizeIcon /> : <FullscreenIcon />}
                {liveDrawConfig.isFullscreen ? 'Normal' : 'Full'}
              </button>
              <button
                onClick={stopLiveDraw}
                className="bg-red-500 text-white px-2 py-1 rounded text-xs"
              >
                Stop
              </button>
            </div>
          </div>

          {/* Speed Control Slider */}
          <div className="mb-4">
            <label className="text-gray-400 text-xs block mb-2">
              Animation Speed: <span className="text-yellow-400 font-bold">{liveDrawConfig.animationSpeed.toFixed(1)}</span>
              <span className="text-gray-500 ml-2">
                ({liveDrawConfig.animationSpeed <= 0.3 ? '🐢 Very Slow' : liveDrawConfig.animationSpeed <= 0.6 ? '🐌 Slow' : liveDrawConfig.animationSpeed <= 1.0 ? '🚶 Normal' : liveDrawConfig.animationSpeed <= 1.5 ? '🏃 Fast' : '🚀 Very Fast'})
              </span>
            </label>
            <div className="bg-gray-700 rounded-lg p-2">
              <input
                type="range"
                min="0.1"
                max="2.0"
                step="0.1"
                value={liveDrawConfig.animationSpeed}
                onChange={e => updateAnimationSpeed(Number(e.target.value))}
                disabled={liveDrawConfig.isSpinning}
                className={`w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-yellow-500 ${liveDrawConfig.isSpinning ? 'opacity-50' : ''}`}
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0.1</span>
                <span>1.0</span>
                <span>2.0</span>
              </div>
            </div>
            <p className="text-emerald-400 text-xs mt-1 text-center">🔄 Speed syncs to users in real-time!</p>
          </div>

          <h3 className="text-white font-bold mb-3 text-sm truncate">
            {items.find(i => i.id === liveDrawConfig.itemId)?.name}
          </h3>

          {/* Spinning Display */}
          <div className="bg-gray-900 rounded-xl p-3 mb-4">
            <div className="h-48 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-b from-gray-900 via-transparent to-gray-900 z-10 pointer-events-none" />
              <div 
                className="space-y-1.5 transition-transform"
                style={{ 
                  transform: `translateY(-${(localIndex % Math.max(1, allParticipants.length)) * 40}px)`,
                  transitionDuration: `${getSpeedMs(liveDrawConfig.animationSpeed)}ms`
                }}
              >
                {allParticipants.map((participant, idx) => (
                  <div
                    key={participant.id + idx}
                    className={`h-9 flex items-center justify-between px-3 rounded-lg transition-all text-xs ${
                      idx === localIndex % Math.max(1, allParticipants.length)
                        ? 'bg-yellow-500 text-gray-900 scale-105 font-bold'
                        : 'bg-gray-700 text-gray-300'
                    }`}
                  >
                    <span className="flex-shrink-0">#{participant.token}</span>
                    <span className="truncate mx-2">{participant.name}</span>
                    <span className="text-xs flex-shrink-0">{participant.city}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Winner Display */}
          {liveDrawConfig.showWinner && liveDrawConfig.winner && (
            <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-xl p-4 mb-4 text-center animate-pulse">
              <p className="text-gray-900 font-bold text-lg">🎉 WINNER 🎉</p>
              <p className="text-gray-800 text-xl font-bold mt-1">{liveDrawConfig.winner.name}</p>
              <p className="text-gray-900">Token: #{liveDrawConfig.winner.token}</p>
              {liveDrawConfig.winner.city && <p className="text-gray-800 text-sm">📍 {liveDrawConfig.winner.city}</p>}
              <p className="text-gray-700 text-xs mt-2">✅ Added to Winners List</p>
            </div>
          )}

          {/* Countdown Display - Use local state for immediate updates */}
          {(isLocalCountingDown || (liveDrawConfig.isCountingDown && liveDrawConfig.countdown > 0)) && (
            <div className="bg-gradient-to-r from-red-600 to-orange-500 rounded-xl p-6 mb-4 text-center">
              <p className="text-white text-sm font-semibold mb-2">⏱️ WINNER SELECTION IN</p>
              <div className="text-6xl font-bold text-white mb-2 font-mono animate-pulse">
                {localCountdown > 0 ? localCountdown : liveDrawConfig.countdown}
              </div>
              <p className="text-white/80 text-sm">seconds</p>
              <div className="mt-3 w-full bg-white/20 rounded-full h-2">
                <div 
                  className="bg-white h-2 rounded-full transition-all duration-1000"
                  style={{ width: `${((localCountdown > 0 ? localCountdown : liveDrawConfig.countdown) / 60) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="space-y-2">
            {/* Main Spin Button with Countdown */}
            <button
              onClick={startSpin}
              disabled={isLocalSpinning || isLocalCountingDown || liveDrawConfig.isSpinning || liveDrawConfig.isCountingDown || liveDrawConfig.showWinner || allParticipants.length === 0}
              className={`w-full py-2.5 rounded-lg font-bold text-sm ${
                isLocalSpinning || isLocalCountingDown || liveDrawConfig.isSpinning || liveDrawConfig.isCountingDown || liveDrawConfig.showWinner ? 'bg-gray-600 text-gray-400' : 'bg-yellow-500 text-gray-900'
              }`}
            >
              {isLocalCountingDown || liveDrawConfig.isCountingDown ? `⏱️ Countdown: ${localCountdown > 0 ? localCountdown : liveDrawConfig.countdown}s` : 
               isLocalSpinning || liveDrawConfig.isSpinning ? '🎰 Spinning...' : 
               liveDrawConfig.showWinner ? '✅ Winner Declared' : '🎰 Spin & Select Winner (60s countdown)'}
            </button>

            {/* DRAW NOW Button - Skip countdown and declare winner immediately */}
            {(isLocalCountingDown || liveDrawConfig.isCountingDown || liveDrawConfig.autoScrolling) && !liveDrawConfig.showWinner && !isLocalSpinning && !liveDrawConfig.isSpinning && (
              <button
                onClick={() => {
                  console.log('🎯 DRAW NOW clicked - immediate winner selection');
                  
                  // Stop countdown if running
                  if (countdownIntervalRef.current) {
                    clearInterval(countdownIntervalRef.current);
                    countdownIntervalRef.current = null;
                  }
                  
                  // Stop auto-scroll if running
                  if (autoScrollIntervalRef.current) {
                    clearInterval(autoScrollIntervalRef.current);
                    autoScrollIntervalRef.current = null;
                  }
                  
                  setLocalCountdown(0);
                  setIsLocalCountingDown(false);
                  
                  // Update Firebase
                  setLiveDrawConfig(prev => {
                    if (!prev) return prev;
                    return {
                      ...prev,
                      isCountingDown: false,
                      countdown: 0,
                      autoScrolling: false
                    };
                  });
                  
                  // Execute spin animation immediately
                  setTimeout(() => {
                    executeSpinAnimation();
                  }, 100);
                }}
                className="w-full py-3 rounded-lg font-bold text-sm bg-gradient-to-r from-red-500 to-orange-500 text-white animate-pulse shadow-lg shadow-red-500/50"
              >
                🎯 DRAW NOW - Declare Winner Immediately!
              </button>
            )}

            {/* Reset Draw Button - After winner is declared */}
            {liveDrawConfig.showWinner && (
              <button
                onClick={() => {
                  // Reset for new draw
                  setLiveDrawConfig({
                    ...liveDrawConfig,
                    winner: null,
                    showWinner: false,
                    autoScrolling: true,
                    isSpinning: false
                  });
                  setIsLocalSpinning(false);
                }}
                className="w-full py-2.5 rounded-lg font-bold text-sm bg-emerald-500 text-white"
              >
                🔄 Reset & Draw Again
              </button>
            )}
          </div>

          <div className="mt-3 text-gray-400 text-xs space-y-1">
            <p>Total: {allParticipants.length} (Real: {realParticipants.length}, Fake: {liveDrawConfig.fakeParticipants.length})</p>
            {preSelectedToken && <p className="text-yellow-400">⚠️ Rigged: #{preSelectedToken}</p>}
            {!preSelectedToken && <p className="text-emerald-400">🎲 Random winner selection</p>}
          </div>
        </div>
      )}
    </div>
  );
}

// Pakistani Names Database for unique name generation
const pakistaniFirstNames = [
  // Male Names
  'Muhammad', 'Ahmed', 'Ali', 'Hassan', 'Hussain', 'Usman', 'Bilal', 'Hamza', 'Zain', 'Fahad',
  'Saad', 'Talha', 'Omar', 'Ibrahim', 'Yasir', 'Kamran', 'Imran', 'Asad', 'Faisal', 'Kashif',
  'Adnan', 'Waqas', 'Junaid', 'Rizwan', 'Shahid', 'Tariq', 'Farhan', 'Nadeem', 'Khalid', 'Zahid',
  'Salman', 'Arslan', 'Danish', 'Shoaib', 'Aamir', 'Sohail', 'Waseem', 'Naveed', 'Atif', 'Zubair',
  'Raza', 'Amir', 'Haris', 'Asif', 'Sajid', 'Naeem', 'Irfan', 'Babar', 'Rehan', 'Owais',
  'Moeen', 'Shayan', 'Taimoor', 'Haider', 'Muneeb', 'Umair', 'Ahsan', 'Shahzad', 'Akbar', 'Mubashir',
  // Female Names
  'Fatima', 'Ayesha', 'Zainab', 'Maryam', 'Khadija', 'Amina', 'Sana', 'Hira', 'Mahnoor', 'Anum',
  'Bushra', 'Nadia', 'Saima', 'Rabia', 'Sidra', 'Alina', 'Mehwish', 'Sadia', 'Uzma', 'Asma',
  'Noor', 'Iqra', 'Areeba', 'Kinza', 'Laiba', 'Nimra', 'Huma', 'Farah', 'Rubina', 'Tahira',
  'Fiza', 'Mishal', 'Komal', 'Sumera', 'Samina', 'Shabana', 'Nasreen', 'Parveen', 'Zunaira', 'Anam'
];

const pakistaniLastNames = [
  'Khan', 'Ahmed', 'Ali', 'Malik', 'Sheikh', 'Qureshi', 'Hashmi', 'Syed', 'Chaudhry', 'Butt',
  'Awan', 'Bhatti', 'Raja', 'Mirza', 'Gondal', 'Rana', 'Abbasi', 'Javed', 'Siddiqui', 'Ansari',
  'Raza', 'Shah', 'Hussain', 'Iqbal', 'Aslam', 'Mehmood', 'Farooq', 'Rehman', 'Karim', 'Latif',
  'Mughal', 'Niazi', 'Lodhi', 'Baloch', 'Durrani', 'Afridi', 'Yousaf', 'Aziz', 'Rashid', 'Anwar',
  'Baig', 'Khattak', 'Marwat', 'Bangash', 'Paracha', 'Gul', 'Zaman', 'Hayat', 'Akram', 'Naeem'
];

const pakistaniCities = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta',
  'Sialkot', 'Gujranwala', 'Hyderabad', 'Bahawalpur', 'Sargodha', 'Sukkur', 'Larkana', 'Sheikhupura',
  'Jhang', 'Rahim Yar Khan', 'Gujrat', 'Mardan', 'Kasur', 'Dera Ghazi Khan', 'Sahiwal', 'Okara',
  'Wah Cantt', 'Mingora', 'Mirpur', 'Chiniot', 'Kamoke', 'Abbottabad', 'Muzaffarabad', 'Nawabshah',
  'Kotri', 'Jacobabad', 'Shikarpur', 'Khuzdar', 'Hub', 'Zhob', 'Kohat', 'Mansehra', 'Swabi',
  'Nowshera', 'Bannu', 'Dera Ismail Khan', 'Chakwal', 'Jhelum', 'Attock', 'Vehari', 'Khanewal'
];

// Admin Fake Users
function AdminFakeUsers() {
  const { fakeUsers, addFakeUser, updateFakeUser, deleteFakeUser, items, participations, addFakeParticipation } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [showBulkForm, setShowBulkForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', city: '' });
  const [bulkCount, setBulkCount] = useState(20);
  const [selectedSchemeId, setSelectedSchemeId] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCount, setGeneratedCount] = useState(0);
  const [generatedTokens, setGeneratedTokens] = useState<string[]>([]);

  // Track used names and tokens to avoid repetition
  const usedNamesRef = useRef<Set<string>>(new Set());
  const usedTokensRef = useRef<Set<string>>(new Set());

  // Initialize used names from existing fake users
  useEffect(() => {
    usedNamesRef.current = new Set(fakeUsers.map(u => u.name.toLowerCase()));
    // Initialize used tokens from all participations
    usedTokensRef.current = new Set(participations.filter(p => p.token).map(p => p.token as string));
  }, [fakeUsers, participations]);

  // Get active items for scheme selection
  const activeItems = items.filter(i => i.isActive);

  // Generate unique token that doesn't exist in any participation
  const generateUniqueToken = (): string => {
    let token = '';
    let attempts = 0;
    const maxAttempts = 1000;
    
    while (attempts < maxAttempts) {
      token = Math.floor(100000 + Math.random() * 900000).toString();
      if (!usedTokensRef.current.has(token)) {
        usedTokensRef.current.add(token);
        return token;
      }
      attempts++;
    }
    
    // Fallback: add timestamp suffix
    token = Math.floor(100000 + Math.random() * 900000).toString() + Date.now().toString().slice(-2);
    usedTokensRef.current.add(token);
    return token;
  };

  const generateUniqueName = (): string => {
    let attempts = 0;
    const maxAttempts = 500;
    
    while (attempts < maxAttempts) {
      const firstName = pakistaniFirstNames[Math.floor(Math.random() * pakistaniFirstNames.length)];
      const lastName = pakistaniLastNames[Math.floor(Math.random() * pakistaniLastNames.length)];
      const fullName = `${firstName} ${lastName}`;
      
      if (!usedNamesRef.current.has(fullName.toLowerCase())) {
        usedNamesRef.current.add(fullName.toLowerCase());
        return fullName;
      }
      attempts++;
    }
    
    // If all combinations exhausted, add a random number
    const firstName = pakistaniFirstNames[Math.floor(Math.random() * pakistaniFirstNames.length)];
    const lastName = pakistaniLastNames[Math.floor(Math.random() * pakistaniLastNames.length)];
    const uniqueName = `${firstName} ${lastName} ${Math.floor(Math.random() * 100)}`;
    usedNamesRef.current.add(uniqueName.toLowerCase());
    return uniqueName;
  };

  const generatePhoneNumber = (): string => {
    const prefixes = ['0300', '0301', '0302', '0303', '0304', '0305', '0306', '0307', '0308', '0309',
                      '0310', '0311', '0312', '0313', '0314', '0315', '0316', '0317', '0318', '0319',
                      '0320', '0321', '0322', '0323', '0324', '0325', '0330', '0331', '0332', '0333',
                      '0334', '0335', '0336', '0340', '0341', '0342', '0343', '0344', '0345', '0346',
                      '0347', '0348', '0349'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const number = Math.floor(1000000 + Math.random() * 9000000);
    return `${prefix}-${number}`;
  };

  const generateRandomCity = (): string => {
    return pakistaniCities[Math.floor(Math.random() * pakistaniCities.length)];
  };

  const handleBulkGenerate = async () => {
    if (bulkCount <= 0 || bulkCount > 500) {
      alert('Please enter a number between 1 and 500');
      return;
    }

    setIsGenerating(true);
    setGeneratedCount(0);
    setGeneratedTokens([]);

    const newTokens: string[] = [];
    const selectedItem = items.find(i => i.id === selectedSchemeId);

    // Generate users in batches to avoid UI freeze
    const batchSize = 10;
    const totalBatches = Math.ceil(bulkCount / batchSize);

    for (let batch = 0; batch < totalBatches; batch++) {
      const usersToCreate = Math.min(batchSize, bulkCount - (batch * batchSize));
      
      for (let i = 0; i < usersToCreate; i++) {
        const name = generateUniqueName();
        const phone = generatePhoneNumber();
        const city = generateRandomCity();
        
        // Create fake user
        await addFakeUser({ name, phone, city });
        
        // If scheme is selected, create participation with unique token
        if (selectedSchemeId && selectedItem) {
          const token = generateUniqueToken();
          newTokens.push(token);
          
          // Add fake participation as pre-approved with token
          await addFakeParticipation({
            userId: `fake-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            userName: name,
            userPhone: phone,
            itemId: selectedSchemeId,
            itemName: selectedItem.name,
            token: token
          });
        }
        
        setGeneratedCount(prev => prev + 1);
      }
      
      // Small delay between batches for UI responsiveness
      await new Promise(resolve => setTimeout(resolve, 50));
    }

    setGeneratedTokens(newTokens);
    setIsGenerating(false);
    
    // Don't close the form - show success message with tokens
    if (!selectedSchemeId) {
      setShowBulkForm(false);
      setBulkCount(20);
    }
    // If scheme was selected, keep form open to show generated tokens
  };

  const resetForm = () => {
    setForm({ name: '', phone: '', city: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = () => {
    if (editingId) {
      updateFakeUser(editingId, form);
    } else {
      addFakeUser(form);
    }
    resetForm();
  };

  const handleDeleteAll = () => {
    if (confirm(`Are you sure you want to delete all ${fakeUsers.length} fake users?`)) {
      fakeUsers.forEach(user => deleteFakeUser(user.id));
    }
  };

  return (
    <div className="w-full max-w-full overflow-hidden">
      <div className="flex justify-between items-center mb-4 gap-2">
        <h2 className="text-white text-lg font-bold truncate">👥 Fake Users ({fakeUsers.length})</h2>
        <div className="flex gap-1 flex-shrink-0">
          <button
            onClick={() => { setShowBulkForm(true); setShowForm(false); }}
            className="bg-emerald-500 text-white px-2 py-1.5 rounded-lg font-semibold text-xs whitespace-nowrap"
          >
            ⚡ Bulk
          </button>
          <button
            onClick={() => { setShowForm(true); setShowBulkForm(false); }}
            className="bg-yellow-500 text-gray-900 px-2 py-1.5 rounded-lg font-semibold text-xs whitespace-nowrap"
          >
            + Add
          </button>
        </div>
      </div>

      {/* Bulk Generate Form */}
      {showBulkForm && (
        <div className="bg-gradient-to-r from-emerald-800 to-emerald-700 rounded-xl p-4 mb-4 border border-emerald-500 w-full overflow-hidden">
          <h3 className="text-white font-bold mb-3 text-sm flex items-center gap-2">
            ⚡ Bulk Generate Fake Users & Participants
          </h3>
          <p className="text-emerald-200 text-xs mb-3">
            Generate unique Pakistani names with random phone numbers and cities. Optionally join them to a scheme with unique tokens!
          </p>
          
          <div className="space-y-3">
            <div>
              <label className="text-emerald-200 text-xs block mb-1">Number of Users to Generate</label>
              <input
                type="number"
                min="1"
                max="500"
                placeholder="Enter number (1-500)"
                value={bulkCount}
                onChange={e => setBulkCount(Number(e.target.value))}
                disabled={isGenerating}
                className="bg-emerald-900 text-white rounded-lg px-3 py-2 w-full text-sm border border-emerald-600 focus:border-yellow-500 outline-none"
              />
              <p className="text-emerald-300 text-xs mt-1">
                💡 Available unique combinations: ~{pakistaniFirstNames.length * pakistaniLastNames.length - usedNamesRef.current.size}
              </p>
            </div>

            {/* Scheme Selection */}
            <div>
              <label className="text-emerald-200 text-xs block mb-1">🎰 Join Scheme (Optional)</label>
              <select
                value={selectedSchemeId}
                onChange={e => setSelectedSchemeId(e.target.value)}
                disabled={isGenerating}
                className="bg-emerald-900 text-white rounded-lg px-3 py-2 w-full text-sm border border-emerald-600 focus:border-yellow-500 outline-none"
              >
                <option value="">-- Don't join any scheme --</option>
                {activeItems.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.schemeId} - {item.name} (Fee: Rs. {item.participationFee.toLocaleString()})
                  </option>
                ))}
              </select>
              {selectedSchemeId && (
                <p className="text-yellow-400 text-xs mt-1">
                  ✅ Users will be auto-joined with unique 6-digit tokens (approved status)
                </p>
              )}
            </div>

            {isGenerating && (
              <div className="bg-emerald-900 rounded-lg p-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-emerald-200 text-sm">Generating...</span>
                  <span className="text-yellow-400 font-bold">{generatedCount}/{bulkCount}</span>
                </div>
                <div className="w-full bg-emerald-700 rounded-full h-2">
                  <div 
                    className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(generatedCount / bulkCount) * 100}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button 
                onClick={handleBulkGenerate} 
                disabled={isGenerating || bulkCount <= 0}
                className={`px-4 py-2 rounded-lg font-semibold text-sm flex-1 ${
                  isGenerating ? 'bg-gray-600 text-gray-400' : 'bg-yellow-500 text-gray-900'
                }`}
              >
                {isGenerating ? `⏳ Generating ${generatedCount}/${bulkCount}...` : `⚡ Generate ${bulkCount} Users`}
              </button>
              <button 
                onClick={() => setShowBulkForm(false)} 
                disabled={isGenerating}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm flex-1"
              >
                Cancel
              </button>
            </div>
          </div>

          {/* Generated Tokens Display */}
          {generatedTokens.length > 0 && !isGenerating && (
            <div className="p-3 bg-yellow-500/20 rounded-lg border border-yellow-500/50">
              <div className="flex justify-between items-center mb-2">
                <p className="text-yellow-400 text-sm font-bold">🎫 Generated Tokens ({generatedTokens.length})</p>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(generatedTokens.join('\n'));
                    alert('All tokens copied to clipboard!');
                  }}
                  className="bg-yellow-500 text-gray-900 px-2 py-1 rounded text-xs font-semibold"
                >
                  Copy All
                </button>
              </div>
              <div className="max-h-32 overflow-y-auto">
                <div className="flex flex-wrap gap-1">
                  {generatedTokens.slice(0, 50).map((token, i) => (
                    <span key={i} className="bg-emerald-800 text-yellow-400 px-2 py-0.5 rounded text-xs font-mono">
                      #{token}
                    </span>
                  ))}
                  {generatedTokens.length > 50 && (
                    <span className="text-yellow-300 text-xs">+{generatedTokens.length - 50} more...</span>
                  )}
                </div>
              </div>
              <p className="text-emerald-300 text-xs mt-2">
                ✅ {generatedTokens.length} participants added to scheme. They will appear in the participant count!
              </p>
              <button
                onClick={() => {
                  setShowBulkForm(false);
                  setBulkCount(20);
                  setSelectedSchemeId('');
                  setGeneratedTokens([]);
                }}
                className="w-full mt-2 bg-emerald-600 text-white py-2 rounded-lg text-sm font-semibold"
              >
                Done ✓
              </button>
            </div>
          )}

          {/* Preview of sample names */}
          {generatedTokens.length === 0 && (
            <div className="mt-4 p-3 bg-emerald-900/50 rounded-lg">
              <p className="text-emerald-300 text-xs mb-2">📋 Sample names that will be generated:</p>
              <div className="flex flex-wrap gap-1">
                {Array(5).fill(0).map((_, i) => {
                  const firstName = pakistaniFirstNames[Math.floor(Math.random() * pakistaniFirstNames.length)];
                  const lastName = pakistaniLastNames[Math.floor(Math.random() * pakistaniLastNames.length)];
                  return (
                    <span key={i} className="bg-emerald-800 text-emerald-200 px-2 py-0.5 rounded text-xs">
                      {firstName} {lastName}
                    </span>
                  );
                })}
                <span className="text-emerald-400 text-xs">...</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Single User Form */}
      {showForm && (
        <div className="bg-gray-800 rounded-xl p-4 mb-4 border border-gray-700 w-full overflow-hidden">
          <h3 className="text-white font-bold mb-3 text-sm">{editingId ? 'Edit' : 'Add'} Fake User</h3>
          <div className="space-y-3">
            <div>
              <label className="text-gray-400 text-xs block mb-1">Name</label>
              <input
                type="text"
                placeholder="Full name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full text-sm"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs block mb-1">Phone</label>
              <input
                type="text"
                placeholder="03XX-XXXXXXX"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full text-sm"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs block mb-1">City</label>
              <input
                type="text"
                placeholder="City name"
                value={form.city}
                onChange={e => setForm({ ...form, city: e.target.value })}
                className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full text-sm"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={handleSubmit} className="bg-yellow-500 text-gray-900 px-4 py-2 rounded-lg font-semibold text-sm flex-1">
                {editingId ? 'Update' : 'Create'}
              </button>
              <button onClick={resetForm} className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm flex-1">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete All Button */}
      {fakeUsers.length > 0 && !showForm && !showBulkForm && (
        <div className="mb-4">
          <button
            onClick={handleDeleteAll}
            className="w-full bg-red-500/20 text-red-400 py-2 rounded-lg text-sm font-semibold border border-red-500/30 hover:bg-red-500/30 transition-colors"
          >
            🗑️ Delete All {fakeUsers.length} Users
          </button>
        </div>
      )}

      {/* Users List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {fakeUsers.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p className="text-4xl mb-2">👥</p>
            <p className="text-sm">No fake users yet.</p>
            <p className="text-xs text-gray-500 mt-1">Use "Bulk" to generate multiple users at once!</p>
          </div>
        ) : (
          fakeUsers.map((user, index) => (
            <div key={user.id} className="bg-gray-800 rounded-lg p-3 flex justify-between items-center gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <span className="text-gray-500 text-xs w-6 flex-shrink-0">#{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-white font-semibold text-sm truncate">{user.name}</p>
                  <p className="text-gray-400 text-xs truncate">{user.phone} • {user.city}</p>
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => { setForm({ name: user.name, phone: user.phone, city: user.city }); setEditingId(user.id); setShowForm(true); setShowBulkForm(false); }}
                  className="text-blue-400 text-xs"
                >Edit</button>
                <button onClick={() => deleteFakeUser(user.id)} className="text-red-400 text-xs">Del</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// Admin Fake Reviews
function AdminFakeReviews() {
  const { fakeReviews, addFakeReview, updateFakeReview, deleteFakeReview } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ userName: '', city: '', rating: 5, comment: '', prizeName: '' });

  const resetForm = () => {
    setForm({ userName: '', city: '', rating: 5, comment: '', prizeName: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = () => {
    if (editingId) {
      updateFakeReview(editingId, form);
    } else {
      addFakeReview(form);
    }
    resetForm();
  };

  return (
    <div className="w-full max-w-full overflow-hidden">
      <div className="flex justify-between items-center mb-4 gap-2">
        <h2 className="text-white text-lg font-bold truncate">⭐ Fake Reviews</h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-yellow-500 text-gray-900 px-3 py-1.5 rounded-lg font-semibold text-sm whitespace-nowrap flex-shrink-0"
        >
          + Add
        </button>
      </div>

      {showForm && (
        <div className="bg-gray-800 rounded-xl p-4 mb-4 border border-gray-700 w-full overflow-hidden">
          <h3 className="text-white font-bold mb-3 text-sm">{editingId ? 'Edit' : 'Add'} Fake Review</h3>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Name</label>
                <input
                  type="text"
                  placeholder="User name"
                  value={form.userName}
                  onChange={e => setForm({ ...form, userName: e.target.value })}
                  className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full text-sm"
                />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">City</label>
                <input
                  type="text"
                  placeholder="City"
                  value={form.city}
                  onChange={e => setForm({ ...form, city: e.target.value })}
                  className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-gray-400 text-xs block mb-1">Prize Won (Optional)</label>
              <input
                type="text"
                placeholder="e.g., iPhone 15 Pro"
                value={form.prizeName}
                onChange={e => setForm({ ...form, prizeName: e.target.value })}
                className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full text-sm"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs block mb-1">Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setForm({ ...form, rating: star })}
                    className={`text-xl ${star <= form.rating ? 'text-yellow-400' : 'text-gray-600'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-gray-400 text-xs block mb-1">Review</label>
              <textarea
                placeholder="Review comment"
                value={form.comment}
                onChange={e => setForm({ ...form, comment: e.target.value })}
                className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full text-sm resize-none"
                rows={3}
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={handleSubmit} className="bg-yellow-500 text-gray-900 px-4 py-2 rounded-lg font-semibold text-sm flex-1">
                {editingId ? 'Update' : 'Create'}
              </button>
              <button onClick={resetForm} className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm flex-1">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {fakeReviews.map(review => (
          <div key={review.id} className="bg-gray-800 rounded-xl p-3 border border-gray-700">
            <div className="flex justify-between items-start gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-white font-bold text-sm">{review.userName}</p>
                  <p className="text-gray-400 text-xs">📍 {review.city}</p>
                </div>
                <div className="flex mt-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <span key={star} className={`text-sm ${star <= review.rating ? 'text-yellow-400' : 'text-gray-600'}`}>★</span>
                  ))}
                </div>
                {review.prizeName && <p className="text-yellow-400 text-xs mt-1">🏆 Won: {review.prizeName}</p>}
                <p className="text-gray-300 text-xs mt-1 line-clamp-2">{review.comment}</p>
              </div>
              <div className="flex flex-col gap-1 flex-shrink-0">
                <button
                  onClick={() => { setForm({ userName: review.userName, city: review.city, rating: review.rating, comment: review.comment, prizeName: review.prizeName || '' }); setEditingId(review.id); setShowForm(true); }}
                  className="text-blue-400 text-xs"
                >Edit</button>
                <button onClick={() => deleteFakeReview(review.id)} className="text-red-400 text-xs">Del</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Admin Fake Winners
function AdminFakeWinners() {
  const { fakeWinners, addFakeWinner, updateFakeWinner, deleteFakeWinner } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', city: '', prizeName: '', prizeImage: '', token: '', wonAt: '' });

  const resetForm = () => {
    setForm({ name: '', city: '', prizeName: '', prizeImage: '', token: generateToken(), wonAt: new Date().toISOString() });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = () => {
    if (editingId) {
      updateFakeWinner(editingId, form);
    } else {
      addFakeWinner(form);
    }
    resetForm();
  };

  return (
    <div className="w-full max-w-full overflow-hidden">
      <div className="flex justify-between items-center mb-4 gap-2">
        <h2 className="text-white text-lg font-bold truncate">🏆 Fake Winners</h2>
        <button
          onClick={() => { setForm({ ...form, token: generateToken(), wonAt: new Date().toISOString() }); setShowForm(true); }}
          className="bg-yellow-500 text-gray-900 px-3 py-1.5 rounded-lg font-semibold text-sm whitespace-nowrap flex-shrink-0"
        >
          + Add
        </button>
      </div>

      {showForm && (
        <div className="bg-gray-800 rounded-xl p-4 mb-4 border border-gray-700 w-full overflow-hidden">
          <h3 className="text-white font-bold mb-3 text-sm">{editingId ? 'Edit' : 'Add'} Fake Winner</h3>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Name</label>
                <input
                  type="text"
                  placeholder="Winner name"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full text-sm"
                />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">City</label>
                <input
                  type="text"
                  placeholder="City"
                  value={form.city}
                  onChange={e => setForm({ ...form, city: e.target.value })}
                  className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-gray-400 text-xs block mb-1">Prize Name</label>
              <input
                type="text"
                placeholder="e.g., iPhone 15 Pro Max"
                value={form.prizeName}
                onChange={e => setForm({ ...form, prizeName: e.target.value })}
                className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full text-sm"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs block mb-1">Prize Image URL</label>
              <input
                type="text"
                placeholder="https://..."
                value={form.prizeImage}
                onChange={e => setForm({ ...form, prizeImage: e.target.value })}
                className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Token</label>
                <input
                  type="text"
                  placeholder="6-digit token"
                  value={form.token}
                  onChange={e => setForm({ ...form, token: e.target.value })}
                  className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full text-sm"
                />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Won Date</label>
                <input
                  type="date"
                  value={form.wonAt ? form.wonAt.split('T')[0] : ''}
                  onChange={e => setForm({ ...form, wonAt: new Date(e.target.value).toISOString() })}
                  className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full text-sm"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={handleSubmit} className="bg-yellow-500 text-gray-900 px-4 py-2 rounded-lg font-semibold text-sm flex-1">
                {editingId ? 'Update' : 'Create'}
              </button>
              <button onClick={resetForm} className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm flex-1">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {fakeWinners.map(winner => (
          <div key={winner.id} className="bg-gray-800 rounded-xl p-3 border border-gray-700">
            <div className="flex gap-3">
              {winner.prizeImage && (
                <img src={winner.prizeImage} alt={winner.prizeName} className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-white font-bold text-sm truncate">{winner.name}</p>
                <p className="text-gray-400 text-xs">📍 {winner.city}</p>
                <p className="text-yellow-400 text-xs truncate">🏆 {winner.prizeName}</p>
                <div className="flex justify-between items-center mt-1">
                  <p className="text-gray-400 text-xs">#{winner.token}</p>
                  <p className="text-gray-500 text-xs">{new Date(winner.wonAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex flex-col gap-1 flex-shrink-0">
                <button
                  onClick={() => { setForm({ name: winner.name, city: winner.city, prizeName: winner.prizeName, prizeImage: winner.prizeImage || '', token: winner.token, wonAt: winner.wonAt }); setEditingId(winner.id); setShowForm(true); }}
                  className="text-blue-400 text-xs"
                >Edit</button>
                <button onClick={() => deleteFakeWinner(winner.id)} className="text-red-400 text-xs">Del</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Admin Settings
function AdminSettings() {
  const { appSettings, updateAppSettings } = useApp();
  const [appName, setAppName] = useState(appSettings.appName);
  const [appLogo, setAppLogo] = useState(appSettings.appLogo);
  const [splashLogo, setSplashLogo] = useState(appSettings.splashLogo || '');
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingSplash, setIsUploadingSplash] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [splashUploadProgress, setSplashUploadProgress] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  // Update local state when appSettings change
  useEffect(() => {
    setAppName(appSettings.appName);
    setAppLogo(appSettings.appLogo);
    setSplashLogo(appSettings.splashLogo || '');
  }, [appSettings]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!isValidImageType(file)) {
      alert('Please upload a valid image file (JPG, PNG, WebP, GIF)');
      return;
    }

    // Validate file size (max 5MB)
    if (!isValidFileSize(file, 5)) {
      alert('File size must be less than 5MB');
      return;
    }

    setIsUploading(true);
    setUploadProgress('Compressing image...');

    try {
      const compressedLogo = await compressLogo(file);
      setAppLogo(compressedLogo);
      setUploadProgress(`Compressed to ${getBase64SizeKB(compressedLogo)}KB`);
      
      setTimeout(() => setUploadProgress(''), 3000);
    } catch (error) {
      console.error('Error compressing logo:', error);
      alert('Error compressing image. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSplashLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isValidImageType(file)) {
      alert('Please upload a valid image file (JPG, PNG, WebP, GIF)');
      return;
    }

    if (!isValidFileSize(file, 5)) {
      alert('File size must be less than 5MB');
      return;
    }

    setIsUploadingSplash(true);
    setSplashUploadProgress('Compressing image...');

    try {
      const compressedLogo = await compressLogo(file);
      setSplashLogo(compressedLogo);
      setSplashUploadProgress(`Compressed to ${getBase64SizeKB(compressedLogo)}KB`);
      
      setTimeout(() => setSplashUploadProgress(''), 3000);
    } catch (error) {
      console.error('Error compressing splash logo:', error);
      alert('Error compressing image. Please try again.');
    } finally {
      setIsUploadingSplash(false);
    }
  };

  const handleRemoveSplashLogo = () => {
    setSplashLogo('');
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage('');

    try {
      await updateAppSettings({
        appName,
        appLogo,
        splashLogo
      });
      setSaveMessage('✅ Settings saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setSaveMessage('❌ Error saving settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveLogo = () => {
    setAppLogo('');
  };

  return (
    <div className="w-full max-w-full overflow-hidden">
      <h2 className="text-white text-lg font-bold mb-4">⚙️ App Settings</h2>

      <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 space-y-6">
        {/* App Logo */}
        <div>
          <label className="text-gray-400 text-sm block mb-2">App Logo</label>
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              {appLogo ? (
                <img 
                  src={appLogo} 
                  alt="App Logo" 
                  className="w-20 h-20 rounded-xl object-cover border-2 border-yellow-500"
                />
              ) : (
                <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-xl flex items-center justify-center">
                  <span className="text-3xl">🎰</span>
                </div>
              )}
            </div>
            <div className="flex-1 space-y-2">
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
                id="logo-upload"
                disabled={isUploading}
              />
              <label
                htmlFor="logo-upload"
                className={`block w-full p-3 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${
                  isUploading 
                    ? 'border-yellow-500 bg-yellow-500/10' 
                    : 'border-gray-600 hover:border-yellow-500'
                }`}
              >
                {isUploading ? (
                  <span className="text-yellow-400 text-sm">{uploadProgress}</span>
                ) : (
                  <>
                    <span className="text-gray-400 text-sm">📷 Click to upload logo</span>
                    <p className="text-gray-500 text-xs mt-1">PNG, JPG (max 5MB) - Auto compressed</p>
                  </>
                )}
              </label>
              {appLogo && (
                <button
                  onClick={handleRemoveLogo}
                  className="w-full bg-red-500/20 text-red-400 py-2 rounded-lg text-sm border border-red-500/30 hover:bg-red-500/30"
                >
                  🗑️ Remove Logo
                </button>
              )}
            </div>
          </div>
          {uploadProgress && !isUploading && (
            <p className="text-green-400 text-xs mt-2">{uploadProgress}</p>
          )}
        </div>

        {/* Splash Screen Logo */}
        <div>
          <label className="text-gray-400 text-sm block mb-2">🌟 Splash Screen Logo</label>
          <p className="text-gray-500 text-xs mb-2">This logo will be displayed on the splash screen when app starts</p>
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              {splashLogo ? (
                <img 
                  src={splashLogo} 
                  alt="Splash Logo" 
                  className="w-20 h-20 rounded-xl object-cover border-2 border-yellow-500"
                />
              ) : (
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-700 to-emerald-900 rounded-xl flex items-center justify-center border-2 border-emerald-600 relative overflow-hidden">
                  <span className="text-3xl animate-bounce">🏆</span>
                  <div className="absolute top-1 right-1 text-yellow-400 text-xs">✨</div>
                  <div className="absolute bottom-1 left-1 text-yellow-400 text-xs">⭐</div>
                </div>
              )}
            </div>
            <div className="flex-1 space-y-2">
              <input
                type="file"
                accept="image/*"
                onChange={handleSplashLogoUpload}
                className="hidden"
                id="splash-logo-upload"
                disabled={isUploadingSplash}
              />
              <label
                htmlFor="splash-logo-upload"
                className={`block w-full p-3 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${
                  isUploadingSplash 
                    ? 'border-yellow-500 bg-yellow-500/10' 
                    : 'border-gray-600 hover:border-yellow-500'
                }`}
              >
                {isUploadingSplash ? (
                  <span className="text-yellow-400 text-sm">{splashUploadProgress}</span>
                ) : (
                  <>
                    <span className="text-gray-400 text-sm">📷 Upload Splash Logo</span>
                    <p className="text-gray-500 text-xs mt-1">PNG, JPG (max 5MB) - Auto compressed</p>
                  </>
                )}
              </label>
              {splashLogo && (
                <button
                  onClick={handleRemoveSplashLogo}
                  className="w-full bg-red-500/20 text-red-400 py-2 rounded-lg text-sm border border-red-500/30 hover:bg-red-500/30"
                >
                  🗑️ Remove Splash Logo
                </button>
              )}
            </div>
          </div>
          {splashUploadProgress && !isUploadingSplash && (
            <p className="text-green-400 text-xs mt-2">{splashUploadProgress}</p>
          )}
          <p className="text-emerald-400 text-xs mt-2">💡 If no splash logo is set, a placeholder animation will be shown</p>
        </div>

        {/* App Name */}
        <div>
          <label className="text-gray-400 text-sm block mb-2">App Name</label>
          <input
            type="text"
            value={appName}
            onChange={e => setAppName(e.target.value)}
            placeholder="Enter app name"
            className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 border border-gray-600 focus:border-yellow-500 outline-none"
          />
          <p className="text-gray-500 text-xs mt-1">This will be displayed in the header and title</p>
        </div>

        {/* Preview */}
        <div>
          <label className="text-gray-400 text-sm block mb-2">Preview</label>
          <div className="bg-gradient-to-r from-emerald-800 to-emerald-700 rounded-xl p-4 border border-emerald-600">
            <div className="flex items-center gap-3">
              {appLogo ? (
                <img 
                  src={appLogo} 
                  alt={appName} 
                  className="w-12 h-12 rounded-full object-cover border-2 border-yellow-400"
                />
              ) : (
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">
                  <span className="text-emerald-900 font-bold text-xl">🎰</span>
                </div>
              )}
              <div>
                <h3 className="text-yellow-400 font-bold text-lg">{appName || 'Luck Bazar'}</h3>
                <p className="text-emerald-200 text-xs">Pakistan's #1 Lucky Draw</p>
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-4 border-t border-gray-700">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className={`w-full py-3 rounded-lg font-bold text-sm transition-all ${
              isSaving 
                ? 'bg-gray-600 text-gray-400' 
                : 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-gray-900 hover:shadow-lg hover:shadow-yellow-500/25'
            }`}
          >
            {isSaving ? '⏳ Saving...' : '💾 Save Settings'}
          </button>
          {saveMessage && (
            <p className={`text-center text-sm mt-2 ${saveMessage.includes('✅') ? 'text-green-400' : 'text-red-400'}`}>
              {saveMessage}
            </p>
          )}
        </div>
      </div>

      {/* Additional Settings Info */}
      <div className="mt-6 bg-gray-800/50 rounded-xl p-4 border border-gray-700">
        <h3 className="text-yellow-400 font-bold text-sm mb-2">ℹ️ Settings Information</h3>
        <ul className="text-gray-400 text-xs space-y-1">
          <li>• Logo is automatically compressed to reduce file size</li>
          <li>• Recommended logo size: 200x200 pixels</li>
          <li>• Settings sync in real-time across all devices</li>
          <li>• App name appears in header and browser title</li>
        </ul>
      </div>
    </div>
  );
}

// Admin Slider Images
function AdminSliderImages() {
  const { appSettings, updateAppSettings } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoadingDefaults, setIsLoadingDefaults] = useState(false);
  const [form, setForm] = useState({
    imageUrl: '',
    title: '',
    subtitle: '',
    bgGradient: 'from-yellow-500 via-yellow-400 to-amber-500'
  });

  // Get slider images from appSettings or use defaults
  const dbSliderImages = appSettings?.sliderImages || [];
  
  // If no database images OR empty array, use defaultPromoSlides and convert to SliderImage format
  const sliderImages = (Array.isArray(dbSliderImages) && dbSliderImages.length > 0) ? dbSliderImages : defaultPromoSlides.map((slide, idx) => ({
    id: String(slide.id),
    imageUrl: slide.image || '',
    title: slide.title,
    subtitle: slide.subtitle,
    bgGradient: slide.gradient,
    icon: slide.icon,
    order: idx,
    isActive: true,
    createdAt: new Date().toISOString()
  }));
  
  // Load default slides to database if not present
  const loadDefaultSlides = async () => {
    if (dbSliderImages.length === 0) {
      setIsLoadingDefaults(true);
      const defaultSlides = defaultPromoSlides.map((slide, idx) => ({
        id: String(slide.id),
        imageUrl: slide.image || '',
        title: slide.title,
        subtitle: slide.subtitle,
        bgGradient: slide.gradient,
        icon: slide.icon,
        order: idx,
        isActive: true,
        createdAt: new Date().toISOString()
      }));
      await updateAppSettings({ sliderImages: defaultSlides });
      setIsLoadingDefaults(false);
    }
  };

  const gradientOptions = [
    { label: 'Gold', value: 'from-yellow-500 via-yellow-400 to-amber-500' },
    { label: 'Blue Purple', value: 'from-blue-500 via-purple-500 to-pink-500' },
    { label: 'Emerald', value: 'from-emerald-500 via-green-500 to-teal-500' },
    { label: 'Red Orange', value: 'from-red-500 via-rose-500 to-orange-500' },
    { label: 'Purple', value: 'from-purple-500 via-violet-500 to-indigo-500' },
  ];

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isValidImageType(file)) {
      alert('Please upload a valid image file');
      return;
    }

    setIsUploading(true);
    try {
      const compressed = await compressItemImage(file);
      setForm({ ...form, imageUrl: compressed });
    } catch (error) {
      console.error('Error compressing image:', error);
      alert('Error uploading image');
    }
    setIsUploading(false);
  };

  const resetForm = () => {
    setForm({
      imageUrl: '',
      title: '',
      subtitle: '',
      bgGradient: 'from-yellow-500 via-yellow-400 to-amber-500'
    });
    setEditingIdx(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    const newSlide = {
      id: editingIdx !== null ? sliderImages[editingIdx].id : `slide-${Date.now()}`,
      imageUrl: form.imageUrl,
      title: form.title,
      subtitle: form.subtitle,
      bgGradient: form.bgGradient,
      order: editingIdx !== null ? sliderImages[editingIdx].order : sliderImages.length,
      isActive: true,
      createdAt: editingIdx !== null ? sliderImages[editingIdx].createdAt : new Date().toISOString()
    };

    let updatedSlides;
    if (editingIdx !== null) {
      updatedSlides = [...sliderImages];
      updatedSlides[editingIdx] = newSlide;
    } else {
      updatedSlides = [...sliderImages, newSlide];
    }

    await updateAppSettings({ sliderImages: updatedSlides });
    resetForm();
  };

  const handleDelete = async (idx: number) => {
    const updatedSlides = sliderImages.filter((_: unknown, i: number) => i !== idx);
    await updateAppSettings({ sliderImages: updatedSlides });
  };

  const handleEdit = (idx: number) => {
    const slide = sliderImages[idx];
    setForm({
      imageUrl: slide.imageUrl,
      title: slide.title,
      subtitle: slide.subtitle,
      bgGradient: slide.bgGradient
    });
    setEditingIdx(idx);
    setShowForm(true);
  };

  return (
    <div className="w-full max-w-full overflow-hidden">
      <div className="flex justify-between items-center mb-4 gap-2">
        <h2 className="text-white text-lg font-bold truncate">🖼️ Slider Images ({sliderImages.length})</h2>
        <div className="flex gap-1 flex-shrink-0">
          {dbSliderImages.length === 0 && (
            <button
              onClick={loadDefaultSlides}
              disabled={isLoadingDefaults}
              className="bg-emerald-500 text-white px-2 py-1.5 rounded-lg font-semibold text-xs whitespace-nowrap"
            >
              {isLoadingDefaults ? '⏳' : '📥'} Defaults
            </button>
          )}
          <button
            onClick={() => setShowForm(true)}
            className="bg-yellow-500 text-gray-900 px-3 py-1.5 rounded-lg font-semibold text-sm whitespace-nowrap"
          >
            + Add
          </button>
        </div>
      </div>

      <p className="text-gray-400 text-xs mb-4">
        {dbSliderImages.length === 0 
          ? '📢 Showing 10 default promotional slides. Click "Defaults" to save to database, or add your own.'
          : 'Upload promotional images for the home screen slider. Images will auto-rotate.'
        }
      </p>

      {showForm && (
        <div className="bg-gray-800 rounded-xl p-4 mb-4 border border-gray-700">
          <h3 className="text-white font-bold mb-3 text-sm">{editingIdx !== null ? 'Edit' : 'Add'} Slider Image</h3>
          <div className="space-y-3">
            <div>
              <label className="text-gray-400 text-xs block mb-1">Slide Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="slider-image-upload"
              />
              <label
                htmlFor="slider-image-upload"
                className="block w-full p-4 border-2 border-dashed border-gray-600 rounded-lg text-center cursor-pointer hover:border-yellow-500 transition-colors"
              >
                {isUploading ? (
                  <span className="text-yellow-400 text-sm">Uploading...</span>
                ) : form.imageUrl ? (
                  <div>
                    <img src={form.imageUrl} alt="Preview" className="h-20 mx-auto rounded-lg mb-2" />
                    <span className="text-green-400 text-xs">✓ Image uploaded</span>
                  </div>
                ) : (
                  <div>
                    <span className="text-gray-400 text-sm">📷 Click to upload image</span>
                    <p className="text-gray-500 text-xs mt-1">PNG, JPG (auto-compressed)</p>
                  </div>
                )}
              </label>
              <p className="text-gray-500 text-xs mt-1">Or enter image URL:</p>
              <input
                type="text"
                placeholder="https://..."
                value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                onChange={e => setForm({ ...form, imageUrl: e.target.value })}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm mt-1"
              />
            </div>

            <div>
              <label className="text-gray-400 text-xs block mb-1">Title</label>
              <input
                type="text"
                placeholder="e.g., Win Amazing Prizes!"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-gray-400 text-xs block mb-1">Subtitle</label>
              <input
                type="text"
                placeholder="e.g., Participate now and win!"
                value={form.subtitle}
                onChange={e => setForm({ ...form, subtitle: e.target.value })}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-gray-400 text-xs block mb-1">Background Color</label>
              <div className="grid grid-cols-5 gap-2">
                {gradientOptions.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm({ ...form, bgGradient: opt.value })}
                    className={`h-8 rounded-lg bg-gradient-to-r ${opt.value} ${form.bgGradient === opt.value ? 'ring-2 ring-white' : ''}`}
                    title={opt.label}
                  />
                ))}
              </div>
            </div>

            {(form.imageUrl || form.title) && (
              <div>
                <label className="text-gray-400 text-xs block mb-1">Preview</label>
                <div className={`relative bg-gradient-to-r ${form.bgGradient} rounded-xl h-20 overflow-hidden`}>
                  {form.imageUrl && (
                    <img src={form.imageUrl} alt="Preview" className="absolute right-0 top-0 h-full w-auto object-cover opacity-80" />
                  )}
                  <div className="absolute inset-0 p-3 flex flex-col justify-center">
                    <p className="text-white font-bold text-sm truncate">{form.title || 'Title here'}</p>
                    <p className="text-white/80 text-xs truncate">{form.subtitle || 'Subtitle here'}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button onClick={handleSubmit} className="bg-yellow-500 text-gray-900 px-4 py-2 rounded-lg font-semibold text-sm flex-1">
                {editingIdx !== null ? 'Update' : 'Add Slide'}
              </button>
              <button onClick={resetForm} className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm flex-1">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {sliderImages.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p className="text-4xl mb-2">🖼️</p>
            <p className="text-sm">No slider images yet.</p>
            <p className="text-xs text-gray-500 mt-1">Add promotional images to display on home screen.</p>
          </div>
        ) : (
          sliderImages.map((slide: { id: string; imageUrl: string; title: string; subtitle: string; bgGradient: string; icon?: string }, idx: number) => (
            <div key={slide.id} className="bg-gray-800 rounded-xl p-3 border border-gray-700">
              <div className="flex gap-3">
                {slide.imageUrl ? (
                  <img src={slide.imageUrl} alt={slide.title} className="w-20 h-14 rounded-lg object-cover flex-shrink-0" />
                ) : (
                  <div className={`w-20 h-14 rounded-lg bg-gradient-to-r ${slide.bgGradient} flex items-center justify-center flex-shrink-0`}>
                    <span className="text-2xl">{slide.icon || '🎁'}</span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-white font-bold text-sm truncate">{slide.title}</p>
                  <p className="text-gray-400 text-xs truncate">{slide.subtitle}</p>
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => handleEdit(idx)} className="text-blue-400 text-xs">Edit</button>
                    <button onClick={() => handleDelete(idx)} className="text-red-400 text-xs">Delete</button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// Admin Real Users - Extract from participations since we don't have users collection
function AdminRealUsers() {
  const { participations, items } = useApp();
  
  // Extract unique real users from participations (exclude fake participants)
  const realParticipations = participations.filter(p => !p.isFakeParticipant && !p.isFake);
  
  // Group by unique userId
  const userMap = new Map<string, { name: string; phone: string; participations: typeof realParticipations }>();
  
  realParticipations.forEach(p => {
    if (!userMap.has(p.userId)) {
      userMap.set(p.userId, {
        name: p.userName,
        phone: p.userPhone,
        participations: []
      });
    }
    userMap.get(p.userId)!.participations.push(p);
  });

  const realUsers = Array.from(userMap.entries()).map(([userId, data]) => ({
    id: userId,
    name: data.name,
    phone: data.phone,
    participations: data.participations
  }));

  const getUserStats = (userParticipations: typeof realParticipations) => {
    const approved = userParticipations.filter(p => p.status === 'approved').length;
    const pending = userParticipations.filter(p => p.status === 'pending').length;
    const rejected = userParticipations.filter(p => p.status === 'rejected').length;
    const totalPaid = userParticipations
      .filter(p => p.status === 'approved')
      .reduce((sum, p) => {
        const item = items.find(i => i.id === p.itemId);
        return sum + (item?.participationFee || 0);
      }, 0);
    return { total: userParticipations.length, approved, pending, rejected, totalPaid };
  };

  return (
    <div className="w-full max-w-full overflow-hidden">
      <h2 className="text-white text-lg font-bold mb-4">👤 Real Users ({realUsers.length})</h2>
      <p className="text-gray-400 text-xs mb-4">Real users extracted from participation history.</p>

      {realUsers.length === 0 ? (
        <div className="text-center py-8 text-gray-400 bg-gray-800 rounded-xl">
          <p className="text-4xl mb-2">👤</p>
          <p className="text-sm">No real users yet.</p>
          <p className="text-xs text-gray-500 mt-1">Users will appear here when they submit payments.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {realUsers.map((user, idx) => {
            const stats = getUserStats(user.participations);
            return (
              <div key={user.id} className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                <div className="flex justify-between items-start gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-white font-bold text-sm truncate">{user.name}</p>
                      <p className="text-gray-500 text-xs">{user.phone}</p>
                    </div>
                  </div>
                  <span className="text-gray-500 text-xs">#{idx + 1}</span>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-700">
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="bg-gray-700 rounded-lg p-2">
                      <p className="text-white font-bold text-sm">{stats.total}</p>
                      <p className="text-gray-400 text-xs">Total</p>
                    </div>
                    <div className="bg-green-500/20 rounded-lg p-2">
                      <p className="text-green-400 font-bold text-sm">{stats.approved}</p>
                      <p className="text-green-400/70 text-xs">OK</p>
                    </div>
                    <div className="bg-yellow-500/20 rounded-lg p-2">
                      <p className="text-yellow-400 font-bold text-sm">{stats.pending}</p>
                      <p className="text-yellow-400/70 text-xs">Wait</p>
                    </div>
                    <div className="bg-red-500/20 rounded-lg p-2">
                      <p className="text-red-400 font-bold text-sm">{stats.rejected}</p>
                      <p className="text-red-400/70 text-xs">No</p>
                    </div>
                  </div>
                  <div className="mt-2 bg-gradient-to-r from-yellow-500/20 to-amber-500/20 rounded-lg p-2 text-center">
                    <p className="text-yellow-400 font-bold">Rs. {stats.totalPaid.toLocaleString()}</p>
                    <p className="text-yellow-400/70 text-xs">Total Paid</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Admin Collection
function AdminCollection() {
  const { items, participations, fakeWinners } = useApp();

  const getCollectionStats = () => {
    return items.map(item => {
      const itemParticipations = participations.filter(p => p.itemId === item.id);
      const realParticipations = itemParticipations.filter(p => !p.isFakeParticipant && p.status === 'approved');
      const realCollection = realParticipations.length * item.participationFee;
      const realCount = realParticipations.length;
      const fakeCount = item.fakeParticipantCount || 0;
      const fakeCollection = fakeCount * item.participationFee;
      const totalParticipants = realCount + fakeCount;
      const pendingPayments = itemParticipations.filter(p => p.status === 'pending' && !p.isFakeParticipant).length;
      const pendingAmount = pendingPayments * item.participationFee;
      const hasWinner = fakeWinners.some(w => w.prizeName === item.name);
      return { item, realCount, realCollection, fakeCount, fakeCollection, totalParticipants, pendingPayments, pendingAmount, hasWinner };
    });
  };

  const stats = getCollectionStats();
  const totalRealCollection = stats.reduce((sum, s) => sum + s.realCollection, 0);
  const totalPendingAmount = stats.reduce((sum, s) => sum + s.pendingAmount, 0);
  const totalFakeCollection = stats.reduce((sum, s) => sum + s.fakeCollection, 0);

  return (
    <div className="w-full max-w-full overflow-hidden">
      <h2 className="text-white text-lg font-bold mb-4">💰 Collection Overview</h2>

      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-3">
          <p className="text-white/80 text-xs">💵 Real</p>
          <p className="text-white font-bold text-lg">Rs. {totalRealCollection.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-yellow-500 to-amber-600 rounded-xl p-3">
          <p className="text-white/80 text-xs">⏳ Pending</p>
          <p className="text-white font-bold text-lg">Rs. {totalPendingAmount.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl p-3">
          <p className="text-white/80 text-xs">🎭 Fake</p>
          <p className="text-white font-bold text-lg">Rs. {totalFakeCollection.toLocaleString()}</p>
        </div>
      </div>

      <p className="text-emerald-400 text-xs mb-4 bg-emerald-500/10 p-2 rounded-lg">
        💡 <strong>Real</strong> = actual money. <strong>Fake</strong> = shown for FOMO only.
      </p>

      <h3 className="text-yellow-400 font-bold text-sm mb-3">📦 By Scheme</h3>
      
      <div className="space-y-3">
        {stats.map(({ item, realCount, realCollection, fakeCount, fakeCollection, totalParticipants, pendingPayments, pendingAmount, hasWinner }) => (
          <div key={item.id} className={`bg-gray-800 rounded-xl p-4 border ${hasWinner ? 'border-yellow-500/50' : 'border-gray-700'}`}>
            <div className="flex gap-3 mb-3">
              {item.images[0] && (
                <img src={item.images[0]} alt={item.name} className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="bg-yellow-500 text-gray-900 px-1.5 py-0.5 rounded text-xs font-bold">{item.schemeId}</span>
                  {hasWinner && <span className="bg-green-500 text-white px-1.5 py-0.5 rounded text-xs">🏆</span>}
                </div>
                <p className="text-white font-bold text-sm truncate mt-1">{item.name}</p>
                <p className="text-gray-400 text-xs">Fee: Rs. {item.participationFee.toLocaleString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-green-500/10 rounded-lg p-2 border border-green-500/20">
                <p className="text-green-400 font-semibold mb-1">💵 Real</p>
                <p className="text-white">Users: <span className="font-bold">{realCount}</span></p>
                <p className="text-green-400 font-bold">Rs. {realCollection.toLocaleString()}</p>
              </div>
              <div className="bg-purple-500/10 rounded-lg p-2 border border-purple-500/20">
                <p className="text-purple-400 font-semibold mb-1">🎭 Fake</p>
                <p className="text-white">Display: <span className="font-bold">{fakeCount}</span></p>
                <p className="text-purple-400 font-bold">Rs. {fakeCollection.toLocaleString()}</p>
              </div>
            </div>

            {pendingPayments > 0 && (
              <div className="mt-2 bg-yellow-500/10 rounded-lg p-2 border border-yellow-500/20">
                <p className="text-yellow-400 text-xs">
                  ⏳ {pendingPayments} pending = Rs. {pendingAmount.toLocaleString()}
                </p>
              </div>
            )}

            <div className="mt-2 bg-gray-700 rounded-lg p-2">
              <p className="text-gray-400 text-xs">
                👁 Shown to users: <span className="text-white font-bold">{totalParticipants}</span> participants
              </p>
            </div>
          </div>
        ))}
      </div>

      {fakeWinners.length > 0 && (
        <>
          <h3 className="text-yellow-400 font-bold text-sm mt-6 mb-3">🏆 Fake Winners</h3>
          <div className="space-y-2">
            {fakeWinners.map(winner => (
              <div key={winner.id} className="bg-gray-800 rounded-lg p-3 flex items-center gap-3 border border-yellow-500/30">
                <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center text-gray-900 font-bold text-xs">🏆</div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-sm truncate">{winner.name}</p>
                  <p className="text-gray-400 text-xs">{winner.prizeName} • #{winner.token}</p>
                </div>
                <span className="text-yellow-400 text-xs">{new Date(winner.wonAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
