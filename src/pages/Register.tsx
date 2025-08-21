// pages/Register.tsx
import { useState } from 'react';
import { register } from '@/services/auth';
import { validateRegister } from '@/utils/userValidations';
import { UserRole } from '@/types/types';
import type { RegisterData } from '@/types/types';

export function Register() {
  const [formData, setFormData] = useState<RegisterData>({
    name: '',
    email: '',
    password: '',
    nic: '',
    phoneNumber: '',
    role: UserRole.CASHIER // Default to CASHIER since it's the only option
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);
    setSuccess(false);

    // Validate form data
    const validationErrors = validateRegister(formData);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      await register(formData);
      setSuccess(true);
      // Redirect to login after successful registration
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    } catch (err) {
      setErrors([err instanceof Error ? err.message : 'Registration failed']);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  if (success) {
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
          padding: '2rem', 
          border: '3px solid #000000',
          textAlign: 'center',
          maxWidth: '400px'
        }}>
          <div style={{ 
            color: '#000000', 
            fontSize: '1rem', 
            marginBottom: '1rem',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            fontFamily: 'monospace'
          }}>
            ■ REGISTRATION SUCCESSFUL!
          </div>
          <p style={{ 
            color: '#000000', 
            margin: 0,
            fontSize: '0.75rem',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            fontFamily: 'monospace'
          }}>
            CASHIER ACCOUNT CREATED. REDIRECTING...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#ffffff',
      padding: '2rem',
      fontFamily: 'monospace',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        backgroundColor: '#ffffff',
        border: '3px solid #000000',
        padding: '2rem',
        maxWidth: '800px',
        width: '100%'
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '2rem',
          borderBottom: '3px solid #000000',
          paddingBottom: '1rem'
        }}>
          <h1 style={{ 
            color: '#000000',
            fontSize: '1.5rem',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            fontFamily: 'monospace',
            margin: 0
          }}>
            CASHIER REGISTRATION
          </h1>
        </div>

        {/* Error Display */}
        {errors.length > 0 && (
          <div style={{ 
            color: '#000000', 
            backgroundColor: '#ffffff',
            border: '3px solid #000000',
            padding: '1rem', 
            marginBottom: '2rem',
            fontSize: '0.75rem',
            fontFamily: 'monospace',
            fontWeight: 'bold'
          }}>
            <div style={{
              marginBottom: '0.5rem',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              ■ ERRORS:
            </div>
            {errors.map((error, index) => (
              <div key={index} style={{ marginLeft: '1rem' }}>• {error}</div>
            ))}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Two Column Form Layout */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '2rem',
            marginBottom: '2rem'
          }}>
            {/* Left Column */}
            <div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '0.5rem', 
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  color: '#000000',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontFamily: 'monospace'
                }}>
                  ■ FULL NAME
                </label>
                <input
                  type="text"
                  name="name"
                  placeholder="ENTER FULL NAME"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    border: '3px solid #000000',
                    borderRadius: '0',
                    fontSize: '0.75rem',
                    color: '#000000',
                    backgroundColor: '#ffffff',
                    outline: 'none',
                    boxSizing: 'border-box',
                    fontFamily: 'monospace',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    transition: 'all 0.15s ease'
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

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '0.5rem', 
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  color: '#000000',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontFamily: 'monospace'
                }}>
                  ■ EMAIL ADDRESS
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="ENTER EMAIL"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    border: '3px solid #000000',
                    borderRadius: '0',
                    fontSize: '0.75rem',
                    color: '#000000',
                    backgroundColor: '#ffffff',
                    outline: 'none',
                    boxSizing: 'border-box',
                    fontFamily: 'monospace',
                    fontWeight: 'bold',
                    transition: 'all 0.15s ease'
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

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '0.5rem', 
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  color: '#000000',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontFamily: 'monospace'
                }}>
                  ■ PASSWORD
                </label>
                <input
                  type="password"
                  name="password"
                  placeholder="MIN 6 CHARACTERS"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    border: '3px solid #000000',
                    borderRadius: '0',
                    fontSize: '0.75rem',
                    color: '#000000',
                    backgroundColor: '#ffffff',
                    outline: 'none',
                    boxSizing: 'border-box',
                    fontFamily: 'monospace',
                    fontWeight: 'bold',
                    transition: 'all 0.15s ease'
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
            </div>

            {/* Right Column */}
            <div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '0.5rem', 
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  color: '#000000',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontFamily: 'monospace'
                }}>
                  ■ NIC NUMBER
                </label>
                <input
                  type="text"
                  name="nic"
                  placeholder="ENTER NIC NUMBER"
                  value={formData.nic}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    border: '3px solid #000000',
                    borderRadius: '0',
                    fontSize: '0.75rem',
                    color: '#000000',
                    backgroundColor: '#ffffff',
                    outline: 'none',
                    boxSizing: 'border-box',
                    fontFamily: 'monospace',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    transition: 'all 0.15s ease'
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

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '0.5rem', 
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  color: '#000000',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontFamily: 'monospace'
                }}>
                  ■ PHONE NUMBER
                </label>
                <input
                  type="tel"
                  name="phoneNumber"
                  placeholder="ENTER PHONE NUMBER"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    border: '3px solid #000000',
                    borderRadius: '0',
                    fontSize: '0.75rem',
                    color: '#000000',
                    backgroundColor: '#ffffff',
                    outline: 'none',
                    boxSizing: 'border-box',
                    fontFamily: 'monospace',
                    fontWeight: 'bold',
                    transition: 'all 0.15s ease'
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

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '0.5rem', 
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  color: '#000000',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontFamily: 'monospace'
                }}>
                  ■ ROLE
                </label>
                <div style={{
                  padding: '0.6rem',
                  border: '3px solid #000000',
                  borderRadius: '0',
                  backgroundColor: '#ffffff',
                  color: '#000000',
                  fontSize: '0.75rem',
                  fontFamily: 'monospace',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}>
                  ■ CASHIER (DEFAULT)
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Section */}
          <div style={{
            borderTop: '3px solid #000000',
            paddingTop: '2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div>
              <span style={{ 
                fontSize: '0.75rem', 
                color: '#000000',
                fontFamily: 'monospace',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}>
                ALREADY HAVE AN ACCOUNT?{' '}
                <a 
                  href="/login" 
                  style={{ 
                    color: '#000000', 
                    textDecoration: 'none',
                    fontWeight: 'bold',
                    border: '2px solid #000000',
                    padding: '0.4rem 0.8rem',
                    backgroundColor: '#ffffff',
                    transition: 'all 0.15s ease',
                    display: 'inline-block',
                    fontFamily: 'monospace',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    fontSize: '0.7rem'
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
                  ■ LOGIN
                </a>
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '0.8rem 2rem',
                backgroundColor: loading ? '#666666' : '#ffffff',
                color: loading ? '#ffffff' : '#000000',
                border: '3px solid #000000',
                borderRadius: '0',
                fontSize: '0.75rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontWeight: 'bold',
                fontFamily: 'monospace',
                textTransform: 'uppercase',
                letterSpacing: '1px',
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
              {loading ? '■ CREATING...' : '■ CREATE ACCOUNT'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}