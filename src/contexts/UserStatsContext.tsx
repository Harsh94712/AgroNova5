import { createContext, useContext, useState, ReactNode } from "react";

interface UserStats {
  totalPoints: number;
  challengesCompleted: number;
  totalChallenges: number;
  quizScore: number;
  quizzesTaken: number;
  gamesPlayed: number;
  level: number;
}

interface UserStatsContextType {
  stats: UserStats;
  addPoints: (points: number) => void;
  completeChallenge: () => void;
  updateQuizScore: (score: number) => void;
  incrementGamesPlayed: () => void;
  takeQuiz: () => void;
}

const UserStatsContext = createContext<UserStatsContextType | undefined>(undefined);

export const useUserStats = () => {
  const context = useContext(UserStatsContext);
  if (!context) {
    throw new Error("useUserStats must be used within UserStatsProvider");
  }
  return context;
};

export const UserStatsProvider = ({ children }: { children: ReactNode }) => {
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem("userStats");
    return saved ? JSON.parse(saved) : {
      totalPoints: 0,
      challengesCompleted: 0,
      totalChallenges: 20,
      quizScore: 0,
      quizzesTaken: 0,
      gamesPlayed: 0,
      level: 1,
    };
  });

  const saveStats = (newStats: UserStats) => {
    setStats(newStats);
    localStorage.setItem("userStats", JSON.stringify(newStats));
  };

  const addPoints = (points: number) => {
    setStats(prevStats => {
      const newStats = { 
        ...prevStats, 
        totalPoints: prevStats.totalPoints + points 
      };
      newStats.level = Math.floor(newStats.totalPoints / 1000) + 1;
      localStorage.setItem("userStats", JSON.stringify(newStats));
      return newStats;
    });
  };

  const completeChallenge = () => {
    setStats(prevStats => {
      const newStats = { ...prevStats, challengesCompleted: prevStats.challengesCompleted + 1 };
      localStorage.setItem("userStats", JSON.stringify(newStats));
      return newStats;
    });
  };

  const updateQuizScore = (score: number) => {
    setStats(prevStats => {
      const newStats = { ...prevStats, quizScore: Math.max(prevStats.quizScore, score) };
      localStorage.setItem("userStats", JSON.stringify(newStats));
      return newStats;
    });
  };

  const incrementGamesPlayed = () => {
    setStats(prevStats => {
      const newStats = { ...prevStats, gamesPlayed: prevStats.gamesPlayed + 1 };
      localStorage.setItem("userStats", JSON.stringify(newStats));
      return newStats;
    });
  };

  const takeQuiz = () => {
    setStats(prevStats => {
      const newStats = { ...prevStats, quizzesTaken: prevStats.quizzesTaken + 1 };
      localStorage.setItem("userStats", JSON.stringify(newStats));
      return newStats;
    });
  };

  return (
    <UserStatsContext.Provider value={{ stats, addPoints, completeChallenge, updateQuizScore, incrementGamesPlayed, takeQuiz }}>
      {children}
    </UserStatsContext.Provider>
  );
};