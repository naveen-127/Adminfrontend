import React, { useState, useEffect } from 'react';
import './Support.css';
import { API_BASE_URL } from '../../config';
import { useNavigate } from 'react-router-dom';

const Support = () => {
  const navigate = useNavigate();
  const [enquiries, setEnquiries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [taskStatus, setTaskStatus] = useState('assigned');
  const [priority, setPriority] = useState('medium');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'detail'

  // Mock employee data
  const mockEmployees = [
    { id: 'emp1', name: 'Rajesh Kumar', designation: 'Technical Support', department: 'Support' },
    { id: 'emp2', name: 'Priya Sharma', designation: 'Customer Service', department: 'Support' },
    { id: 'emp3', name: 'Amit Patel', designation: 'IT Specialist', department: 'Technical' },
    { id: 'emp4', name: 'Sneha Reddy', designation: 'Admin Manager', department: 'Administration' },
    { id: 'emp5', name: 'Vikram Singh', designation: 'Operations Head', department: 'Operations' },
  ];

  useEffect(() => {
    fetchEnquiries();
    setEmployees(mockEmployees);
  }, []);

  const fetchEnquiries = () => {
    setLoading(true);
    setTimeout(() => {
      const mockEnquiries = [
        {
          _id: '697064596e5da37f9d39a95c',
          name: 'Learn Forward',
          email: 'learnforward@padmasini.com',
          phone: '9655816656',
          category: 'Video',
          enquiryMessage: 'Testing video upload functionality. I need help with uploading videos to the platform. The upload keeps failing at 80% completion.',
          fileName: 'Screenshot 2025-12-10 122706.png',
          submittedAt: '2026-01-21T11:00:01.876Z',
          userId: '697063c66e5da37f9d39a959',
          isRegistered: true,
          status: 'pending',
          assignedTo: null,
          assignmentDate: null,
          completedDate: null,
          deadline: null,
          taskDescription: '',
          employeeNotes: '',
          priority: 'medium'
        },
        {
          _id: '697064596e5da37f9d39a95d',
          name: 'John Doe',
          email: 'john@example.com',
          phone: '9876543210',
          category: 'General',
          enquiryMessage: 'Need help with account setup and understanding the course structure. Also having issues with payment gateway.',
          fileName: null,
          submittedAt: '2026-01-20T14:30:45.123Z',
          userId: '697063c66e5da37f9d39a95a',
          isRegistered: true,
          status: 'assigned',
          assignedTo: 'emp1',
          assignmentDate: '2026-01-20T15:00:00.000Z',
          completedDate: null,
          deadline: '2026-01-25T18:00:00.000Z',
          taskDescription: 'Help with account setup and navigation',
          employeeNotes: 'Contacted customer via email. Waiting for response regarding payment issue.',
          priority: 'high'
        },
        {
          _id: '697064596e5da37f9d39a95e',
          name: 'Sarah Smith',
          email: 'sarah@example.com',
          phone: '8765432109',
          category: 'Technical',
          enquiryMessage: 'Video playback issue on mobile devices. The video stutters and audio is out of sync.',
          fileName: 'error_log.mp4',
          submittedAt: '2026-01-19T09:15:22.456Z',
          userId: null,
          isRegistered: false,
          status: 'completed',
          assignedTo: 'emp3',
          assignmentDate: '2026-01-19T10:00:00.000Z',
          completedDate: '2026-01-19T16:30:00.000Z',
          deadline: '2026-01-20T18:00:00.000Z',
          taskDescription: 'Fix video playback issue on mobile',
          employeeNotes: 'Fixed codec issue, tested on all devices. Customer confirmed the issue is resolved.',
          priority: 'urgent'
        },
        {
          _id: '697064596e5da37f9d39a95f',
          name: 'Robert Johnson',
          email: 'robert@company.com',
          phone: '7654321098',
          category: 'General',
          enquiryMessage: 'Need clarification on pricing plans and bulk enrollment options for our organization.',
          submittedAt: '2026-01-18T16:45:33.789Z',
          userId: '697063c66e5da37f9d39a95b',
          isRegistered: true,
          status: 'pending',
          assignedTo: null,
          assignmentDate: null,
          completedDate: null,
          deadline: null,
          taskDescription: '',
          employeeNotes: '',
          priority: 'medium'
        }
      ];
      setEnquiries(mockEnquiries);
      setLoading(false);
    }, 1000);
  };

  const handleBackToManageAccount = () => {
    navigate('/manage-account');
  };

  const handleEnquiryClick = (enquiry) => {
    setSelectedEnquiry(enquiry);
    setViewMode('detail');
  };

  const handleBackToList = () => {
    setViewMode('list');
    setSelectedEnquiry(null);
  };

  const handleAssign = (enquiry) => {
    setSelectedEnquiry(enquiry);
    setShowAssignModal(true);
    setSelectedEmployee('');
    setTaskDescription('');
    setDeadline('');
    setTaskStatus('assigned');
    setPriority('medium');
  };

  const handleAssignSubmit = () => {
    if (!selectedEmployee || !taskDescription.trim()) {
      alert('Please select an employee and enter task description');
      return;
    }

    if (!deadline) {
      alert('Please set a deadline for the task');
      return;
    }

    const updatedEnquiries = enquiries.map(e => {
      if (e._id === selectedEnquiry._id) {
        const employee = employees.find(emp => emp.id === selectedEmployee);
        return {
          ...e,
          status: taskStatus,
          assignedTo: selectedEmployee,
          assignedEmployeeName: employee.name,
          assignedEmployeeDesignation: employee.designation,
          assignmentDate: new Date().toISOString(),
          deadline: deadline,
          taskDescription: taskDescription,
          priority: priority
        };
      }
      return e;
    });

    setEnquiries(updatedEnquiries);
    
    // Update selected enquiry if in detail view
    if (viewMode === 'detail') {
      const employee = employees.find(emp => emp.id === selectedEmployee);
      setSelectedEnquiry({
        ...selectedEnquiry,
        status: taskStatus,
        assignedTo: selectedEmployee,
        assignedEmployeeName: employee.name,
        assignedEmployeeDesignation: employee.designation,
        assignmentDate: new Date().toISOString(),
        deadline: deadline,
        taskDescription: taskDescription,
        priority: priority
      });
    }

    console.log('Assigning enquiry:', {
      enquiryId: selectedEnquiry._id,
      employeeId: selectedEmployee,
      taskDescription,
      deadline,
      status: taskStatus,
      priority
    });

    setShowAssignModal(false);
    alert('Task assigned successfully!');
  };

  const handleComplete = (enquiryId) => {
    const updatedEnquiries = enquiries.map(e => {
      if (e._id === enquiryId) {
        return {
          ...e,
          status: 'completed',
          completedDate: new Date().toISOString()
        };
      }
      return e;
    });

    setEnquiries(updatedEnquiries);
    
    // Update selected enquiry if in detail view
    if (viewMode === 'detail' && selectedEnquiry && selectedEnquiry._id === enquiryId) {
      setSelectedEnquiry({
        ...selectedEnquiry,
        status: 'completed',
        completedDate: new Date().toISOString()
      });
    }

    alert('Marked as completed!');
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { text: 'Pending', class: 'badge-pending' },
      assigned: { text: 'Assigned', class: 'badge-assigned' },
      completed: { text: 'Completed', class: 'badge-completed' }
    };
    const badge = badges[status] || { text: 'Unknown', class: 'badge-unknown' };
    return <span className={`status-badge ${badge.class}`}>{badge.text}</span>;
  };

  const getCategoryBadge = (category) => {
    const badges = {
      Video: { text: 'Video', class: 'badge-video' },
      Technical: { text: 'Technical', class: 'badge-technical' },
      General: { text: 'General', class: 'badge-general' }
    };
    const badge = badges[category] || { text: category, class: 'badge-default' };
    return <span className={`category-badge ${badge.class}`}>{badge.text}</span>;
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      low: { text: 'Low', class: 'badge-priority-low' },
      medium: { text: 'Medium', class: 'badge-priority-medium' },
      high: { text: 'High', class: 'badge-priority-high' },
      urgent: { text: 'Urgent', class: 'badge-priority-urgent' }
    };
    const badge = badges[priority] || { text: 'Medium', class: 'badge-priority-medium' };
    return <span className={`priority-badge ${badge.class}`}>{badge.text}</span>;
  };

  const filteredEnquiries = enquiries.filter(enquiry => {
    if (statusFilter !== 'all' && enquiry.status !== statusFilter) return false;
    if (categoryFilter !== 'all' && enquiry.category !== categoryFilter) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="support-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading support enquiries...</p>
        </div>
      </div>
    );
  }

  // Detail View Component
  const DetailView = () => (
    <div className="detail-view">
      <div className="detail-header">
        <button className="back-to-list-btn" onClick={handleBackToList}>
          ← Back to List
        </button>
        <h2>Enquiry Details</h2>
      </div>

      <div className="detail-card">
        <div className="detail-header-section">
          <div className="detail-user-info">
            <h3>{selectedEnquiry.name}</h3>
            <div className="detail-meta">
              {getStatusBadge(selectedEnquiry.status)}
              {getCategoryBadge(selectedEnquiry.category)}
              {selectedEnquiry.priority && getPriorityBadge(selectedEnquiry.priority)}
              <span className="registered-badge">
                {selectedEnquiry.isRegistered ? 'Registered User' : 'Guest'}
              </span>
            </div>
          </div>
          <div className="detail-submission-info">
            <p><strong>Submitted:</strong> {formatDate(selectedEnquiry.submittedAt)}</p>
            {selectedEnquiry.fileName && (
              <p><strong>Attachment:</strong> {selectedEnquiry.fileName}</p>
            )}
          </div>
        </div>

        <div className="detail-body">
          <div className="detail-contact-info">
            <h4>Contact Information</h4>
            <div className="contact-grid">
              <div className="contact-item">
                <span className="contact-label">📧 Email:</span>
                <span className="contact-value">{selectedEnquiry.email}</span>
              </div>
              <div className="contact-item">
                <span className="contact-label">📱 Phone:</span>
                <span className="contact-value">{selectedEnquiry.phone}</span>
              </div>
              <div className="contact-item">
                <span className="contact-label">User ID:</span>
                <span className="contact-value">{selectedEnquiry.userId || 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="detail-message">
            <h4>Message</h4>
            <div className="message-content-detail">
              {selectedEnquiry.enquiryMessage}
            </div>
          </div>

          {/* Assignment Details */}
          {selectedEnquiry.status === 'assigned' && selectedEnquiry.assignedTo && (
            <div className="detail-assignment">
              <h4>👥 Assignment Details</h4>
              <div className="assignment-details-grid">
                <div className="assignment-item">
                  <span className="assignment-label">Assigned To:</span>
                  <span className="assignment-value">
                    {selectedEnquiry.assignedEmployeeName || 'Unknown'} 
                    ({selectedEnquiry.assignedEmployeeDesignation || 'N/A'})
                  </span>
                </div>
                <div className="assignment-item">
                  <span className="assignment-label">Assigned On:</span>
                  <span className="assignment-value">{formatDate(selectedEnquiry.assignmentDate)}</span>
                </div>
                <div className="assignment-item">
                  <span className="assignment-label">Deadline:</span>
                  <span className="assignment-value deadline">
                    {formatDate(selectedEnquiry.deadline)}
                  </span>
                </div>
                <div className="assignment-item">
                  <span className="assignment-label">Priority:</span>
                  <span className="assignment-value">
                    {getPriorityBadge(selectedEnquiry.priority)}
                  </span>
                </div>
                <div className="assignment-item full-width">
                  <span className="assignment-label">Task Description:</span>
                  <span className="assignment-value task-desc">{selectedEnquiry.taskDescription}</span>
                </div>
                {selectedEnquiry.employeeNotes && (
                  <div className="assignment-item full-width">
                    <span className="assignment-label">Employee Notes:</span>
                    <span className="assignment-value notes">{selectedEnquiry.employeeNotes}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {selectedEnquiry.status === 'completed' && (
            <div className="detail-completion">
              <h4>✅ Completion Details</h4>
              <div className="completion-details-grid">
                <div className="completion-item">
                  <span className="completion-label">Completed On:</span>
                  <span className="completion-value">{formatDate(selectedEnquiry.completedDate)}</span>
                </div>
                <div className="completion-item">
                  <span className="completion-label">Assigned To:</span>
                  <span className="completion-value">
                    {selectedEnquiry.assignedEmployeeName || 'Unknown'}
                  </span>
                </div>
                <div className="completion-item full-width">
                  <span className="completion-label">Resolution Notes:</span>
                  <span className="completion-value notes">{selectedEnquiry.employeeNotes}</span>
                </div>
              </div>
            </div>
          )}

          <div className="detail-actions">
            {selectedEnquiry.status === 'pending' && (
              <button className="assign-btn-detail" onClick={() => handleAssign(selectedEnquiry)}>
                👤 Assign Task
              </button>
            )}
            
            {selectedEnquiry.status === 'assigned' && (
              <>
                <button className="edit-assign-btn" onClick={() => handleAssign(selectedEnquiry)}>
                  ✏️ Edit Assignment
                </button>
                <button className="complete-btn-detail" onClick={() => handleComplete(selectedEnquiry._id)}>
                  ✅ Mark Complete
                </button>
              </>
            )}
            
            {selectedEnquiry.status === 'completed' && (
              <button className="reopen-btn">
                🔄 Reopen Task
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // List View Component
  const ListView = () => (
    <>
      <div className="support-header">
        <div className="header-top">
          <button className="back-btn" onClick={handleBackToManageAccount}>
            ← Back to Manage Account
          </button>
          <h1>📋 Support Enquiries</h1>
        </div>
        <p className="subtitle">Manage and assign customer support requests</p>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label>Filter by Status:</label>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="assigned">Assigned</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        
        <div className="filter-group">
          <label>Filter by Category:</label>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="all">All Categories</option>
            <option value="Video">Video</option>
            <option value="Technical">Technical</option>
            <option value="General">General</option>
          </select>
        </div>

        <button className="refresh-btn" onClick={fetchEnquiries}>
          🔄 Refresh
        </button>
      </div>

      <div className="stats-cards">
        <div className="stat-card">
          <h3>{enquiries.length}</h3>
          <p>Total Enquiries</p>
        </div>
        <div className="stat-card pending">
          <h3>{enquiries.filter(e => e.status === 'pending').length}</h3>
          <p>Pending</p>
        </div>
        <div className="stat-card assigned">
          <h3>{enquiries.filter(e => e.status === 'assigned').length}</h3>
          <p>Assigned</p>
        </div>
        <div className="stat-card completed">
          <h3>{enquiries.filter(e => e.status === 'completed').length}</h3>
          <p>Completed</p>
        </div>
      </div>

      <div className="enquiries-list">
        {filteredEnquiries.length === 0 ? (
          <div className="no-enquiries">
            <div className="empty-icon">📭</div>
            <h3>No support enquiries found</h3>
            <p>No enquiries match your current filters</p>
          </div>
        ) : (
          <table className="enquiries-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Priority</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEnquiries.map((enquiry) => (
                <tr key={enquiry._id} className="enquiry-row" onClick={() => handleEnquiryClick(enquiry)}>
                  <td>
                    <div className="enquiry-name">
                      <strong>{enquiry.name}</strong>
                      <div className="enquiry-email">{enquiry.email}</div>
                    </div>
                  </td>
                  <td>
                    {getCategoryBadge(enquiry.category)}
                  </td>
                  <td>
                    {getStatusBadge(enquiry.status)}
                  </td>
                  <td className="enquiry-date-cell">
                    {formatDate(enquiry.submittedAt)}
                  </td>
                  <td>
                    {getPriorityBadge(enquiry.priority)}
                  </td>
                  <td className="enquiry-actions-cell">
                    <div className="list-actions" onClick={(e) => e.stopPropagation()}>
                      {enquiry.status === 'pending' && (
                        <button 
                          className="assign-btn-small"
                          onClick={() => handleAssign(enquiry)}
                        >
                          Assign
                        </button>
                      )}
                      {enquiry.status === 'assigned' && (
                        <button 
                          className="complete-btn-small"
                          onClick={() => handleComplete(enquiry._id)}
                        >
                          Complete
                        </button>
                      )}
                      <button 
                        className="view-btn-small"
                        onClick={() => handleEnquiryClick(enquiry)}
                      >
                        View
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );

  return (
    <div className="support-container">
      {viewMode === 'list' ? <ListView /> : <DetailView />}

      {/* Assignment Modal */}
      {showAssignModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Assign Support Task</h2>
              <button className="close-btn" onClick={() => setShowAssignModal(false)}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="enquiry-preview">
                <h4>Enquiry Details:</h4>
                <p><strong>User:</strong> {selectedEnquiry.name}</p>
                <p><strong>Category:</strong> {selectedEnquiry.category}</p>
                <p><strong>Message:</strong> {selectedEnquiry.enquiryMessage}</p>
              </div>

              <div className="form-group">
                <label>👨‍💼 Select Employee:</label>
                <select 
                  value={selectedEmployee} 
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  className="employee-select"
                >
                  <option value="">-- Select Employee --</option>
                  {employees.map(employee => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name} - {employee.designation} ({employee.department})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>📝 Task Description:</label>
                <textarea 
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  placeholder="Describe the task to be performed..."
                  rows="4"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group half">
                  <label>📅 Deadline:</label>
                  <input
                    type="datetime-local"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group half">
                  <label>📊 Status:</label>
                  <select 
                    value={taskStatus} 
                    onChange={(e) => setTaskStatus(e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="assigned">Assigned</option>
                    <option value="in-progress">In Progress</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>⏰ Priority:</label>
                <div className="priority-buttons">
                  <button 
                    type="button" 
                    className={`priority-btn low ${priority === 'low' ? 'active' : ''}`}
                    onClick={() => setPriority('low')}
                  >
                    Low
                  </button>
                  <button 
                    type="button" 
                    className={`priority-btn medium ${priority === 'medium' ? 'active' : ''}`}
                    onClick={() => setPriority('medium')}
                  >
                    Medium
                  </button>
                  <button 
                    type="button" 
                    className={`priority-btn high ${priority === 'high' ? 'active' : ''}`}
                    onClick={() => setPriority('high')}
                  >
                    High
                  </button>
                  <button 
                    type="button" 
                    className={`priority-btn urgent ${priority === 'urgent' ? 'active' : ''}`}
                    onClick={() => setPriority('urgent')}
                  >
                    Urgent
                  </button>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="cancel-btn" onClick={() => setShowAssignModal(false)}>
                Cancel
              </button>
              <button className="assign-submit-btn" onClick={handleAssignSubmit}>
                👤 Assign Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Support;