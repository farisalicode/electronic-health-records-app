"use client";

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

// Import VideoCall component without SSR
const VideoCall = dynamic(
  () => import('@/components/video-call/videoCall'),
  { ssr: false }
);

export default function VideoCallPage() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get('appointmentId');
  const [isFullScreen, setIsFullScreen] = useState(false);
  
  // If no appointmentId is provided, show an error
  if (!appointmentId) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <h1 className="text-xl font-bold mb-4">Invalid Video Call</h1>
        <p>No appointment ID was provided.</p>
        <Button 
          className="mt-4"
          onClick={() => window.close()}
        >
          Close Window
        </Button>
      </div>
    );
  }
  
  // Toggle fullscreen
  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
      setIsFullScreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullScreen(false);
      }
    }
  };

  // Set the window title
  useEffect(() => {
    document.title = `Video Call - Appointment #${appointmentId}`;
  }, [appointmentId]);

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-primary text-primary-foreground">
        <div className="font-semibold">EHR Video Call - Appointment #{appointmentId}</div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={toggleFullScreen}
            className="text-primary-foreground hover:bg-primary/80"
          >
            {isFullScreen ? "Exit Fullscreen" : "Fullscreen"}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => window.close()}
            className="text-primary-foreground hover:bg-primary/80"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      {/* Video Call Component */}
      <div className="flex-grow">
        <VideoCall appointmentId={appointmentId} />
      </div>
    </div>
  );
} 