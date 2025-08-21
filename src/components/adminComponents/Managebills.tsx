// components/adminComponents/ManageBills.tsx
import { useState, useEffect } from 'react';
import type { User } from '@/types/types';
import apiCall from '@/utils/api';

interface ManageBillsProps {
  user: User;
}

export function ManageBills({ user }: ManageBillsProps) {
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [activeTab, setActiveTab] = useState<'bills' | 'create' | 'analytics'>('bills');
  
  // New Bill Creation State
  const [customers, setCustomers] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [newBillId, setNewBillId] = useState<number | null>(null);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [itemQuantity, setItemQuantity] = useState(1);
  const [currentBill, setCurrentBill] = useState<any>(null);
  const [customerBills, setCustomerBills] = useState<any[]>([]);

  // Analytics State
  const [analyticsMonth, setAnalyticsMonth] = useState(new Date().getMonth() + 1);
  const [analyticsYear, setAnalyticsYear] = useState(new Date().getFullYear());
  const [monthlyData, setMonthlyData] = useState<any>(null);

  // Role checks
  const hasAccess = user.role === 'ADMIN' || user.role === 'CASHIER';
  const isAdmin = user.role === 'ADMIN';
  const isCashier = user.role === 'CASHIER';

  // Fetch all bills
  const fetchBills = async () => {
    if (!hasAccess) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await apiCall(`/general/bills/summary?page=${currentPage}&size=20`, {
        method: 'GET',
      });
      setBills(data.bills || []);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error fetching bills';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Check if bill exists
  const checkBillExists = async (billId: number) => {
    try {
      const data = await apiCall(`/general/bills/${billId}/exists`, {
        method: 'GET',
      });
      return data.exists;
    } catch (err) {
      console.error('Error checking bill:', err);
      return false;
    }
  };

  // Get customer bills
  const fetchCustomerBills = async (customerId: string) => {
    if (!customerId) return;
    
    try {
      const data = await apiCall(`/general/bills/customer/${customerId}/summary`, {
        method: 'GET',
      });
      setCustomerBills(data.bills || []);
    } catch (err) {
      setError('Error fetching customer bills');
    }
  };

  // Download bill PDF
  const downloadBillPdf = async (billId: number) => {
    try {
      const response = await fetch(`http://localhost:8080/api/general/bills/${billId}/pdf`, {
        method: 'GET',
        credentials: 'include',
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Bill_${billId}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        setError('Failed to download PDF');
      }
    } catch (err) {
      setError('Error downloading PDF');
    }
  };

  // Download bill history PDF (Admin/Cashier only)
  const downloadBillHistoryPdf = async () => {
    if (!hasAccess) return;
    
    try {
      const response = await fetch(`http://localhost:8080/api/general/bills/history/pdf`, {
        method: 'GET',
        credentials: 'include',
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Bill_History.pdf';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        setError('Failed to download bill history PDF');
      }
    } catch (err) {
      setError('Error downloading bill history PDF');
    }
  };

  // Email bill (Cashier only)
  const emailBill = async (billId: number) => {
    if (!isCashier) {
      setError('Only cashiers can email bills');
      return;
    }

    try {
      await apiCall(`/general/bills/${billId}/email`, {
        method: 'POST',
      });
      setError(null);
      alert('Email sent successfully!');
    } catch (err) {
      setError('Error sending email');
    }
  };

  // Create new bill (Cashier only)
  const createNewBill = async () => {
    if (!isCashier || !selectedCustomerId) {
      setError('Please select a customer');
      return;
    }

    try {
      const data = await apiCall(`/general/bills?customerId=${selectedCustomerId}`, {
        method: 'POST',
      });
      setNewBillId(data.id);
      setCurrentBill(data);
      alert(`New bill created with ID: ${data.id}`);
    } catch (err) {
      setError('Error creating bill');
    }
  };

  // Add item to bill (Cashier only)
  const addItemToBill = async () => {
    if (!isCashier || !newBillId || !selectedItemId || itemQuantity <= 0) {
      setError('Please select item and quantity');
      return;
    }

    try {
      await apiCall(`/general/bills/${newBillId}/items?itemId=${selectedItemId}&quantity=${itemQuantity}`, {
        method: 'POST',
      });
      alert('Item added to bill');
      setSelectedItemId('');
      setItemQuantity(1);
      // Refresh current bill data here if needed
    } catch (err) {
      setError('Error adding item to bill');
    }
  };

  // Remove item from bill (Cashier only)
  const removeItemFromBill = async (billItemId: number) => {
    if (!isCashier) return;

    try {
      await apiCall(`/general/bills/items/${billItemId}`, {
        method: 'DELETE',
      });
      alert('Item removed from bill');
      // Refresh current bill data here if needed
    } catch (err) {
      setError('Error removing item from bill');
    }
  };

  // Fetch customers for bill creation
  const fetchCustomers = async () => {
    try {
      // Assuming there's an endpoint to get customers
      // You might need to adjust this based on your actual API
      const data = await apiCall('/general/users', { method: 'GET' });
      setCustomers(data.filter((u: any) => u.role === 'CUSTOMER'));
    } catch (err) {
      console.error('Error fetching customers:', err);
    }
  };

  // Fetch items for bill creation
  const fetchItems = async () => {
    try {
      const data = await apiCall('/general/items', { method: 'GET' });
      setItems(data);
    } catch (err) {
      console.error('Error fetching items:', err);
    }
  };

  // Generate monthly report (Admin only)
  const generateMonthlyReport = async () => {
    if (!isAdmin) return;

    try {
      const response = await fetch(`http://localhost:8080/api/general/reports/monthly/${analyticsYear}/${analyticsMonth}/pdf`, {
        method: 'GET',
        credentials: 'include',
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Monthly_Report_${analyticsMonth}_${analyticsYear}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        setError('Failed to generate monthly report');
      }
    } catch (err) {
      setError('Error generating monthly report');
    }
  };

  // Generate daily report (Admin only)
  const generateDailyReport = async () => {
    if (!isAdmin) return;

    try {
      const response = await fetch(`http://localhost:8080/api/general/reports/daily/${analyticsYear}/${analyticsMonth}/pdf`, {
        method: 'GET',
        credentials: 'include',
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Daily_Report_${analyticsMonth}_${analyticsYear}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        setError('Failed to generate daily report');
      }
    } catch (err) {
      setError('Error generating daily report');
    }
  };

  useEffect(() => {
    if (hasAccess) {
      fetchBills();
      if (isCashier) {
        fetchCustomers();
        fetchItems();
      }
    }
  }, [hasAccess, currentPage]);

  if (!hasAccess) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', border: '2px solid red' }}>
        <h3>ACCESS DENIED</h3>
        <p>Only ADMIN and CASHIER roles can access bill management.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h2>📋 BILL MANAGEMENT</h2>

      {/* Tab Navigation */}
      <div style={{ marginBottom: '2rem' }}>
        <button 
          onClick={() => setActiveTab('bills')}
          style={{ 
            marginRight: '1rem', 
            backgroundColor: activeTab === 'bills' ? '#007bff' : '#ccc',
            color: 'white',
            border: 'none',
            padding: '0.5rem 1rem'
          }}
        >
          View Bills
        </button>
        {isCashier && (
          <button 
            onClick={() => setActiveTab('create')}
            style={{ 
              marginRight: '1rem',
              backgroundColor: activeTab === 'create' ? '#007bff' : '#ccc',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem'
            }}
          >
            Create Bill
          </button>
        )}
        {isAdmin && (
          <button 
            onClick={() => setActiveTab('analytics')}
            style={{ 
              backgroundColor: activeTab === 'analytics' ? '#007bff' : '#ccc',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem'
            }}
          >
            Analytics
          </button>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div style={{ backgroundColor: '#f8d7da', color: '#721c24', padding: '1rem', marginBottom: '1rem' }}>
          ❌ ERROR: {error}
          <button onClick={() => setError(null)} style={{ float: 'right' }}>×</button>
        </div>
      )}

      {/* Bills Tab */}
      {activeTab === 'bills' && (
        <div>
          <div style={{ marginBottom: '1rem' }}>
            <button onClick={fetchBills} disabled={loading} style={{ marginRight: '1rem' }}>
              {loading ? '⏳ LOADING...' : '🔄 REFRESH BILLS'}
            </button>
            <button onClick={downloadBillHistoryPdf} disabled={loading}>
              📄 DOWNLOAD HISTORY PDF
            </button>
          </div>

          {/* Customer Bills Search */}
          <div style={{ marginBottom: '2rem' }}>
            <input
              type="text"
              placeholder="Enter Customer ID"
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              style={{ marginRight: '1rem', padding: '0.5rem' }}
            />
            <button onClick={() => fetchCustomerBills(selectedCustomerId)}>
              Search Customer Bills
            </button>
          </div>

          {/* Customer Bills Results */}
          {customerBills.length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <h4>Customer Bills:</h4>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#000', color: '#fff' }}>
                    <th style={{ padding: '0.5rem', border: '1px solid #000' }}>Bill ID</th>
                    <th style={{ padding: '0.5rem', border: '1px solid #000' }}>Bill Number</th>
                    <th style={{ padding: '0.5rem', border: '1px solid #000' }}>Amount</th>
                    <th style={{ padding: '0.5rem', border: '1px solid #000' }}>Date</th>
                    <th style={{ padding: '0.5rem', border: '1px solid #000' }}>Items</th>
                  </tr>
                </thead>
                <tbody>
                  {customerBills.map((bill: any) => (
                    <tr key={bill.billId}>
                      <td style={{ padding: '0.5rem', border: '1px solid #000' }}>{bill.billId}</td>
                      <td style={{ padding: '0.5rem', border: '1px solid #000' }}>{bill.billNumber}</td>
                      <td style={{ padding: '0.5rem', border: '1px solid #000' }}>${bill.finalAmount}</td>
                      <td style={{ padding: '0.5rem', border: '1px solid #000' }}>
                        {new Date(bill.billDate).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '0.5rem', border: '1px solid #000' }}>{bill.itemCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* All Bills Table */}
          {bills.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#000', color: '#fff' }}>
                    <th style={{ padding: '0.5rem', border: '1px solid #000' }}>BILL #</th>
                    <th style={{ padding: '0.5rem', border: '1px solid #000' }}>BILL NUMBER</th>
                    <th style={{ padding: '0.5rem', border: '1px solid #000' }}>CUSTOMER</th>
                    <th style={{ padding: '0.5rem', border: '1px solid #000' }}>CASHIER</th>
                    <th style={{ padding: '0.5rem', border: '1px solid #000' }}>AMOUNT</th>
                    <th style={{ padding: '0.5rem', border: '1px solid #000' }}>DATE</th>
                    <th style={{ padding: '0.5rem', border: '1px solid #000' }}>ITEMS</th>
                    <th style={{ padding: '0.5rem', border: '1px solid #000' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {bills.map((bill) => (
                    <tr key={bill.billId}>
                      <td style={{ padding: '0.5rem', border: '1px solid #000' }}>{bill.billId}</td>
                      <td style={{ padding: '0.5rem', border: '1px solid #000' }}>{bill.billNumber}</td>
                      <td style={{ padding: '0.5rem', border: '1px solid #000' }}>{bill.customerName}</td>
                      <td style={{ padding: '0.5rem', border: '1px solid #000' }}>{bill.cashierName}</td>
                      <td style={{ padding: '0.5rem', border: '1px solid #000' }}>${bill.finalAmount}</td>
                      <td style={{ padding: '0.5rem', border: '1px solid #000' }}>
                        {new Date(bill.billDate).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '0.5rem', border: '1px solid #000' }}>{bill.itemCount}</td>
                      <td style={{ padding: '0.5rem', border: '1px solid #000' }}>
                        <button
                          onClick={() => downloadBillPdf(bill.billId)}
                          style={{ marginRight: '0.5rem', backgroundColor: '#28a745', color: 'white', border: 'none', padding: '0.25rem' }}
                        >
                          📄 PDF
                        </button>
                        {isCashier && (
                          <button
                            onClick={() => emailBill(bill.billId)}
                            style={{ backgroundColor: '#17a2b8', color: 'white', border: 'none', padding: '0.25rem' }}
                          >
                            📧 EMAIL
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                <button 
                  onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                  disabled={currentPage === 0}
                  style={{ marginRight: '1rem' }}
                >
                  Previous
                </button>
                <span>Page {currentPage + 1} of {totalPages}</span>
                <button 
                  onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                  disabled={currentPage >= totalPages - 1}
                  style={{ marginLeft: '1rem' }}
                >
                  Next
                </button>
              </div>
            </div>
          ) : (
            !loading && (
              <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: '#fff3cd' }}>
                <h4>📋 NO BILLS FOUND</h4>
                <p>No bills have been created yet.</p>
              </div>
            )
          )}
        </div>
      )}

      {/* Create Bill Tab (Cashier Only) */}
      {activeTab === 'create' && isCashier && (
        <div>
          <h3>Create New Bill</h3>
          
          {/* Customer Selection */}
          <div style={{ marginBottom: '1rem' }}>
            <label>Select Customer: </label>
            <select 
              value={selectedCustomerId} 
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              style={{ marginLeft: '1rem', padding: '0.5rem' }}
            >
              <option value="">Choose Customer</option>
              {customers.map((customer: any) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} ({customer.email})
                </option>
              ))}
            </select>
            <button 
              onClick={createNewBill} 
              disabled={!selectedCustomerId}
              style={{ marginLeft: '1rem', padding: '0.5rem' }}
            >
              Create Bill
            </button>
          </div>

          {/* Add Items to Bill */}
          {newBillId && (
            <div>
              <h4>Add Items to Bill #{newBillId}</h4>
              <div style={{ marginBottom: '1rem' }}>
                <label>Select Item: </label>
                <select 
                  value={selectedItemId} 
                  onChange={(e) => setSelectedItemId(e.target.value)}
                  style={{ marginLeft: '1rem', padding: '0.5rem' }}
                >
                  <option value="">Choose Item</option>
                  {items.map((item: any) => (
                    <option key={item.id} value={item.id}>
                      {item.name} - ${item.price} (Stock: {item.quantity})
                    </option>
                  ))}
                </select>
                
                <label style={{ marginLeft: '1rem' }}>Quantity: </label>
                <input
                  type="number"
                  min="1"
                  value={itemQuantity}
                  onChange={(e) => setItemQuantity(parseInt(e.target.value) || 1)}
                  style={{ marginLeft: '0.5rem', padding: '0.5rem', width: '80px' }}
                />
                
                <button 
                  onClick={addItemToBill}
                  disabled={!selectedItemId || itemQuantity <= 0}
                  style={{ marginLeft: '1rem', padding: '0.5rem' }}
                >
                  Add Item
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Analytics Tab (Admin Only) */}
      {activeTab === 'analytics' && isAdmin && (
        <div>
          <h3>Analytics & Reports</h3>
          
          <div style={{ marginBottom: '2rem' }}>
            <label>Month: </label>
            <select 
              value={analyticsMonth} 
              onChange={(e) => setAnalyticsMonth(parseInt(e.target.value))}
              style={{ marginLeft: '1rem', marginRight: '1rem', padding: '0.5rem' }}
            >
              {Array.from({length: 12}, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {new Date(0, i).toLocaleString('default', { month: 'long' })}
                </option>
              ))}
            </select>
            
            <label>Year: </label>
            <input
              type="number"
              value={analyticsYear}
              onChange={(e) => setAnalyticsYear(parseInt(e.target.value) || new Date().getFullYear())}
              style={{ marginLeft: '1rem', marginRight: '1rem', padding: '0.5rem', width: '100px' }}
            />
            
            <button 
              onClick={generateMonthlyReport}
              style={{ padding: '0.5rem 1rem', marginRight: '1rem', backgroundColor: '#007bff', color: 'white', border: 'none' }}
            >
              📊 Generate Monthly Report PDF (Weekly Breakdown)
            </button>
            
            <button 
              onClick={generateDailyReport}
              style={{ padding: '0.5rem 1rem', backgroundColor: '#28a745', color: 'white', border: 'none' }}
            >
              📈 Generate Daily Report PDF (Daily Breakdown)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}