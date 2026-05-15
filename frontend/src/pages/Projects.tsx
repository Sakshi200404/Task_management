import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { FolderKanban, Plus, MoreVertical, Calendar } from 'lucide-react';
import { format } from 'date-fns';

const Projects = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const { data } = await api.get('/projects');
      return data;
    }
  });

  const createProject = useMutation({
    mutationFn: async (newProject: any) => {
      const { data } = await api.post('/projects', newProject);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setIsModalOpen(false);
    }
  });

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-surface-900 tracking-tight">Projects</h1>
          <p className="mt-2 text-surface-500">Manage your team's projects.</p>
        </div>
        {user?.role === 'admin' && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl transition-colors shadow-sm"
          >
            <Plus size={20} />
            <span>New Project</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects?.map((project: any) => (
          <div key={project.id} className="bg-white rounded-2xl shadow-sm border border-surface-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-primary-50 text-primary-600 rounded-xl">
                <FolderKanban size={24} />
              </div>
              <button className="text-surface-400 hover:text-surface-600">
                <MoreVertical size={20} />
              </button>
            </div>
            <h3 className="text-xl font-semibold text-surface-900 mb-2">{project.name}</h3>
            <p className="text-sm text-surface-500 mb-4 line-clamp-2">{project.description}</p>
            <div className="flex items-center justify-between text-sm">
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                project.status === 'active' ? 'bg-green-100 text-green-700' : 
                project.status === 'completed' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
              }`}>
                {project.status}
              </span>
              {project.deadline && (
                <div className="flex items-center text-surface-500">
                  <Calendar size={14} className="mr-1" />
                  <span>{format(new Date(project.deadline), 'MMM d, yyyy')}</span>
                </div>
              )}
            </div>
          </div>
        ))}
        {projects?.length === 0 && (
          <div className="col-span-full py-12 text-center border-2 border-dashed border-surface-200 rounded-2xl">
            <p className="text-surface-500">No projects found.</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <CreateProjectModal 
          onClose={() => setIsModalOpen(false)} 
          onSubmit={(data) => createProject.mutate(data)} 
          isLoading={createProject.isPending}
        />
      )}
    </div>
  );
};

const CreateProjectModal = ({ onClose, onSubmit, isLoading }: any) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ name, description, deadline: deadline ? new Date(deadline).toISOString() : null });
  };

  return (
    <div className="fixed inset-0 bg-surface-900/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
        <h2 className="text-xl font-bold text-surface-900 mb-4">Create Project</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Name</label>
            <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-2 border border-surface-300 rounded-xl focus:ring-primary-500 focus:border-primary-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full px-4 py-2 border border-surface-300 rounded-xl focus:ring-primary-500 focus:border-primary-500" rows={3}></textarea>
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Deadline</label>
            <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full px-4 py-2 border border-surface-300 rounded-xl focus:ring-primary-500 focus:border-primary-500" />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 text-surface-600 hover:bg-surface-100 rounded-xl transition-colors">Cancel</button>
            <button type="submit" disabled={isLoading} className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition-colors disabled:opacity-50">
              {isLoading ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Projects;
