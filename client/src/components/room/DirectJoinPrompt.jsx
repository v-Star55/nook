import React from 'react';

const DirectJoinPrompt = ({ roomId, emailInput, setEmailInput, onSubmit }) => {
  return (
    <div className="flex flex-col min-h-screen w-screen mesh-gradient text-white items-center justify-center p-6 sm:p-12 overflow-hidden relative">
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-600/10 rounded-full blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] animate-pulse delay-1000"></div>

      <div className="max-w-md w-full flex flex-col items-center z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black mb-2 tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-zinc-500">
            Join meeting: <span className="text-indigo-500">{roomId}</span>
          </h1>
          <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">
            Enter your identity details to join this workspace
          </p>
        </div>

        <div className="w-full glass rounded-[24px] p-6 shadow-2xl border border-white/5 relative overflow-hidden animate-in fade-in fill-mode-both duration-1000 delay-200">
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Your Email</label>
              <input 
                required
                id="direct-join-email"
                className="bg-zinc-950/50 border border-zinc-800 p-4 text-sm rounded-2xl text-zinc-100 outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/5 transition-all" 
                type="email" 
                placeholder="Enter your email to join" 
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
              />
            </div>

            <button 
              id="direct-join-btn"
              className="w-full mt-2 flex items-center justify-center gap-3 bg-white text-black font-black text-xs uppercase tracking-widest p-4 rounded-2xl hover:bg-zinc-200 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-white/5 group"
            >
              Join Call
              <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DirectJoinPrompt;
