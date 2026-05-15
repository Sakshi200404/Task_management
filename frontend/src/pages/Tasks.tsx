import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { Plus, Clock } from 'lucide-react';
import { format } from 'date-fns';

const Tasks = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      const { data } = await api.get('/tasks');
      return data;
    }
  });

  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const { data } = await api.get('/projects');
      return data;
    }
  });

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const { data } = await api.get('/users');
      return data;
    }
  });

  const createTask = useMutation({
    mutationFn: async (newTask: any) => {
      const { data } = await api.post('/tasks', newTask);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setIsModalOpen(false);
    }
  });

  const updateTaskStatus = useMutation({
    mutationFn: async ({ id, status }: any) => {
      const { data } = await api.put(`/tasks/${id}`, { status });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    }
  });

  if (isLoading) return <div>Loading...</div>;

  const statuses = ['todo', 'in_progress', 'review', 'completed'];

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-surface-900 tracking-tight">Tasks</h1>
          <p className="mt-2 text-surface-500">Manage tasks across all projects.</p>
        </div>
        {user?.role === 'admin' && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl transition-colors shadow-sm"
          >
            <Plus size={20} />
            <span>New Task</span>
          </button>
        )}
      </div>

      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex space-x-6 min-w-max h-full">
          {statuses.map(status => (
            <div key={status} className="w-80 flex flex-col bg-surface-100 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-surface-700 capitalize">{status.replace('_', ' ')}</h3>
                <span className="bg-surface-200 text-surface-600 px-2 py-1 rounded-lg text-xs font-medium">
                  {tasks?.filter((t: any) => t.status === status).length || 0}
                </span>
              </div>
              
              <div className="space-y-3 flex-1 overflow-y-auto pr-2">
                {tasks?.filter((t: any) => t.status === status).map((task: any) => (
                  <div key={task.id} className="bg-white p-4 rounded-xl shadow-sm border border-surface-200 cursor-pointer hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                        task.priority === 'critical' ? 'bg-red-100 text-red-700' :
                        task.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                        task.priority === 'medium' ? 'bg-blue-100 text-blue-700' : 'bg-surface-100 text-surface-700'
                      }`}>
                        {task.priority}
                      </span>
                      <select 
                        value={task.status}
                        onChange={(e) => updateTaskStatus.mutate({ id: task.id, status: e.target.value })}
                        className="text-xs bg-transparent border-none text-surface-500 focus:ring-0 cursor-pointer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {statuses.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                      </select>
                    </div>
                    <h4 className="font-medium text-surface-900 mb-1">{task.title}</h4>
                    <p className="text-xs text-surface-500 line-clamp-2 mb-3">{task.description}</p>
                    
                    <div className="flex items-center justify-between mt-auto">
                      <div className="flex items-center text-xs text-surface-500">
                        <Clock size={12} className="mr-1" />
                        {task.due_date ? format(new Date(task.due_date), 'MMM d') : 'No due date'}
                      </div>
                      {task.assignee && (
                        <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-[10px] font-bold border border-white" title={task.assignee.full_name}>
                          {task.assignee.full_name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {isModalOpen && (
        <CreateTaskModal 
          onClose={() => setIsModalOpen(false)} 
          onSubmit={(data) => createTask.mutate(data)}
          projects={projects || []}
          users={users || []}
          isLoading={createTask.isPending}
        />
      )}
    </div>
  );
};

const CreateTaskModal = ({ onClose, onSubmit, projects, users, isLoading }: any) => {
  const [formData, setFormData] = useState({
    title: '', description: '', status: 'todo', priority: 'medium', due_date: '', project_id: '', assignee_id: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      due_date: formData.due_date ? new Date(formData.due_date).toISOString() : null,
      project_id: parseInt(formData.project_id),
      assignee_id: formData.assignee_id ? parseInt(formData.assignee_id) : null
    });
  };

  return (
    <div className="fixed inset-0 bg-surface-900/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold text-surface-900 mb-4">Create Task</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Title</label>
            <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-4 py-2 border border-surface-300 rounded-xl" />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Description</label>
            <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-4 py-2 border border-surface-300 rounded-xl" rows={3}></textarea>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">Project</label>
              <select required value={formData.project_id} onChange={e => setFormData({...formData, project_id: e.target.value})} className="w-full px-4 py-2 border border-surface-300 rounded-xl">
                <option value="">Select Project</option>
                {projects.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">Assignee</label>
              <select value={formData.assignee_id} onChange={e => setFormData({...formData, assignee_id: e.target.value})} className="w-full px-4 py-2 border border-surface-300 rounded-xl">
                <option value="">Unassigned</option>
                {users.map((u: any) => <option key={u.id} value={u.id}>{u.full_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">Priority</label>
              <select value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})} className="w-full px-4 py-2 border border-surface-300 rounded-xl">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">Due Date</label>
              <input type="date" value={formData.due_date} onChange={e => setFormData({...formData, due_date: e.target.value})} className="w-full px-4 py-2 border border-surface-300 rounded-xl" />
            </div>
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 text-surface-600 hover:bg-surface-100 rounded-xl">Cancel</button>
            <button type="submit" disabled={isLoading} className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl disabled:opacity-50">
              {isLoading ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Tasks;
