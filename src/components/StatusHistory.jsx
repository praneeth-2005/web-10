import { useState } from 'react';
import { motion } from 'framer-motion';

function StatusHistory({ history }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="status-history">
      <button 
        className="btn btn-sm btn-outline-secondary"
        onClick={() => setIsOpen(!isOpen)}
      >
        View History
      </button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="status-history-popup card mt-2"
        >
          <div className="card-body">
            <h6 className="card-title">Status Update History</h6>
            <div className="timeline">
              {history.map((update, index) => (
                <div key={index} className="timeline-item">
                  <div className="timeline-dot bg-primary"></div>
                  <div className="timeline-content">
                    <div className="small text-muted">
                      {new Date(update.timestamp).toLocaleString()}
                    </div>
                    <div>
                      Status changed to:{' '}
                      <span className={`badge bg-${getStatusColor(update.status)}`}>
                        {update.status}
                      </span>
                    </div>
                    <div className="small">
                      Updated by: {update.updatedBy}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function getStatusColor(status) {
  switch (status) {
    case 'pending':
      return 'warning';
    case 'in-progress':
      return 'info';
    case 'resolved':
      return 'success';
    default:
      return 'secondary';
  }
}

export default StatusHistory;