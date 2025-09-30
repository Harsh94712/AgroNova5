import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface CommunityActivity {
  id: string;
  userName: string;
  message: string;
  timeAgo: string;
  timestamp: Date;
}

interface CommunityContextType {
  recentActivity: CommunityActivity[];
  addActivity: (userName: string, message: string) => void;
}

const CommunityContext = createContext<CommunityContextType | undefined>(undefined);

export const useCommunity = () => {
  const context = useContext(CommunityContext);
  if (!context) {
    throw new Error("useCommunity must be used within CommunityProvider");
  }
  return context;
};

export const CommunityProvider = ({ children }: { children: ReactNode }) => {
  const [recentActivity, setRecentActivity] = useState<CommunityActivity[]>(() => {
    // Load messages from localStorage so all users see the same messages
    const saved = localStorage.getItem("communityMessages");
    return saved ? JSON.parse(saved) : [];
  });

  // Poll for new messages every 2 seconds to sync across users
  useEffect(() => {
    const interval = setInterval(() => {
      const saved = localStorage.getItem("communityMessages");
      if (saved) {
        const messages = JSON.parse(saved);
        setRecentActivity(messages);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const addActivity = (userName: string, message: string) => {
    const newActivity: CommunityActivity = {
      id: Date.now().toString(),
      userName,
      message,
      timeAgo: "Just now",
      timestamp: new Date(),
    };

    const updatedActivity = [newActivity, ...recentActivity.slice(0, 49)]; // Keep 50 messages
    setRecentActivity(updatedActivity);
    
    // Save to localStorage so all users see the same messages
    localStorage.setItem("communityMessages", JSON.stringify(updatedActivity));
  };

  return (
    <CommunityContext.Provider value={{ recentActivity, addActivity }}>
      {children}
    </CommunityContext.Provider>
  );
};