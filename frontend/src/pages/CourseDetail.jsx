import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout, apiClient } = useAuth();
  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState({ text: '', type: '' });

  const fetchCourseDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch course data
      const courseResponse = await apiClient.get(`/api/courses/${id}`);
      setCourse(courseResponse.data);

      // Check if student is enrolled (if logged in as STUDENT)
      if (user && user.role === 'STUDENT') {
        const enrollmentsResponse = await apiClient.get('/api/enrollments');
        const isEnrolled = enrollmentsResponse.data.some(
          (enrollment) => enrollment.course.id === parseInt(id, 10)
        );
        setEnrolled(isEnrolled);
      }
    } catch (err) {
      console.error(err);
      setError('Could not load course details. It may not exist.');
    } finally {
      setLoading(false);
    }
  }, [id, user, apiClient]);

  useEffect(() => {
    fetchCourseDetails();
  }, [fetchCourseDetails]);

  const handleEnroll = async () => {
    setActionMessage({ text: '', type: '' });
    try {
      await apiClient.post(`/api/courses/${id}/enroll`);
      setActionMessage({ text: 'Successfully enrolled in this course!', type: 'success' });
      setEnrolled(true);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.error) {
        setActionMessage({ text: err.response.data.error, type: 'danger' });
      } else {
        setActionMessage({ text: 'Failed to enroll. Please try again.', type: 'danger' });
      }
    }
  };

  const handleUnenroll = async () => {
    if (!window.confirm(`Are you sure you want to drop the course "${course?.title}"?`)) {
      return;
    }
    setActionMessage({ text: '', type: '' });
    try {
      await apiClient.delete(`/api/courses/${id}/unenroll`);
      setActionMessage({ text: `Successfully dropped "${course?.title}".`, type: 'success' });
      setEnrolled(false);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.error) {
        setActionMessage({ text: err.response.data.error, type: 'danger' });
      } else {
        setActionMessage({ text: 'Failed to drop course. Please try again.', type: 'danger' });
      }
    }
  };

  if (loading) {
    return (
      <div className="app-container">
        <header className="navbar">
          <div className="nav-brand" onClick={() => navigate(user?.role === 'ADMIN' ? '/admin' : '/dashboard')}>
            SETTribe Study
          </div>
          <div className="nav-links">
            <button className="btn btn-secondary" onClick={logout}>Logout</button>
          </div>
        </header>
        <div className="loading-wrapper" style={{ minHeight: '60vh' }}>
          <div className="spinner"></div>
          <p className="spinner-text">Loading course details...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="app-container">
        <header className="navbar">
          <div className="nav-brand" onClick={() => navigate(user?.role === 'ADMIN' ? '/admin' : '/dashboard')}>
            SETTribe Study
          </div>
          <div className="nav-links">
            <button className="btn btn-secondary" onClick={logout}>Logout</button>
          </div>
        </header>
        <div className="dashboard-container" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <div className="alert alert-danger" style={{ maxWidth: '500px', margin: '0 auto' }}>
            {error || 'Course not found'}
          </div>
          <button 
            className="btn btn-primary" 
            style={{ marginTop: '1.5rem' }} 
            onClick={() => navigate(user?.role === 'ADMIN' ? '/admin' : '/dashboard')}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="navbar">
        <div className="nav-brand" onClick={() => navigate(user?.role === 'ADMIN' ? '/admin' : '/dashboard')}>
          SETTribe Study
        </div>
        <div className="nav-links">
          <span className="nav-user">Hello, {user?.name} ({user?.role})</span>
          <button className="btn btn-secondary" onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="dashboard-container">
        <button 
          className="btn btn-secondary" 
          onClick={() => navigate(user?.role === 'ADMIN' ? '/admin' : '/dashboard')}
          style={{ marginBottom: '1.5rem' }}
        >
          ← Back to Dashboard
        </button>

        {actionMessage.text && (
          <div className={`alert alert-${actionMessage.type}`}>
            {actionMessage.text}
          </div>
        )}

        <div className="detail-container">
          <div className="detail-header">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <h1 className="detail-title">{course.title}</h1>
              {enrolled && <span className="badge badge-success">Enrolled</span>}
            </div>
            
            <div className="detail-meta">
              <span className="meta-item">👤 <strong>Instructor:</strong> {course.instructor}</span>
              <span className="meta-item">⏱️ <strong>Duration:</strong> {course.duration}</span>
              <span className="meta-item">📅 <strong>Created:</strong> {new Date(course.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="detail-body">
            <h3 style={{ marginBottom: '0.75rem', fontWeight: 600 }}>About this Course</h3>
            <p style={{ whiteSpace: 'pre-line' }}>{course.description}</p>
          </div>

          {user?.role === 'STUDENT' && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
              {enrolled ? (
                <button 
                  className="btn btn-danger" 
                  style={{ padding: '0.85rem 2rem' }}
                  onClick={handleUnenroll}
                >
                  Drop Course
                </button>
              ) : (
                <button 
                  className="btn btn-primary" 
                  style={{ padding: '0.85rem 2rem' }}
                  onClick={handleEnroll}
                >
                  Enroll in this Course
                </button>
              )}
            </div>
          )}

          {user?.role === 'ADMIN' && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
              <button 
                className="btn btn-secondary" 
                onClick={() => navigate('/admin', { state: { editCourseId: course.id } })}
              >
                Manage / Edit in Admin Panel
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
