import React, { useMemo, useCallback,useEffect,useState } from 'react'
import { PeerContext } from '../context/PeerContext';

export const PeerProvider=({children})=>{
    const [remoteStream,setRemoteStream]=useState(null);
    
    const [peer, setPeer] = useState(() => new RTCPeerConnection({
        iceServers: [
            { urls: "stun:stun.l.google.com:19302" }
        ]
    }));

    const createOffer=useCallback(async()=>{
        const offer=await peer.createOffer();
        await peer.setLocalDescription(offer);  // NOW I HAve to set the offer to the remote user
        return offer;
    }, [peer]);

    const createAnswer=useCallback(async(offer)=>{
        try {
            await peer.setRemoteDescription(offer);
            const answer=await peer.createAnswer();
            await peer.setLocalDescription(answer);
            return answer;
        } catch (error) {
            console.error("Error in createAnswer:", error);
            // If we are already in stable state, maybe we shouldn't have called this
            if (peer.signalingState === "stable" && error.name === "InvalidStateError") {
                console.warn("RTCPeerConnection is already stable, ignoring redundant answer.");
                return null;
            }
            throw error;
        }
    }, [peer]);

    const setRemoteAnswer=useCallback(async(ans)=>{
        if (peer.signalingState === "have-local-offer") {
            await peer.setRemoteDescription(ans);
        } else {
            console.warn("Cannot set remote answer in signaling state:", peer.signalingState);
        }
    }, [peer]);

    const sendStream=useCallback(async(stream)=>{
        if (stream) {
          const senders = peer.getSenders();
          stream.getTracks().forEach(track => {
            const alreadyAdded = senders.some(sender => sender.track === track);
            if (!alreadyAdded) {
              peer.addTrack(track, stream);
            }
          });
        }
      },[peer])


      const handleTrackEvent = useCallback((event) => {
        const stream = event.streams?.[0];
        console.log("Incoming track event:", event.track.kind, event.streams);
        if (stream) {
          console.log("Setting remote stream:", stream.id);
          setRemoteStream(stream);
        }
      }, []);

      useEffect(()=>{
        peer.addEventListener("track",handleTrackEvent);
        return ()=>{
          peer.removeEventListener("track",handleTrackEvent);
        }
      },[peer,handleTrackEvent])




    const closePeer=useCallback(()=>{
        peer.close();
        setRemoteStream(null);
        setPeer(new RTCPeerConnection({
            iceServers: [
                { urls: "stun:stun.l.google.com:19302" }
            ]
        }));
    },[peer])

    const contextValue = useMemo(() => ({
        peer, createOffer, createAnswer, setRemoteAnswer, sendStream,remoteStream, closePeer
    }), [peer, createOffer, createAnswer, setRemoteAnswer, sendStream, remoteStream, closePeer]);

    return (
        <PeerContext.Provider value={contextValue}>
            {children}
        </PeerContext.Provider>
    )
}