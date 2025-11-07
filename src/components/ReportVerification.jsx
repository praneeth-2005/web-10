import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCheck, FaTimes, FaSpinner, FaMapMarkerAlt, FaCalendarAlt, FaUser } from 'react-icons/fa';
import '../styles/ReportVerification.css';

const ReportVerification = ({ reports = [], onVerify }) => {
  const [verificationStatus, setVerificationStatus] = useState({});
  const [selectedReport, setSelectedReport] = useState(null);
  const navigate = useNavigate();
  const [comments, setComments] = useState({});

  const handleVerify = async (reportId, status) => {
    setVerificationStatus(prev => ({
      ...prev,
      [reportId]: 'processing'
    }));

    try {
      await onVerify(reportId, status, comments[reportId]);

      setVerificationStatus(prev => ({
        ...prev,
        [reportId]: status
      }));

      // Clear comments after successful verification
      setComments(prev => ({
        ...prev,
        [reportId]: ''
      }));
    } catch (error) {
      console.error('Error verifying report:', error);
      setVerificationStatus(prev => ({
        ...prev,
        [reportId]: 'error'
      }));
      alert('Error verifying report. Please try again.');
    }
  };

  const handleCommentChange = (reportId, value) => {
    setComments(prev => ({
      ...prev,
      [reportId]: value
    }));
  };

  if (reports.length === 0) {
    return (
      <div className="no-reports">
        <h2>No Reports to Verify</h2>
        <p>There are currently no pending reports that need verification.</p>
        <button 
          className="back-button"
          onClick={() => navigate('/admin')}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="report-verification">
      <div className="header">
        <h2>Report Verification</h2>
        <button className="back-button" onClick={() => navigate('/admin')}>
          Back to Dashboard
        </button>
      </div>

      <div className="reports-container">
        <div className="reports-list">
          {reports.map(report => (
            <div 
              key={report._id} 
              className={`report-card ${selectedReport?._id === report._id ? 'selected' : ''}`}
              onClick={() => setSelectedReport(report)}
            >
              <div className="report-header">
                <h3>{report.title}</h3>
                <span className={`status ${report.status}`}>
                  {report.status || 'pending'}
                </span>
              </div>
              
              <div className="report-brief">
                <p><FaMapMarkerAlt /> {report.location}</p>
                <p><FaCalendarAlt /> {new Date(report.createdAt).toLocaleDateString()}</p>
                <p><FaUser /> {report.reportedBy?.name || 'Anonymous'}</p>
              </div>
            </div>
          ))}
        </div>

        {selectedReport && (
          <div className="report-details-panel">
            <div className="report-details">
              <h3>{selectedReport.title}</h3>
              
              <div className="detail-section">
                <h4>Location Details</h4>
                <p>{selectedReport.location}</p>
                {selectedReport.coordinates && (
                  <p className="coordinates">
                    Lat: {selectedReport.coordinates.lat}, Lng: {selectedReport.coordinates.lng}
                  </p>
                )}
              </div>

              <div className="detail-section">
                <h4>Hazard Description</h4>
                <p>{selectedReport.description}</p>
              </div>

              {selectedReport.image && (
                <div className="detail-section">
                  <h4>Report Images</h4>
                  <div className="report-image">
                    <img 
                      src={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${selectedReport.image}`} 
                      alt="Hazard" 
                    />
                  </div>
                </div>
              )}

              <div className="detail-section">
                <h4>Verification Comments</h4>
                <textarea
                  placeholder="Add your verification comments here..."
                  value={comments[selectedReport._id] || ''}
                  onChange={(e) => handleCommentChange(selectedReport._id, e.target.value)}
                  disabled={verificationStatus[selectedReport._id] === 'processing'}
                />
              </div>

              <div className="verification-actions">
                {verificationStatus[selectedReport._id] === 'processing' ? (
                  <div className="processing">
                    <FaSpinner className="spinner" /> Processing...
                  </div>
                ) : verificationStatus[selectedReport._id] === 'error' ? (
                  <div className="error-message">
                    Error verifying report. Please try again.
                  </div>
                ) : (
                  <div className="button-group">
                    <button
                      className="verify-button"
                      onClick={() => handleVerify(selectedReport._id, 'approved')}
                      disabled={verificationStatus[selectedReport._id] === 'processing'}
                    >
                      <FaCheck /> Approve Report
                    </button>
                    <button
                      className="reject-button"
                      onClick={() => handleVerify(selectedReport._id, 'rejected')}
                      disabled={verificationStatus[selectedReport._id] === 'processing'}
                    >
                      <FaTimes /> Reject Report
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportVerification;