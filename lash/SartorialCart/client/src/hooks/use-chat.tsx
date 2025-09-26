import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";

interface ChatMessage {
  id: string;
  message: string;
  isAdmin: boolean;
  createdAt: string;
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const wsRef = useRef<WebSocket | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    setIsConnecting(true);
    
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnecting(false);
        console.log("WebSocket connected");
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          setMessages(prev => [...prev, message]);
        } catch (error) {
          console.error("Failed to parse WebSocket message:", error);
        }
      };

      ws.onclose = () => {
        setIsConnecting(false);
        console.log("WebSocket disconnected");
      };

      ws.onerror = (error) => {
        setIsConnecting(false);
        console.error("WebSocket error:", error);
        toast({
          title: "Connection Error",
          description: "Failed to connect to live chat",
          variant: "destructive"
        });
      };
    } catch (error) {
      setIsConnecting(false);
      console.error("Failed to create WebSocket connection:", error);
    }

    return () => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }
    };
  }, [toast]);

  const sendMessage = (message: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const messageData = {
        sessionId,
        message,
        isAdmin: false
      };
      
      try {
        wsRef.current.send(JSON.stringify(messageData));
        
        // Add message optimistically to the UI
        const optimisticMessage: ChatMessage = {
          id: `temp_${Date.now()}`,
          message,
          isAdmin: false,
          createdAt: new Date().toISOString()
        };
        setMessages(prev => [...prev, optimisticMessage]);
      } catch (error) {
        console.error("Failed to send message:", error);
        toast({
          title: "Message Failed",
          description: "Failed to send message",
          variant: "destructive"
        });
      }
    } else {
      toast({
        title: "Connection Error",
        description: "Not connected to chat server",
        variant: "destructive"
      });
    }
  };

  return {
    messages,
    sendMessage,
    isConnecting,
    sessionId
  };
}
