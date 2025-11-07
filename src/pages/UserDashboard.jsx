import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import ReportForm from '../components/ReportForm';
import ReportList from '../components/ReportList';
import { useSelector } from 'react-redux';
import '../styles/Dashboard.css';

// Dummy data for demonstration
const DUMMY_REPORTS = [
  {
    id: 1,
    title: 'Broken Street Light',
    description: 'Street light not working near park entrance',
    location: '456 Park Ave',
    status: 'pending',
    userId: 2,
    createdAt: '2025-10-20T10:00:00Z'
  },
  // Add more dummy reports as needed
];

function UserDashboard() {
  const [reports, setReports] = useState(DUMMY_REPORTS);
  const [isGoogleLinked, setIsGoogleLinked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    console.log('UserDashboard mounted, user:', user); // Debug log
    
    // Simulate loading data
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  const handleLinkGoogle = async () => {
    try {
      // Simulate linking Google account
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsGoogleLinked(true);
      alert('Google account linked successfully!');
    } catch (error) {
      alert('Failed to link Google account. Please try again.');
    }
  };

  const handleCreateReport = (reportData) => {
    try {
      // In production, this would make an API call
      const newReport = {
        id: reports.length + 1,
        ...reportData,
        status: 'pending',
        type: 'hazard',
        userId: user?.id,
        createdAt: new Date().toISOString()
      };
      
      // Add the new report to the state
      setReports(prevReports => [...prevReports, newReport]);
      
      // Show success message
      alert('Hazard report submitted successfully!');
      
      // Navigate back to dashboard
      navigate('/dashboard');
    } catch (error) {
      console.error('Error creating report:', error);
      alert('Failed to submit report. Please try again.');
    }
  };

  const handleDeleteReport = (reportId) => {
    // In production, this would make an API call
    setReports(reports.filter(report => report.id !== reportId));
  };

  const userReports = reports.filter(report => report.userId === user?.id);

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    console.log('No user found in dashboard'); // Debug log
    return (
      <div className="alert alert-danger m-5" role="alert">
        Error: User not found. Please try logging in again.
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="container py-4">
        <div className="dashboard-header animate-in">
          <div>
            <h2 className="mb-1" style={{ fontSize: '2.5rem', fontWeight: '700' }}>
              Welcome back, {user?.name}!
            </h2>
            <p className="text-muted mb-0">Track and manage your hazard reports</p>
          </div>
          <div className="d-flex gap-3">
            <Link to="/dashboard" className="action-button">
              <i className="bi bi-list-check"></i>
              My Reports
            </Link>
            <Link to="/dashboard/new" className="action-button">
              <i className="bi bi-plus-circle"></i>
              Report Hazard
            </Link>
          </div>
        </div>

        <div className="row mb-4">
          <div className="col-12">
            <div className="stats-card" style={{ background: '#f8f9ff' }}>
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-3">
                  <img 
                    src="https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg"
                    alt="Google"
                    style={{ width: '24px', height: '24px' }}
                  />
                  <div>
                    <h5 className="mb-0">Google Account Integration</h5>
                    <p className="text-muted mb-0">
                      {isGoogleLinked ? 'Your Google account is linked' : 'Link your Google account for seamless access'}
                    </p>
                  </div>
                </div>
                <button 
                  className={`btn ${isGoogleLinked ? 'btn-success' : 'btn-primary'}`}
                  onClick={handleLinkGoogle}
                  disabled={isGoogleLinked}
                >
                  {isGoogleLinked ? (
                    <><i className="bi bi-check2-circle"></i> Connected</>
                  ) : (
                    <><i className="bi bi-google"></i> Connect Google Account</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        <Routes>
          <Route
            index
            element={
            <div className="row">
              <div className="col-md-12">
                <div className="row g-4 mb-4">
                  <div className="col-md-4">
                    <div className="stats-card">
                      <i className="bi bi-file-text stats-icon"></i>
                      <p className="stats-label">Total Reports</p>
                      <h2 className="stats-number animate-in">{userReports.length}</h2>
                    </div>
                  </div>
                  
                  <div className="col-md-4">
                    <div className="stats-card">
                      <i className="bi bi-hourglass-split stats-icon"></i>
                      <p className="stats-label">Pending Reports</p>
                      <h2 className="stats-number animate-in">
                        {userReports.filter(r => r.status === 'pending').length}
                      </h2>
                    </div>
                  </div>
                  
                  <div className="col-md-4">
                    <div className="stats-card">
                      <i className="bi bi-check-circle stats-icon"></i>
                      <p className="stats-label">Resolved Reports</p>
                      <h2 className="stats-number animate-in">
                        {userReports.filter(r => r.status === 'resolved').length}
                      </h2>
                    </div>
                  </div>
                </div>

                <div className="table-container">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3 className="mb-0">Recent Reports</h3>
                    <div className="filter-buttons">
                      <button className="filter-button active">All</button>
                      <button className="filter-button">Pending</button>
                      <button className="filter-button">In Progress</button>
                      <button className="filter-button">Resolved</button>
                    </div>
                  </div>

                  <ReportList
                    reports={userReports}
                    onDelete={handleDeleteReport}
                  />
                </div>
              </div>
            </div>
          }
        />
        <Route
          path="/new"
          element={
            <div className="row">
              <div className="col-md-8 mx-auto">
                <ReportForm onSubmit={handleCreateReport} />
              </div>
            </div>
          }
        />
      </Routes>
      </div>
    </div>
  );
}

export default UserDashboard;