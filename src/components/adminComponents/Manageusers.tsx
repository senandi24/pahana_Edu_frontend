import React, { useState } from 'react';
import type { User, RegisterData } from '@/types/types';
import apiCall from '@/utils/api';

interface ManageUsersProps {
  user: User;
}

export function ManageUsers({ user }: ManageUsersProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showAllUsers, setShowAllUsers] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchEmail, setSearchEmail] = useState('');
  const [foundUser, setFoundUser] = useState<User | null>(null);

  const [formData, setFormData] = useState<RegisterData>({
    name: '',
    password: '',
    email: '',
    nic: '',
    phoneNumber: '',
    role: 'CUSTOMER'
  });

  const canManageUsers = user.role === 'ADMIN' || user.role === 'CASHIER';

  if (!canManageUsers) {
    return (
      <div style={{
        backgroundColor: '#f8f9fa',
        border: '3px solid #000000',
        padding: '2rem',
        marginBottom: '2rem'
      }}>
        <h3 style={{
          fontSize: '1.5rem',
          margin: '0',
          color: '#dc3545',
          textAlign: 'center',
          textTransform: 'uppercase',
          letterSpacing: '2px',
          fontFamily: 'monospace'
        }}>
          ACCESS DENIED - USER MANAGEMENT
        </h3>
      </div>
    );
  }

  const clearMessages = () => {
    setError('');
    setSuccess('');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    clearMessages();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    clearMessages();

    try {
      const response = await apiCall('/general/users', {
        method: 'POST',
        body: JSON.stringify(formData)
      });

      setSuccess(response);
      setFormData({
        name: '',
        password: '',
        email: '',
        nic: '',
        phoneNumber: '',
        role: 'CUSTOMER'
      });
      setShowAddForm(false);
      
      if (showAllUsers) {
        loadAllUsers();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchEmail.trim()) {
      setError('Please enter an email address');
      return;
    }

    setLoading(true);
    clearMessages();

    try {
      const response = await apiCall(`/general/users/${encodeURIComponent(searchEmail)}`);
      setFoundUser(response);
      setSuccess('User found successfully');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'User not found');
      setFoundUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (email: string) => {
    if (!window.confirm(`Are you sure you want to delete user: ${email}?`)) {
      return;
    }

    setLoading(true);
    clearMessages();

    try {
      const response = await apiCall(`/general/users/${encodeURIComponent(email)}`, {
        method: 'DELETE'
      });

      setSuccess(response);
      setFoundUser(null);
      setSearchEmail('');
      
      if (showAllUsers) {
        loadAllUsers();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete user');
    } finally {
      setLoading(false);
    }
  };

  const loadAllUsers = async () => {
    setLoading(true);
    clearMessages();

    try {
      const response = await apiCall('/general/users');
      setUsers(response);
      setSuccess(`Loaded ${response.length} users`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewAllUsers = async () => {
    if (!showAllUsers) {
      await loadAllUsers();
    }
    setShowAllUsers(!showAllUsers);
  };

  const getAvailableRoles = () => {
    if (user.role === 'ADMIN') {
      return ['CASHIER', 'CUSTOMER'];
    } else if (user.role === 'CASHIER') {
      return ['CUSTOMER'];
    }
    return [];
  };

  const canDeleteUser = (userToDelete: User) => {
    if (user.role === 'ADMIN') {
      return userToDelete.role !== 'ADMIN';
    } else if (user.role === 'CASHIER') {
      return userToDelete.role === 'CUSTOMER';
    }
    return false;
  };

  const getRoleDisplayText = () => {
    if (user.role === 'ADMIN') {
      return 'Viewing: Cashiers and Customers (Admins excluded)';
    } else if (user.role === 'CASHIER') {
      return 'Viewing: Customers only (Cashiers and Admins excluded)';
    }
    return '';
  };

  return (
    <div style={{
      backgroundColor: '#f8f9fa',
      border: '3px solid #000000',
      padding: '2rem',
      marginBottom: '2rem'
    }}>
      {/* Header */}
      <div style={{
        borderBottom: '2px solid #000000',
        paddingBottom: '1rem',
        marginBottom: '2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <h3 style={{
          fontSize: '1.5rem',
          margin: '0',
          color: '#000000',
          textTransform: 'uppercase',
          letterSpacing: '2px',
          fontFamily: 'monospace'
        }}>
           USER MANAGEMENT
        </h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            style={{
              backgroundColor: showAddForm ? '#6c757d' : '#28a745',
              color: '#ffffff',
              border: '2px solid #000000',
              padding: '0.5rem 1rem',
              fontSize: '0.9rem',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              fontFamily: 'monospace',
              cursor: 'pointer'
            }}
          >
            {showAddForm ? 'CANCEL' : 'ADD USER'}
          </button>
          <button
            onClick={handleViewAllUsers}
            disabled={loading}
            style={{
              backgroundColor: showAllUsers ? '#6c757d' : '#007bff',
              color: '#ffffff',
              border: '2px solid #000000',
              padding: '0.5rem 1rem',
              fontSize: '0.9rem',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              fontFamily: 'monospace',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'LOADING...' : showAllUsers ? 'HIDE USERS' : 'VIEW ALL'}
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div style={{
          backgroundColor: '#f8d7da',
          border: '2px solid #dc3545',
          color: '#721c24',
          padding: '1rem',
          marginBottom: '1rem',
          fontFamily: 'monospace',
          fontWeight: 'bold'
        }}>
          ERROR: {error}
        </div>
      )}

      {success && (
        <div style={{
          backgroundColor: '#d4edda',
          border: '2px solid #28a745',
          color: '#155724',
          padding: '1rem',
          marginBottom: '1rem',
          fontFamily: 'monospace',
          fontWeight: 'bold'
        }}>
          SUCCESS: {success}
        </div>
      )}

      {/* Add User Form */}
      {showAddForm && (
        <div style={{
          backgroundColor: '#ffffff',
          border: '2px solid #000000',
          padding: '1.5rem',
          marginBottom: '2rem'
        }}>
          <h4 style={{
            fontSize: '1.2rem',
            margin: '0 0 1rem 0',
            color: '#000000',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            fontFamily: 'monospace'
          }}>
            CREATE NEW USER
          </h4>

          <div onSubmit={handleSubmit}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '1rem',
              marginBottom: '1rem'
            }}>
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: 'bold',
                  fontFamily: 'monospace',
                  textTransform: 'uppercase'
                }}>
                  Name:
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '2px solid #000000',
                    fontFamily: 'monospace'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: 'bold',
                  fontFamily: 'monospace',
                  textTransform: 'uppercase'
                }}>
                  Email:
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '2px solid #000000',
                    fontFamily: 'monospace'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: 'bold',
                  fontFamily: 'monospace',
                  textTransform: 'uppercase'
                }}>
                  Password:
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '2px solid #000000',
                    fontFamily: 'monospace'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: 'bold',
                  fontFamily: 'monospace',
                  textTransform: 'uppercase'
                }}>
                  NIC:
                </label>
                <input
                  type="text"
                  name="nic"
                  value={formData.nic}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '2px solid #000000',
                    fontFamily: 'monospace'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: 'bold',
                  fontFamily: 'monospace',
                  textTransform: 'uppercase'
                }}>
                  Phone Number:
                </label>
                <input
                  type="text"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '2px solid #000000',
                    fontFamily: 'monospace'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: 'bold',
                  fontFamily: 'monospace',
                  textTransform: 'uppercase'
                }}>
                  Role:
                </label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '2px solid #000000',
                    fontFamily: 'monospace'
                  }}
                >
                  {getAvailableRoles().map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              style={{
                backgroundColor: loading ? '#6c757d' : '#007bff',
                color: '#ffffff',
                border: '2px solid #000000',
                padding: '0.75rem 2rem',
                fontSize: '1rem',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                fontFamily: 'monospace',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'CREATING...' : 'CREATE USER'}
            </button>
          </div>
        </div>
      )}

      {/* View All Users Section */}
      {showAllUsers && (
        <div style={{
          backgroundColor: '#ffffff',
          border: '2px solid #000000',
          padding: '1.5rem',
          marginBottom: '2rem'
        }}>
          <h4 style={{
            fontSize: '1.2rem',
            margin: '0 0 1rem 0',
            color: '#000000',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            fontFamily: 'monospace'
          }}>
            ALL USERS
          </h4>
          
          <div style={{
            fontSize: '0.9rem',
            color: '#6c757d',
            marginBottom: '1rem',
            fontFamily: 'monospace',
            fontStyle: 'italic'
          }}>
            {getRoleDisplayText()}
          </div>

          {users.length === 0 ? (
            <div style={{
              textAlign: 'center',
              color: '#6c757d',
              fontFamily: 'monospace',
              padding: '2rem'
            }}>
              No users found
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gap: '1rem'
            }}>
              {users.map((userItem) => (
                <div
                  key={userItem.userId}
                  style={{
                    backgroundColor: '#f8f9fa',
                    border: '1px solid #000000',
                    padding: '1rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                    gap: '0.5rem',
                    alignItems: 'center'
                  }}
                >
                  <div><strong>ID:</strong> {userItem.userId}</div>
                  <div><strong>Name:</strong> {userItem.name}</div>
                  <div><strong>Email:</strong> {userItem.email}</div>
                  <div><strong>Role:</strong> {userItem.role}</div>
                  <div><strong>Phone:</strong> {userItem.phoneNumber}</div>
                  <div>
                    {canDeleteUser(userItem) ? (
                      <button
                        onClick={() => handleDelete(userItem.email)}
                        disabled={loading}
                        style={{
                          backgroundColor: loading ? '#6c757d' : '#dc3545',
                          color: '#ffffff',
                          border: '1px solid #000000',
                          padding: '0.25rem 0.5rem',
                          fontSize: '0.8rem',
                          fontWeight: 'bold',
                          textTransform: 'uppercase',
                          letterSpacing: '1px',
                          fontFamily: 'monospace',
                          cursor: loading ? 'not-allowed' : 'pointer'
                        }}
                      >
                        DELETE
                      </button>
                    ) : (
                      <span style={{
                        color: '#6c757d',
                        fontSize: '0.8rem',
                        fontFamily: 'monospace',
                        fontStyle: 'italic'
                      }}>
                        Protected
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Search User Section */}
      <div style={{
        backgroundColor: '#ffffff',
        border: '2px solid #000000',
        padding: '1.5rem'
      }}>
        <h4 style={{
          fontSize: '1.2rem',
          margin: '0 0 1rem 0',
          color: '#000000',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          fontFamily: 'monospace'
        }}>
          SEARCH & MANAGE USERS
        </h4>

        <div style={{
          display: 'flex',
          gap: '1rem',
          marginBottom: '1rem',
          alignItems: 'flex-end'
        }}>
          <div style={{ flex: 1 }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: 'bold',
              fontFamily: 'monospace',
              textTransform: 'uppercase'
            }}>
              Search by Email:
            </label>
            <input
              type="email"
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              placeholder="Enter email address"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '2px solid #000000',
                fontFamily: 'monospace'
              }}
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={loading}
            style={{
              backgroundColor: loading ? '#6c757d' : '#17a2b8',
              color: '#ffffff',
              border: '2px solid #000000',
              padding: '0.5rem 1rem',
              fontSize: '0.9rem',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              fontFamily: 'monospace',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'SEARCHING...' : 'SEARCH'}
          </button>
        </div>

        {/* Found User Display */}
        {foundUser && (
          <div style={{
            backgroundColor: '#f8f9fa',
            border: '2px solid #000000',
            padding: '1rem',
            marginTop: '1rem'
          }}>
            <h5 style={{
              fontSize: '1rem',
              margin: '0 0 1rem 0',
              color: '#000000',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              fontFamily: 'monospace'
            }}>
              USER DETAILS
            </h5>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '0.5rem',
              marginBottom: '1rem'
            }}>
              <div><strong>ID:</strong> {foundUser.userId}</div>
              <div><strong>Name:</strong> {foundUser.name}</div>
              <div><strong>Email:</strong> {foundUser.email}</div>
              <div><strong>NIC:</strong> {foundUser.nic}</div>
              <div><strong>Phone:</strong> {foundUser.phoneNumber}</div>
              <div><strong>Role:</strong> {foundUser.role}</div>
            </div>

            {canDeleteUser(foundUser) && (
              <button
                onClick={() => handleDelete(foundUser.email)}
                disabled={loading}
                style={{
                  backgroundColor: loading ? '#6c757d' : '#dc3545',
                  color: '#ffffff',
                  border: '2px solid #000000',
                  padding: '0.5rem 1rem',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontFamily: 'monospace',
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? 'DELETING...' : 'DELETE USER'}
              </button>
            )}

            {!canDeleteUser(foundUser) && (
              <div style={{
                color: '#6c757d',
                fontFamily: 'monospace',
                fontSize: '0.9rem',
                fontStyle: 'italic'
              }}>
                {user.role === 'ADMIN' ? 'Cannot delete admin users' : 'Can only delete customers'}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
