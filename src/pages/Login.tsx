// pages/Login.tsx - STYLED VERSION
import { useState } from 'react';
import { login } from '@/services/auth';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await login({ email, password });
      // Direct navigation after successful login
      window.location.href = '/';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
      setLoading(false);
    }
  };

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
        backgroundColor: '#ffffff',
        padding: '3rem',
        border: '3px solid #000000',
        width: '100%',
        maxWidth: '450px'
      }}>
        <h2 style={{ 
          textAlign: 'center', 
          marginBottom: '2rem',
          fontSize: '2rem',
          fontWeight: 'bold',
          color: '#000000',
          textTransform: 'uppercase',
          letterSpacing: '3px',
          fontFamily: 'monospace',
          margin: '0 0 2rem 0'
        }}>
          Login
        </h2>
        
        {error && (
          <div style={{
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: '1rem',
            border: '3px solid #000000',
            marginBottom: '1.5rem',
            fontFamily: 'monospace',
            fontSize: '0.9rem',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            ■ ERROR: {error}
          </div>
        )}
        
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontSize: '0.9rem',
              fontWeight: 'bold',
              color: '#000000',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              fontFamily: 'monospace'
            }}>
              ■ Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '0.8rem',
                border: '3px solid #000000',
                borderRadius: '0',
                fontSize: '0.9rem',
                fontFamily: 'monospace',
                fontWeight: 'bold',
                backgroundColor: '#ffffff',
                color: '#000000',
                outline: 'none',
                transition: 'all 0.15s ease',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => {
                e.target.style.backgroundColor = '#000000';
                e.target.style.color = '#ffffff';
              }}
              onBlur={(e) => {
                e.target.style.backgroundColor = '#ffffff';
                e.target.style.color = '#000000';
              }}
            />
          </div>
          
          <div style={{ marginBottom: '2rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontSize: '0.9rem',
              fontWeight: 'bold',
              color: '#000000',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              fontFamily: 'monospace'
            }}>
              ■ Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '0.8rem',
                border: '3px solid #000000',
                borderRadius: '0',
                fontSize: '0.9rem',
                fontFamily: 'monospace',
                fontWeight: 'bold',
                backgroundColor: '#ffffff',
                color: '#000000',
                outline: 'none',
                transition: 'all 0.15s ease',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => {
                e.target.style.backgroundColor = '#000000';
                e.target.style.color = '#ffffff';
              }}
              onBlur={(e) => {
                e.target.style.backgroundColor = '#ffffff';
                e.target.style.color = '#000000';
              }}
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '1rem',
              backgroundColor: loading ? '#666666' : '#ffffff',
              color: loading ? '#ffffff' : '#000000',
              border: '3px solid #000000',
              borderRadius: '0',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '0.9rem',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              fontFamily: 'monospace',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.backgroundColor = '#000000';
                e.currentTarget.style.color = '#ffffff';
              }
            }}
            onMouseLeave={(e) => {
              if (!loading) {
                e.currentTarget.style.backgroundColor = '#ffffff';
                e.currentTarget.style.color = '#000000';
              }
            }}
          >
            {loading ? '■ LOGGING IN...' : '■ LOGIN'}
          </button>
        </form>
        
        <div style={{ 
          textAlign: 'center', 
          marginTop: '2rem',
          borderTop: '3px solid #000000',
          paddingTop: '1.5rem'
        }}>
          <a 
            href="/register"
            style={{
              color: '#000000',
              textDecoration: 'none',
              fontSize: '0.9rem',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              fontFamily: 'monospace',
              border: '3px solid #000000',
              padding: '0.5rem 1rem',
              backgroundColor: '#ffffff',
              transition: 'all 0.15s ease',
              display: 'inline-block'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#000000';
              e.currentTarget.style.color = '#ffffff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#ffffff';
              e.currentTarget.style.color = '#000000';
            }}
          >
            ■ Register
          </a>
        </div>
      </div>
    </div>
  );
}