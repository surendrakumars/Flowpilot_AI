import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Plus, Sparkles, Trash2, GripVertical } from 'lucide-react';

const COLUMNS = [
  { id: 'TODO', title: 'To Do' },
  { id: 'IN_PROGRESS', title: 'In Progress' },
  { id: 'COMPLETED', title: 'Completed' },
];

export function Board() {
  const { id: projectId } = useParams();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [aiSource, setAiSource] = useState<string | null>(null);

  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: async () => (await api.get(`/projects/${projectId}`)).data,
  });

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks', projectId, search],
    queryFn: async () => {
      const res = await api.get(`/tasks?projectId=${projectId}&search=${search}`);
      return res.data;
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (title: string) => api.post('/tasks', { title, projectId, status: 'TODO' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      setNewTaskTitle('');
      toast.success('Task created');
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => api.put(`/tasks/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks', projectId] }),
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (taskId: string) => api.delete(`/tasks/${taskId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      toast.success('Task deleted');
    },
  });

  const generateTasksMutation = useMutation({
    mutationFn: async (description: string) => api.post('/ai/generate-tasks', { description }),
    onSuccess: async (res) => {
      setAiSource(res.data.source);
      for (const t of res.data.tasks) {
        await api.post('/tasks', { ...t, projectId });
      }
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      setIsAiModalOpen(false);
      setAiPrompt('');
      toast.success(`Generated ${res.data.tasks.length} tasks successfully!`);
    },
    onError: () => {
      toast.error('Failed to generate tasks. Make sure AI service is reachable.');
    }
  });

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = (e: React.DragEvent, status: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      updateTaskMutation.mutate({ id: taskId, status });
    }
  };

  if (projectLoading || isLoading) return (
    <div className="p-6 h-full flex flex-col space-y-4">
      <div className="h-8 w-48 bg-gray-200 animate-pulse rounded mb-4"></div>
      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-gray-100 rounded-lg p-4 flex flex-col space-y-3">
            <div className="h-6 w-24 bg-gray-200 animate-pulse rounded"></div>
            <div className="h-20 w-full bg-white shadow-sm animate-pulse rounded"></div>
            <div className="h-20 w-full bg-white shadow-sm animate-pulse rounded"></div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{project?.title}</h2>
          <p className="text-gray-500">{project?.description}</p>
        </div>
        <div className="flex space-x-4 items-center">
          <Input 
            placeholder="Search tasks..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
            className="w-64"
          />
          <Button onClick={() => setIsAiModalOpen(true)} className="bg-purple-600 hover:bg-purple-700 text-white">
            <Sparkles size={16} className="mr-2" />
            AI Generate Tasks
          </Button>
        </div>
      </div>

      {isAiModalOpen && (
        <Card className="border-purple-200 shadow-md">
          <CardHeader>
            <CardTitle className="text-purple-700 flex items-center">
              <Sparkles size={20} className="mr-2" /> Generate Tasks with AI
            </CardTitle>
          </CardHeader>
          <CardContent>
            <textarea 
              className="w-full h-32 p-3 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              placeholder="Describe what needs to be built..."
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
            />
            <div className="flex justify-end space-x-2 mt-4">
              <Button variant="ghost" onClick={() => setIsAiModalOpen(false)}>Cancel</Button>
              <Button 
                className="bg-purple-600 hover:bg-purple-700 text-white"
                onClick={() => generateTasksMutation.mutate(aiPrompt)}
                disabled={generateTasksMutation.isPending || !aiPrompt}
              >
                {generateTasksMutation.isPending ? 'Generating...' : 'Generate & Add Tasks'}
              </Button>
            </div>
            {aiSource && (
              <div className="mt-4 pt-4 border-t flex items-center justify-between">
                <span className="text-xs text-gray-500">Last generation source:</span>
                <span className={`text-xs px-2 py-1 rounded-full ${aiSource === 'huggingface' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>
                  {aiSource === 'huggingface' ? 'Hugging Face API' : 'Offline Fallback'}
                </span>
              </div>
            )}
            {generateTasksMutation.isError && (
              <p className="text-red-500 text-sm mt-2">Failed to generate tasks. Please try again later.</p>
            )}
          </CardContent>
        </Card>
      )}

      <div className="flex-1 flex gap-6 overflow-x-auto pb-4">
        {COLUMNS.map((col) => (
          <div 
            key={col.id} 
            className="flex flex-col bg-gray-100 rounded-lg min-w-[320px] max-w-[320px] h-full overflow-hidden"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, col.id)}
          >
            <div className="p-4 bg-gray-200/50 border-b border-gray-200 font-semibold flex justify-between items-center">
              <span>{col.title}</span>
              <span className="text-xs bg-gray-300 text-gray-700 px-2 py-1 rounded-full">
                {tasks?.filter((t: any) => t.status === col.id).length || 0}
              </span>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {tasks?.filter((t: any) => t.status === col.id).length === 0 && (
                <div className="text-center py-10 text-sm text-gray-400 italic">No tasks yet</div>
              )}
              {tasks?.filter((t: any) => t.status === col.id).map((task: any) => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task.id)}
                  className="bg-white p-4 rounded shadow-sm border border-gray-200 cursor-grab active:cursor-grabbing hover:border-blue-400 group relative transition-all duration-200"
                >
                  <div className="flex items-start">
                    <GripVertical size={16} className="text-gray-400 mr-2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm pr-6">{task.title}</h4>
                      </div>
                      {task.description && (
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{task.description}</p>
                      )}
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      if(confirm('Delete task?')) deleteTaskMutation.mutate(task.id);
                    }}
                    className="absolute top-3 right-3 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              
              {col.id === 'TODO' && (
                <div className="mt-4">
                  <Input 
                    placeholder="+ Add new task" 
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newTaskTitle) {
                        createTaskMutation.mutate(newTaskTitle);
                      }
                    }}
                    className="bg-transparent border-dashed border-gray-300 hover:bg-gray-50/50 hover:border-blue-300"
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
