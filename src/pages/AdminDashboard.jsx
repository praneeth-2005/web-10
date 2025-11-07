import React, { useState, useEffect } from 'react';
import { Link, useNavigate, Routes, Route } from 'react-router-dom';
import { FaChartBar, FaUsers, FaClock, FaMapMarkedAlt, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';
import ReportVerification from '../components/ReportVerification';
import api from '../config/axios';
import '../styles/AdminDashboard.css';

// Initial dummy data
const DUMMY_REPORTS = [
  {
    id: 1,
    title: 'Pothole on Main Street',
    description: 'Large pothole near the intersection',
    location: '123 Main St',
    status: 'pending',
    type: 'hazard',
    userId: 2,
    createdAt: '2025-10-20T10:00:00Z',
    image: 'https://example.com/pothole-image.jpg'
  },
  {
    id: 2,
    title: 'Broken Traffic Light',
    description: 'Traffic light not working at intersection',
    location: '456 Oak Ave',
    status: 'pending',
    type: 'hazard',
    userId: 2,
    createdAt: '2025-10-21T14:30:00Z',
    image: 'https://example.com/traffic-light.jpg'
  }
];

const DUMMY_USERS = [
  {
    id: 1,
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'admin'
  },
  {
    id: 2,
    name: 'John Doe',
    email: 'john@example.com',
    role: 'user'
  }
];

const DashboardContent = ({ reports, users, navigate, stats }) => {
  return (
    <>
      <header className="dashboard-header">
        <h1>
          <FaChartBar className="header-icon" />
          Admin Command Center
        </h1>
        <div className="header-nav">
          <Link to="/admin" className="nav-link active">Overview</Link>
          <Link to="/admin/reports/verify" className="nav-link">Reports</Link>
          <Link to="/admin/users" className="nav-link">Users</Link>
        </div>
      </header>

      <div className="stats-grid">
        <div className="stat-card reports">
          <div className="stat-icon">
            <FaMapMarkedAlt />
          </div>
          <div className="stat-content">
            <h3>Total Reports</h3>
            <div className="stat-number">{stats.total || 0}</div>
            <div className="stat-description">
              All submitted reports
            </div>
          </div>
        </div>

        <div className="stat-card users">
          <div className="stat-icon">
            <FaUsers />
          </div>
          <div className="stat-content">
            <h3>Active Users</h3>
            <div className="stat-number">{users.length}</div>
            <div className="stat-description">
              Registered users
            </div>
          </div>
        </div>

        <div className="stat-card pending">
          <div className="stat-icon">
            <FaClock />
          </div>
          <div className="stat-content">
            <h3>Pending Reports</h3>
            <div className="stat-number">{stats.pending || 0}</div>
            <div className="stat-description">
              Awaiting verification
            </div>
          </div>
        </div>
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <button className="action-btn verify" onClick={() => navigate('/admin/reports/verify')}>
            <FaCheckCircle />
            Verify Reports
          </button>
          <button className="action-btn hazard" onClick={() => navigate('/admin/reports/hazards')}>
            <FaExclamationTriangle />
            Review Hazards
          </button>
        </div>
      </div>

      <div className="activity-feed">
        <h2>Recent Activity</h2>
        <div className="activity-list">
          {reports.slice(0, 3).map(report => (
            <div key={report._id} className="activity-item">
              <div className="activity-icon report"></div>
              <div className="activity-content">
                <h4>{report.title}</h4>
                <div className="report-preview">
                  {report.image && (
                    <img 
                      src={`${api.defaults.baseURL}${report.image}`} 
                      alt="Report" 
                      className="report-thumbnail"
                    />
                  )}
                  <div className="report-details">
                    <p>{report.description}</p>
                    <p className="location"><strong>Location:</strong> {report.location}</p>
                    <span className="activity-time">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                    <span className={`status ${report.status}`}>
                      {report.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

const AdminDashboard = () => {
  const [reports, setReports] = useState([]);
  const [users] = useState(DUMMY_USERS);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch reports when component mounts
    const fetchReports = async () => {
      try {
        const response = await api.get('/api/reports');
        if (response.data.success) {
          setReports(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching reports:', error);
      }
    };

    // Fetch statistics
    const fetchStats = async () => {
      try {
        const response = await api.get('/api/admin/reports/stats');
        if (response.data.success) {
          setStats(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchReports();
    fetchStats();

    // Refresh data every 30 seconds
    const interval = setInterval(() => {
      fetchReports();
      fetchStats();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleVerifyReport = async (reportId, status, comments) => {
    try {
      const response = await api.put(`/api/admin/reports/${reportId}/verify`, {
        status,
        adminComments: comments,
        adminId: users[0].id // Using the first admin for demo
      });

      if (response.data.success) {
        // Update local state
        setReports(prevReports => 
          prevReports.map(report => 
            report._id === reportId 
              ? { ...report, status, verificationStatus: status }
              : report
          )
        );

        // Refresh stats
        const statsResponse = await api.get('/api/admin/reports/stats');
        if (statsResponse.data.success) {
          setStats(statsResponse.data.data);
        }
      }
    } catch (error) {
      console.error('Error verifying report:', error);
      alert('Error verifying report. Please try again.');
    }
  };

  return (
    <div className="admin-dashboard">
      <Routes>
        <Route 
          path="/" 
          element={<DashboardContent reports={reports} users={users} navigate={navigate} stats={stats} />} 
        />
        <Route 
          path="reports/verify" 
          element={
            <ReportVerification 
              reports={reports.filter(r => r.status === 'pending')}
              onVerify={handleVerifyReport}
            />
          } 
        />
        <Route 
          path="reports/hazards" 
          element={
            <ReportVerification 
              reports={reports.filter(r => r.status === 'pending' && r.type === 'hazard')}
              onVerify={handleVerifyReport}
            />
          } 
        />
      </Routes>
    </div>
  );
};

export default AdminDashboard;