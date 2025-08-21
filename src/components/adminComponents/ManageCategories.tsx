// components/ManageCategories.tsx
import { useState, useEffect } from 'react';
import apiCall from '@/utils/api';
import type { User } from '@/types/types';

interface Category {
  id?: number;
  name: string;
}

interface ManageCategoriesProps {
  user: User;
}

export function ManageCategories({ user }: ManageCategoriesProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Form states
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [showForm, setShowForm] = useState(false);

  // Check if user is admin
  const isAdmin = user.role === 'ADMIN';

  useEffect(() => {
    if (isAdmin) {
      fetchCategories();
    }
  }, [isAdmin]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await apiCall('/general/categories');
      setCategories(data);
      setError(null);
    } catch (err: any) {
      setError('Failed to fetch categories: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) {
      setError('Category name is required');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      if (isEditing && editingId) {
        // Update category
        await apiCall(`/general/categories/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify({ name: categoryName.trim() })
        });
        setSuccess('Category updated successfully');
      } else {
        // Create new category
        await apiCall('/general/categories', {
          method: 'POST',
          body: JSON.stringify({ name: categoryName.trim() })
        });
        setSuccess('Category created successfully');
      }

      // Reset form and refresh data
      setCategoryName('');
      setIsEditing(false);
      setEditingId(null);
      setShowForm(false);
      await fetchCategories();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError('Failed to save category: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (category: Category) => {
    setCategoryName(category.name);
    setEditingId(category.id!);
    setIsEditing(true);
    setShowForm(true);
    setError(null);
  };

  const handleDelete = async (categoryId: number, categoryName: string) => {
    if (!confirm(`Are you sure you want to delete "${categoryName}"?`)) {
      return;
    }

    try {
      setLoading(true);
      await apiCall(`/general/categories/${categoryId}`, {
        method: 'DELETE'
      });
      setSuccess('Category deleted successfully');
      await fetchCategories();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError('Failed to delete category: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setCategoryName('');
    setIsEditing(false);
    setEditingId(null);
    setShowForm(false);
    setError(null);
  };

  const handleAddNew = () => {
    setCategoryName('');
    setIsEditing(false);
    setEditingId(null);
    setShowForm(true);
    setError(null);
  };

  // Show access denied for non-admin users
  if (!isAdmin) {
    return (
      <div style={{
        padding: '2rem',
        backgroundColor: '#f8f9fa',
        border: '2px solid #dc3545',
        borderRadius: '8px',
        textAlign: 'center'
      }}>
        <h3 style={{ color: '#dc3545', margin: '0 0 1rem 0', fontFamily: 'monospace' }}>
          ACCESS DENIED
        </h3>
        <p style={{ color: '#6c757d', fontFamily: 'monospace' }}>
          Only administrators can manage categories.
        </p>
      </div>
    );
  }

  return (
    <div style={{
      padding: '2rem',
      backgroundColor: '#ffffff',
      border: '3px solid #000000',
      fontFamily: 'monospace'
    }}>
      {/* Header */}
      <div style={{
        borderBottom: '2px solid #000000',
        paddingBottom: '1rem',
        marginBottom: '2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h2 style={{
          fontSize: '2rem',
          margin: '0',
          color: '#000000',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          letterSpacing: '2px'
        }}>
          Category Management
        </h2>
        
        {!showForm && (
          <button
            onClick={handleAddNew}
            disabled={loading}
            style={{
              backgroundColor: '#000000',
              color: '#ffffff',
              border: '2px solid #000000',
              padding: '0.75rem 1.5rem',
              fontSize: '0.9rem',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'monospace'
            }}
          >
            Add New Category
          </button>
        )}
      </div>

      {/* Messages */}
      {error && (
        <div style={{
          backgroundColor: '#fee',
          border: '2px solid #dc3545',
          color: '#dc3545',
          padding: '1rem',
          marginBottom: '1rem',
          fontFamily: 'monospace',
          fontWeight: 'bold'
        }}>
          ❌ {error}
        </div>
      )}

      {success && (
        <div style={{
          backgroundColor: '#efe',
          border: '2px solid #28a745',
          color: '#28a745',
          padding: '1rem',
          marginBottom: '1rem',
          fontFamily: 'monospace',
          fontWeight: 'bold'
        }}>
          ✅ {success}
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div style={{
          backgroundColor: '#f8f9fa',
          border: '2px solid #000000',
          padding: '1.5rem',
          marginBottom: '2rem'
        }}>
          <h3 style={{
            margin: '0 0 1rem 0',
            fontSize: '1.2rem',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            {isEditing ? 'Edit Category' : 'Add New Category'}
          </h3>
          
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}>
                Category Name:
              </label>
              <input
                type="text"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #000000',
                  fontSize: '1rem',
                  fontFamily: 'monospace',
                  backgroundColor: loading ? '#f8f9fa' : '#ffffff'
                }}
                placeholder="Enter category name..."
              />
            </div>
            
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                type="submit"
                disabled={loading || !categoryName.trim()}
                style={{
                  backgroundColor: '#28a745',
                  color: '#ffffff',
                  border: '2px solid #28a745',
                  padding: '0.75rem 1.5rem',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  cursor: loading || !categoryName.trim() ? 'not-allowed' : 'pointer',
                  fontFamily: 'monospace',
                  opacity: loading || !categoryName.trim() ? 0.6 : 1
                }}
              >
                {loading ? 'Saving...' : isEditing ? 'Update' : 'Create'}
              </button>
              
              <button
                type="button"
                onClick={handleCancel}
                disabled={loading}
                style={{
                  backgroundColor: '#6c757d',
                  color: '#ffffff',
                  border: '2px solid #6c757d',
                  padding: '0.75rem 1.5rem',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontFamily: 'monospace'
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Categories List */}
      <div>
        <h3 style={{
          fontSize: '1.5rem',
          margin: '0 0 1rem 0',
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>
          Existing Categories ({categories.length})
        </h3>
        
        {loading && !showForm && (
          <div style={{
            textAlign: 'center',
            padding: '2rem',
            fontSize: '1.1rem',
            fontWeight: 'bold'
          }}>
            Loading categories...
          </div>
        )}
        
        {!loading && categories.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '2rem',
            backgroundColor: '#f8f9fa',
            border: '2px solid #dee2e6',
            fontSize: '1.1rem',
            fontWeight: 'bold',
            color: '#6c757d'
          }}>
            No categories found. Create your first category!
          </div>
        )}
        
        {!loading && categories.length > 0 && (
          <div style={{
            display: 'grid',
            gap: '1rem',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))'
          }}>
            {categories.map((category) => (
              <div
                key={category.id}
                style={{
                  backgroundColor: '#f8f9fa',
                  border: '2px solid #000000',
                  padding: '1.5rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <h4 style={{
                    margin: '0',
                    fontSize: '1.2rem',
                    fontWeight: 'bold',
                    color: '#000000'
                  }}>
                    {category.name}
                  </h4>
                  <p style={{
                    margin: '0.25rem 0 0 0',
                    fontSize: '0.8rem',
                    color: '#6c757d',
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                  }}>
                    ID: {category.id}
                  </p>
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => handleEdit(category)}
                    disabled={loading}
                    style={{
                      backgroundColor: '#007bff',
                      color: '#ffffff',
                      border: '2px solid #007bff',
                      padding: '0.5rem 1rem',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      fontFamily: 'monospace'
                    }}
                  >
                    Edit
                  </button>
                  
                  <button
                    onClick={() => handleDelete(category.id!, category.name)}
                    disabled={loading}
                    style={{
                      backgroundColor: '#dc3545',
                      color: '#ffffff',
                      border: '2px solid #dc3545',
                      padding: '0.5rem 1rem',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      cursor: loading ? 'not-allowed' : 'pointer',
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