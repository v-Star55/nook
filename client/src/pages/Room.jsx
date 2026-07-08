import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { useSocket } from '../context/SocketContext';
import { usePeer } from "../context/PeerContext"
import { getCookie, setCookie, deleteCookie } from '../utils/cookies';
import ActiveSessionBlocked from '../components/ActiveSessionBlocked';

// Sub-components
import CheckingSession from '../components/room/CheckingSession';
import MeetingEnded from '../components/room/MeetingEnded';
import DirectJoinPrompt from '../components/room/DirectJoinPrompt';
import RoomHeader from '../components/room/RoomHeader';
import ControlBar from '../components/room/ControlBar';

const Room = () => {
  const { roomId, nanoid } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [emailId, setEmailId] = useState(location.state?.emailId || "");
  const isCreator = location.state?.isCreator || false;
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
  const myStreamRef = useRef(null);
  const remoteEmailIdRef = useRef(null);

  const uniqueRoomId = `${roomId}-${nanoid}`;

  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isBlocked, setIsBlocked] = useState(false);
  const [activePath, setActivePath] = useState('');
  const [emailInput, setEmailInput] = useState("");
  const [isMeetingEnded, setIsMeetingEnded] = useState(false);

  // Check active session on mount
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
          setIsCheckingSession(false);
        }
      };

      channel.addEventListener('message', handleMessage);
      channel.postMessage({ type: 'PING_ACTIVE_SESSION' });

      const timeoutId = setTimeout(() => {
        if (!pongReceived) {
          setCookie('active_room_session', window.location.pathname, 1);
          setIsCheckingSession(false);
        }
        channel.removeEventListener('message', handleMessage);
        channel.close();
      }, 150);

      return () => {
        clearTimeout(timeoutId);
        channel.removeEventListener('message', handleMessage);
        channel.close();
      };
    } else {
      setCookie('active_room_session', window.location.pathname, 1);
      setIsCheckingSession(false);
    }
  }, []);

  // Set BroadcastChannel responder if active, delete cookie on unload/unmount
  useEffect(() => {
    if (isCheckingSession || isBlocked) return;

    const responderChannel = new BroadcastChannel('nook_session_channel');
    const handlePing = (event) => {
      if (event.data?.type === 'PING_ACTIVE_SESSION') {
        responderChannel.postMessage({ type: 'PONG_ACTIVE_SESSION', path: window.location.pathname });
      }
    };

    responderChannel.addEventListener('message', handlePing);
    setCookie('active_room_session', window.location.pathname, 1);

    const handleUnload = () => {
      deleteCookie('active_room_session');
    };
    window.addEventListener('beforeunload', handleUnload);

    return () => {
      responderChannel.removeEventListener('message', handlePing);
      responderChannel.close();
      deleteCookie('active_room_session');
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [isCheckingSession, isBlocked]);

  const getUserMediaStream = useCallback(async () => {
    if (streamRequested.current) return;
    streamRequested.current = true;
    setMediaError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });

      setMyStream(stream);
      myStreamRef.current = stream;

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
  }, [])

  const handleNewUserJoined = useCallback(async ({ emailId }) => {
    console.log("new user joined", emailId);
    remoteEmailIdRef.current = emailId;
    setRemoteEmailId(emailId);
    const offer = await createOffer();
    socket.emit("call:offer", { emailId, offer });
  }, [createOffer, socket])

  const handleIncomingOffer = useCallback(async ({ offer, fromEmailId }) => {
    console.log("Incoming offer from:", fromEmailId);
    remoteEmailIdRef.current = fromEmailId;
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
    if (!remoteEmailIdRef.current) {
      console.log("Negotiation needed but no remote user found yet, skipping.");
      return;
    }
    console.log("Negotiation needed for:", remoteEmailIdRef.current);
    const offer = await createOffer();
    socket.emit("call:offer", { emailId: remoteEmailIdRef.current, offer });
  }, [createOffer, socket])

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

  const handleUserLeft = useCallback(({ emailId }) => {
    console.log("user left:", emailId);
    if (remoteEmailIdRef.current === emailId) {
      remoteEmailIdRef.current = null;
      setRemoteEmailId(null);
      closePeer();
    }
  }, [closePeer]);

  useEffect(() => {
    if (myStream) {
      console.log("Adding tracks of myStream to the peer connection");
      sendStream(myStream);
    }
  }, [peer, myStream, sendStream]);

  useEffect(() => {
    if (isCheckingSession || isBlocked) return;
    getUserMediaStream();
    return () => {
      // Cleanup tracks on unmount
      if (myStreamRef.current) {
        myStreamRef.current.getTracks().forEach(track => track.stop());
        myStreamRef.current = null;
      }
    };
  }, [isCheckingSession, isBlocked, getUserMediaStream])

  useEffect(() => {
    if (myVideoRef.current) {
      console.log("Effect: Assigning local stream to video element", myStream);
      myVideoRef.current.srcObject = myStream;
    }
  }, [myStream, emailId]);

  useEffect(() => {
    if (!emailId || isCheckingSession || isBlocked) return;

    if (emailId && uniqueRoomId && !hasJoined.current) {
      console.log("Room mounted, joining:", { emailId, roomId: uniqueRoomId, isCreator });
      socket.emit("room:join", { emailId, roomId: uniqueRoomId, isCreator });
      hasJoined.current = true;
    }

    socket.on('user:joined', handleNewUserJoined)
    socket.on('incoming:offer', handleIncomingOffer)
    socket.on("call:accepted", handleCallAccepted);
    socket.on("incoming:ice-candidate", handleIncomingIceCandidate);
    socket.on("user:left", handleUserLeft);
    socket.on("room:ended", () => {
      setIsMeetingEnded(true);
    });

    const onIceCandidate = (event) => {
      if (event.candidate) {
        console.log("local ice candidate", event.candidate);
        socket.emit("peer:ice-candidate", { emailId: remoteEmailIdRef.current, candidate: event.candidate });
      }
    };

    peer.addEventListener("negotiationneeded", handleNegotiationNeeded);
    peer.addEventListener("icecandidate", onIceCandidate);

    return () => {
      socket.off('user:joined', handleNewUserJoined)
      socket.off('incoming:offer', handleIncomingOffer)
      socket.off("call:accepted", handleCallAccepted);
      socket.off("incoming:ice-candidate", handleIncomingIceCandidate);
      socket.off("user:left", handleUserLeft);
      socket.off("room:ended");
      peer.removeEventListener("negotiationneeded", handleNegotiationNeeded);
      peer.removeEventListener("icecandidate", onIceCandidate);
    }
  }, [handleNewUserJoined, handleIncomingOffer, handleCallAccepted, handleIncomingIceCandidate, handleNegotiationNeeded, handleUserLeft, socket, emailId, uniqueRoomId, peer, isCheckingSession, isBlocked, isCreator])

  useEffect(() => {
    if (remoteVideoRef.current) {
      console.log("Effect: Assigning remote stream to video element", remoteStream);
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  const handleLeaveCall = () => {
    socket.emit("room:leave", { emailId, roomId: uniqueRoomId });
    hasJoined.current = false;
    socket.off('user:joined', handleNewUserJoined)
    socket.off('incoming:offer', handleIncomingOffer)
    socket.off("call:accepted", handleCallAccepted);
    socket.off("incoming:ice-candidate", handleIncomingIceCandidate);
    socket.off("user:left", handleUserLeft);
    socket.off("room:ended");
    closePeer();
    if (myStreamRef.current) {
      myStreamRef.current.getTracks().forEach(track => track.stop());
      myStreamRef.current = null;
    }
    setMyStream(null);
    setMediaError(null);
    streamRequested.current = false;
    deleteCookie('active_room_session');
    navigate("/");
  }

  const handleJoinDirectly = (e) => {
    e.preventDefault();
    if (emailInput.trim() !== "") {
      setEmailId(emailInput);
    }
  };

  if (isCheckingSession) {
    return <CheckingSession />;
  }

  if (isBlocked) {
    return <ActiveSessionBlocked activePath={activePath} />;
  }

  if (isMeetingEnded) {
    return <MeetingEnded />;
  }

  if (!emailId) {
    return (
      <DirectJoinPrompt
        roomId={roomId}
        emailInput={emailInput}
        setEmailInput={setEmailInput}
        onSubmit={handleJoinDirectly}
      />
    );
  }

  return (
    <div className='flex flex-col min-h-screen w-screen mesh-gradient text-white items-center p-4 md:p-8 overflow-hidden'>
      {/* Top Navigation Bar */}
      <RoomHeader 
        roomId={roomId} 
        remoteEmailId={remoteEmailId} 
        mediaError={mediaError} 
      />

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
              muted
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
      <ControlBar 
        isAudioOn={isAudioOn} 
        isVideoOn={isVideoOn} 
        onToggleAudio={handleAudioToggle} 
        onToggleVideo={handleVideoToggle} 
        onLeaveCall={handleLeaveCall} 
      />

      {/* Background Decorative Elements */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none opacity-50 z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-900/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/10 rounded-full blur-[120px]"></div>
      </div>
    </div>
  )
}

export default Room