// components/Navbar.tsx
import { useState } from 'react';
import { logout } from '@/services/auth';
import type { User } from '@/types/types';

interface NavbarProps {
  user: User;
}

export function Navbar({ user }: NavbarProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleDashboardRedirect = () => {
    window.location.href = '/dashboard';
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const isAdmin = user.role === 'ADMIN';
  const isCashier = user.role === 'CASHIER';

  return (
    <nav style={navbarStyles.nav}>
      {/* Left side - Site name */}
      <div style={navbarStyles.leftSection}>
        <h1 style={navbarStyles.logo}>Billing</h1>
      </div>

      {/* Right side - User info and actions */}
      <div style={navbarStyles.rightSection}>
        {/* Navigation Links */}
        <div style={navbarStyles.navLinks}>
          {(isAdmin || isCashier) && (
            <button 
              style={{...navbarStyles.navButton}}
              data-navbar="nav-button"
            >
              Customer
            </button>
          )}
        </div>

        {/* User dropdown */}
        <div style={navbarStyles.userSection}>
          <button 
            style={{...navbarStyles.userButton}}
            onClick={toggleDropdown}
            data-navbar="user-button"
          >
            <span style={navbarStyles.welcomeText}>
              Welcome, {user.name}
            </span>
            <span style={navbarStyles.dropdownArrow}>
              {isDropdownOpen ? '▲' : '▼'}
            </span>
          </button>

          {isDropdownOpen && (
            <div style={navbarStyles.dropdown}>
              <div style={navbarStyles.userInfo}>
                <div style={navbarStyles.userName}>{user.name}</div>
                <div style={navbarStyles.userEmail}>{user.email}</div>
                <div style={navbarStyles.userRole}>{user.role}</div>
              </div>
              <div style={navbarStyles.dropdownDivider}></div>
              {(isAdmin || isCashier) && (
                <>
                  <button 
                    style={{...navbarStyles.dropdownButton}}
                    onClick={handleDashboardRedirect}
                    data-navbar="dropdown-button"
                  >
                    Dashboard
                  </button>
                  <div style={navbarStyles.dropdownDivider}></div>
                </>
              )}
              <button 
                style={{...navbarStyles.logoutButton}}
                onClick={handleLogout}
                data-navbar="logout-button"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

const navbarStyles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 2rem',
    height: '60px',
    backgroundColor: '#ffffff',
    color: '#000000',
    borderBottom: '2px solid #000000',
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    fontFamily: 'monospace'
  },
  leftSection: {
    display: 'flex',
    alignItems: 'center'
  },
  logo: {
    fontSize: '1.6rem',
    fontWeight: 'bold',
    margin: 0,
    color: '#000000',
    letterSpacing: '2px',
    textTransform: 'uppercase' as const,
    fontFamily: 'monospace'
  },
  rightSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem'
  },
  navLinks: {
    display: 'flex',
    gap: '0.8rem'
  },
  navButton: {
    backgroundColor: '#ffffff',
    border: '2px solid #000000',
    color: '#000000',
    padding: '0.4rem 1rem',
    borderRadius: '0',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    transition: 'all 0.15s ease',
    textTransform: 'uppercase' as const,
    letterSpacing: '1px',
    fontFamily: 'monospace'
  },
  userSection: {
    position: 'relative' as const
  },
  userButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: '#ffffff',
    border: '2px solid #000000',
    color: '#000000',
    cursor: 'pointer',
    padding: '0.4rem 0.8rem',
    borderRadius: '0',
    transition: 'all 0.15s ease',
    fontFamily: 'monospace',
    fontWeight: 'bold'
  },
  welcomeText: {
    fontSize: '0.85rem',
    fontWeight: 'bold'
  },
  dropdownArrow: {
    fontSize: '0.6rem',
    fontWeight: 'bold'
  },
  dropdown: {
    position: 'absolute' as const,
    top: '100%',
    right: 0,
    marginTop: '0.2rem',
    backgroundColor: '#ffffff',
    border: '2px solid #000000',
    borderRadius: '0',
    minWidth: '200px',
    zIndex: 1001,
    overflow: 'hidden',
    fontFamily: 'monospace'
  },
  userInfo: {
    padding: '1rem',
    backgroundColor: '#f8f8f8'
  },
  userName: {
    fontSize: '0.9rem',
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: '0.3rem',
    textTransform: 'uppercase' as const
  },
  userEmail: {
    fontSize: '0.8rem',
    color: '#555555',
    marginBottom: '0.3rem'
  },
  userRole: {
    fontSize: '0.75rem',
    color: '#777777',
    textTransform: 'uppercase' as const,
    letterSpacing: '1px',
    fontWeight: 'bold'
  },
  dropdownDivider: {
    height: '2px',
    backgroundColor: '#000000',
    margin: '0'
  },
  dropdownButton: {
    width: '100%',
    padding: '0.8rem 1rem',
    backgroundColor: '#ffffff',
    border: 'none',
    color: '#000000',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    transition: 'background-color 0.15s ease',
    textAlign: 'left' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: '1px',
    fontFamily: 'monospace'
  },
  logoutButton: {
    width: '100%',
    padding: '0.8rem 1rem',
    backgroundColor: '#ffffff',
    border: 'none',
    color: '#000000',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    transition: 'background-color 0.15s ease',
    textAlign: 'left' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: '1px',
    fontFamily: 'monospace'
  }
};

// Add hover effects via JavaScript (since we can't use CSS hover in inline styles)
if (typeof window !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    .navbar-nav-button:hover {
      background-color: #000000 !important;
      color: #ffffff !important;
      transform: translateY(-1px);
    }
    
    .navbar-user-button:hover {
      background-color: #000000 !important;
      color: #ffffff !important;
      transform: translateY(-1px);
    }
    
    .navbar-logout-button:hover {
      background-color: #000000 !important;
      color: #ffffff !important;
    }
    
    .navbar-dropdown-button:hover {
      background-color: #000000 !important;
      color: #ffffff !important;
    }
    
    .navbar-nav-button:active, .navbar-user-button:active {
      transform: translateY(0px);
    }
  `;
  document.head.appendChild(style);
}

// Helper function to add hover classes
export const addNavbarClasses = () => {
  // Add classes for hover effects
  const navButtons = document.querySelectorAll('[data-navbar="nav-button"]');
  navButtons.forEach(button => {
    button.classList.add('navbar-nav-button');
  });
  
  const userButtons = document.querySelectorAll('[data-navbar="user-button"]');
  userButtons.forEach(button => {
    button.classList.add('navbar-user-button');
  });
  
  const logoutButtons = document.querySelectorAll('[data-navbar="logout-button"]');
  logoutButtons.forEach(button => {
    button.classList.add('navbar-logout-button');
  });
  
  const dropdownButtons = document.querySelectorAll('[data-navbar="dropdown-button"]');
  dropdownButtons.forEach(button => {
    button.classList.add('navbar-dropdown-button');
  });
};