import React, { useEffect, useState } from 'react';
import './ManageAccount.css';
import { useNavigate }                from 'react-router-dom';
import { API_BASE_URL }               from '../config';

const defaultSubjects = {
  jee: ['Physics', 'Chemistry', 'Maths'],
  neet: ['Physics', 'Chemistry', 'Zoology', 'Botany'],
};

const teacherSubjectOptions = {
  jee: ['Physics', 'Chemistry', 'Maths'],
  neet: ['Physics', 'Chemistry', 'Botany', 'Zoology'],
  class11: ['Physics', 'Chemistry', 'Biology', 'Mathematics'],
  class12: ['Physics', 'Chemistry', 'Biology', 'Mathematics'],
};

const getStandardsForCard = (cardId) => {
  switch (cardId) {
    case 'class1-5':
      return ['1', '2', '3', '4', '5'];
    case 'class6-12':
      return ['6', '7', '8', '9', '10', '11', '12'];
    case 'jee':
    case 'neet':
      return ['11', '12'];
    default:
      return [];
  }
};

const getCardsForMode = (mode, isTeacher = false) => {
  if (isTeacher) {
    if (mode === 'academics') {
      return [
        { value: 'class11', label: 'Class 11' },
        { value: 'class12', label: 'Class 12' },
      ];
    } else if (mode === 'professional') {
      return [
        { value: 'jee', label: 'JEE' },
        { value: 'neet', label: 'NEET' },
      ];
    }
  } else {
    if (mode === 'academics') {
      return [
        { value: 'kindergarten', label: 'Kindergarten' },
        { value: 'class1-5', label: 'Class 1 - 5' },
        { value: 'class6-12', label: 'Class 6 - 12' },
      ];
    } else if (mode === 'professional') {
      return [
        { value: 'jee', label: 'JEE' },
        { value: 'neet', label: 'NEET' },
      ];
    }
  }
  return [];
};

const ManageAccount = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [activeView, setActiveView] = useState('teachers');
  const [isEditingTeacher, setIsEditingTeacher] = useState(false);

  const [teacherFormData, setTeacherFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    role: 'teacher',
    access: {
      mode: '',
      cardId: '',
      subjects: [],
      standards: [],
    },
  });

  const [studentFormData, setStudentFormData] = useState({
    firstname: '',
    lastname: '',
    phone: '',
    email: '',
    password: '',
    dob: '',
    gender: 'male',
    plan: 'trial',
    coursetype: '',
    courseName: '',
    standards: [],
    subjects: [],
    comfortableDailyHours: 3,
    severity: 'Competent (70%)',
  });

  const [hasCheckedSession, setHasCheckedSession] = useState(false);

  useEffect(() => {
    if (hasCheckedSession) return;

    const start = performance.now();
    fetch(`${API_BASE_URL}/checkSession`, {
      method: "GET",
      credentials: 'include'
    }).then(resp => resp.json())
      .then(text => {
        const end = performance.now();
        console.log(`Fetch for check session in manage user took ${end - start} ms`);

        if (text.status === 'failed') {
          localStorage.removeItem('currentUser');
          navigate('/signin');
        } else {
          getUsers();
        }
        setHasCheckedSession(true);
      }).catch(() => { });
  }, [navigate, hasCheckedSession]);

  const getUsers = () => {
    console.log('=== getUsers() started ===');
    
    // Fetch teachers
    fetch(`${API_BASE_URL}/getUsers`, {
        method: "GET",
        credentials: 'include'
    })
    .then(resp => resp.json())
    .then(teacherData => {
        console.log('Teacher data received:', teacherData);
        
        // Fetch students
        return fetch(`${API_BASE_URL}/getAllStudents`, {
            method: "GET",
            credentials: 'include'
        })
        .then(resp => resp.json())
        .then(studentData => {
            console.log('Student data received:', studentData);
            
            // Process teacher data
            const teacherAdminList = Array.isArray(teacherData) ? teacherData
                .filter(user => user.role === 'teacher' || user.role === 'admin')
                .map(user => ({
                    id: user._id || user.id,
                    name: user.userName || '',
                    phone: user.phoneNumber || '',
                    email: user.gmail || '',
                    password: user.password || '',
                    role: user.role || 'user',
                    access: {
                        mode: user.coursetype || '',
                        cardId: user.courseName || '',
                        subjects: user.subjects || [],
                        standards: user.standards || [],
                    }
                })) : [];
            
            // Process student data
            let studentList = [];
            if (Array.isArray(studentData)) {
                studentList = studentData.map(student => {
                  // Create a comprehensive student object with all fields
                  const studentObj = {
                    // Basic info
                    id: student._id || student.id,
                    firstname: student.firstname || '',
                    lastname: student.lastname || '',
                    name: student.firstname ? `${student.firstname} ${student.lastname || ''}`.trim() : student.fullName || '',
                    email: student.email || '',
                    password: student.password || '',
                    mobile: student.mobile || student.phone || '',
                    phone: student.mobile || student.phone || '',
                    
                    // Course info
                    coursetype: student.coursetype || '',
                    courseName: student.courseName || '',
                    standards: student.standards || [],
                    subjects: student.subjects || [],
                    selectedCourse: student.selectedCourse || {},
                    selectedStandard: student.selectedStandard || [],
                    
                    // Personal info
                    dob: student.dob || '',
                    gender: student.gender || '',
                    plan: student.plan || '',
                    
                    // Dates
                    startDate: student.startDate || '',
                    endDate: student.endDate || '',
                    
                    // Payment info
                    paymentId: student.paymentId || '',
                    paymentMethod: student.paymentMethod || '',
                    amountPaid: student.amountPaid || '',
                    payerId: student.payerId || '',
                    paymentHistory: student.paymentHistory || [],
                    
                    // Study preferences
                    comfortableDailyHours: student.comfortableDailyHours || 3,
                    severity: student.severity || '',
                    
                    // Access info for compatibility
                    access: {
                        mode: student.coursetype || student.selectedCourse?.type || '',
                        cardId: student.courseName || student.selectedCourse?.name || '',
                        subjects: student.subjects || [],
                        standards: student.selectedStandard || student.standards || [],
                    },
                    
                    // Backend class info
                    _class: student._class || ''
                  };
                  
                  return studentObj;
                });
            } else if (studentData && studentData.status === 'error') {
                console.error('Error fetching students:', studentData.message);
                alert('Error fetching students: ' + studentData.message);
            }
            
            setTeachers(teacherAdminList);
            setStudents(studentList);
        });
    })
    .catch((error) => {
        console.error('Error fetching users:', error);
        alert('Error loading user data. Please try again.');
    });
  };

  const handleTeacherCardChange = (e) => {
    const cardId = e.target.value;
    const defaultSubjs = teacherSubjectOptions[cardId] || [];
    setTeacherFormData((prev) => ({
      ...prev,
      access: {
        ...prev.access,
        cardId,
        standards: cardId === 'class11' ? ['11'] : cardId === 'class12' ? ['12'] : ['11', '12'],
        subjects: defaultSubjs,
      },
    }));
  };

  const handleStudentCardChange = (e) => {
    const cardId = e.target.value;
    const defaultSubjs = defaultSubjects[cardId] || [];
    setStudentFormData((prev) => ({
      ...prev,
      courseName: cardId,
      coursetype: prev.coursetype || 'professional',
      subjects: defaultSubjs,
      standards: cardId === 'jee' || cardId === 'neet' ? ['11', '12'] : [],
    }));
  };

  const handleTeacherSubjectChange = (subject) => {
    const current = teacherFormData.access.subjects;
    const updated = current.includes(subject)
      ? current.filter((s) => s !== subject)
      : [...current, subject];

    setTeacherFormData({
      ...teacherFormData,
      access: {
        ...teacherFormData.access,
        subjects: updated,
      },
    });
  };

  const handleStudentSubjectChange = (subject) => {
    const current = studentFormData.subjects;
    const updated = current.includes(subject)
      ? current.filter((s) => s !== subject)
      : [...current, subject];

    setStudentFormData({
      ...studentFormData,
      subjects: updated,
    });
  };

  const handleTeacherSubmit = (e) => {
    e.preventDefault();

    if (!teacherFormData.name || !teacherFormData.email || !teacherFormData.password) {
      alert("Please fill in all required fields");
      return;
    }

    if (isEditingTeacher) {
      const start = performance.now();
      fetch(`${API_BASE_URL}/updateUser/${teachers[editIndex].email}`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          databaseName: "users",
          collectionName: "users",
          user: {
            userName: teacherFormData.name,
            phoneNumber: teacherFormData.phone,
            gmail: teacherFormData.email,
            password: teacherFormData.password,
            role: 'teacher',
            coursetype: teacherFormData.access.mode,
            courseName: teacherFormData.access.cardId,
            standards: teacherFormData.access.standards || [],
            subjects: teacherFormData.access.subjects || []
          }
        })
      }).then(resp => resp.json())
        .then((data) => {
          const end = performance.now();
          console.log(`Fetch for update teacher took ${end - start} ms`);

          if (data.status === 'pass') {
            alert("Teacher updated successfully!");
            getUsers();
            setIsEditingTeacher(false);
            setEditIndex(null);
            resetTeacherForm();
          } else {
            alert(data.message || "Failed to update teacher");
          }
        }).catch((err) => {
          console.error("Error updating teacher:", err);
          alert("Error updating teacher");
        });
    } else {
      const start = performance.now();
      fetch(`${API_BASE_URL}/newUser`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          databaseName: "users",
          collectionName: "users",
          user: {
            userName: teacherFormData.name,
            phoneNumber: teacherFormData.phone,
            gmail: teacherFormData.email,
            password: teacherFormData.password,
            role: 'teacher',
            coursetype: teacherFormData.access.mode,
            courseName: teacherFormData.access.cardId,
            standards: teacherFormData.access.standards || [],
            subjects: teacherFormData.access.subjects || []
          }
        })
      }).then(resp => resp.json())
        .then(data => {
          const end = performance.now();
          console.log(`Fetch for adding teacher took ${end - start} ms`);

          if (data.status === 'pass') {
            alert("Teacher created successfully!");
            getUsers();
            resetTeacherForm();
          } else if (data.status === 'failed') {
            alert("Teacher with this email already exists!");
          }
        }).catch((err) => {
          console.error("Error creating teacher:", err);
          alert("Error creating teacher");
        });
    }
  };

  const handleStudentSubmit = (e) => {
    e.preventDefault();

    if (!studentFormData.firstname || !studentFormData.email || !studentFormData.password) {
      alert("Please fill in all required fields");
      return;
    }

    // For now, just show alert that student creation is disabled
    alert("Student creation is currently managed through the registration system. You can view student details only.");
    resetStudentForm();
  };

  const resetTeacherForm = () => {
    setTeacherFormData({
      name: '',
      phone: '',
      email: '',
      password: '',
      role: 'teacher',
      access: {
        mode: '',
        cardId: '',
        subjects: [],
        standards: [],
      },
    });
    setIsEditingTeacher(false);
    setEditIndex(null);
  };

  const resetStudentForm = () => {
    setStudentFormData({
      firstname: '',
      lastname: '',
      phone: '',
      email: '',
      password: '',
      dob: '',
      gender: 'male',
      plan: 'trial',
      coursetype: '',
      courseName: '',
      standards: [],
      subjects: [],
      comfortableDailyHours: 3,
      severity: 'Competent (70%)',
    });
    setEditIndex(null);
  };

  const handleTeacherStandardChange = (standard) => {
    const current = teacherFormData.access.standards;
    const updated = current.includes(standard)
      ? current.filter((s) => s !== standard)
      : [...current, standard];

    setTeacherFormData({
      ...teacherFormData,
      access: {
        ...teacherFormData.access,
        standards: updated,
      },
    });
  };

  const handleStudentStandardChange = (standard) => {
    const current = studentFormData.standards;
    const updated = current.includes(standard)
      ? current.filter((s) => s !== standard)
      : [...current, standard];

    setStudentFormData({
      ...studentFormData,
      standards: updated,
    });
  };

  // REMOVED: handleDelete function for students

  const handleEditTeacher = (index) => {
    setEditIndex(index);
    setIsEditingTeacher(true);
    setTeacherFormData({ ...teachers[index] });
    setActiveView('teachers');
  };

  const handleEditStudent = (index) => {
    setEditIndex(index);
    setIsEditingTeacher(false);
    setStudentFormData({ ...students[index] });
    setActiveView('students');
  };

  const handleBack = () => {
    window.location.href = "https://trilokinnovations.com/adminhome";
  };

  const subjectOptions = {
    academics: ['Math', 'English', 'Science'],
    professional: ['Aptitude', 'Reasoning'],
    jee: defaultSubjects.jee,
    neet: defaultSubjects.neet,
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="manage-account-container">
      <div className="sidebar">
        <h3 className="sidebar-title">Admin Panel</h3>
        <button
          className={`sidebar-btn ${activeView === 'teachers' ? 'active' : ''}`}
          onClick={() => setActiveView('teachers')}
        >
          Manage Teachers
        </button>
        <button
          className={`sidebar-btn ${activeView === 'students' ? 'active' : ''}`}
          onClick={() => setActiveView('students')}
        >
          View Students
        </button>
      </div>

      <div className="main-content">
        <div className="manage-container">
          <h2>{activeView === 'teachers' ? 'Manage Teachers' : 'View Students (Read Only)'}</h2>

          {activeView === 'teachers' ? (
            <form className="user-form" onSubmit={handleTeacherSubmit}>
              {/* Teacher form remains the same */}
              <input
                type="text"
                placeholder="Teacher Username"
                value={teacherFormData.name}
                onChange={(e) => setTeacherFormData({ ...teacherFormData, name: e.target.value })}
                required
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={teacherFormData.phone}
                onChange={(e) => setTeacherFormData({ ...teacherFormData, phone: e.target.value })}
                required
              />
              <input
                type="email"
                placeholder="Email ID"
                value={teacherFormData.email}
                onChange={(e) => setTeacherFormData({ ...teacherFormData, email: e.target.value })}
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={teacherFormData.password}
                onChange={(e) => setTeacherFormData({ ...teacherFormData, password: e.target.value })}
                required
              />

              <div className="restrictions">
                <label>Mode:</label>
                <select
                  value={teacherFormData.access.mode}
                  onChange={(e) => {
                    const mode = e.target.value;
                    setTeacherFormData((prev) => ({
                      ...prev,
                      access: {
                        ...prev.access,
                        mode,
                        cardId: '',
                        subjects: [],
                        standards: [],
                      },
                    }));
                  }}
                >
                  <option value="">-- Select --</option>
                  <option value="academics">Academics</option>
                  <option value="professional">Professional</option>
                </select>

                <label>Course/Class:</label>
                <select
                  value={teacherFormData.access.cardId}
                  onChange={handleTeacherCardChange}
                  disabled={!teacherFormData.access.mode}
                >
                  <option value="">-- Select --</option>
                  {getCardsForMode(teacherFormData.access.mode, true).map((card) => (
                    <option key={card.value} value={card.value}>
                      {card.label}
                    </option>
                  ))}
                </select>

                {teacherFormData.access.cardId && (
                  <>
                    <label>Standards:</label>
                    <div className="checkbox-group">
                      {(teacherFormData.access.cardId === 'class11' ? ['11'] :
                        teacherFormData.access.cardId === 'class12' ? ['12'] :
                          ['11', '12']).map((std) => (
                            <label key={std}>
                              <input
                                type="checkbox"
                                checked={teacherFormData.access.standards.includes(std)}
                                onChange={() => handleTeacherStandardChange(std)}
                              />
                              Std {std}
                            </label>
                          ))}
                    </div>

                    <label>Subjects:</label>
                    <div className="subject-options">
                      {(teacherSubjectOptions[teacherFormData.access.cardId] || []).map((subject) => (
                        <label key={subject}>
                          <input
                            type="checkbox"
                            checked={teacherFormData.access.subjects.includes(subject)}
                            onChange={() => handleTeacherSubjectChange(subject)}
                          />
                          {subject}
                        </label>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <button type="submit" className="create-teacher-btn">
                {isEditingTeacher ? 'Update Teacher' : 'Create Teacher'}
              </button>
              {isEditingTeacher && (
                <button type="button" onClick={resetTeacherForm} className="cancel-btn">
                  Cancel Edit
                </button>
              )}
            </form>
          ) : (
            <div className="student-info-notice">
              <p><strong>Note:</strong> Students are managed through the registration system. You can view all student details here but cannot create or delete students from this panel.</p>
            </div>
          )}

          <div className="user-list">
            <h3>Existing {activeView === 'teachers' ? 'Teachers' : 'Students'}</h3>

            {activeView === 'teachers' ? (
              // Teacher list (same as before)
              teachers.length === 0 ? (
                <div className="empty-state">
                  <p>No teachers found. Create your first teacher using the form above.</p>
                </div>
              ) : (
                <ul>
                  {teachers.map((item, idx) => (
                    <li key={idx} className="teacher-item">
                      <strong>{item.name}</strong> ({item.email})<br />
                      📞 {item.phone}<br />
                      🛡 <span className="role-badge">{item.role}</span><br />

                      {item.access.mode && (
                        <div className="access-summary">
                          Mode: {item.access.mode}, Course: {item.access.cardId},{' '}
                          Subjects: {item.access.subjects.join(', ')}, Standards: {item.access.standards.join(',')}
                        </div>
                      )}
                      <button onClick={() => handleEditTeacher(idx)}>
                        Edit
                      </button>
                      <button onClick={() => handleDelete(idx, true)}>
                        Delete
                      </button>
                    </li>
                  ))}
                </ul>
              )
            ) : (
              // Enhanced Student list with all details
              students.length === 0 ? (
                <div className="empty-state student-empty">
                  <div className="empty-icon">👨‍🎓</div>
                  <h4>No Students Found</h4>
                  <p>Check if the backend endpoint is returning data.</p>
                </div>
              ) : (
                <div className="students-grid">
                  {students.map((student, idx) => (
                    <div key={idx} className="student-card">
                      <div className="student-card-header">
                        <h4>{student.name}</h4>
                        <span className="student-id">ID: {student.id?.substring(0, 8)}...</span>
                      </div>
                      
                      <div className="student-card-body">
                        {/* Personal Information */}
                        <div className="info-section">
                          <h5>Personal Information</h5>
                          <p><strong>Email:</strong> {student.email}</p>
                          <p><strong>Phone:</strong> {student.phone || 'Not provided'}</p>
                          <p><strong>Date of Birth:</strong> {formatDate(student.dob)}</p>
                          <p><strong>Gender:</strong> {student.gender || 'Not specified'}</p>
                        </div>
                        
                        {/* Course Information */}
                        <div className="info-section">
                          <h5>Course Information</h5>
                          <p><strong>Course Type:</strong> {student.coursetype || 'Not specified'}</p>
                          <p><strong>Course Name:</strong> {student.courseName || 'Not specified'}</p>
                          <p><strong>Standards:</strong> {student.standards?.join(', ') || 'Not specified'}</p>
                          <p><strong>Subjects:</strong> {student.subjects?.join(', ') || 'Not specified'}</p>
                        </div>
                        
                        {/* Subscription Details */}
                        <div className="info-section">
                          <h5>Subscription Details</h5>
                          <p><strong>Plan:</strong> {student.plan || 'Not specified'}</p>
                          <p><strong>Start Date:</strong> {formatDate(student.startDate)}</p>
                          <p><strong>End Date:</strong> {formatDate(student.endDate)}</p>
                          <p><strong>Days Remaining:</strong> {
                            student.endDate ? 
                              Math.max(0, Math.ceil((new Date(student.endDate) - new Date()) / (1000 * 60 * 60 * 24))) 
                              : 'N/A'
                          }</p>
                        </div>
                        
                        {/* Payment Information */}
                        <div className="info-section">
                          <h5>Payment Information</h5>
                          <p><strong>Payment Method:</strong> {student.paymentMethod || 'Not specified'}</p>
                          <p><strong>Amount Paid:</strong> {student.amountPaid || '0'}</p>
                          <p><strong>Payment ID:</strong> {student.paymentId || 'Not specified'}</p>
                          <p><strong>Payer ID:</strong> {student.payerId || 'Not specified'}</p>
                        </div>
                        
                        {/* Study Preferences */}
                        <div className="info-section">
                          <h5>Study Preferences</h5>
                          <p><strong>Comfortable Daily Hours:</strong> {student.comfortableDailyHours || 3} hours</p>
                          <p><strong>Proficiency Level:</strong> {student.severity || 'Not specified'}</p>
                        </div>
                        
                        {/* Additional Info */}
                        <div className="info-section">
                          <h5>Additional Information</h5>
                          <p><strong>Total Payments:</strong> {student.paymentHistory?.length || 0}</p>
                          <p><strong>Account Created:</strong> {student._class ? 'Yes' : 'No'}</p>
                        </div>
                      </div>
                      
                      {/* Action buttons - Only View, no Delete */}
                      <div className="student-card-actions">
                        <button 
                          onClick={() => handleEditStudent(idx)}
                          className="view-btn"
                        >
                          View Details
                        </button>
                        {/* Delete button removed */}
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>

          <button onClick={handleBack} className="back-btn">
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManageAccount;