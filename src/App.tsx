// App.tsx
import { useState, useEffect } from 'react';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Index } from './pages/Index';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/hooks/useAuth';
import { Dashboard } from '@/pages/Dashboard';

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const { user, loading } = useAuth();

  useEffect(() => {
    const handlePathChange = () => setPath(window.location.pathname);
    window.addEventListener('popstate', handlePathChange);
    return () => window.removeEventListener('popstate', handlePathChange);
  }, []);

  // Show login page
  if (path === '/login') return <Login />;
  
  // Show register page
  if (path === '/register') return <Register />;



  // Show loading state
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
        fontFamily: 'monospace'
      }}>
        <div style={{ 
          fontSize: '1.2rem', 
          fontWeight: 'bold', 
          color: '#000000',
          letterSpacing: '2px'
        }}>
          LOADING...
        </div>
      </div>
    );
  }

  // Redirect to login if no user
  if (!user) {
    window.location.href = '/login';
    return null;
  }

  // Render the appropriate page based on path
  const renderPage = () => {
    if (path === '/dashboard') {
      return <Dashboard user={user} />
    }
    return <Index user={user} />;
  };

  // Main app with navbar - FIXED LAYOUT
  return (
    <>
      <Navbar user={user} />
      <main style={{ 
        paddingTop: '60px',
        minHeight: '100vh',
        backgroundColor: '#ffffff'
      }}>
        {renderPage()}
      </main>
    </>
  );
}

export default App;