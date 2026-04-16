"use client";

import { useState, useEffect, useRef } from 'react';
import AgoraRTC, { 
  IAgoraRTCClient, 
  IAgoraRTCRemoteUser, 
  ICameraVideoTrack, 
  IMicrophoneAudioTrack 
} from 'agora-rtc-sdk-ng';
import { Button } from '@/components/ui/button';
import { Loader2, Video, Phone, Mic, MicOff, Camera, CameraOff } from 'lucide-react';

interface VideoCallProps {
  appointmentId: string;
}

export default function VideoCall({ appointmentId }: VideoCallProps) {
  const [localTracks, setLocalTracks] = useState<[IMicrophoneAudioTrack | null, ICameraVideoTrack | null]>([null, null]);
  const [remoteUsers, setRemoteUsers] = useState<{ [uid: number]: IAgoraRTCRemoteUser }>({});
  const [isCallActive, setIsCallActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const localVideoRef = useRef<HTMLDivElement>(null);
  const remoteVideoRef = useRef<HTMLDivElement>(null);

  const APP_ID = process.env.NEXT_PUBLIC_AGORA_APP_ID as string;
  const clientRef = useRef<IAgoraRTCClient | null>(null);

  const startCall = async () => {
    setIsLoading(true);
    try {
      const client = AgoraRTC.createClient({ mode: "rtc", codec: "h264" });
      clientRef.current = client;

      // Set up event handlers before joining
      // This ensures we don't miss any user-published events
      client.on("user-published", async (user, mediaType) => {
        console.log("User published:", user.uid, mediaType);
        await client.subscribe(user, mediaType);
        
        if (mediaType === "video" && remoteVideoRef.current) {
          user.videoTrack?.play(remoteVideoRef.current);
        }
        
        if (mediaType === "audio") {
          user.audioTrack?.play();
        }

        setRemoteUsers(prev => ({ ...prev, [user.uid]: user }));
      });

      client.on("user-unpublished", (user, mediaType) => {
        console.log("User unpublished:", user.uid, mediaType);
        if (mediaType === 'audio') {
          user.audioTrack?.stop();
        }
        if (mediaType === 'video') {
          user.videoTrack?.stop();
        }
        
        // Only remove the user completely if both audio and video are unpublished
        if (!user.hasAudio && !user.hasVideo) {
          setRemoteUsers(prev => {
            const newUsers = { ...prev };
            delete newUsers[user.uid as number];
            return newUsers;
          });
        }
      });

      client.on("user-joined", (user) => {
        console.log("User joined:", user.uid);
        // This helps with tracking users before they publish media
        setRemoteUsers(prev => ({ ...prev, [user.uid as number]: user }));
      });
      
      client.on("user-left", (user) => {
        console.log("User left:", user.uid);
        setRemoteUsers(prev => {
          const newUsers = { ...prev };
          delete newUsers[user.uid as number];
          return newUsers;
        });
      });

      // Join channel
      const uid = await client.join(APP_ID, appointmentId, null);
      console.log("Joined channel with UID:", uid);
      setIsCallActive(true);

      // Create and publish tracks
      const [micTrack, cameraTrack] = await Promise.all([
        AgoraRTC.createMicrophoneAudioTrack(),
        AgoraRTC.createCameraVideoTrack()
      ]);

      await client.publish([micTrack, cameraTrack]);
      console.log("Published local tracks");
      
      // Play local video
      if (localVideoRef.current) {
        cameraTrack.play(localVideoRef.current);
      }

      setLocalTracks([micTrack, cameraTrack]);

    } catch (error) {
      console.error("Failed to start call:", error);
      alert("Failed to start video call. Please check permissions.");
    } finally {
      setIsLoading(false);
    }
  };

  const endCall = async () => {
    try {
      if (clientRef.current) {
        localTracks.forEach(track => track?.close());
        
        await clientRef.current.leave();
        clientRef.current = null;
        
        setLocalTracks([null, null]);
        setRemoteUsers({});
        setIsCallActive(false);
      }
    } catch (error) {
      console.error("Error ending call:", error);
    }
  };

  const toggleMute = () => {
    const audioTrack = localTracks[0];
    if (audioTrack) {
      if (isMuted) {
        audioTrack.setEnabled(true);
      } else {
        audioTrack.setEnabled(false);
      }
      setIsMuted(!isMuted);
    }
  };

  const toggleCamera = () => {
    const videoTrack = localTracks[1];
    if (videoTrack) {
      if (isCameraOff) {
        videoTrack.setEnabled(true);
      } else {
        videoTrack.setEnabled(false);
      }
      setIsCameraOff(!isCameraOff);
    }
  };

  useEffect(() => {
    return () => {
      endCall(); // Cleanup on unmount
    };
  }, []);

  return (
    <div className="flex flex-col h-full bg-gray-900">
      {/* Video display area */}
      <div className="relative flex-grow">
        {/* Remote video (full screen) */}
        <div 
          ref={remoteVideoRef} 
          className="w-full h-full bg-black flex items-center justify-center"
        >
          {isCallActive && Object.keys(remoteUsers).length === 0 && (
            <div className="text-white text-center">
              <p className="mb-2">Waiting for other participant to join...</p>
              <Loader2 className="h-8 w-8 animate-spin mx-auto" />
            </div>
          )}
        </div>
        
        {/* Local video (picture-in-picture) */}
        <div 
          ref={localVideoRef} 
          className="absolute bottom-4 right-4 w-32 h-24 md:w-48 md:h-36 bg-gray-800 rounded-lg overflow-hidden border-2 border-white shadow-lg"
        >
          {!isCallActive && !isLoading && (
            <div className="flex items-center justify-center h-full bg-gray-700">
              <Video className="h-8 w-8 text-gray-400" />
            </div>
          )}
        </div>
      </div>
      
      {/* Controls */}
      <div className="bg-gray-800 p-4 flex items-center justify-center space-x-4">
        {!isCallActive ? (
          <Button 
            onClick={startCall} 
            disabled={isLoading}
            className="bg-green-600 hover:bg-green-700"
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Video className="mr-2 h-4 w-4" />
            )}
            {isLoading ? 'Connecting...' : 'Start Call'}
          </Button>
        ) : (
          <>
            <Button 
              variant="outline" 
              onClick={toggleMute}
              className={isMuted ? "bg-red-600 text-white border-red-600 hover:bg-red-700" : ""}
            >
              {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
            
            <Button 
              variant="outline"
              onClick={toggleCamera}
              className={isCameraOff ? "bg-red-600 text-white border-red-600 hover:bg-red-700" : ""}
            >
              {isCameraOff ? <CameraOff className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
            </Button>
            
            <Button 
              onClick={endCall}
              className="bg-red-600 hover:bg-red-700"
            >
              <Phone className="mr-2 h-4 w-4 rotate-135" />
              End Call
            </Button>
          </>
        )}
      </div>
    </div>
  );
}