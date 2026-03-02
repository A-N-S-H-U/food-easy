import React, { useState, useEffect } from 'react';
import { FiClock, FiPackage, FiArrowLeft } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { orderAPI as api } from '../api';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#feca57';
      case 'preparing': return '#00cec9';
      case 'ready': return '#ff6b35';
      case 'completed': return '#2ed573';
      case 'cancelled': return '#ff4757';
      default: return '#a0a0a0';
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="order-history-page">
      <div className="order-history-header">
        <h1 className="page-title">Order History</h1>
        <Link to="/" className="btn btn-secondary">
          <FiArrowLeft size={18} />
          Back to Home
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="empty-cart">
          <FiPackage size={64} className="empty-cart-icon" />
          <h3>No orders yet</h3>
          <p>Start ordering to see your order history here</p>
          <Link to="/menu" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Browse Menu
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order._id} className="order-card">
              <div className="order-card-header">
                <div>
                  <span className="order-id">Order #{order._id.slice(-8)}</span>
                  <span 
                    className="status-badge" 
                    style={{ 
                      marginLeft: '1rem',
                      background: `${getStatusColor(order.status)}20`,
                      color: getStatusColor(order.status)
                    }}
                  >
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                </div>
                <span className="order-date">
                  <FiClock style={{ marginRight: '0.5rem' }} />
                  {formatDate(order.createdAt)}
                </span>
              </div>

              <div className="order-items">
                {order.items.map((item, index) => (
                  <div key={index} className="order-item">
                    <span className="order-item-name">{item.name}</span>
                    <span className="order-item-qty">x{item.quantity}</span>
                    <span className="order-item-price">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="order-card-footer">
                <span className="order-total-label">
                  {order.customerName} • {order.customerPhone}
                </span>
                <span className="order-total">₹{order.totalAmount}</span>
              </div>

              {order.notes && (
                <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--surface-light)', borderRadius: '8px' }}>
                  <strong>Note:</strong> {order.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
