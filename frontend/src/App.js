import React, { useState, useEffect } from 'react';
import './App.css';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Task Status and Priority Constants
const TASK_STATUS = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress', 
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

const TASK_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
};

const PRIORITY_COLORS = {
  low: 'bg-gray-100 text-gray-800 border-gray-200',
  medium: 'bg-blue-100 text-blue-800 border-blue-200',
  high: 'bg-orange-100 text-orange-800 border-orange-200',
  urgent: 'bg-red-100 text-red-800 border-red-200'
};

const STATUS_COLORS = {
  todo: 'bg-gray-100 text-gray-800',
  in_progress: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800'
};

// Components
const TaskCard = ({ task, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: task.title,
    description: task.description || '',
    priority: task.priority,
    category: task.category || 'General',
    due_date: task.due_date || ''
  });

  const handleUpdate = async (updates) => {
    try {
      await axios.put(`${API}/tasks/${task.id}`, updates);
      onUpdate();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleStatusChange = (newStatus) => {
    handleUpdate({ status: newStatus });
  };

  const handleSaveEdit = async () => {
    await handleUpdate(editForm);
    setIsEditing(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  };

  const isOverdue = (dueDateString) => {
    if (!dueDateString || task.status === TASK_STATUS.COMPLETED) return false;
    return new Date(dueDateString) < new Date();
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow duration-200">
      {isEditing ? (
        <div className="space-y-3">
          <input
            type="text"
            value={editForm.title}
            onChange={(e) => setEditForm({...editForm, title: e.target.value})}
            className="w-full text-lg font-semibold border-none outline-none focus:ring-2 focus:ring-indigo-500 rounded px-2 py-1"
            placeholder="Task title..."
          />
          <textarea
            value={editForm.description}
            onChange={(e) => setEditForm({...editForm, description: e.target.value})}
            className="w-full text-sm text-gray-600 border border-gray-200 rounded px-2 py-1 resize-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="Add description..."
            rows={2}
          />
          <div className="flex gap-2">
            <select
              value={editForm.priority}
              onChange={(e) => setEditForm({...editForm, priority: e.target.value})}
              className="text-xs px-2 py-1 border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            <input
              type="text"
              value={editForm.category}
              onChange={(e) => setEditForm({...editForm, category: e.target.value})}
              className="text-xs px-2 py-1 border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500"
              placeholder="Category"
            />
            <input
              type="date"
              value={editForm.due_date ? editForm.due_date.split('T')[0] : ''}
              onChange={(e) => setEditForm({...editForm, due_date: e.target.value ? new Date(e.target.value).toISOString() : ''})}
              className="text-xs px-2 py-1 border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSaveEdit}
              className="px-3 py-1 bg-indigo-600 text-white text-xs rounded hover:bg-indigo-700"
            >
              Save
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="px-3 py-1 bg-gray-300 text-gray-700 text-xs rounded hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between mb-2">
            <h3 
              className="text-lg font-semibold text-gray-900 cursor-pointer hover:text-indigo-600"
              onClick={() => setIsEditing(true)}
            >
              {task.title}
            </h3>
            <button
              onClick={() => onDelete(task.id)}
              className="text-gray-400 hover:text-red-600 transition-colors"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          {task.description && (
            <p className="text-sm text-gray-600 mb-3">{task.description}</p>
          )}

          <div className="flex flex-wrap gap-2 mb-3">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${PRIORITY_COLORS[task.priority]}`}>
              {task.priority.toUpperCase()}
            </span>
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[task.status]}`}>
              {task.status.replace('_', ' ').toUpperCase()}
            </span>
            {task.category && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                {task.category}
              </span>
            )}
            {task.due_date && (
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                isOverdue(task.due_date) ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
              }`}>
                Due: {formatDate(task.due_date)}
              </span>
            )}
          </div>

          <div className="flex gap-1">
            <button
              onClick={() => handleStatusChange(TASK_STATUS.TODO)}
              disabled={task.status === TASK_STATUS.TODO}
              className={`px-2 py-1 text-xs rounded ${
                task.status === TASK_STATUS.TODO 
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Todo
            </button>
            <button
              onClick={() => handleStatusChange(TASK_STATUS.IN_PROGRESS)}
              disabled={task.status === TASK_STATUS.IN_PROGRESS}
              className={`px-2 py-1 text-xs rounded ${
                task.status === TASK_STATUS.IN_PROGRESS 
                  ? 'bg-yellow-200 text-yellow-700 cursor-not-allowed' 
                  : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
              }`}
            >
              In Progress
            </button>
            <button
              onClick={() => handleStatusChange(TASK_STATUS.COMPLETED)}
              disabled={task.status === TASK_STATUS.COMPLETED}
              className={`px-2 py-1 text-xs rounded ${
                task.status === TASK_STATUS.COMPLETED 
                  ? 'bg-green-200 text-green-700 cursor-not-allowed' 
                  : 'bg-green-100 text-green-700 hover:bg-green-200'
              }`}
            >
              Complete
            </button>
          </div>
        </>
      )}
    </div>
  );
};

const AddTaskForm = ({ onAdd, categories }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    category: 'General',
    due_date: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    try {
      const taskData = {
        ...form,
        due_date: form.due_date ? new Date(form.due_date).toISOString() : null
      };
      await axios.post(`${API}/tasks`, taskData);
      onAdd();
      setForm({ title: '', description: '', priority: 'medium', category: 'General', due_date: '' });
      setIsOpen(false);
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-indigo-400 hover:text-indigo-600 transition-colors flex items-center justify-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add New Task
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg border-2 border-indigo-200 p-4 space-y-3">
      <input
        type="text"
        value={form.title}
        onChange={(e) => setForm({...form, title: e.target.value})}
        placeholder="Task title..."
        className="w-full text-lg font-semibold border-none outline-none focus:ring-2 focus:ring-indigo-500 rounded px-2 py-1"
        autoFocus
        required
      />
      <textarea
        value={form.description}
        onChange={(e) => setForm({...form, description: e.target.value})}
        placeholder="Add description..."
        className="w-full text-sm border border-gray-200 rounded px-2 py-1 resize-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        rows={2}
      />
      <div className="flex gap-2">
        <select
          value={form.priority}
          onChange={(e) => setForm({...form, priority: e.target.value})}
          className="text-xs px-2 py-1 border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500"
        >
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
          <option value="urgent">Urgent</option>
        </select>
        <input
          type="text"
          value={form.category}
          onChange={(e) => setForm({...form, category: e.target.value})}
          placeholder="Category"
          className="text-xs px-2 py-1 border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="date"
          value={form.due_date}
          onChange={(e) => setForm({...form, due_date: e.target.value})}
          className="text-xs px-2 py-1 border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500"
        />
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className="px-4 py-2 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700"
        >
          Create Task
        </button>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="px-4 py-2 bg-gray-300 text-gray-700 text-sm rounded hover:bg-gray-400"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

const Dashboard = ({ stats }) => {
  if (!stats) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="text-2xl font-bold text-gray-900">{stats.total_tasks}</div>
        <div className="text-sm text-gray-500">Total Tasks</div>
      </div>
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="text-2xl font-bold text-green-600">{stats.completed_tasks}</div>
        <div className="text-sm text-gray-500">Completed</div>
      </div>
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="text-2xl font-bold text-yellow-600">{stats.in_progress_tasks}</div>
        <div className="text-sm text-gray-500">In Progress</div>
      </div>
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="text-2xl font-bold text-gray-600">{stats.todo_tasks}</div>
        <div className="text-sm text-gray-500">Todo</div>
      </div>
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="text-2xl font-bold text-red-600">{stats.overdue_tasks}</div>
        <div className="text-sm text-gray-500">Overdue</div>
      </div>
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="text-2xl font-bold text-indigo-600">{stats.completion_rate}%</div>
        <div className="text-sm text-gray-500">Completion Rate</div>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  // Fetch data
  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API}/tasks`);
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API}/categories`);
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await axios.delete(`${API}/tasks/${taskId}`);
      fetchTasks();
      fetchStats();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const refreshData = () => {
    fetchTasks();
    fetchStats();
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchTasks(), fetchStats(), fetchCategories()]);
      setLoading(false);
    };
    loadData();
  }, []);

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    if (filter === 'overdue') {
      return task.due_date && new Date(task.due_date) < new Date() && task.status !== TASK_STATUS.COMPLETED;
    }
    return task.status === filter;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading your task manager...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Task Manager</h1>
          <p className="text-gray-600">Organize your tasks with a beautiful, Notion-inspired interface</p>
        </div>

        {/* Dashboard Stats */}
        <Dashboard stats={stats} />

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-2 text-sm rounded-md ${
              filter === 'all' 
                ? 'bg-indigo-600 text-white' 
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            All Tasks ({tasks.length})
          </button>
          <button
            onClick={() => setFilter(TASK_STATUS.TODO)}
            className={`px-3 py-2 text-sm rounded-md ${
              filter === TASK_STATUS.TODO 
                ? 'bg-indigo-600 text-white' 
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Todo ({tasks.filter(t => t.status === TASK_STATUS.TODO).length})
          </button>
          <button
            onClick={() => setFilter(TASK_STATUS.IN_PROGRESS)}
            className={`px-3 py-2 text-sm rounded-md ${
              filter === TASK_STATUS.IN_PROGRESS 
                ? 'bg-indigo-600 text-white' 
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            In Progress ({tasks.filter(t => t.status === TASK_STATUS.IN_PROGRESS).length})
          </button>
          <button
            onClick={() => setFilter(TASK_STATUS.COMPLETED)}
            className={`px-3 py-2 text-sm rounded-md ${
              filter === TASK_STATUS.COMPLETED 
                ? 'bg-indigo-600 text-white' 
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Completed ({tasks.filter(t => t.status === TASK_STATUS.COMPLETED).length})
          </button>
          <button
            onClick={() => setFilter('overdue')}
            className={`px-3 py-2 text-sm rounded-md ${
              filter === 'overdue' 
                ? 'bg-indigo-600 text-white' 
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Overdue ({tasks.filter(t => t.due_date && new Date(t.due_date) < new Date() && t.status !== TASK_STATUS.COMPLETED).length})
          </button>
        </div>

        {/* Add Task Form */}
        <div className="mb-6">
          <AddTaskForm onAdd={refreshData} categories={categories} />
        </div>

        {/* Tasks Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTasks.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              {filter === 'all' ? 'No tasks yet. Create your first task above!' : `No ${filter.replace('_', ' ')} tasks found.`}
            </div>
          ) : (
            filteredTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onUpdate={refreshData}
                onDelete={deleteTask}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;