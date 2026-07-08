import React from 'react';
import { BiMessageSquareError, BiVideo } from 'react-icons/bi';

const ActiveSessionBlocked = ({ activePath }) => {
  const handleGoToActiveMeeting = () => {
    if (activePath) {
      window.location.href = activePath;
    } else {
      window.location.href = '/';
    }
  };

  return (
    <div 
      id="active-session-blocked-container" 
      className="flex flex-col min-h-screen w-screen mesh-gradient text-white items-center justify-center p-6 sm:p-12 overflow-hidden relative"
    >
      {/* Decorative Background Elements */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-600/10 rounded-full blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] animate-pulse delay-1000"></div>

      <div className="max-w-xl w-full flex flex-col items-center z-10">
        
        {/* Header Section */}
        <div className="text-center mb-8 animate-in fade-in slide-in-from-top-10 duration-1000">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800/30 border border-zinc-700/30 mb-6 glass">
            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></span>
            <span className="text-[10px] font-bold tracking-widest uppercase text-indigo-300">Session Guard Active</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black mb-4 tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-zinc-500">
            Nook <span className="text-indigo-500">Video</span>
          </h1>
          <p className="text-zinc-500 text-sm max-w-sm mx-auto font-medium">
            Securing your audio and video workspace.
          </p>
        </div>

        {/* Content Card */}
        <div className="w-full glass rounded-[32px] p-8 sm:p-10 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] border border-white/5 relative overflow-hidden animate-in fade-in fill-mode-both duration-1000 delay-200">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          
          <div className="flex flex-col items-center text-center gap-6">
            <div className="w-16 h-16 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <BiMessageSquareError className="w-8 h-8" />
            </div>

            <h2 className="text-xl font-bold tracking-tight">
              Active Session Already
            </h2>

            <p className="text-zinc-400 text-sm leading-relaxed">
              We detected that you already have an active call or meeting session running in another tab. 
              To protect your camera and microphone resources and prevent echo, only one tab is allowed.
            </p>

            {activePath && (
              <div className="w-full bg-zinc-950/50 border border-zinc-800/80 rounded-2xl p-4 text-left">
                <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">Active Call Location</span>
                <span className="font-mono text-xs text-zinc-300 break-all">{activePath}</span>
              </div>
            )}

            <div className="w-full mt-4">
              <button 
                id="go-to-active-meeting-btn"
                onClick={handleGoToActiveMeeting}
                className="w-full flex items-center justify-center gap-3 bg-white text-black font-black text-xs uppercase tracking-widest p-4 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:bg-zinc-200 cursor-pointer"
              >
                <BiVideo className="w-4 h-4" />
                Go to Active Meeting
              </button>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center animate-in fade-in fill-mode-both duration-1000 delay-500">
          <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-wider">
            Close the other meeting tab or go to the active session to continue.
          </p>
        </div>

      </div>
    </div>
  );
};

export default ActiveSessionBlocked;

