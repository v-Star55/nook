import {useEffect, useState} from 'react'
import { useNavigate } from "react-router-dom";
import { useSocket } from '../context/SocketContext';
import {nanoid} from 'nanoid';
import { getCookie } from '../utils/cookies';
import ActiveSessionBlocked from '../components/ActiveSessionBlocked';

const Home = () => {
    const [emailId,setEmailId]=useState("");
    const [roomId,setRoomId]=useState("");
    const [isBlocked, setIsBlocked] = useState(false);
    const [activePath, setActivePath] = useState('');
    const navigate = useNavigate();
    const socket = useSocket();

    useEffect(() => {
      const activeSession = getCookie('active_room_session');
      if (activeSession) {
        const channel = new BroadcastChannel('nook_session_channel');
        let pongReceived = false;

        const handleMessage = (event) => {
          if (event.data?.type === 'PONG_ACTIVE_SESSION') {
            pongReceived = true;
            setActivePath(event.data.path || activeSession);
            setIsBlocked(true);
          }
        };

        channel.addEventListener('message', handleMessage);
        
        // Ping other tabs
        channel.postMessage({ type: 'PING_ACTIVE_SESSION' });

        // Give other tabs 150ms to respond
        const timeoutId = setTimeout(() => {
          channel.removeEventListener('message', handleMessage);
          channel.close();
        }, 150);

        return () => {
          clearTimeout(timeoutId);
          channel.removeEventListener('message', handleMessage);
          channel.close();
        };
      }
    }, []);

    useEffect(()=>{
      socket.on("connection",()=>{
        console.log("connected",socket.id);
      })

      return ()=>{
        socket.off("connection");
      }
    },[socket])


  const handleSubmit=(e)=>{
    e.preventDefault();
    const roomid=nanoid();
    if(emailId.trim() !== "" && roomId.trim() !== ""){
      navigate(`/room/${roomId}/${roomid}`, { state: { emailId, isCreator: true } });
    }
  }

  if (isBlocked) {
    return <ActiveSessionBlocked activePath={activePath} />;
  }



  return (
    <div className="flex flex-col min-h-screen w-screen mesh-gradient text-white items-center justify-center p-6 sm:p-12 overflow-hidden relative">
      
      {/* Decorative Background Elements */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-600/20 rounded-full blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] animate-pulse delay-1000"></div>

      <div className="max-w-xl w-full flex flex-col items-center z-10">
        
        {/* Header Section */}
        <div className="text-center mb-12 animate-in fade-in slide-in-from-top-10 duration-1000">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800/50 border border-zinc-700/50 mb-6 glass">
            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></span>
            <span className="text-[10px] font-bold tracking-widest uppercase text-indigo-300">Live Virtual Meetings</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-black mb-4 tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-zinc-500">
            Nook <span className="text-indigo-500">Video</span>
          </h1>
          <p className="text-zinc-500 text-sm sm:text-base max-w-sm mx-auto font-medium">
            Your corner of the conversation.
          </p>
        </div>

        {/* Form Card */}
        <div className="w-full glass rounded-[32px] p-8 sm:p-10 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] border border-white/5 relative overflow-hidden animate-in fade-in fill-mode-both duration-1000 delay-200">
          
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          
          <h2 className="text-xl font-bold mb-8 tracking-tight flex items-center gap-3">
             Get Started
          </h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Your Identity</label>
              <div className="flex flex-col sm:flex-row gap-3">
                 <input 
                  required
                  className="flex-1 bg-zinc-950/50 border border-zinc-800 p-4 text-sm rounded-2xl text-zinc-100 outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/5 transition-all" 
                  type="email" 
                  placeholder="Enter your email" 
                  onChange={(e)=>setEmailId(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Meeting Space</label>
              <input 
                required
                onChange={(e)=>setRoomId(e.target.value)} 
                className="bg-zinc-950/50 border border-zinc-800 p-4 text-sm rounded-2xl text-zinc-100 outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/5 transition-all" 
                type="text" 
                placeholder="Room Designation (e.g. Design-Sync)" 
              />
            </div>

            <button className="w-full mt-4 flex items-center justify-center gap-3 bg-white text-black font-black text-sm uppercase tracking-widest p-4 rounded-2xl hover:bg-zinc-200 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-white/5 group">
              Join Call
              <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </form>
        </div>

        {/* Footer Info */}
        <div className="mt-12 flex items-center gap-8 animate-in fade-in fill-mode-both duration-1000 delay-500">
          <div className="flex flex-col items-center">
             <span className="text-xl font-black text-white">0ms</span>
             <span className="text-[8px] font-bold text-zinc-600 uppercase tracking-tighter">Latency</span>
          </div>
          <div className="w-px h-8 bg-zinc-800"></div>
          <div className="flex flex-col items-center">
             <span className="text-xl font-black text-white">End-to-End</span>
             <span className="text-[8px] font-bold text-zinc-600 uppercase tracking-tighter">Encrypted</span>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Home