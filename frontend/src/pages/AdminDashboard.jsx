import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function AdminDashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState({ text: '', type: '' });
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('ADD'); // 'ADD' or 'EDIT'
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  
  // Form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [instructor, setInstructor] = useState('');
  const [duration, setDuration] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { user, logout, apiClient } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await apiClient.get('/api/courses');
      setCourses(response.data);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve courses. Please check API connection.');
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  const openAddModal = () => {
    setModalMode('ADD');
    setSelectedCourseId(null);
    setTitle('');
    setDescription('');
    setInstructor('');
    setDuration('');
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = useCallback((course) => {
    setModalMode('EDIT');
    setSelectedCourseId(course.id);
    setTitle(course.title);
    setDescription(course.description);
    setInstructor(course.instructor);
    setDuration(course.duration);
    setFormError('');
    setShowModal(true);
  }, []);

  const openEditModalById = useCallback(async (id) => {
    try {
      const response = await apiClient.get(`/api/courses/${id}`);
      openEditModal(response.data);
    } catch (err) {
      console.error(err);
    }
  }, [apiClient, openEditModal]);

  useEffect(() => {
    fetchCourses();
    
    // Check if redirecting from CourseDetail to edit
    if (location.state?.editCourseId) {
      const editId = location.state.editCourseId;
      openEditModalById(editId);
    }
  }, [location.state, fetchCourses, openEditModalById]);

  const handleDelete = async (id, courseTitle) => {
    if (!window.confirm(`Are you sure you want to delete the course "${courseTitle}"?`)) {
      return;
    }
    
    setActionMessage({ text: '', type: '' });
    try {
      await apiClient.delete(`/api/admin/courses/${id}`);
      setActionMessage({ text: `Course "${courseTitle}" was successfully deleted.`, type: 'success' });
      fetchCourses();
    } catch (err) {
      console.error(err);
      setActionMessage({ text: 'Failed to delete the course. Please try again.', type: 'danger' });
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    
    if (!title.trim() || !description.trim() || !instructor.trim() || !duration.trim()) {
      setFormError('All fields are required.');
      return;
    }

    setSubmitting(true);
    try {
      const courseData = { title, description, instructor, duration };
      
      if (modalMode === 'ADD') {
        await apiClient.post('/api/admin/courses', courseData);
        setActionMessage({ text: 'New course created successfully!', type: 'success' });
      } else {
        await apiClient.put(`/api/admin/courses/${selectedCourseId}`, courseData);
        setActionMessage({ text: 'Course updated successfully!', type: 'success' });
      }
      
      setShowModal(false);
      fetchCourses();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.error) {
        setFormError(err.response.data.error);
      } else {
        setFormError('An error occurred during submission. Please check your data.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-container">
      <header className="navbar">
        <div className="nav-brand" onClick={() => navigate('/admin')}>
          SETTribe Admin
        </div>
        <div className="nav-links">
          <span className="nav-user">Hello, {user?.name} (Administrator)</span>
          <button className="btn btn-secondary" onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="dashboard-container">
        <div className="dashboard-header">
          <div className="dashboard-title">
            <h1>Admin Course Control Panel</h1>
            <p>Create, update, and manage the course curriculum catalog.</p>
          </div>
          <button className="btn btn-primary" onClick={openAddModal}>
            + Add New Course
          </button>
        </div>

        {actionMessage.text && (
          <div className={`alert alert-${actionMessage.type}`}>
            {actionMessage.text}
          </div>
        )}

        {error && <div className="alert alert-danger">{error}</div>}

        {loading ? (
          <div className="loading-wrapper">
            <div className="spinner"></div>
            <p className="spinner-text">Loading catalog...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">Catalog is empty</p>
            <p className="empty-desc">Get started by clicking the "Add New Course" button above.</p>
          </div>
        ) : (
          <div className="grid">
            {courses.map((course) => (
              <div key={course.id} className="card">
                <div>
                  <div className="card-title">{course.title}</div>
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
                      onClick={() => openEditModal(course)}
                      style={{ flex: 1 }}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => handleDelete(course.id, course.title)}
                      style={{ flex: 1 }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add / Edit Course Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">
                {modalMode === 'ADD' ? 'Add New Course' : 'Edit Course Details'}
              </h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>

            {formError && (
              <div className="alert alert-danger" style={{ padding: '0.75rem', fontSize: '0.85rem' }}>
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="title">Course Title</label>
                <input
                  type="text"
                  id="title"
                  className="form-input"
                  placeholder="e.g. Introduction to Java Web Development"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="instructor">Instructor Name</label>
                <input
                  type="text"
                  id="instructor"
                  className="form-input"
                  placeholder="e.g. Dr. Jane Smith"
                  value={instructor}
                  onChange={(e) => setInstructor(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="duration">Duration / Term</label>
                <input
                  type="text"
                  id="duration"
                  className="form-input"
                  placeholder="e.g. 6 weeks, 40 hours"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="description">Description</label>
                <textarea
                  id="description"
                  className="form-input"
                  rows="4"
                  placeholder="Provide a comprehensive summary of the course syllabus..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ resize: 'vertical', fontFamily: 'inherit' }}
                  required
                ></textarea>
              </div>

              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : 'Save Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
