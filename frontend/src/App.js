import React, { useState, useEffect } from 'react';
import './App.css';
import { useAuth } from './context/AuthContext';
import Header from './components/Header';
import TaskItem from './components/TaskItem';
import FloatingActionButton from './components/FloatingActionButton';
import Login from './components/Login';
import Register from './components/Register';
import TaskModal from './components/TaskModal';
import AdminPanel from './components/AdminPanel';
import taskService from './services/taskService';

function App() {
  const { isAuthenticated, user, loading: authLoading } = useAuth();
  const [showLogin, setShowLogin] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'active', 'completed'

  useEffect(() => {
    if (isAuthenticated) {
      loadTasks();
    }
  }, [isAuthenticated, searchQuery, statusFilter]);

  const loadTasks = async () => {
    setLoading(true);
    setError('');
    try {
      const filters = {};
      if (searchQuery.trim()) filters.search = searchQuery;
      if (statusFilter !== 'all') filters.status = statusFilter;
      
      const data = await taskService.getAllTasks(filters);
      setTasks(data.tasks || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (title, description) => {
    await taskService.createTask(title, description);
    await loadTasks();
  };

  const handleUpdateTask = async (title, description) => {
    if (editingTask) {
      await taskService.updateTask(editingTask.taskId, title, description);
      await loadTasks();
      setEditingTask(null);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await taskService.deleteTask(taskId);
      await loadTasks();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete task');
    }
  };

  const handleToggleStatus = async (taskId) => {
    try {
      await taskService.toggleTaskStatus(taskId);
      await loadTasks();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update task status');
    }
  };

  const handleEditClick = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleAddTask = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  if (authLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return showLogin ? (
      <Login onSwitchToRegister={() => setShowLogin(false)} />
    ) : (
      <Register onSwitchToLogin={() => setShowLogin(true)} />
    );
  }

  if (showAdminPanel && user?.role === 'admin') {
    return <AdminPanel onBackToTasks={() => setShowAdminPanel(false)} />;
  }

  const completedTasks = tasks.filter(task => task.isCompleted);

  return (
    <div className="App">
      <Header />

      <div className="stats-section">
        <div className="stat-card">
          <h3>All Tasks</h3>
          <p className="stat-number">{tasks.length}</p>
        </div>
        <div className="stat-card completed">
          <h3>Completed</h3>
          <p className="stat-number">{completedTasks.length}</p>
        </div>
      </div>

      {user?.role === 'admin' && (
        <div className="admin-access-banner">
          <div className="admin-banner-content">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            <span>You have admin access</span>
          </div>
          <button onClick={() => setShowAdminPanel(true)} className="admin-panel-btn">
            Open Admin Panel
          </button>
        </div>
      )}

      <div className="tasks-section">
        <div className="tasks-header">
          <h2 className="section-title">All Tasks</h2>
          
          <div className="filters-container">
            <div className="search-box">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="M21 21l-4.35-4.35"></path>
              </svg>
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
            
            <div className="status-filters">
              <button
                className={`filter-btn ${statusFilter === 'all' ? 'active' : ''}`}
                onClick={() => setStatusFilter('all')}
              >
                All
              </button>
              <button
                className={`filter-btn ${statusFilter === 'active' ? 'active' : ''}`}
                onClick={() => setStatusFilter('active')}
              >
                Active
              </button>
              <button
                className={`filter-btn ${statusFilter === 'completed' ? 'active' : ''}`}
                onClick={() => setStatusFilter('completed')}
              >
                Completed
              </button>
            </div>
          </div>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2">
              <path d="M9 11l3 3L22 4"></path>
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"></path>
            </svg>
            <h3>No tasks yet</h3>
            <p>Click the + button to create your first task</p>
          </div>
        ) : (
          <div className="tasks-list">
            {tasks.map((task) => (
              <TaskItem
                key={task.taskId}
                task={task}
                onEdit={handleEditClick}
                onDelete={handleDeleteTask}
                onToggleStatus={handleToggleStatus}
              />
            ))}
          </div>
        )}
      </div>

      <FloatingActionButton onClick={handleAddTask} />
      
      <TaskModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
        task={editingTask}
      />
    </div>
  );
}

export default App;
