import React, { useState, useEffect } from 'react';
import { FiTrendingUp, FiDollarSign, FiShoppingCart, FiUsers, FiArrowUp, FiArrowDown } from 'react-icons/fi';
import { analyticsAPI } from '../api';

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('today');

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      const response = await analyticsAPI.getAnalytics(timeRange);
      setAnalytics(response);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      // Set fallback data
      setAnalytics({
        totalOrders: 0,
        totalRevenue: 0,
        averageOrderValue: 0,
        totalCustomers: 0,
        popularItems: [],
        ordersByStatus: {},
        revenueByDay: [],
        change: {
          orders: 0,
          revenue: 0,
          customers: 0
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="analytics-dashboard">
      <div className="dashboard-header">
        <h1 className="page-title">Analytics</h1>
        <div className="category-tabs">
          <button 
            className={`category-tab ${timeRange === 'today' ? 'active' : ''}`}
            onClick={() => setTimeRange('today')}
          >
            Today
          </button>
          <button 
            className={`category-tab ${timeRange === 'week' ? 'active' : ''}`}
            onClick={() => setTimeRange('week')}
          >
            This Week
          </button>
          <button 
            className={`category-tab ${timeRange === 'month' ? 'active' : ''}`}
            onClick={() => setTimeRange('month')}
          >
            This Month
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="analytics-grid">
        <div className="analytics-card">
          <div className="analytics-card-title">Total Orders</div>
          <div className="analytics-value">{analytics?.totalOrders || 0}</div>
          <div className={`analytics-change ${analytics?.change?.orders >= 0 ? 'positive' : 'negative'}`}>
            {analytics?.change?.orders >= 0 ? <FiArrowUp /> : <FiArrowDown />}
            {Math.abs(analytics?.change?.orders || 0)}% from last period
          </div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-title">Total Revenue</div>
          <div className="analytics-value">{formatCurrency(analytics?.totalRevenue)}</div>
          <div className={`analytics-change ${analytics?.change?.revenue >= 0 ? 'positive' : 'negative'}`}>
            {analytics?.change?.revenue >= 0 ? <FiArrowUp /> : <FiArrowDown />}
            {Math.abs(analytics?.change?.revenue || 0)}% from last period
          </div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-title">Average Order Value</div>
          <div className="analytics-value">{formatCurrency(analytics?.averageOrderValue)}</div>
          <div className="analytics-change positive">
            <FiTrendingUp />
            Per order
          </div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-title">Total Customers</div>
          <div className="analytics-value">{analytics?.totalCustomers || 0}</div>
          <div className={`analytics-change ${analytics?.change?.customers >= 0 ? 'positive' : 'negative'}`}>
            {analytics?.change?.customers >= 0 ? <FiArrowUp /> : <FiArrowDown />}
            {Math.abs(analytics?.change?.customers || 0)}% from last period
          </div>
        </div>
      </div>

      {/* Popular Items */}
      <div className="chart-container">
        <h3 className="chart-title">Popular Items</h3>
        <div className="popular-items-list">
          {analytics?.popularItems?.length > 0 ? (
            analytics.popularItems.map((item, index) => (
              <div key={item._id} className="popular-item">
                <div className="popular-item-rank">{index + 1}</div>
                <div className="popular-item-info">
                  <div className="popular-item-name">{item.name}</div>
                  <div className="popular-item-count">{item.totalOrdered} orders</div>
                </div>
                <div className="popular-item-revenue">{formatCurrency(item.revenue)}</div>
              </div>
            ))
          ) : (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
              No order data available yet
            </p>
          )}
        </div>
      </div>

      {/* Orders by Status */}
      <div className="chart-container">
        <h3 className="chart-title">Orders by Status</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
          {analytics?.ordersByStatus && Object.entries(analytics.ordersByStatus).map(([status, count]) => (
            <div key={status} style={{ 
              padding: '1.5rem', 
              background: 'var(--surface-light)', 
              borderRadius: '12px',
              textAlign: 'center'
            }}>
              <div style={{ 
                fontSize: '2rem', 
                fontWeight: '700', 
                color: 
                  status === 'pending' ? '#feca57' :
                  status === 'preparing' ? '#00cec9' :
                  status === 'ready' ? '#ff6b35' :
                  status === 'completed' ? '#2ed573' :
                  status === 'cancelled' ? '#ff4757' : '#a0a0a0'
              }}>
                {count}
              </div>
              <div style={{ color: 'var(--text-muted)', marginTop: '0.5rem', textTransform: 'capitalize' }}>
                {status}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
