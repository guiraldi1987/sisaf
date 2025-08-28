import { ReactNode } from 'react';
import { Calendar, LogOut, User } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '@/react-app/components/AuthProvider';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/admin" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
              <div className="w-12 h-12 rounded-lg overflow-hidden">
                <img 
                  src="https://mocha-cdn.com/0198c2b0-ba96-7b1f-9e1b-b75395570c3a/bomb.png" 
                  alt="Logo 19º GB" 
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">19º GB - SisAF</h1>
                <p className="text-sm text-slate-600">Sistema de Afastamentos - Admin</p>
              </div>
            </Link>
            <div className="flex items-center space-x-4">
              {user && (
                <div className="flex items-center space-x-3">
                  <Link
                    to="/"
                    className="flex items-center space-x-2 px-3 py-1 text-slate-600 hover:bg-slate-100 rounded transition-colors"
                  >
                    <User className="h-4 w-4" />
                    <span>Meu Perfil</span>
                  </Link>
                  <div className="flex items-center space-x-2 text-sm text-slate-600">
                    <span>{user.rank} {user.name}</span>
                  </div>
                  <button
                    onClick={logout}
                    className="flex items-center space-x-1 px-3 py-1 text-slate-600 hover:bg-slate-100 rounded transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sair</span>
                  </button>
                </div>
              )}
              <div className="flex items-center space-x-1 text-sm text-slate-600">
                <Calendar className="h-4 w-4" />
                <span>19º GB</span>
              </div>
            </div>
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
