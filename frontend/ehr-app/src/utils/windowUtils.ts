"use client";

export const openVideoCallWindow = (appointmentId: string) => {
  // Create the URL with appointment ID as a query parameter
  const url = `/video-call?appointmentId=${appointmentId}`;
  
  // Set window features - adjust size as needed
  const windowFeatures = "width=800,height=600,resizable=yes,scrollbars=yes";
  
  // Open the new window
  window.open(url, `video-call-${appointmentId}`, windowFeatures);
}; 