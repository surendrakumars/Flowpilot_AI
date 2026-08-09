import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { FolderKanban, CheckSquare, ListTodo, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const res = await api.get('/projects/dashboard-stats');
      return res.data;
    }
  });

  if (isLoading) return <div className="flex h-64 items-center justify-center">Loading dashboard...</div>;

  const stats = [
    { title: 'Total Projects', value: data?.totalProjects || 0, icon: FolderKanban, color: 'text-blue-600' },
    { title: 'Total Tasks', value: data?.totalTasks || 0, icon: ListTodo, color: 'text-indigo-600' },
    { title: 'Completed Tasks', value: data?.completedTasks || 0, icon: CheckSquare, color: 'text-green-600' },
    { title: 'Completion Rate', value: `${data?.progress || 0}%`, icon: Activity, color: 'text-purple-600' },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i}>
              <CardContent className="p-6 flex items-center space-x-4">
                <div className={`p-3 rounded-full bg-gray-100 ${stat.color}`}>
                  <Icon size={24} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                  <h3 className="text-2xl font-bold">{stat.value}</h3>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-8">
        <h3 className="text-xl font-semibold mb-4">Recent Projects</h3>
        {data?.recentProjects?.length === 0 ? (
          <p className="text-gray-500">No projects yet. <Link to="/projects" className="text-blue-600 hover:underline">Create one</Link>.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.recentProjects?.map((project: any) => (
              <Link key={project.id} to={`/projects/${project.id}`}>
                <Card className="hover:shadow-md transition-shadow h-full cursor-pointer">
                  <CardHeader>
                    <CardTitle>{project.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-500 line-clamp-2 mb-4">{project.description || 'No description'}</p>
                    <div className="flex items-center text-sm text-gray-400">
                      <ListTodo size={16} className="mr-2" />
                      {project._count?.tasks || 0} tasks
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
