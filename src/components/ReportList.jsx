import { useState } from 'react';
import { useSelector } from 'react-redux';

function ReportList({ reports, onStatusUpdate, onDelete }) {
  const { user } = useSelector((state) => state.auth);
  const [filter, setFilter] = useState('all');

  const filteredReports = reports.filter(report => {
    if (filter === 'all') return true;
    return report.status === filter;
  });

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-warning';
      case 'in-progress':
        return 'bg-info';
      case 'resolved':
        return 'bg-success';
      default:
        return 'bg-secondary';
    }
  };

  return (
    <div className="card">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="card-title m-0">Hazard Reports</h3>
          
          <div className="btn-group">
            <button
              className={`btn btn-outline-primary ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              className={`btn btn-outline-primary ${filter === 'pending' ? 'active' : ''}`}
              onClick={() => setFilter('pending')}
            >
              Pending
            </button>
            <button
              className={`btn btn-outline-primary ${filter === 'in-progress' ? 'active' : ''}`}
              onClick={() => setFilter('in-progress')}
            >
              In Progress
            </button>
            <button
              className={`btn btn-outline-primary ${filter === 'resolved' ? 'active' : ''}`}
              onClick={() => setFilter('resolved')}
            >
              Resolved
            </button>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr>
                <th>Title</th>
                <th>Location</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map((report) => (
                <tr key={report.id}>
                  <td>{report.title}</td>
                  <td>{report.location}</td>
                  <td>
                    <span className={`badge ${getStatusBadgeClass(report.status)}`}>
                      {report.status}
                    </span>
                  </td>
                  <td>{new Date(report.createdAt).toLocaleDateString()}</td>
                  <td>
                    {user.role === 'admin' && (
                      <div className="d-flex align-items-center">
                        <select
                          className="form-select form-select-sm me-2"
                          value={report.status}
                          onChange={(e) => {
                            const newStatus = e.target.value;
                            if (report.status === 'resolved' && newStatus !== 'resolved') {
                              if (!confirm('Are you sure you want to reopen this report?')) {
                                return;
                              }
                            }
                            onStatusUpdate(report.id, newStatus);
                          }}
                        >
                          <option value="pending">Pending</option>
                          <option value="in-progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                        </select>
                        <span className="small text-muted ms-2">
                          {report.statusUpdateTime ? `Updated: ${new Date(report.statusUpdateTime).toLocaleDateString()}` : ''}
                        </span>
                      </div>
                    )}
                    
                    {(user.role === 'admin' || (user.id === report.userId && report.status === 'pending')) && (
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => onDelete(report.id)}
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredReports.length === 0 && (
          <div className="text-center text-muted py-4">
            No reports found
          </div>
        )}
      </div>
    </div>
  );
}

export default ReportList;