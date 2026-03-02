import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { FiShoppingCart, FiUser, FiHome, FiMenu, FiPlus, FiMinus, FiX, FiCheck, FiClock, FiPackage, FiTrendingUp, FiLogOut, FiSettings, FiList } from 'react-icons/fi';
import { ToastProvider } from './components/Toast';
import SearchBar from './components/SearchBar';
import Analytics from './pages/Analytics';
import OrderHistory from './pages/OrderHistory';

// Create Cart Context
const CartContext = createContext();

export const useCart = () => useContext(CartContext);

// Cart Provider
const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(i => i._id === item._id);
      if (existing) {
        return prev.map(i => i._id === item._id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(i => i._id !== id));
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => prev.map(i => {
      if (i._id === id) {
        const newQty = i.quantity + delta;
        return newQty > 0 ? { ...i, quantity: newQty } : i;
      }
      return i;
    }));
  };

  const clearCart = () => setCart([]);
  
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, total, totalItems, isCartOpen, setIsCartOpen }}>
      {children}
    </CartContext.Provider>
  );
};

// Navbar Component
const Navbar = () => {
  const { totalItems, setIsCartOpen } = useCart();
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="logo">TasteHub</Link>
        <div className="nav-links">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Home</Link>
          <Link to="/menu" className={`nav-link ${location.pathname === '/menu' ? 'active' : ''}`}>Menu</Link>
          <Link to="/admin" className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}>Admin</Link>
          <div className="cart-icon" onClick={() => setIsCartOpen(true)}>
            <FiShoppingCart size={24} />
            {totalItems > 0 && <span className="cart-count">{totalItems}</span>}
          </div>
        </div>
      </div>
    </nav>
  );
};

// Cart Sidebar
const CartSidebar = () => {
  const { cart, removeFromCart, updateQuantity, total, isCartOpen, setIsCartOpen, clearCart } = useCart();
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({ name: '', phone: '' });

  const handleCheckout = async () => {
    if (!customerInfo.name || !customerInfo.phone) {
      alert('Please fill in your details');
      return;
    }

    const orderData = {
      items: cart.map(item => ({
        foodItem: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      customerName: customerInfo.name,
      customerPhone: customerInfo.phone,
      totalAmount: total
    };

    try {
      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      
      if (response.ok) {
        alert('Order placed successfully!');
        clearCart();
        setIsCartOpen(false);
        setShowCheckout(false);
        setCustomerInfo({ name: '', phone: '' });
      }
    } catch (error) {
      alert('Error placing order');
    }
  };

  return (
    <>
      <div className={`cart-overlay ${isCartOpen ? 'open' : ''}`} onClick={() => setIsCartOpen(false)} />
      <div className={`cart-sidebar ${isCartOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h2 className="cart-title">Your Cart</h2>
          <button className="close-cart" onClick={() => setIsCartOpen(false)}>
            <FiX />
          </button>
        </div>
        
        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-cart-icon">🛒</div>
              <p>Your cart is empty</p>
            </div>
          ) : !showCheckout ? (
            cart.map(item => (
              <div key={item._id} className="cart-item">
                <div className="cart-item-image">{item.image || '🍽️'}</div>
                <div className="cart-item-info">
                  <div className="cart-item-name">{item.name}</div>
                  <div className="cart-item-price">₹{item.price}</div>
                  <div className="quantity-controls">
                    <button className="qty-btn" onClick={() => updateQuantity(item._id, -1)}>
                      <FiMinus size={12} />
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button className="qty-btn" onClick={() => updateQuantity(item._id, 1)}>
                      <FiPlus size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div style={{ padding: '1rem' }}>
              <h3 style={{ marginBottom: '1rem' }}>Checkout Details</h3>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input 
                  type="text" 
                  className="form-input"
                  value={customerInfo.name}
                  onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                  placeholder="Enter your name"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input 
                  type="tel" 
                  className="form-input"
                  value={customerInfo.phone}
                  onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                  placeholder="Enter your phone number"
                />
              </div>
            </div>
          )}
        </div>
        
        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span className="total-label">Total</span>
              <span className="total-amount">₹{total}</span>
            </div>
            {!showCheckout ? (
              <button className="checkout-btn" onClick={() => setShowCheckout(true)}>
                Proceed to Checkout
              </button>
            ) : (
              <>
                <button className="checkout-btn" onClick={handleCheckout} style={{ marginBottom: '0.5rem' }}>
                  Place Order
                </button>
                <button className="checkout-btn" onClick={() => setShowCheckout(false)} style={{ background: 'var(--surface-light)' }}>
                  Back to Cart
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
};

// Home Page
const HomePage = () => {
  return (
    <div className="main-content">
      <section className="hero">
        <div className="floating-foods">
          <div className="floating-food">🍕</div>
          <div className="floating-food">🍔</div>
          <div className="floating-food">🍜</div>
          <div className="floating-food">🍩</div>
          <div className="floating-food">🍣</div>
        </div>
        <div className="hero-content">
          <h1 className="hero-title">
            Delicious Food<br /> <span>Delivered Fast</span>
          </h1>
          <p className="hero-subtitle">
            Experience the finest culinary delights from top restaurants. 
            Fresh ingredients, expert chefs, and lightning-fast delivery right to your doorstep.
          </p>
          <div className="hero-buttons">
            <Link to="/menu" className="btn btn-primary">
              <FiMenu /> Order Now
            </Link>
            <Link to="/admin" className="btn btn-secondary">
              <FiUser /> Admin Login
            </Link>
          </div>
        </div>
      </section>
      
      <footer className="footer">
        <p className="footer-text">© 2024 TasteHub. All rights reserved.</p>
      </footer>
    </div>
  );
};

// Menu Page
const MenuPage = () => {
  const [foodItems, setFoodItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { addToCart } = useCart();

  const categories = ['all', 'appetizer', 'main_course', 'dessert', 'beverage', 'special'];

  useEffect(() => {
    fetchFoodItems();
  }, []);

  const fetchFoodItems = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/food');
      const data = await response.json();
      setFoodItems(data);
    } catch (error) {
      console.error('Error fetching food items:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = foodItems.filter(item => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = searchTerm === '' || 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const getCategoryLabel = (cat) => {
    const labels = {
      all: 'All',
      appetizer: 'Appetizers',
      main_course: 'Main Course',
      dessert: 'Desserts',
      beverage: 'Beverages',
      special: 'Special'
    };
    return labels[cat] || cat;
  };

  const getFoodEmoji = (category) => {
    const emojis = {
      appetizer: '🥗',
      main_course: '🍛',
      dessert: '🍰',
      beverage: '🥤',
      special: '⭐'
    };
    return emojis[category] || '🍽️';
  };

  if (loading) {
    return (
      <div className="main-content">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="menu-page">
        <h1 className="page-title">Our Menu</h1>
        
        <div className="category-tabs">
          {categories.map(cat => (
            <button
              key={cat}
              className={`category-tab ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {getCategoryLabel(cat)}
            </button>
          ))}
        </div>

        <SearchBar onSearch={setSearchTerm} placeholder="Search menu..." />

        <div className="food-grid">
          {filteredItems.map(item => (
            <div key={item._id} className="food-card">
              <div className="food-image">
                {item.image || getFoodEmoji(item.category)}
              </div>
              <div className="food-info">
                <h3 className="food-name">{item.name}</h3>
                <p className="food-description">{item.description || 'Delicious food item'}</p>
                <div className="food-footer">
                  <span className="food-price">₹{item.price}</span>
                  <button className="add-btn" onClick={() => addToCart(item)}>
                    <FiPlus />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Admin Login Page
const AdminLogin = () => {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('admin', JSON.stringify(data));
        navigate('/admin/dashboard');
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Server error. Please try again.');
    }
  };

  return (
    <div className="main-content">
      <div className="admin-login">
        <div className="login-card">
          <h1 className="login-title">Admin Login</h1>
          {error && <p style={{ color: '#ff4757', textAlign: 'center', marginBottom: '1rem' }}>{error}</p>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input
                type="text"
                className="form-input"
                value={credentials.username}
                onChange={(e) => setCredentials({...credentials, username: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                value={credentials.password}
                onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                required
              />
            </div>
            <button type="submit" className="login-btn">Login</button>
          </form>
        </div>
      </div>
    </div>
  );
};

// Admin Dashboard
const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ totalOrders: 0, todayOrders: 0, todayRevenue: 0 });
  const [foodItems, setFoodItems] = useState([]);
  const [showAddFood, setShowAddFood] = useState(false);
  const [newFood, setNewFood] = useState({ name: '', description: '', price: '', category: 'main_course' });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin');
      return;
    }
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [navigate]);

  const fetchData = async () => {
    const token = localStorage.getItem('adminToken');
    const headers = { 'Authorization': `Bearer ${token}` };

    try {
      const [ordersRes, statsRes, foodRes] = await Promise.all([
        fetch('http://localhost:5000/api/orders'),
        fetch('http://localhost:5000/api/orders/stats', { headers }),
        fetch('http://localhost:5000/api/food')
      ]);

      setOrders(await ordersRes.json());
      setStats(await statsRes.json());
      setFoodItems(await foodRes.json());
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    const token = localStorage.getItem('adminToken');
    try {
      await fetch(`http://localhost:5000/api/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      fetchData();
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  const handleAddFood = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('adminToken');
    
    try {
      await fetch('http://localhost:5000/api/food', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newFood)
      });
      setNewFood({ name: '', description: '', price: '', category: 'main_course' });
      setShowAddFood(false);
      fetchData();
    } catch (error) {
      console.error('Error adding food:', error);
    }
  };

  const handleDeleteFood = async (foodId) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    const token = localStorage.getItem('adminToken');
    
    try {
      await fetch(`http://localhost:5000/api/food/${foodId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchData();
    } catch (error) {
      console.error('Error deleting food:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    navigate('/admin');
  };

  const getStatusBadgeClass = (status) => {
    return `status-badge status-${status}`;
  };

  return (
    <div className="main-content">
      <div className="admin-dashboard">
        <div className="dashboard-header">
          <h1 className="page-title" style={{ marginBottom: 0 }}>Admin Dashboard</h1>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn btn-primary" onClick={() => setShowAddFood(!showAddFood)}>
              <FiPlus /> Add Food Item
            </button>
            <button className="btn btn-secondary" onClick={handleLogout}>
              <FiLogOut /> Logout
            </button>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-value">{stats.todayOrders}</div>
            <div className="stat-label">Today's Orders</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div className="stat-value">₹{stats.todayRevenue}</div>
            <div className="stat-label">Today's Revenue</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-value">{stats.totalOrders}</div>
            <div className="stat-label">Total Orders</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🍽️</div>
            <div className="stat-value">{foodItems.length}</div>
            <div className="stat-label">Menu Items</div>
          </div>
        </div>

        {showAddFood && (
          <div className="add-food-form">
            <h3 className="section-title">Add New Food Item</h3>
            <form onSubmit={handleAddFood}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newFood.name}
                    onChange={(e) => setNewFood({...newFood, name: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newFood.description}
                    onChange={(e) => setNewFood({...newFood, description: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Price (₹)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={newFood.price}
                    onChange={(e) => setNewFood({...newFood, price: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-input"
                    value={newFood.category}
                    onChange={(e) => setNewFood({...newFood, category: e.target.value})}
                  >
                    <option value="appetizer">Appetizer</option>
                    <option value="main_course">Main Course</option>
                    <option value="dessert">Dessert</option>
                    <option value="beverage">Beverage</option>
                    <option value="special">Special</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="submit-btn">Add Item</button>
            </form>
          </div>
        )}

        <div className="orders-section">
          <h2 className="section-title">Recent Orders</h2>
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order._id}>
                  <td>{order._id.slice(-8)}</td>
                  <td>
                    <div>{order.customerName}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{order.customerPhone}</div>
                  </td>
                  <td>
                    {order.items.map((item, idx) => (
                      <div key={idx}>{item.quantity}x {item.name}</div>
                    ))}
                  </td>
                  <td>₹{order.totalAmount}</td>
                  <td>
                    <span className={getStatusBadgeClass(order.status)}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    {order.status === 'pending' && (
                      <>
                        <button 
                          className="action-btn complete"
                          onClick={() => updateOrderStatus(order._id, 'preparing')}
                        >
                          Start
                        </button>
                        <button 
                          className="action-btn cancel"
                          onClick={() => updateOrderStatus(order._id, 'cancelled')}
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    {order.status === 'preparing' && (
                      <button 
                        className="action-btn complete"
                        onClick={() => updateOrderStatus(order._id, 'ready')}
                      >
                        Ready
                      </button>
                    )}
                    {order.status === 'ready' && (
                      <button 
                        className="action-btn complete"
                        onClick={() => updateOrderStatus(order._id, 'completed')}
                      >
                        Complete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    No orders yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="orders-section" style={{ marginTop: '2rem' }}>
          <h2 className="section-title">Menu Items</h2>
          <table className="orders-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {foodItems.map(item => (
                <tr key={item._id}>
                  <td>{item.name}</td>
                  <td style={{ textTransform: 'capitalize' }}>{item.category.replace('_', ' ')}</td>
                  <td>₹{item.price}</td>
                  <td>
                    <button 
                      className="action-btn cancel"
                      onClick={() => handleDeleteFood(item._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Main App
function App() {
  return (
    <Router>
      <ToastProvider>
        <CartProvider>
          <div className="app">
            <Navbar />
            <CartSidebar />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/menu" element={<MenuPage />} />
              <Route path="/admin" element={<AdminLogin />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/analytics" element={<Analytics />} />
              <Route path="/admin/orders" element={<OrderHistory />} />
            </Routes>
          </div>
        </CartProvider>
      </ToastProvider>
    </Router>
  );
}

export default App;
