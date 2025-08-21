import type { User } from '@/types/types';
import { ManageCategories } from '@/components/adminComponents/ManageCategories';
import { ManageItems } from '@/components/adminComponents/Manageitems';
import { ManageBills } from '@/components/adminComponents/Managebills';
import { ManageUsers } from '@/components/adminComponents/Manageusers';

interface DashboardProps {
  user: User;
} 

export function Dashboard({ user }: DashboardProps) {
  return (
    <div style={{
      minHeight: 'calc(100vh - 60px)',
      backgroundColor: '#ffffff',
      fontFamily: 'monospace',
      padding: '2rem'
    }}>
      {/* Header Section */}
      <div style={{
        borderBottom: '3px solid #000000',
        paddingBottom: '2rem',
        marginBottom: '2rem'
      }}>
        <h1 style={{
          fontSize: '3rem',
          margin: '0',
          color: '#000000',
          fontWeight: 'bold',
          textAlign: 'center',
          textTransform: 'uppercase',
          letterSpacing: '4px',
          fontFamily: 'monospace'
        }}>
          Dashboard
        </h1>
      </div>

      {/* User Welcome Section */}
      <div style={{
        backgroundColor: '#f8f9fa',
        border: '3px solid #000000',
        padding: '2rem',
        marginBottom: '2rem',
        textAlign: 'center'
      }}>
        <h2 style={{
          fontSize: '1.5rem',
          margin: '0 0 1rem 0',
          color: '#000000',
          textTransform: 'uppercase',
          letterSpacing: '2px'
        }}>
          Welcome, {user.name}
        </h2>
        <div style={{
          fontSize: '1rem',
          color: '#6c757d',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          fontWeight: 'bold'
        }}>
          Role: {user.role}  User ID: {user.userId}
        </div>
      </div>

      {/* Management Sections */}
      <div style={{
        display: 'grid',
        gap: '2rem',
        gridTemplateColumns: '1fr'
      }}>
        {/* User Management - For Admin and Cashier */}
        <ManageUsers user={user} />

        {/* Category Management - Only for Admin */}
        <ManageCategories user={user} />

        {/* Item Management - For Admin and Cashier */}
        <ManageItems user={user} />

        {/* Bill Management - For Admin and Cashier */}
        <ManageBills user={user} />
      </div>

      {/* System Status Footer */}
      <div style={{
        padding: '1.5rem',
        backgroundColor: '#000000',
        color: '#ffffff',
        textAlign: 'center',
        border: '3px solid #000000',
        marginTop: '2rem'
      }}>
        <div style={{
          fontFamily: 'monospace',
          fontSize: '0.9rem',
          fontWeight: 'bold',
          letterSpacing: '2px'
        }}>
          SYSTEM STATUS: ONLINE â— ALL SERVICES OPERATIONAL â— {new Date().toLocaleDateString()}
        </div>
      </div>
    </div>
  );
}