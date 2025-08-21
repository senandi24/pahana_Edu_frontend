import type { User } from '@/types/types';
import BillingSystem from '@/components/BillingSystem'; // Import the billing component

interface IndexProps {
  user: User;
}

export function Index({ user }: IndexProps) {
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
          
        </h1>
      </div>

      {/* Show Billing System ONLY for Cashiers */}
      {user.role === 'CASHIER' && (
        <BillingSystem user={user} />
      )}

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
          SYSTEM STATUS: ONLINE • ALL SERVICES OPERATIONAL • {new Date().toLocaleDateString()}
        </div>
      </div>
    </div>
  );
}