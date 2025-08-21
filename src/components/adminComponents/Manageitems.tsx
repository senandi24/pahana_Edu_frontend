// components/adminComponents/ManageItems.tsx
import { useState, useEffect } from 'react';
import type { User } from '@/types/types';
import apiCall from '@/utils/api';

interface Category {
  id: number;
  name: string;
  description?: string;
}

interface Item {
  id?: number;
  code: string;
  name: string;
  price: number;
  quantity: number;
  image?: File | null;
  discountRate?: number;
  category: Category;
}

interface ManageItemsProps {
  user: User;
}

export function ManageItems({ user }: ManageItemsProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<{
    code: string;
    name: string;
    price: string;
    quantity: string;
    image: File | null;
    discountRate: string;
    categoryId: string;
  }>({
    code: '',
    name: '',
    price: '',
    quantity: '',
    image: null,
    discountRate: '',
    categoryId: ''
  });

  // Check if user is authorized (admin or cashier for items)
  const isAuthorized = user.role === 'ADMIN' || user.role === 'CASHIER';

  useEffect(() => {
    if (isAuthorized) {
      fetchItems();
      fetchCategories();
    }
  }, [isAuthorized]);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const data = await apiCall('/general/items');
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch items');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await apiCall('/general/categories');
      setCategories(data);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      price: '',
      quantity: '',
      image: null,
      discountRate: '',
      categoryId: ''
    });
    setEditingItem(null);
    setShowAddForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.categoryId) {
      setError('Please select a category');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      if (editingItem) {
        // Update existing item
        if (formData.image) {
          // If new image is selected, use FormData
          const formDataObj = new FormData();
          formDataObj.append('code', formData.code);
          formDataObj.append('name', formData.name);
          formDataObj.append('price', formData.price);
          formDataObj.append('quantity', formData.quantity);
          formDataObj.append('categoryId', formData.categoryId);
          
          if (formData.discountRate) {
            formDataObj.append('discountRate', formData.discountRate);
          }
          
          formDataObj.append('image', formData.image);

          await fetch(`http://localhost:8080/api/general/items/${editingItem.id}`, {
            method: 'PUT',
            credentials: 'include',
            body: formDataObj
          });
        } else {
          // If no new image, use JSON (preserves existing image)
          const updateData = {
            code: formData.code,
            name: formData.name,
            price: parseFloat(formData.price),
            quantity: parseInt(formData.quantity),
            discountRate: formData.discountRate ? parseFloat(formData.discountRate) : undefined,
            category: categories.find(cat => cat.id.toString() === formData.categoryId)
          };

          await apiCall(`/general/items/${editingItem.id}`, {
            method: 'PUT',
            body: JSON.stringify(updateData)
          });
        }
      } else {
        // Add new item with FormData
        const formDataObj = new FormData();
        formDataObj.append('code', formData.code);
        formDataObj.append('name', formData.name);
        formDataObj.append('price', formData.price);
        formDataObj.append('quantity', formData.quantity);
        formDataObj.append('categoryId', formData.categoryId);
        
        if (formData.discountRate) {
          formDataObj.append('discountRate', formData.discountRate);
        }
        
        if (formData.image) {
          formDataObj.append('image', formData.image);
        }

        await fetch('http://localhost:8080/api/general/items', {
          method: 'POST',
          credentials: 'include',
          body: formDataObj
        });
      }

      await fetchItems();
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: Item) => {
    setEditingItem(item);
    setFormData({
      code: item.code,
      name: item.name,
      price: item.price.toString(),
      quantity: item.quantity.toString(),
      image: null,
      discountRate: item.discountRate?.toString() || '',
      categoryId: item.category.id.toString()
    });
    setShowAddForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      setLoading(true);
      setError(null);
      await apiCall(`/general/items/${id}`, { method: 'DELETE' });
      await fetchItems();
    } catch (err) {
      // Enhanced error handling for foreign key constraint
      let errorMessage = 'Failed to delete item';
      
      if (err instanceof Error) {
        const errorText = err.message.toLowerCase();
        if (errorText.includes('foreign key constraint') || 
            errorText.includes('cannot delete') || 
            errorText.includes('constraint fails') ||
            errorText.includes('bill_item')) {
          errorMessage = 'Cannot delete this item because it has been used in one or more bills. Items that have been sold cannot be deleted to maintain billing history integrity.';
        } else {
          errorMessage = err.message;
        }
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFormData(prev => ({ ...prev, image: file }));
  };

  // If not authorized (not admin or cashier), return null
  if (!isAuthorized) {
    return null;
  }

  return (
    <div style={{
      backgroundColor: '#ffffff',
      border: '3px solid #000000',
      padding: '2rem',
      fontFamily: 'monospace'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '2px solid #000000',
        paddingBottom: '1rem',
        marginBottom: '2rem'
      }}>
        <h2 style={{
          fontSize: '1.5rem',
          margin: '0',
          textTransform: 'uppercase',
          letterSpacing: '2px',
          fontWeight: 'bold'
        }}>
          Item Management
        </h2>
        
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          style={{
            backgroundColor: showAddForm ? '#dc3545' : '#000000',
            color: '#ffffff',
            border: 'none',
            padding: '0.75rem 1.5rem',
            fontSize: '0.9rem',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            cursor: 'pointer',
            fontFamily: 'monospace'
          }}
        >
          {showAddForm ? 'Cancel' : 'Add Item'}
        </button>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#f8d7da',
          border: '2px solid #dc3545',
          color: '#721c24',
          padding: '1rem',
          marginBottom: '1rem',
          fontWeight: 'bold',
          lineHeight: '1.4'
        }}>
          {error}
          {error.includes('foreign key constraint') || error.includes('bill_item') ? (
            <div style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
              <strong>Note:</strong> To maintain data integrity, items that have been used in bills cannot be deleted. You can modify the item details or set quantity to 0 if you want to discontinue it.
            </div>
          ) : null}
        </div>
      )}

      {showAddForm && (
        <div style={{
          backgroundColor: '#f8f9fa',
          border: '2px solid #000000',
          padding: '2rem',
          marginBottom: '2rem'
        }}>
          <h3 style={{
            fontSize: '1.2rem',
            margin: '0 0 1.5rem 0',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            {editingItem ? 'Edit Item' : 'Add New Item'}
          </h3>
          
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  fontSize: '0.9rem'
                }}>
                  Item Code:
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value }))}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '2px solid #000000',
                    fontSize: '1rem',
                    fontFamily: 'monospace'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  fontSize: '0.9rem'
                }}>
                  Item Name:
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '2px solid #000000',
                    fontSize: '1rem',
                    fontFamily: 'monospace'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  fontSize: '0.9rem'
                }}>
                  Price:
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '2px solid #000000',
                    fontSize: '1rem',
                    fontFamily: 'monospace'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  fontSize: '0.9rem'
                }}>
                  Quantity:
                </label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '2px solid #000000',
                    fontSize: '1rem',
                    fontFamily: 'monospace'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  fontSize: '0.9rem'
                }}>
                  Discount Rate (%):
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.discountRate}
                  onChange={(e) => setFormData(prev => ({ ...prev, discountRate: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '2px solid #000000',
                    fontSize: '1rem',
                    fontFamily: 'monospace'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                fontSize: '0.9rem'
              }}>
                Category:
              </label>
              <select
                value={formData.categoryId}
                onChange={(e) => setFormData(prev => ({ ...prev, categoryId: e.target.value }))}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #000000',
                  fontSize: '1rem',
                  fontFamily: 'monospace'
                }}
              >
                <option value="">Select a category</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                fontSize: '0.9rem'
              }}>
                Image:
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #000000',
                  fontSize: '1rem',
                  fontFamily: 'monospace'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button
                type="submit"
                disabled={loading}
                style={{
                  backgroundColor: '#28a745',
                  color: '#ffffff',
                  border: 'none',
                  padding: '1rem 2rem',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontFamily: 'monospace',
                  opacity: loading ? 0.6 : 1
                }}
              >
                {loading ? 'Processing...' : (editingItem ? 'Update Item' : 'Add Item')}
              </button>
              
              <button
                type="button"
                onClick={resetForm}
                style={{
                  backgroundColor: '#6c757d',
                  color: '#ffffff',
                  border: 'none',
                  padding: '1rem 2rem',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  cursor: 'pointer',
                  fontFamily: 'monospace'
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Items List */}
      <div>
        <h3 style={{
          fontSize: '1.2rem',
          margin: '0 0 1.5rem 0',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          borderBottom: '2px solid #000000',
          paddingBottom: '0.5rem'
        }}>
          Items List
        </h3>

        {loading && !showAddForm ? (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            fontSize: '1.1rem',
            color: '#6c757d'
          }}>
            Loading items...
          </div>
        ) : items.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            fontSize: '1.1rem',
            color: '#6c757d'
          }}>
            No items found. Add your first item above.
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gap: '1rem'
          }}>
            {items.map(item => (
              <div
                key={item.id}
                style={{
                  backgroundColor: '#f8f9fa',
                  border: '2px solid #000000',
                  padding: '1.5rem',
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr auto',
                  gap: '1rem',
                  alignItems: 'center'
                }}
              >
                {/* Image Box */}
                <div style={{
                  width: '60px',
                  height: '60px',
                  backgroundColor: '#e9ecef',
                  border: '2px solid #000000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  fontWeight: 'bold',
                  overflow: 'hidden'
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

                <div>
                  <h4 style={{
                    margin: '0 0 0.5rem 0',
                    fontSize: '1.1rem',
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                  }}>
                    {item.name} ({item.code})
                  </h4>
                  <div style={{
                    color: '#6c757d',
                    fontSize: '0.9rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                    gap: '0.5rem'
                  }}>
                    <span>Price: ${item.price}</span>
                    <span>Quantity: {item.quantity}</span>
                    <span>Category: {item.category.name}</span>
                    {item.discountRate && <span>Discount: {item.discountRate}%</span>}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => handleEdit(item)}
                    style={{
                      backgroundColor: '#007bff',
                      color: '#ffffff',
                      border: 'none',
                      padding: '0.5rem 1rem',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                      fontFamily: 'monospace'
                    }}
                  >
                    Edit
                  </button>
                  
                  <button
                    onClick={() => handleDelete(item.id!)}
                    style={{
                      backgroundColor: '#dc3545',
                      color: '#ffffff',
                      border: 'none',
                      padding: '0.5rem 1rem',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                      fontFamily: 'monospace'
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}