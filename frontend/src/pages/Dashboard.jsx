import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Dashboard() {
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [searchInstructor, setSearchInstructor] = useState('');
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingEnrollments, setLoadingEnrollments] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState({ text: '', type: '' });
  const { user, logout, apiClient } = useAuth();
  const navigate = useNavigate();

  const fetchCourses = useCallback(async (instructorQuery = '') => {
    setLoadingCourses(true);
    setError('');
    try {
      let url = '/api/courses';
      if (instructorQuery.trim()) {
        url += `?instructor=${encodeURIComponent(instructorQuery)}`;
      }
      const response = await apiClient.get(url);
      setCourses(response.data);
    } catch (err) {
      console.error(err);
      setError('Could not fetch available courses.');
    } finally {
      setLoadingCourses(false);
    }
  }, [apiClient]);

  const fetchEnrollments = useCallback(async () => {
    setLoadingEnrollments(true);
    try {
      const response = await apiClient.get('/api/enrollments');
      setEnrollments(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingEnrollments(false);
    }
  }, [apiClient]);

  useEffect(() => {
    fetchCourses();
    fetchEnrollments();
  }, [fetchCourses, fetchEnrollments]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCourses(searchInstructor);
  };

  const handleResetSearch = () => {
    setSearchInstructor('');
    fetchCourses('');
  };

  const handleEnroll = async (courseId) => {
    setActionMessage({ text: '', type: '' });
    try {
      await apiClient.post(`/api/courses/${courseId}/enroll`);
      setActionMessage({ text: 'Enrolled in course successfully!', type: 'success' });
      fetchEnrollments(); // refresh enrollments
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.error) {
        setActionMessage({ text: err.response.data.error, type: 'danger' });
      } else {
        setActionMessage({ text: 'Failed to enroll in course. Please try again.', type: 'danger' });
      }
    }
  };

  const handleUnenroll = async (courseId, courseTitle) => {
    if (!window.confirm(`Are you sure you want to drop the course "${courseTitle}"?`)) {
      return;
    }
    setActionMessage({ text: '', type: '' });
    try {
      await apiClient.delete(`/api/courses/${courseId}/unenroll`);
      setActionMessage({ text: `Successfully dropped "${courseTitle}".`, type: 'success' });
      fetchEnrollments();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.error) {
        setActionMessage({ text: err.response.data.error, type: 'danger' });
      } else {
        setActionMessage({ text: 'Failed to drop course. Please try again.', type: 'danger' });
      }
    }
  };

  const isEnrolled = (courseId) => {
    return enrollments.some(e => e.course.id === courseId);
  };

  return (
    <div className="app-container">
      <header className="navbar">
        <div className="nav-brand" onClick={() => navigate('/dashboard')}>
          SETTribe Study
        </div>
        <div className="nav-links">
          <span className="nav-user">Hello, {user?.name} (Student)</span>
          <button className="btn btn-secondary" onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="dashboard-container">
        <div className="dashboard-header">
          <div className="dashboard-title">
            <h1>Student Dashboard</h1>
            <p>Enroll in courses and level up your skills today.</p>
          </div>
        </div>

        {actionMessage.text && (
          <div className={`alert alert-${actionMessage.type}`}>
            {actionMessage.text}
          </div>
        )}

        {/* My Enrolled Courses Section */}
        <section style={{ marginBottom: '4rem' }}>
          <h2 className="section-title">
            <span>My Enrolled Courses</span>
            <span className="badge badge-info">{enrollments.length}</span>
          </h2>

          {loadingEnrollments ? (
            <div className="loading-wrapper">
              <div className="spinner"></div>
              <p className="spinner-text">Loading enrollments...</p>
            </div>
          ) : enrollments.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">Not enrolled in any courses</p>
              <p className="empty-desc">Find a course from the list below and click Enroll to start learning!</p>
            </div>
          ) : (
            <div className="grid">
              {enrollments.map((enrollment) => (
                <div key={enrollment.id} className="card">
                  <div>
                    <div className="card-title">{enrollment.course.title}</div>
                    <div className="card-desc">{enrollment.course.description}</div>
                  </div>
                  <div>
                    <div className="card-meta">
                      <span className="meta-item">👤 {enrollment.course.instructor}</span>
                      <span className="meta-item">⏱️ {enrollment.course.duration}</span>
                    </div>
                    <div className="card-actions">
                      <button 
                        className="btn btn-secondary" 
                        style={{ flex: 1 }}
                        onClick={() => navigate(`/courses/${enrollment.course.id}`)}
                      >
                        Details
                      </button>
                      <button 
                        className="btn btn-danger" 
                        style={{ flex: 1 }}
                        onClick={() => handleUnenroll(enrollment.course.id, enrollment.course.title)}
                      >
                        Drop Course
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Available Courses Section */}
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <h2 className="section-title" style={{ marginBottom: 0 }}>Available Courses</h2>
            
            {/* Search bar */}
            <form onSubmit={handleSearch} className="filter-bar" style={{ marginBottom: 0 }}>
              <input
                type="text"
                className="form-input filter-input"
                placeholder="Search by instructor..."
                value={searchInstructor}
                onChange={(e) => setSearchInstructor(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">Search</button>
              {searchInstructor && (
                <button type="button" className="btn btn-secondary" onClick={handleResetSearch}>Reset</button>
              )}
            </form>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          {loadingCourses ? (
            <div className="loading-wrapper">
              <div className="spinner"></div>
              <p className="spinner-text">Loading courses...</p>
            </div>
          ) : courses.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">No courses found</p>
              <p className="empty-desc">Check back later or search for a different instructor.</p>
            </div>
          ) : (
            <div className="grid">
              {courses.map((course) => {
                const enrolled = isEnrolled(course.id);
                return (
                  <div key={course.id} className="card">
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div className="card-title">{course.title}</div>
                        {enrolled && <span className="badge badge-success">Enrolled</span>}
                      </div>
                      <div className="card-desc">{course.description}</div>
                    </div>
                    <div>
                      <div className="card-meta">
                        <span className="meta-item">👤 {course.instructor}</span>
                        <span className="meta-item">⏱️ {course.duration}</span>
                      </div>
                      <div className="card-actions">
                        <button 
                          className="btn btn-secondary" 
                          onClick={() => navigate(`/courses/${course.id}`)}
                          style={{ flex: 1 }}
                        >
                          Details
                        </button>
                        <button 
                          className="btn btn-primary"
                          disabled={enrolled}
                          onClick={() => handleEnroll(course.id)}
                          style={{ flex: 1.5 }}
                        >
                          {enrolled ? 'Enrolled' : 'Enroll Now'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
