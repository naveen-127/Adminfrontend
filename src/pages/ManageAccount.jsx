import React, { useEffect, useState } from 'react';
import './ManageAccount.css';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';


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
  const [activeView, setActiveView] = useState('teachers'); // 'teachers' or 'students'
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
    name: '',
    phone: '',
    email: '',
    password: '',
    role: 'student',
    newSubject: '',
    access: {
      mode: '',
      cardId: '',
      subjects: [],
      standards: [],
    },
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
        
        // Fetch students separately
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
            
            // Process student data - handle both array and object response
            let studentList = [];
            if (Array.isArray(studentData)) {
                studentList = studentData.map(student => ({
                    id: student.id || student._id,
                    name: student.fullName || `${student.firstname || ''} ${student.lastname || ''}`.trim(),
                    firstname: student.firstname,
                    lastname: student.lastname,
                    phone: student.mobile || student.phone || '',
                    email: student.email || '',
                    password: student.password || '',
                    dob: student.dob,
                    gender: student.gender,
                    role: 'student',
                    selectedCourse: student.selectedCourse || {},
                    selectedStandard: student.selectedStandard || [],
                    access: {
                        mode: student.selectedCourse?.type || 'professional',
                        cardId: student.selectedCourse?.name || '',
                        subjects: student.subjects || [],
                        standards: student.selectedStandard || student.standards || [],
                    }
                }));
            } else if (studentData && studentData.status === 'error') {
                console.error('Error fetching students:', studentData.message);
                // Show error but continue with teacher data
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
  const testEndpoints = () => {
    console.log('=== Testing Endpoints ===');

    // Test 1: /getAllStudents
    fetch(`${API_BASE_URL}/getAllStudents`, {
      method: "GET",
      credentials: 'include'
    })
      .then(r => r.json())
      .then(data => {
        console.log('/getAllStudents response:', data);
        console.log('Type:', typeof data);
        console.log('Is array?', Array.isArray(data));
        if (Array.isArray(data)) {
          console.log('Number of students:', data.length);
          data.forEach((student, i) => {
            console.log(`Student ${i}:`, {
              firstname: student.firstname,
              email: student.email,
              mobile: student.mobile,
              allFields: Object.keys(student)
            });
          });
        }
      })
      .catch(e => console.error('Error with /getAllStudents:', e));

    // Test 2: /getUsers (for comparison)
    fetch(`${API_BASE_URL}/getUsers`, {
      method: "GET",
      credentials: 'include'
    })
      .then(r => r.json())
      .then(data => {
        console.log('/getUsers response (first 2 items):', data.slice(0, 2));
        console.log('Total users:', data.length);
        // Check if any have firstname
        const withFirstname = data.filter(u => u.firstname);
        console.log('Users with firstname field:', withFirstname.length);
        if (withFirstname.length > 0) {
          console.log('First user with firstname:', withFirstname[0]);
        }
      })
      .catch(e => console.error('Error with /getUsers:', e));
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
      access: {
        ...prev.access,
        cardId,
        standards: [],
        subjects: defaultSubjs,
      },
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
    const current = studentFormData.access.subjects;
    const updated = current.includes(subject)
      ? current.filter((s) => s !== subject)
      : [...current, subject];

    setStudentFormData({
      ...studentFormData,
      access: {
        ...studentFormData.access,
        subjects: updated,
      },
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

    if (!studentFormData.name || !studentFormData.email || !studentFormData.password) {
      alert("Please fill in all required fields");
      return;
    }

    if (editIndex !== null) {
      const start = performance.now();
      fetch(`${API_BASE_URL}/updateUser/${students[editIndex].email}`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          databaseName: "users",
          collectionName: "users",
          user: {
            userName: studentFormData.name,
            phoneNumber: studentFormData.phone,
            gmail: studentFormData.email,
            password: studentFormData.password,
            role: 'student',
            coursetype: studentFormData.access.mode,
            courseName: studentFormData.access.cardId,
            standards: studentFormData.access.standards || [],
            subjects: studentFormData.access.subjects || []
          }
        })
      }).then(resp => resp.json())
        .then((data) => {
          const end = performance.now();
          console.log(`Fetch for update student took ${end - start} ms`);

          if (data.status === 'pass') {
            alert("Student updated successfully!");
            getUsers();
            setEditIndex(null);
            resetStudentForm();
          } else {
            alert(data.message || "Failed to update student");
          }
        }).catch((err) => {
          console.error("Error updating student:", err);
          alert("Error updating student");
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
            userName: studentFormData.name,
            phoneNumber: studentFormData.phone,
            gmail: studentFormData.email,
            password: studentFormData.password,
            role: 'student',
            coursetype: studentFormData.access.mode,
            courseName: studentFormData.access.cardId,
            standards: studentFormData.access.standards || [],
            subjects: studentFormData.access.subjects || []
          }
        })
      }).then(resp => resp.json())
        .then(data => {
          const end = performance.now();
          console.log(`Fetch for adding student took ${end - start} ms`);

          if (data.status === 'pass') {
            alert("Student created successfully!");
            getUsers();
            resetStudentForm();
          } else if (data.status === 'failed') {
            alert("Student with this email already exists!");
          }
        }).catch((err) => {
          console.error("Error creating student:", err);
          alert("Error creating student");
        });
    }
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
      name: '',
      phone: '',
      email: '',
      password: '',
      role: 'student',
      newSubject: '',
      access: {
        mode: '',
        cardId: '',
        subjects: [],
        standards: [],
      },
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
    const current = studentFormData.access.standards;
    const updated = current.includes(standard)
      ? current.filter((s) => s !== standard)
      : [...current, standard];

    setStudentFormData({
      ...studentFormData,
      access: {
        ...studentFormData.access,
        standards: updated,
      },
    });
  };

  const handleDelete = (index, isTeacher) => {
    const itemType = isTeacher ? 'Teacher' : 'Student';
    const item = isTeacher ? teachers[index] : students[index];

    const confirmed = window.confirm(`Are you sure you want to delete this ${itemType}: ${item.name}?`);

    if (!confirmed) return;

    const start = performance.now();

    if (isTeacher) {
      // Delete teacher/admin (uses gmail endpoint)
      fetch(`${API_BASE_URL}/deleteUser/${item.email}`, {
        method: "DELETE",
        credentials: 'include'
      })
        .then(() => {
          const end = performance.now();
          console.log(`Fetch for delete took ${end - start} ms`);
          getUsers();
        })
        .catch((error) => {
          console.error('Error deleting teacher:', error);
          alert('Error deleting teacher. Please try again.');
        });
    } else {
      // For students, use the new endpoint
      console.log('Attempting to delete student:', item);

      // First try with the student ID (ObjectId)
      let deleteUrl = `${API_BASE_URL}/deleteStudent/${item.id}`;

      // If no ID, try with email
      if (!item.id || item.id === 'undefined') {
        deleteUrl = `${API_BASE_URL}/deleteStudent/${item.email}`;
        console.log('No ID found, using email for deletion');
      }

      fetch(deleteUrl, {
        method: "DELETE",
        credentials: 'include'
      })
        .then(resp => {
          const end = performance.now();
          console.log(`Delete request completed in ${end - start} ms`);
          return resp.json();
        })
        .then(data => {
          console.log('Delete response:', data);

          if (data.status === 'pass') {
            alert(data.message || 'Student deleted successfully!');
            getUsers();
          } else {
            // Try alternative approach if the new endpoint fails
            console.log('New endpoint failed, trying standard delete endpoint...');
            deleteStudentAlternative(item);
          }
        })
        .catch((error) => {
          console.error('Error deleting student via new endpoint:', error);
          // Try alternative approach
          deleteStudentAlternative(item);
        });
    }
  };

  // Alternative delete method for students
  const deleteStudentAlternative = (student) => {
    console.log('Using alternative delete method for:', student);

    // Try the standard delete endpoint first
    fetch(`${API_BASE_URL}/deleteUser/${student.email}`, {
      method: "DELETE",
      credentials: 'include'
    })
      .then(resp => {
        if (resp.ok) {
          return resp.json();
        }
        throw new Error('Standard delete failed');
      })
      .then(data => {
        if (data.status === 'pass') {
          alert('Student deleted successfully!');
          getUsers();
        } else {
          // If all else fails, show error
          alert('Could not delete student. Please check console for details.');
          console.error('All delete methods failed for student:', student);
        }
      })
      .catch(error => {
        console.error('Alternative delete failed:', error);
        alert('Error deleting student. Please try again or contact support.');
      });
  };

  const handleEditTeacher = (index) => {
    setEditIndex(index);
    setIsEditingTeacher(true);
    setTeacherFormData({ ...teachers[index] });
    setActiveView('teachers');
  };

  const handleEditStudent = (index) => {
    setEditIndex(index);
    setIsEditingTeacher(false);
    setStudentFormData({ ...students[index], newSubject: '' });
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
          Manage Students
        </button>
      </div>

      <div className="main-content">
        <div className="manage-container">
          <h2>{activeView === 'teachers' ? 'Manage Teachers' : 'Manage Students'}</h2>

          {activeView === 'teachers' ? (
            <form className="user-form" onSubmit={handleTeacherSubmit}>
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
            <form className="user-form" onSubmit={handleStudentSubmit}>
              {/* <input
                type="text"
                placeholder="Student Name"
                value={studentFormData.name}
                onChange={(e) => setStudentFormData({ ...studentFormData, name: e.target.value })}
                required
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={studentFormData.phone}
                onChange={(e) => setStudentFormData({ ...studentFormData, phone: e.target.value })}
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={studentFormData.email}
                onChange={(e) => setStudentFormData({ ...studentFormData, email: e.target.value })}
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={studentFormData.password}
                onChange={(e) => setStudentFormData({ ...studentFormData, password: e.target.value })}
                required
              />

              <div className="restrictions">
                <label>Mode:</label>
                <select
                  value={studentFormData.access.mode}
                  onChange={(e) => {
                    const mode = e.target.value;
                    setStudentFormData((prev) => ({
                      ...prev,
                      access: {
                        ...prev.access,
                        mode,
                        cardId: '',
                        standard: '',
                        subjects: [],
                      },
                    }));
                  }}
                >
                  <option value="">-- Select --</option>
                  <option value="academics">Academics</option>
                  <option value="professional">Professional</option>
                </select>

                <label>Card:</label>
                <select
                  value={studentFormData.access.cardId}
                  onChange={handleStudentCardChange}
                  disabled={!studentFormData.access.mode}
                >
                  <option value="">-- Select --</option>
                  {getCardsForMode(studentFormData.access.mode, false).map((card) => (
                    <option key={card.value} value={card.value}>
                      {card.label}
                    </option>
                  ))}
                </select>

                {studentFormData.access.cardId !== 'kindergarten' &&
                  getStandardsForCard(studentFormData.access.cardId).length > 0 && (
                    <>
                      <label>Standards:</label>
                      <div className="checkbox-group">
                        {getStandardsForCard(studentFormData.access.cardId).map((std) => (
                          <label key={std}>
                            <input
                              type="checkbox"
                              checked={studentFormData.access.standards.includes(std)}
                              onChange={() => handleStudentStandardChange(std)}
                            />
                            Std {std}
                          </label>
                        ))}
                      </div>
                    </>
                  )}

                <label>Subjects:</label>
                <div className="subject-options">
                  {(subjectOptions[studentFormData.access.cardId] || []).length > 0 ? (
                    (subjectOptions[studentFormData.access.cardId] || []).map((subject) => (
                      <label key={subject}>
                        <input
                          type="checkbox"
                          checked={studentFormData.access.subjects.includes(subject)}
                          onChange={() => handleStudentSubjectChange(subject)}
                        />
                        {subject}
                      </label>
                    ))
                  ) : (
                    <>
                      <div className="custom-subject-input">
                        <input
                          type="text"
                          placeholder="Enter subject"
                          value={studentFormData.newSubject}
                          onChange={(e) =>
                            setStudentFormData({ ...studentFormData, newSubject: e.target.value })
                          }
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const newSubj = studentFormData.newSubject.trim();
                            if (
                              newSubj &&
                              !studentFormData.access.subjects.includes(newSubj)
                            ) {
                              setStudentFormData((prev) => ({
                                ...prev,
                                newSubject: '',
                                access: {
                                  ...prev.access,
                                  subjects: [...prev.access.subjects, newSubj],
                                },
                              }));
                            }
                          }}
                        >
                          Add
                        </button>
                      </div>
                      <ul className="subject-list">
                        {studentFormData.access.subjects.map((subject) => (
                          <li key={subject}>
                            {subject}
                            <button
                              type="button"
                              onClick={() => {
                                setStudentFormData((prev) => ({
                                  ...prev,
                                  access: {
                                    ...prev.access,
                                    subjects: prev.access.subjects.filter((s) => s !== subject),
                                  },
                                }));
                              }}
                            >
                              ✕
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              </div>

              <button type="submit">
                {editIndex !== null ? 'Update Student' : 'Create Student'}
              </button>
              {editIndex !== null && (
                <button type="button" onClick={resetStudentForm} className="cancel-btn">
                  Cancel Edit
                </button>
              )} */}
            </form>
          )}

          <div className="user-list">
            <h3>Existing {activeView === 'teachers' ? 'Teachers' : 'Students'}</h3>

            {activeView === 'teachers' ? (
              // Teacher list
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
              // Student list
              students.length === 0 ? (
                <div className="empty-state student-empty">
                  <div className="empty-icon">👨‍🎓</div>
                  <h4>No Students Found</h4>
                  <p>Check the console for debugging information.</p>
                  <button
                    onClick={() => {
                      console.log('=== MANUAL DEBUG ===');
                      console.log('Students state:', students);
                      console.log('Raw data check...');
                      fetch(`${API_BASE_URL}/getUsers`, {
                        method: "GET",
                        credentials: 'include'
                      })
                        .then(r => r.json())
                        .then(d => {
                          console.log('Latest raw data:', d);
                          const studentsInData = d.filter(u => u.firstname);
                          console.log('Users with firstname:', studentsInData);
                        });
                    }}
                    className="debug-btn"
                  >
                    Check Raw Data
                  </button>
                </div>
              ) : (
                <ul>
                  {students.map((item, idx) => (
                    <li key={idx} className="student-item">
                      <div className="student-header">
                        <strong>{item.name}</strong>
                        <span className="student-email">({item.email})</span>
                      </div>
                      <div className="student-details">
                        📞 {item.phone || 'Not provided'}<br />
                        🛡 <span className="role-badge student">Student</span><br />

                        {/* Show student-specific info */}
                        {item.dob && `🎂 DOB: ${item.dob}`}
                        {item.dob && <br />}
                        {item.gender && `⚧ Gender: ${item.gender}`}
                        {item.gender && <br />}

                        {/* Course info */}
                        {item.selectedCourse && item.selectedCourse.name && (
                          <div className="course-info">
                            <strong>Course: {item.selectedCourse.name}</strong>
                            {item.selectedStandard && item.selectedStandard.length > 0 && (
                              <div>Standards: {item.selectedStandard.join(', ')}</div>
                            )}
                          </div>
                        )}

                        {/* Access info */}
                        {item.access.mode && (
                          <div className="access-summary">
                            Mode: {item.access.mode}, Course: {item.access.cardId},{' '}
                            Subjects: {item.access.subjects.join(', ')}, Standards: {item.access.standards.join(',')}
                          </div>
                        )}
                      </div>
                      <div className="action-buttons">
                        <button onClick={() => handleDelete(idx, false)}>
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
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