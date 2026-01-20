import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ManageEmployee.css';

const ManageEmployee = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showTasksModal, setShowTasksModal] = useState(false);
  
  // Dummy employee data with tasks
  const dummyEmployees = [
    {
      id: 1,
      name: "Mohamed Abul Hasan T",
      email: "mohamed.abul@padmasini.com",
      phone: "+91 9876543210",
      department: "IT",
      position: "Application Engineer Junior",
      status: "active",
      joinDate: "2025-12-01",
      assignedTasks: 3,
      completedTasks: 2,
      pendingTasks: 1,
      tasks: [
        { id: 1, title: "Fix login bug", description: "Fix the authentication issue on login page", status: "completed", assignedDate: "2026-01-15", deadline: "2026-01-20", priority: "high" },
        { id: 2, title: "Update dashboard UI", description: "Improve the user interface of admin dashboard", status: "in-progress", assignedDate: "2026-01-18", deadline: "2026-01-25", priority: "medium" },
        { id: 3, title: "API documentation", description: "Create documentation for new REST APIs", status: "pending", assignedDate: "2026-01-20", deadline: "2026-01-30", priority: "low" }
      ],
      role: "employee",
      image: "/uploads/employee-documents/1768892445495-Screenshot 2026-01-08 160134.png"
    },
    {
      id: 2,
      name: "Priya Sharma",
      email: "priya.sharma@padmasini.com",
      phone: "+91 8765432109",
      department: "HR",
      position: "HR Manager",
      status: "active",
      joinDate: "2025-11-15",
      assignedTasks: 5,
      completedTasks: 3,
      pendingTasks: 2,
      tasks: [
        { id: 1, title: "Recruitment drive", description: "Organize campus recruitment for engineering roles", status: "completed", assignedDate: "2026-01-10", deadline: "2026-01-15", priority: "high" },
        { id: 2, title: "Employee training", description: "Arrange soft skills training session", status: "completed", assignedDate: "2026-01-12", deadline: "2026-01-18", priority: "medium" },
        { id: 3, title: "Performance reviews", description: "Complete quarterly performance evaluations", status: "completed", assignedDate: "2026-01-05", deadline: "2026-01-20", priority: "high" },
        { id: 4, title: "Policy update", description: "Update company HR policies handbook", status: "in-progress", assignedDate: "2026-01-19", deadline: "2026-01-28", priority: "medium" },
        { id: 5, title: "Team building event", description: "Plan quarterly team building activity", status: "pending", assignedDate: "2026-01-22", deadline: "2026-02-05", priority: "low" }
      ],
      role: "employee",
      image: "/uploads/employee-documents/employee2.png"
    },
    {
      id: 3,
      name: "Rahul Verma",
      email: "rahul.verma@padmasini.com",
      phone: "+91 7654321098",
      department: "Finance",
      position: "Finance Analyst",
      status: "active",
      joinDate: "2025-10-20",
      assignedTasks: 2,
      completedTasks: 1,
      pendingTasks: 1,
      tasks: [
        { id: 1, title: "Monthly report", description: "Prepare monthly financial statements", status: "completed", assignedDate: "2026-01-05", deadline: "2026-01-10", priority: "high" },
        { id: 2, title: "Budget planning", description: "Create budget proposal for Q2 2026", status: "in-progress", assignedDate: "2026-01-15", deadline: "2026-01-25", priority: "high" }
      ],
      role: "employee",
      image: "/uploads/employee-documents/employee3.png"
    },
    {
      id: 4,
      name: "Anjali Patel",
      email: "anjali.patel@padmasini.com",
      phone: "+91 6543210987",
      department: "Marketing",
      position: "Marketing Executive",
      status: "active",
      joinDate: "2025-09-05",
      assignedTasks: 4,
      completedTasks: 4,
      pendingTasks: 0,
      tasks: [
        { id: 1, title: "Social media campaign", description: "Launch new product campaign on social media", status: "completed", assignedDate: "2026-01-02", deadline: "2026-01-08", priority: "high" },
        { id: 2, title: "Email newsletter", description: "Create and send monthly newsletter", status: "completed", assignedDate: "2026-01-10", deadline: "2026-01-12", priority: "medium" },
        { id: 3, title: "Blog content", description: "Write 5 blog posts for company website", status: "completed", assignedDate: "2026-01-05", deadline: "2026-01-15", priority: "medium" },
        { id: 4, title: "Competitor analysis", description: "Analyze competitor marketing strategies", status: "completed", assignedDate: "2026-01-08", deadline: "2026-01-18", priority: "low" }
      ],
      role: "employee",
      image: "/uploads/employee-documents/employee4.png"
    }
  ];

  // Initialize with dummy data
  useEffect(() => {
    setLoading(true);
    // Simulate API call delay
    setTimeout(() => {
      setEmployees(dummyEmployees);
      setFilteredEmployees(dummyEmployees);
      setLoading(false);
    }, 500);
  }, []);

  // Filter employees based on search and department
  useEffect(() => {
    let filtered = employees;
    
    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(emp => 
        emp.name.toLowerCase().includes(term) ||
        emp.email.toLowerCase().includes(term) ||
        emp.position.toLowerCase().includes(term) ||
        emp.department.toLowerCase().includes(term)
      );
    }
    
    // Department filter
    if (departmentFilter !== 'all') {
      filtered = filtered.filter(emp => emp.department === departmentFilter);
    }
    
    setFilteredEmployees(filtered);
  }, [searchTerm, departmentFilter, employees]);

  const handleDelete = (id) => {
    const employee = employees.find(emp => emp.id === id);
    const confirmed = window.confirm(`Are you sure you want to delete employee: ${employee.name}?`);
    if (confirmed) {
      const updatedEmployees = employees.filter(emp => emp.id !== id);
      setEmployees(updatedEmployees);
      alert("Employee deleted successfully!");
    }
  };

  const handleAssignTask = (employee) => {
    const taskTitle = prompt(`Assign a task to ${employee.name}:`, "New Task");
    if (!taskTitle || !taskTitle.trim()) return;
    
    const taskDescription = prompt(`Task description for "${taskTitle}":`, "");
    const taskDeadline = prompt(`Deadline (YYYY-MM-DD):`, "2026-01-31");
    const taskPriority = prompt(`Priority (high/medium/low):`, "medium");
    
    const newTask = {
      id: Date.now(),
      title: taskTitle.trim(),
      description: taskDescription || "",
      status: "pending",
      assignedDate: new Date().toISOString().split('T')[0],
      deadline: taskDeadline,
      priority: taskPriority.toLowerCase()
    };
    
    // Update employee tasks
    const updatedEmployees = employees.map(emp => {
      if (emp.id === employee.id) {
        return {
          ...emp,
          tasks: [...emp.tasks, newTask],
          assignedTasks: emp.assignedTasks + 1,
          pendingTasks: emp.pendingTasks + 1
        };
      }
      return emp;
    });
    
    setEmployees(updatedEmployees);
    alert(`Task "${taskTitle}" assigned to ${employee.name} successfully!`);
  };

  const handleViewTasks = (employee) => {
    setSelectedEmployee(employee);
    setShowTasksModal(true);
  };

  const handleTaskStatusChange = (taskId, newStatus) => {
    if (!selectedEmployee) return;
    
    const updatedEmployees = employees.map(emp => {
      if (emp.id === selectedEmployee.id) {
        const updatedTasks = emp.tasks.map(task => {
          if (task.id === taskId) {
            const oldStatus = task.status;
            task.status = newStatus;
            
            // Update counts based on status change
            if (oldStatus === "completed" && newStatus !== "completed") {
              emp.completedTasks = Math.max(0, emp.completedTasks - 1);
              if (newStatus === "pending") emp.pendingTasks += 1;
              else emp.pendingTasks = Math.max(0, emp.pendingTasks - 1);
            } else if (oldStatus !== "completed" && newStatus === "completed") {
              emp.completedTasks += 1;
              if (oldStatus === "pending") emp.pendingTasks = Math.max(0, emp.pendingTasks - 1);
            } else if (oldStatus === "pending" && newStatus === "in-progress") {
              emp.pendingTasks = Math.max(0, emp.pendingTasks - 1);
            } else if (oldStatus === "in-progress" && newStatus === "pending") {
              emp.pendingTasks += 1;
            }
          }
          return task;
        });
        
        return { ...emp, tasks: updatedTasks };
      }
      return emp;
    });
    
    setEmployees(updatedEmployees);
  };

  const handleDeleteTask = (taskId) => {
    if (!selectedEmployee) return;
    
    const confirmed = window.confirm("Are you sure you want to delete this task?");
    if (!confirmed) return;
    
    const updatedEmployees = employees.map(emp => {
      if (emp.id === selectedEmployee.id) {
        const taskToDelete = emp.tasks.find(t => t.id === taskId);
        const updatedTasks = emp.tasks.filter(t => t.id !== taskId);
        
        return {
          ...emp,
          tasks: updatedTasks,
          assignedTasks: Math.max(0, emp.assignedTasks - 1),
          completedTasks: taskToDelete?.status === "completed" ? Math.max(0, emp.completedTasks - 1) : emp.completedTasks,
          pendingTasks: taskToDelete?.status === "pending" ? Math.max(0, emp.pendingTasks - 1) : emp.pendingTasks
        };
      }
      return emp;
    });
    
    setEmployees(updatedEmployees);
  };

  const handleBack = () => {
    navigate('/manage-account');
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  // Get unique departments for filter
  const departments = ['all', ...new Set(employees.map(emp => emp.department))];

  const clearFilters = () => {
    setSearchTerm('');
    setDepartmentFilter('all');
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return '#dc3545';
      case 'medium': return '#ffc107';
      case 'low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return '#28a745';
      case 'in-progress': return '#17a2b8';
      case 'pending': return '#6c757d';
      default: return '#6c757d';
    }
  };

  return (
    <div className="manage-account-container">
      <div className="sidebar">
        <h3 className="sidebar-title">Admin Panel</h3>
        <button
          className="sidebar-btn"
          onClick={() => navigate('/manage-account')}
        >
          ← Back to Manage Account
        </button>
      </div>

      <div className="main-content">
        <div className="manage-container">
          <div className="page-header">
            <h2>Manage Employees</h2>
            <p className="page-subtitle">View, manage and assign work to employees</p>
          </div>

          {/* Search and Filter Section */}
          <div className="search-filter-section">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search employees by name, email, position, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <span className="search-icon">🔍</span>
            </div>
            
            <div className="filter-controls">
              <div className="filter-group">
                <label htmlFor="departmentFilter">Department:</label>
                <select
                  id="departmentFilter"
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Departments</option>
                  {departments
                    .filter(dept => dept !== 'all')
                    .map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))
                  }
                </select>
              </div>
              
              <button 
                onClick={clearFilters}
                className="clear-filters-btn"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Employee Stats */}
          <div className="employee-stats-container">
            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-content">
                <h3>{employees.length}</h3>
                <p>Total Employees</p>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-content">
                <h3>{employees.filter(e => e.status === 'active').length}</h3>
                <p>Active Employees</p>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">📋</div>
              <div className="stat-content">
                <h3>{employees.reduce((sum, emp) => sum + emp.assignedTasks, 0)}</h3>
                <p>Total Tasks</p>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">🎯</div>
              <div className="stat-content">
                <h3>{employees.reduce((sum, emp) => sum + emp.pendingTasks, 0)}</h3>
                <p>Pending Tasks</p>
              </div>
            </div>
          </div>

          {/* Employee List */}
          <div className="user-list">
            <div className="list-header">
              <h3>Employee Directory</h3>
              <div className="list-meta">
                <span className="showing-count">
                  Showing {filteredEmployees.length} of {employees.length} employees
                </span>
                {searchTerm && (
                  <span className="search-result">
                    Search results for: "{searchTerm}"
                  </span>
                )}
              </div>
            </div>
            
            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading employees...</p>
              </div>
            ) : filteredEmployees.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">👥</div>
                <h4>No Employees Found</h4>
                <p>
                  {searchTerm || departmentFilter !== 'all' 
                    ? "No employees match your search criteria. Try adjusting your filters."
                    : "No employee records available."
                  }
                </p>
                {(searchTerm || departmentFilter !== 'all') && (
                  <button onClick={clearFilters} className="clear-search-btn">
                    Clear Search & Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="employee-grid">
                {filteredEmployees.map((employee) => (
                  <div key={employee.id} className="employee-card">
                    <div className="employee-card-header">
                      <div className="employee-avatar">
                        <img 
                          src={employee.image} 
                          alt={employee.name}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(employee.name)}&background=667eea&color=fff`;
                          }}
                        />
                        <span className={`status-dot ${employee.status}`}></span>
                      </div>
                      <div className="employee-info">
                        <strong>{employee.name}</strong>
                        <span className="employee-email">{employee.email}</span>
                        <div className="employee-meta">
                          <span className="employee-position">{employee.position}</span>
                          <span className="employee-department">{employee.department}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="employee-card-details">
                      <div className="detail-item">
                        <span className="detail-label">📞 Phone:</span>
                        <span>{employee.phone || 'Not provided'}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">📅 Join Date:</span>
                        <span>{formatDate(employee.joinDate)}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">📊 Status:</span>
                        <span className={`status-badge ${employee.status}`}>
                          {employee.status}
                        </span>
                      </div>
                    </div>

                    {/* Task Stats */}
                    <div className="task-stats">
                      <div className="task-stat">
                        <span className="task-label">Total Tasks:</span>
                        <span className="task-count total">{employee.assignedTasks}</span>
                      </div>
                      <div className="task-stat">
                        <span className="task-label">Completed:</span>
                        <span className="task-count completed">{employee.completedTasks}</span>
                      </div>
                      <div className="task-stat">
                        <span className="task-label">Pending:</span>
                        <span className="task-count pending">{employee.pendingTasks}</span>
                      </div>
                    </div>

                    {/* Recent Tasks Preview */}
                    <div className="tasks-preview">
                      <div className="tasks-preview-header">
                        <span className="tasks-title">Recent Tasks:</span>
                        <button 
                          onClick={() => handleViewTasks(employee)}
                          className="view-all-tasks-btn"
                        >
                          View All →
                        </button>
                      </div>
                      {employee.tasks && employee.tasks.length > 0 ? (
                        <div className="tasks-list">
                          {employee.tasks.slice(0, 2).map((task, index) => (
                            <div key={index} className="task-preview-item">
                              <div className="task-preview-info">
                                <span className="task-preview-title">{task.title}</span>
                                <span 
                                  className="task-preview-status"
                                  style={{ backgroundColor: getStatusColor(task.status) }}
                                >
                                  {task.status}
                                </span>
                              </div>
                              <div className="task-preview-meta">
                                <span className="task-preview-deadline">Due: {formatDate(task.deadline)}</span>
                                <span 
                                  className="task-preview-priority"
                                  style={{ color: getPriorityColor(task.priority) }}
                                >
                                  {task.priority}
                                </span>
                              </div>
                            </div>
                          ))}
                          {employee.tasks.length > 2 && (
                            <div className="more-tasks">
                              +{employee.tasks.length - 2} more tasks
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="no-tasks">No tasks assigned</div>
                      )}
                    </div>
                    
                    <div className="employee-card-actions">
                      <div className="assign-buttons">
                        <button 
                          onClick={() => handleAssignTask(employee)}
                          className="assign-btn task"
                          title="Assign Task"
                        >
                          📝 Assign Task
                        </button>
                        <button 
                          onClick={() => handleViewTasks(employee)}
                          className="assign-btn view"
                          title="View Tasks"
                        >
                          👁️ View Tasks
                        </button>
                      </div>
                      
                      <div className="action-buttons">
                        <button 
                          onClick={() => handleDelete(employee.id)} 
                          className="delete-btn"
                          title="Delete Employee"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button onClick={handleBack} className="back-btn">
            ← Back to Manage Account
          </button>
        </div>
      </div>

      {/* Tasks Modal */}
      {showTasksModal && selectedEmployee && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Assigned Tasks - {selectedEmployee.name}</h3>
              <button 
                className="modal-close-btn"
                onClick={() => setShowTasksModal(false)}
              >
                ✕
              </button>
            </div>
            
            <div className="modal-body">
              <div className="employee-info-modal">
                <div className="employee-details-summary">
                  <strong>Position:</strong> {selectedEmployee.position}<br />
                  <strong>Department:</strong> {selectedEmployee.department}<br />
                  <strong>Email:</strong> {selectedEmployee.email}
                </div>
              </div>
              
              <div className="tasks-summary-stats">
                <div className="summary-stat">
                  <span className="summary-label">Total Tasks:</span>
                  <span className="summary-value">{selectedEmployee.assignedTasks}</span>
                </div>
                <div className="summary-stat">
                  <span className="summary-label">Completed:</span>
                  <span className="summary-value completed">{selectedEmployee.completedTasks}</span>
                </div>
                <div className="summary-stat">
                  <span className="summary-label">In Progress:</span>
                  <span className="summary-value in-progress">{selectedEmployee.assignedTasks - selectedEmployee.completedTasks - selectedEmployee.pendingTasks}</span>
                </div>
                <div className="summary-stat">
                  <span className="summary-label">Pending:</span>
                  <span className="summary-value pending">{selectedEmployee.pendingTasks}</span>
                </div>
              </div>
              
              <div className="tasks-table-container">
                <table className="tasks-table">
                  <thead>
                    <tr>
                      <th>Task Title</th>
                      <th>Description</th>
                      <th>Assigned Date</th>
                      <th>Deadline</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedEmployee.tasks.map((task) => (
                      <tr key={task.id}>
                        <td>{task.title}</td>
                        <td>{task.description}</td>
                        <td>{formatDate(task.assignedDate)}</td>
                        <td>
                          <span className={`deadline ${new Date(task.deadline) < new Date() && task.status !== 'completed' ? 'overdue' : ''}`}>
                            {formatDate(task.deadline)}
                          </span>
                        </td>
                        <td>
                          <span 
                            className="priority-badge"
                            style={{ backgroundColor: getPriorityColor(task.priority) }}
                          >
                            {task.priority}
                          </span>
                        </td>
                        <td>
                          <select
                            value={task.status}
                            onChange={(e) => handleTaskStatusChange(task.id, e.target.value)}
                            className="status-select"
                          >
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>
                        </td>
                        <td>
                          <button 
                            onClick={() => handleDeleteTask(task.id)}
                            className="delete-task-btn"
                            title="Delete Task"
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {selectedEmployee.tasks.length === 0 && (
                <div className="no-tasks-message">
                  No tasks assigned to this employee.
                </div>
              )}
            </div>
            
            <div className="modal-footer">
              <button 
                onClick={() => handleAssignTask(selectedEmployee)}
                className="assign-new-btn"
              >
                📝 Assign New Task
              </button>
              <button 
                onClick={() => setShowTasksModal(false)}
                className="close-modal-btn"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageEmployee;