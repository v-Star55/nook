import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useLocation } from 'react-router-dom'
import { useSocket } from '../context/SocketContext';
import { usePeer } from "../context/PeerContext"
import { useNavigate } from 'react-router-dom';
import { BiVideo, BiVideoOff, BiMicrophone, BiMicrophoneOff, BiPhoneOff, BiUser } from 'react-icons/bi';


const Room = () => {
  const { roomId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const emailId = location.state?.emailId;
  const socket = useSocket();
  const [myStream, setMyStream] = useState(null);
  const [mediaError, setMediaError] = useState(null);
  const [remoteEmailId, setRemoteEmailId] = useState(null);

  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);

  const { peer, createOffer, createAnswer, setRemoteAnswer, sendStream, remoteStream, closePeer } = usePeer();

  const hasJoined = useRef(false);
  const streamRequested = useRef(false);
  const myVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);


  const getUserMediaStream = useCallback(async () => {
    if (streamRequested.current) return;
    streamRequested.current = true;
    setMediaError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });

      sendStream(stream);
      setMyStream(stream);
      if (myVideoRef.current) {
        myVideoRef.current.srcObject = stream;
      }

    } catch (error) {
      console.error("getUserMedia Error:", error);
      if (error.name === "NotReadableError") {
        setMediaError(
          "Camera or microphone is busy. Close other apps/tabs using it, or test second user without video."
        );
      } else if (error.name === "NotAllowedError") {
        setMediaError("Camera/mic permission denied.");
      } else if (error.name === "NotFoundError") {
        setMediaError("No camera/microphone found.");
      } else {
        setMediaError(error.message || "Could not access camera/mic.");
      }
      streamRequested.current = false; // Allow retry
    }
  }, [sendStream])

  const handleNewUserJoined = useCallback(async ({ emailId }) => {
    console.log("new user joined", emailId);
    setRemoteEmailId(emailId);
    const offer = await createOffer();
    socket.emit("call:offer", { emailId, offer });
  }, [createOffer, socket])

  const handleIncomingOffer = useCallback(async ({ offer, fromEmailId }) => {
    console.log("Incoming offer from:", fromEmailId);
    setRemoteEmailId(fromEmailId);
    const answer = await createAnswer(offer);
    if (answer) {
      console.log("Sending answer to:", fromEmailId);
      socket.emit("call:accept", { emailId: fromEmailId, answer });
    }
  }, [createAnswer, socket])

  const handleCallAccepted = useCallback(async ({ answer }) => {
    console.log("call accepted", answer);
    await setRemoteAnswer(answer);
  }, [setRemoteAnswer])


  const handleNegotiationNeeded = useCallback(async () => {
    if (!remoteEmailId) {
      console.log("Negotiation needed but no remote user found yet, skipping.");
      return;
    }
    console.log("Negotiation needed for:", remoteEmailId);
    const offer = await createOffer();
    socket.emit("call:offer", { emailId: remoteEmailId, offer });
  }, [createOffer, socket, remoteEmailId])

  const handleIncomingIceCandidate = useCallback(async ({ candidate }) => {
    console.log("incoming ice candidate", candidate);
    try {
      await peer.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (e) {
      console.error("Error adding ice candidate", e);
    }
  }, [peer]);

  const handleAudioToggle = () => {
    if (myStream) {
      const audioTrack = myStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioOn(audioTrack.enabled);
      }
    }
  };

  const handleVideoToggle = () => {
    if (myStream) {
      const videoTrack = myStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOn(videoTrack.enabled);
      }
    }
  };

  useEffect(() => {
    if (!myStream) {
      getUserMediaStream();
    }
    return () => {
      // Cleanup tracks on unmount
      if (myStream) {
        myStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [getUserMediaStream, myStream])

  useEffect(() => {
    if (emailId && roomId && !hasJoined.current) {
      console.log("Room mounted, joining:", { emailId, roomId });
      socket.emit("room:join", { emailId, roomId });
      hasJoined.current = true;
    }

    socket.on('user:joined', handleNewUserJoined)
    socket.on('incoming:offer', handleIncomingOffer)
    socket.on("call:accepted", handleCallAccepted);
    socket.on("incoming:ice-candidate", handleIncomingIceCandidate);

    const onIceCandidate = (event) => {
      if (event.candidate) {
        console.log("local ice candidate", event.candidate);
        socket.emit("peer:ice-candidate", { emailId: remoteEmailId, candidate: event.candidate });
      }
    };

    peer.addEventListener("negotiationneeded", handleNegotiationNeeded);
    peer.addEventListener("icecandidate", onIceCandidate);

    return () => {
      socket.off('user:joined', handleNewUserJoined)
      socket.off('incoming:offer', handleIncomingOffer)
      socket.off("call:accepted", handleCallAccepted);
      socket.off("incoming:ice-candidate", handleIncomingIceCandidate);
      peer.removeEventListener("negotiationneeded", handleNegotiationNeeded);
      peer.removeEventListener("icecandidate", onIceCandidate);
    }
  }, [handleNewUserJoined, handleIncomingOffer, handleCallAccepted, handleIncomingIceCandidate, handleNegotiationNeeded, socket, emailId, roomId, peer, remoteEmailId])


  useEffect(() => {
    if (remoteStream && remoteVideoRef.current) {
      console.log("Effect: Assigning remote stream to video element");
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);


  const handleLeaveCall = () => {
    socket.emit("room:leave", { emailId, roomId });
    hasJoined.current = false;
    socket.off('user:joined', handleNewUserJoined)
    socket.off('incoming:offer', handleIncomingOffer)
    socket.off("call:accepted", handleCallAccepted);
    socket.off("incoming:ice-candidate", handleIncomingIceCandidate);
    closePeer();
    if (myStream) {
      myStream.getTracks().forEach(track => track.stop());
    }
    setMyStream(null);
    setMediaError(null);
    streamRequested.current = false;
    navigate("/");
  }
  return (
    <div className='flex flex-col min-h-screen w-screen mesh-gradient text-white items-center p-4 md:p-8 overflow-hidden'>

      {/* Top Navigation Bar */}
      <header className='w-full max-w-7xl h-16 flex items-center justify-between px-6 rounded-2xl glass shadow-2xl mb-8 z-50 transform hover:scale-[1.01] transition-all duration-300'>
        <div className="flex items-center gap-4">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]"></div>
          <h1 className="text-sm md:text-lg font-medium tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
            Room: <span className="font-bold text-white">{roomId}</span>
          </h1>
          {remoteEmailId && (
            <div className="hidden md:flex items-center gap-2 border-l border-zinc-800 ml-4 pl-4">
              <span className="text-zinc-500 text-xs">CONNECTED WITH</span>
              <span className="text-zinc-200 text-xs font-mono bg-zinc-800/50 px-2 py-0.5 rounded italic">
                {remoteEmailId}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          {mediaError && (
            <div className="group relative flex items-center">
              <div className="bg-red-500/20 text-red-400 text-[10px] md:text-xs px-3 py-1 transparent border border-red-500/30 rounded-full animate-pulse flex items-center gap-2 cursor-help">
                <span className="hidden md:inline">SIGNAL STRETCH: </span> ⚠️ MEDIA ERROR
              </div>
              <div className="absolute top-full right-0 mt-2 w-48 p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-2xl">
                {mediaError}
              </div>
            </div>
          )}
          <div className="flex items-center gap-2 px-3 py-1 bg-zinc-800/30 rounded-lg border border-zinc-700/50">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
            <span className="text-[10px] uppercase tracking-widest text-emerald-500 font-bold">Secure Connection</span>
          </div>
        </div>
      </header>

      {/* Main Video Arena */}
      <main className="flex-1 w-full max-w-7xl flex flex-col md:flex-row items-center justify-center gap-6 relative pb-24">

        {/* Local Participant */}
        <div className={`group relative flex flex-col items-center transition-all duration-700 ease-out ${remoteStream ? 'w-full md:w-1/3' : 'w-full max-w-2xl'}`}>
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-2 py-1 bg-black/40 backdrop-blur-md rounded-md border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-[10px] font-bold tracking-tighter">LOCAL USER</span>
          </div>

          <div className="w-full aspect-video rounded-3xl overflow-hidden glass video-glow border border-white/5 relative bg-zinc-950">
            <video
              ref={myVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover mirror"
              style={{ transform: 'scaleX(-1)' }}
            />
            {!myStream && (
              <div className="absolute inset-0 flex items-center justify-center bg-zinc-900">
                <div className="w-12 h-12 border-4 border-zinc-800 border-t-indigo-500 rounded-full animate-spin"></div>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-col items-center">
            <p className="text-zinc-500 text-[10px] uppercase tracking-[0.2em] font-black group-hover:text-zinc-300 transition-colors">You</p>
          </div>
        </div>

        {/* Remote Participant */}
        {remoteStream ? (
          <div className="w-full md:w-2/3 flex flex-col items-center group relative animate-in fade-in zoom-in duration-700">
            <div className="absolute top-6 left-6 z-10 flex items-center gap-2 px-3 py-1.5 bg-indigo-500/20 backdrop-blur-md rounded-full border border-indigo-500/30 shadow-lg">
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-ping"></div>
              <span className="text-[10px] font-black tracking-widest text-indigo-200">REMOTE FEED LIVE</span>
            </div>

            <div className="w-full aspect-video rounded-3xl overflow-hidden glass video-glow border border-white/10 relative bg-zinc-950 shadow-[0_0_50px_rgba(79,70,229,0.15)]">
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
            </div>

            <div className="mt-4 flex flex-col items-center">
              <p className="text-zinc-500 text-[10px] uppercase tracking-[0.2em] font-black group-hover:text-indigo-400 transition-colors">
                {remoteEmailId ? `Partner: ${remoteEmailId}` : 'Connecting...'}
              </p>
            </div>
          </div>
        ) : (
          <div className="hidden md:flex flex-col flex-1 items-center justify-center gap-4 text-zinc-700 animate-pulse">
            <div className="w-24 h-24 rounded-full border-2 border-dashed border-zinc-800 flex items-center justify-center">
              <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <p className="text-xs font-medium uppercase tracking-widest">Awaiting Remote Participant</p>
          </div>
        )}
      </main>

      {/* Floating Control Bar */}
      <nav className="fixed bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-6 px-8 py-4 glass rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 z-[100] transform active:scale-95 transition-transform duration-200">

        <button onClick={handleAudioToggle} className="w-12 h-12 flex items-center justify-center rounded-full bg-zinc-800/50 hover:bg-zinc-700 text-zinc-300 transition-all hover:scale-110 active:scale-90 border border-zinc-700/50 group relative">
        {isAudioOn ? <BiMicrophone className="w-5 h-5" /> : <BiMicrophoneOff className="w-5 h-5" />}
          <span className="absolute -top-12 left-1/2 -translate-x-1/2 bg-zinc-900 px-2 py-1 rounded text-[10px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-zinc-800">Toggle Mute</span>
        </button>

        <button onClick={handleVideoToggle} className="w-12 h-12 flex items-center justify-center rounded-full bg-zinc-800/50 hover:bg-zinc-700 text-zinc-300 transition-all hover:scale-110 active:scale-90 border border-zinc-700/50 group relative">
        {isVideoOn ? <BiVideo className="w-5 h-5" /> : <BiVideoOff className="w-5 h-5" />}
          <span className="absolute -top-12 left-1/2 -translate-x-1/2 bg-zinc-900 px-2 py-1 rounded text-[10px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-zinc-800">Toggle Video</span>
        </button>

        <div className="w-px h-6 bg-zinc-800 mx-2"></div>

        <button
          onClick={handleLeaveCall}
          className="px-6 h-12 flex items-center gap-3 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-sm shadow-[0_0_20px_rgba(239,68,68,0.3)] transition-all hover:scale-105 active:scale-95 group relative"
        >
          <BiPhoneOff className="w-5 h-5 rotate-135" />
          <span className="hidden md:inline uppercase tracking-widest text-[10px]">End Session</span>
          <span className="absolute -top-12 left-1/2 -translate-x-1/2 bg-zinc-900 px-2 py-1 rounded text-[10px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-zinc-800">Leave Room</span>
        </button>
      </nav>

      {/* Background Decorative Elements */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none opacity-50 z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-900/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/10 rounded-full blur-[120px]"></div>
      </div>

    </div>
  )
}

export default Room