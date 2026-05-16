import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { BarChart3, CheckCircle2, Clock, FolderKanban } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuthStore();
  
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const { data } = await api.get('/analytics/dashboard');
      return data;
    }
  });

  if (isLoading) {
    return <div className="animate-pulse space-y-6">
      <div className="h-8 bg-surface-200 rounded w-1/4"></div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[1,2,3,4].map(i => <div key={i} className="h-32 bg-surface-200 rounded-2xl"></div>)}
      </div>
    </div>;
  }

  const isAdmin = user?.role === 'admin';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-surface-900 tracking-tight">Welcome, {user?.full_name}</h1>
        <p className="mt-2 text-surface-500">Here's an overview of your team's progress.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isAdmin ? (
          <>
            <StatCard title="Total Projects" value={stats?.total_projects || 0} icon={FolderKanban} color="text-blue-600" bgColor="bg-blue-100" />
            <StatCard title="Total Tasks" value={stats?.total_tasks || 0} icon={BarChart3} color="text-purple-600" bgColor="bg-purple-100" />
          </>
        ) : (
          <StatCard title="Assigned Tasks" value={stats?.assigned_tasks || 0} icon={FolderKanban} color="text-blue-600" bgColor="bg-blue-100" />
        )}
        <StatCard title="Completed" value={stats?.completed_tasks || 0} icon={CheckCircle2} color="text-green-600" bgColor="bg-green-100" />
        <StatCard title="Pending" value={stats?.pending_tasks || 0} icon={Clock} color="text-orange-600" bgColor="bg-orange-100" />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-surface-200 p-6">
        <h2 className="text-lg font-semibold text-surface-900 mb-4">Recent Activity</h2>
        <div className="text-surface-500 text-sm">
          No recent activity to show. Connect this to the activity log API.
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color, bgColor }: any) => (
  <div className="bg-white rounded-2xl shadow-sm border border-surface-200 p-6 flex items-center space-x-4">
    <div className={`p-4 rounded-xl ${bgColor} ${color}`}>
      <Icon size={24} />
    </div>
    <div>
      <p className="text-sm font-medium text-surface-500">{title}</p>
      <p className="text-2xl font-bold text-surface-900">{value}</p>
    </div>
  </div>
);

export default Dashboard;
