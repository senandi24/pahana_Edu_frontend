import React, { useState, useEffect } from 'react';
import type { User, Customer, Item, Bill, BillItem } from '@/types/types';

interface BillingSystemProps {
  user: User;
}

// Simplified API helper
const api = {
  async call(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(`http://localhost:8080/api${endpoint}`, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    });
    
    if (!response.ok) throw new Error(await response.text());
    
    return response.headers.get('content-type')?.includes('application/json') 
      ? response.json() 
      : response.text();
  }
};

function BillingSystem({ user }: BillingSystemProps) {
  // Consolidated state
  const [data, setData] = useState({
    customers: [] as Customer[],
    items: [] as Item[],
    selectedCustomer: '',
    selectedItem: '',
    quantity: 1,
    loading: false,
    message: '',
    dataLoaded: false
  });

  const [bill, setBill] = useState<{
    current: Bill | null;
    items: BillItem[];
  }>({
    current: null,
    items: []
  });

  // Load initial data immediately
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [users, items] = await Promise.all([
          api.call('/general/users'),
          api.call('/general/items')
        ]);
        
        setData(prev => ({
          ...prev,
          customers: users.filter((u: Customer) => u.userRole === 'CUSTOMER'),
          items,
          dataLoaded: true
        }));
        setMessage('▸ SYSTEM READY');
      } catch (error) {
        setMessage('▸ ERROR: Failed to load data');
      }
      setLoading(false);
    };
    
    loadData();
  }, []);

  // Helper to update data state
  const updateData = (updates: Partial<typeof data>) => {
    setData(prev => ({ ...prev, ...updates }));
  };

  const setMessage = (message: string) => updateData({ message });
  const setLoading = (loading: boolean) => updateData({ loading });

  // Create new bill
  const createBill = async () => {
    if (!data.selectedCustomer) return setMessage('▸ ERROR: Please select a customer');

    setLoading(true);
    try {
      const newBill = await api.call(`/general/bills?customerId=${data.selectedCustomer}`, {
        method: 'POST'
      });
      
      setBill({ current: newBill, items: [] });
      setMessage('▸ SUCCESS: Bill created successfully');
    } catch (error) {
      setMessage('▸ ERROR: Failed to create bill');
    }
    setLoading(false);
  };

  // Add item to bill
  const addItem = async () => {
    const { selectedItem, quantity } = data;
    if (!bill.current || !selectedItem || quantity < 1) {
      return setMessage('▸ ERROR: Please select an item and quantity');
    }

    setLoading(true);
    try {
      await api.call(
        `/general/bills/${bill.current.id}/items?itemId=${selectedItem}&quantity=${quantity}`,
        { method: 'POST' }
      );
      
      const itemData = data.items.find(i => i.id.toString() === selectedItem);
      if (!itemData) throw new Error('Item not found');

      const newBillItem: BillItem = {
        id: Date.now(),
        item: { id: itemData.id, name: itemData.name },
        quantity,
        unitPrice: itemData.price,
        itemDiscount: itemData.discountRate ? 
          (itemData.price * quantity * itemData.discountRate / 100) : 0,
        totalPrice: itemData.price * quantity
      };
      
      const itemTotal = itemData.price * quantity;
      const updatedBill = {
        ...bill.current,
        totalAmount: bill.current.totalAmount + itemTotal,
        discountAmount: bill.current.discountAmount + newBillItem.itemDiscount,
        finalAmount: bill.current.finalAmount + itemTotal - newBillItem.itemDiscount
      };

      setBill({
        current: updatedBill,
        items: [...bill.items, newBillItem]
      });
      
      updateData({ selectedItem: '', quantity: 1 });
      setMessage('▸ SUCCESS: Item added to bill');
    } catch (error: any) {
      setMessage(`▸ ERROR: ${error.message || 'Failed to add item'}`);
    }
    setLoading(false);
  };

  // Remove item from bill
  const removeItem = async (billItemId: number) => {
    setLoading(true);
    try {
      await api.call(`/general/bills/items/${billItemId}`, { method: 'DELETE' });
      
      const removedItem = bill.items.find(item => item.id === billItemId);
      if (removedItem && bill.current) {
        const itemTotal = removedItem.unitPrice * removedItem.quantity;
        const updatedBill = {
          ...bill.current,
          totalAmount: bill.current.totalAmount - itemTotal,
          discountAmount: bill.current.discountAmount - removedItem.itemDiscount,
          finalAmount: bill.current.finalAmount - itemTotal + removedItem.itemDiscount
        };

        setBill({
          current: updatedBill,
          items: bill.items.filter(item => item.id !== billItemId)
        });
      }
      
      setMessage('▸ SUCCESS: Item removed');
    } catch (error) {
      setMessage('▸ ERROR: Failed to remove item');
    }
    setLoading(false);
  };

  // Complete bill
  const completeBill = async () => {
    if (!bill.current) return;
    
    try {
      window.open(`http://localhost:8080/api/general/bills/${bill.current.id}/pdf`, '_blank');
      setMessage('▸ SUCCESS: Bill PDF downloading...');
      
      setTimeout(() => {
        setBill({ current: null, items: [] });
        updateData({ selectedCustomer: '' });
        setMessage('▸ READY: Ready for next customer');
      }, 1000);
    } catch (error) {
      setMessage('▸ ERROR: Failed to download PDF');
    }
  };

  // Cancel bill
  const cancelBill = async () => {
    if (!bill.current || !window.confirm('▸ CONFIRM: Cancel this bill?')) return;
    
    try {
      await api.call(`/general/bills/${bill.current.id}`, { method: 'DELETE' });
      setBill({ current: null, items: [] });
      updateData({ selectedCustomer: '' });
      setMessage('▸ CANCELLED: Bill cancelled');
    } catch (error) {
      setMessage('▸ ERROR: Failed to cancel bill');
    }
  };

  // Access control
  if (user?.role !== 'CASHIER') {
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
          textAlign: 'center'
        }}>
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            margin: '0'
          }}>
            ▸ ACCESS DENIED
          </h2>
          <p style={{ margin: '1rem 0 0 0', fontSize: '0.9rem' }}>
            Only cashiers can access this system
          </p>
        </div>
      </div>
    );
  }

  // Loading screen
  if (!data.dataLoaded) {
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
          textAlign: 'center'
        }}>
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            margin: '0 0 1rem 0'
          }}>
            ▸ LOADING SYSTEM...
          </h2>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid #000000',
            borderTop: '3px solid transparent',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto'
          }} />
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#ffffff',
      fontFamily: 'monospace',
      padding: '2rem'
    }}>
      {/* Header */}
      <div style={{
        borderBottom: '3px solid #000000',
        paddingBottom: '1.5rem',
        marginBottom: '2rem',
        textAlign: 'center'
      }}>
        <h1 style={{
          fontSize: '2.5rem',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          letterSpacing: '3px',
          margin: '0 0 0.5rem 0'
        }}>
          ▸ BILLING SYSTEM
        </h1>
        <p style={{
          fontSize: '1rem',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          margin: '0'
        }}>
          CASHIER: {user.name}
        </p>
      </div>

      {/* Message */}
      {data.message && (
        <div style={{
          backgroundColor: '#ffffff',
          border: '3px solid #000000',
          padding: '1rem',
          marginBottom: '2rem',
          fontSize: '0.9rem',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>
          {data.message}
        </div>
      )}

      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
        {/* Customer Selection Panel */}
        {!bill.current && (
          <div style={{
            flex: '1',
            minWidth: '400px',
            border: '3px solid #000000',
            backgroundColor: '#ffffff'
          }}>
            <div style={{
              backgroundColor: '#000000',
              color: '#ffffff',
              padding: '1rem',
              fontSize: '1rem',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '2px'
            }}>
              ▸ SELECT CUSTOMER
            </div>
            
            <div style={{
              maxHeight: '400px',
              overflowY: 'auto'
            }}>
              {data.customers.map(customer => (
                <div 
                  key={customer.id}
                  style={{
                    padding: '1rem',
                    borderBottom: '1px solid #000000',
                    cursor: 'pointer',
                    backgroundColor: data.selectedCustomer === customer.id.toString() ? '#000000' : '#ffffff',
                    color: data.selectedCustomer === customer.id.toString() ? '#ffffff' : '#000000',
                    transition: 'all 0.15s ease'
                  }}
                  onClick={() => updateData({ selectedCustomer: customer.id.toString() })}
                  onMouseEnter={(e) => {
                    if (data.selectedCustomer !== customer.id.toString()) {
                      e.currentTarget.style.backgroundColor = '#f0f0f0';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (data.selectedCustomer !== customer.id.toString()) {
                      e.currentTarget.style.backgroundColor = '#ffffff';
                    }
                  }}
                >
                  <div style={{
                    fontSize: '1rem',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    marginBottom: '0.3rem'
                  }}>
                    {customer.name}
                  </div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                    {customer.email}
                  </div>
                </div>
              ))}
            </div>
            
            <div style={{ padding: '1.5rem' }}>
              <button 
                style={{
                  width: '100%',
                  padding: '1rem',
                  backgroundColor: data.selectedCustomer && !data.loading ? '#ffffff' : '#666666',
                  color: data.selectedCustomer && !data.loading ? '#000000' : '#ffffff',
                  border: '3px solid #000000',
                  cursor: data.selectedCustomer && !data.loading ? 'pointer' : 'not-allowed',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  transition: 'all 0.15s ease'
                }}
                onClick={createBill}
                disabled={!data.selectedCustomer || data.loading}
                onMouseEnter={(e) => {
                  if (data.selectedCustomer && !data.loading) {
                    e.currentTarget.style.backgroundColor = '#000000';
                    e.currentTarget.style.color = '#ffffff';
                  }
                }}
                onMouseLeave={(e) => {
                  if (data.selectedCustomer && !data.loading) {
                    e.currentTarget.style.backgroundColor = '#ffffff';
                    e.currentTarget.style.color = '#000000';
                  }
                }}
              >
                {data.loading ? '▸ CREATING...' : '▸ CREATE BILL'}
              </button>
            </div>
          </div>
        )}

        {/* Items Selection Panel */}
        {bill.current && (
          <div style={{
            flex: '1',
            minWidth: '500px',
            border: '3px solid #000000',
            backgroundColor: '#ffffff'
          }}>
            <div style={{
              backgroundColor: '#000000',
              color: '#ffffff',
              padding: '1rem',
              fontSize: '1rem',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '2px'
            }}>
              ▸ BILL #{bill.current.billNumber} - {bill.current.customer?.name}
            </div>
            
            <div style={{ padding: '1rem' }}>
              <h4 style={{
                fontSize: '0.9rem',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                margin: '0 0 1rem 0'
              }}>
                ▸ SELECT ITEMS:
              </h4>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: '1rem',
                maxHeight: '300px',
                overflowY: 'auto',
                marginBottom: '1.5rem'
              }}>
                {data.items.map(item => (
                  <div 
                    key={item.id}
                    style={{
                      padding: '1rem',
                      border: '3px solid #000000',
                      cursor: 'pointer',
                      backgroundColor: data.selectedItem === item.id.toString() ? '#000000' : '#ffffff',
                      color: data.selectedItem === item.id.toString() ? '#ffffff' : '#000000',
                      transition: 'all 0.15s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center'
                    }}
                    onClick={() => updateData({ selectedItem: item.id.toString() })}
                    onMouseEnter={(e) => {
                      if (data.selectedItem !== item.id.toString()) {
                        e.currentTarget.style.backgroundColor = '#f0f0f0';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (data.selectedItem !== item.id.toString()) {
                        e.currentTarget.style.backgroundColor = '#ffffff';
                      }
                    }}
                  >
                    {/* Item Image */}
                    <div style={{
                      width: '60px',
                      height: '60px',
                      backgroundColor: '#e9ecef',
                      border: '2px solid ' + (data.selectedItem === item.id.toString() ? '#ffffff' : '#000000'),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.7rem',
                      fontWeight: 'bold',
                      overflow: 'hidden',
                      marginBottom: '0.8rem'
                    }}>
                      <img 
                        src={`http://localhost:8080/api/general/items/${item.id}/image`}
                        alt={item.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.parentElement!.textContent = 'NO IMG';
                        }}
                      />
                    </div>
                    
                    <div style={{
                      fontSize: '0.9rem',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      marginBottom: '0.5rem'
                    }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: '0.8rem', marginBottom: '0.3rem' }}>
                      ${item.price}
                    </div>
                    <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>
                      STOCK: {item.quantity}
                    </div>
                    {item.discountRate && (
                      <div style={{ 
                        fontSize: '0.7rem', 
                        opacity: 0.8,
                        marginTop: '0.2rem',
                        fontWeight: 'bold'
                      }}>
                        DISCOUNT: {item.discountRate}%
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <input
                  type="number"
                  style={{
                    width: '80px',
                    padding: '0.8rem',
                    border: '3px solid #000000',
                    fontSize: '0.9rem',
                    fontFamily: 'monospace',
                    fontWeight: 'bold',
                    textAlign: 'center',
                    backgroundColor: '#ffffff',
                    color: '#000000'
                  }}
                  value={data.quantity}
                  onChange={(e) => updateData({ quantity: parseInt(e.target.value) || 1 })}
                  min="1"
                />
                
                <button
                  style={{
                    flex: '1',
                    padding: '0.8rem',
                    backgroundColor: data.selectedItem && !data.loading ? '#ffffff' : '#666666',
                    color: data.selectedItem && !data.loading ? '#000000' : '#ffffff',
                    border: '3px solid #000000',
                    cursor: data.selectedItem && !data.loading ? 'pointer' : 'not-allowed',
                    fontSize: '0.8rem',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    transition: 'all 0.15s ease'
                  }}
                  onClick={addItem}
                  disabled={!data.selectedItem || data.quantity < 1 || data.loading}
                  onMouseEnter={(e) => {
                    if (data.selectedItem && !data.loading) {
                      e.currentTarget.style.backgroundColor = '#000000';
                      e.currentTarget.style.color = '#ffffff';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (data.selectedItem && !data.loading) {
                      e.currentTarget.style.backgroundColor = '#ffffff';
                      e.currentTarget.style.color = '#000000';
                    }
                  }}
                >
                  ▸ ADD ITEM
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bill Items Panel */}
        {bill.current && (
          <div style={{
            width: '100%',
            border: '3px solid #000000',
            backgroundColor: '#ffffff',
            marginTop: '2rem'
          }}>
            <div style={{
              backgroundColor: '#000000',
              color: '#ffffff',
              padding: '1rem',
              fontSize: '1rem',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '2px'
            }}>
              ▸ BILL ITEMS
            </div>
            
            <div style={{ padding: '1.5rem' }}>
              {bill.items.length > 0 ? (
                <>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      fontFamily: 'monospace'
                    }}>
                      <thead>
                        <tr>
                          {['IMAGE', 'ITEM', 'QTY', 'UNIT PRICE', 'DISCOUNT', 'TOTAL', 'ACTION'].map(header => (
                            <th key={header} style={{
                              borderBottom: '3px solid #000000',
                              padding: '1rem',
                              textAlign: 'left',
                              fontSize: '0.8rem',
                              fontWeight: 'bold',
                              textTransform: 'uppercase',
                              letterSpacing: '1px'
                            }}>
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {bill.items.map(item => (
                          <tr key={item.id}>
                            <td style={{ borderBottom: '1px solid #000000', padding: '1rem' }}>
                              <div style={{
                                width: '40px',
                                height: '40px',
                                backgroundColor: '#e9ecef',
                                border: '2px solid #000000',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.6rem',
                                fontWeight: 'bold',
                                overflow: 'hidden'
                              }}>
                                <img 
                                  src={`http://localhost:8080/api/general/items/${item.item?.id}/image`}
                                  alt={item.item?.name}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover'
                                  }}
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    e.currentTarget.parentElement!.textContent = 'NO IMG';
                                  }}
                                />
                              </div>
                            </td>
                            <td style={{ borderBottom: '1px solid #000000', padding: '1rem' }}>
                              {item.item?.name}
                            </td>
                            <td style={{ borderBottom: '1px solid #000000', padding: '1rem' }}>
                              {item.quantity}
                            </td>
                            <td style={{ borderBottom: '1px solid #000000', padding: '1rem' }}>
                              ${item.unitPrice}
                            </td>
                            <td style={{ borderBottom: '1px solid #000000', padding: '1rem' }}>
                              ${item.itemDiscount || 0}
                            </td>
                            <td style={{ borderBottom: '1px solid #000000', padding: '1rem' }}>
                              ${item.totalPrice}
                            </td>
                            <td style={{ borderBottom: '1px solid #000000', padding: '1rem' }}>
                              <button
                                style={{
                                  padding: '0.5rem 1rem',
                                  backgroundColor: '#ffffff',
                                  color: '#000000',
                                  border: '2px solid #000000',
                                  cursor: 'pointer',
                                  fontSize: '0.7rem',
                                  fontWeight: 'bold',
                                  textTransform: 'uppercase',
                                  letterSpacing: '1px',
                                  transition: 'all 0.15s ease'
                                }}
                                onClick={() => removeItem(item.id)}
                                disabled={data.loading}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = '#000000';
                                  e.currentTarget.style.color = '#ffffff';
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = '#ffffff';
                                  e.currentTarget.style.color = '#000000';
                                }}
                              >
                                REMOVE
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  <div style={{
                    marginTop: '2rem',
                    padding: '1.5rem',
                    backgroundColor: '#f8f8f8',
                    border: '3px solid #000000'
                  }}>
                    <div style={{
                      fontSize: '1.2rem',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      letterSpacing: '2px'
                    }}>
                      <div style={{ marginBottom: '0.5rem' }}>
                        TOTAL: ${bill.current.totalAmount || 0}
                      </div>
                      <div style={{ marginBottom: '0.5rem' }}>
                        DISCOUNT: ${bill.current.discountAmount || 0}
                      </div>
                      <div style={{
                        fontSize: '1.5rem',
                        borderTop: '2px solid #000000',
                        paddingTop: '1rem'
                      }}>
                        FINAL: ${bill.current.finalAmount || 0}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div style={{
                  textAlign: 'center',
                  padding: '3rem',
                  fontSize: '1rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  opacity: 0.6
                }}>
                  ▸ NO ITEMS ADDED YET
                </div>
              )}
            </div>

            {/* Actions */}
            {bill.items.length > 0 && (
              <div style={{
                padding: '1.5rem',
                borderTop: '3px solid #000000',
                display: 'flex',
                gap: '1rem'
              }}>
                <button
                  style={{
                    flex: '1',
                    padding: '1rem',
                    backgroundColor: '#ffffff',
                    color: '#000000',
                    border: '3px solid #000000',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    transition: 'all 0.15s ease'
                  }}
                  onClick={completeBill}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#000000';
                    e.currentTarget.style.color = '#ffffff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#ffffff';
                    e.currentTarget.style.color = '#000000';
                  }}
                >
                  ▸ COMPLETE & DOWNLOAD
                </button>
                
                <button
                  style={{
                    padding: '1rem 2rem',
                    backgroundColor: '#ffffff',
                    color: '#000000',
                    border: '3px solid #000000',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    transition: 'all 0.15s ease'
                  }}
                  onClick={cancelBill}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#000000';
                    e.currentTarget.style.color = '#ffffff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#ffffff';
                    e.currentTarget.style.color = '#000000';
                  }}
                >
                  ▸ CANCEL
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default BillingSystem;