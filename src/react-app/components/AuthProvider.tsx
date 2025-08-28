import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: number;
  name: string;
  rank: string;
  re_number: string;
  is_supervisor?: boolean;
  can_manage?: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (reNumber: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUserInfo: (updatedUser: User) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (reNumber: string, _password: string): Promise<boolean> => {
    try {
      // Fetch personnel to check if RE exists
      const response = await fetch('/api/personnel');
      if (!response.ok) return false;
      
      const personnel = await response.json();
      const foundUser = personnel.find((p: User) => p.re_number === reNumber);
      
      if (!foundUser) return false;
      
      // For demo purposes, accept any password (in production, implement proper auth)
      const userSession = {
        id: foundUser.id,
        name: foundUser.name,
        rank: foundUser.rank,
        re_number: foundUser.re_number,
        is_supervisor: foundUser.is_supervisor,
        can_manage: foundUser.can_manage
      };
      
      setUser(userSession);
      localStorage.setItem('currentUser', JSON.stringify(userSession));
      return true;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  const updateUserInfo = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUserInfo, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}
