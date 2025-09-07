'use client';

import { useState } from 'react';
import { 
  Plus, MoreVertical, Phone, Mail, Calendar, DollarSign,
  Users, Target, TrendingUp, CheckCircle, Clock, AlertCircle
} from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { KanbanColumn } from '@/components/ui/kanban-column';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion, Reorder } from 'framer-motion';

interface Deal {
  id: string;
  title: string;
  contact: string;
  value: number;
  stage: string;
  pipeline: string;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  assignedTo?: string;
  source: string;
  notes?: string;
  lastActivity?: string;
  nextAction?: string;
}

interface Task {
  id: string;
  type: 'call' | 'email' | 'meeting' | 'followup';
  title: string;
  description: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed';
  relatedDeal?: string;
  relatedContact?: string;
}

const mockDeals: Deal[] = [
  {
    id: '1',
    title: 'Курс А0-А1 для команды',
    contact: 'Айнур Абдуллаева',
    value: 45990,
    stage: 'Новый',
    pipeline: 'Trial',
    priority: 'high',
    dueDate: '2025-08-30',
    assignedTo: 'Алия',
    source: 'Google Ads',
    notes: 'Интересуется курсом для 5 сотрудников',
    lastActivity: '2 часа назад',
    nextAction: 'Перезвонить для уточнения деталей'
  },
  {
    id: '2',
    title: 'Индивидуальное обучение',
    contact: 'Дамир Кенжебаев',
    value: 990,
    stage: 'Оплачен_990',
    pipeline: 'Trial',
    priority: 'medium',
    dueDate: '2025-08-28',
    assignedTo: 'Дамир',
    source: 'Instagram',
    lastActivity: '1 день назад',
    nextAction: 'Подтвердить время пробника'
  },
  {
    id: '3',
    title: 'Бизнес-русский',
    contact: 'Алиса Нурланова',
    value: 29990,
    stage: 'Оффер_озвучен',
    pipeline: 'Course',
    priority: 'high',
    dueDate: '2025-09-05',
    assignedTo: 'Алиса',
    source: 'Facebook',
    lastActivity: '30 минут назад',
    nextAction: 'Отправить коммерческое предложение'
  },
  {
    id: '4',
    title: 'Подготовка к экзамену',
    contact: 'Максим Петров',
    value: 39990,
    stage: 'Закрыто_успешно',
    pipeline: 'Course',
    priority: 'low',
    assignedTo: 'Максим',
    source: 'Referral',
    lastActivity: '3 дня назад',
    nextAction: 'Завершено'
  }
];

const mockTasks: Task[] = [
  {
    id: '1',
    type: 'call',
    title: 'Перезвонить Айнур Абдуллаева',
    description: 'Уточнить детали по курсу А0-А1 для команды',
    dueDate: 'Сегодня 18:00',
    priority: 'high',
    status: 'pending',
    relatedDeal: '1',
    relatedContact: 'Айнур Абдуллаева'
  },
  {
    id: '2',
    type: 'email',
    title: 'Отправить КП Алисе Нурлановой',
    description: 'Коммерческое предложение по курсу "Бизнес-русский"',
    dueDate: 'Завтра 12:00',
    priority: 'high',
    status: 'pending',
    relatedDeal: '3',
    relatedContact: 'Алиса Нурланова'
  },
  {
    id: '3',
    type: 'meeting',
    title: 'Подтвердить время пробника',
    description: 'Согласовать время пробного урока с Дамиром',
    dueDate: 'Сегодня 16:00',
    priority: 'medium',
    status: 'in_progress',
    relatedDeal: '2',
    relatedContact: 'Дамир Кенжебаев'
  },
  {
    id: '4',
    type: 'followup',
    title: 'Последующее наблюдение',
    description: 'Проверить прогресс Максима Петрова',
    dueDate: 'Через неделю',
    priority: 'low',
    status: 'pending',
    relatedDeal: '4',
    relatedContact: 'Максим Петров'
  }
];

const pipelines = {
  Trial: {
    name: 'Пробный урок',
    stages: ['Новый', 'Оплачен_990', 'Пробник_пройден', 'Оффер_озвучен', 'Закрыто_успешно', 'Закрыто_неуспешно'],
    color: 'success'
  },
  Course: {
    name: 'Курс',
    stages: ['Новый', 'Квалифицирован', 'Оффер_озвучен', 'Оплачен', 'В_процессе', 'Завершен'],
    color: 'default'
  }
};

const priorityColors = {
  low: 'bg-neutral-100 text-neutral-800 dark:bg-neutral-700 dark:text-neutral-200',
  medium: 'bg-warning-100 text-warning-800 dark:bg-warning-900 dark:text-warning-200',
  high: 'bg-danger-100 text-danger-800 dark:bg-danger-900 dark:text-danger-200'
};

const priorityLabels = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий'
};

const taskTypeIcons = {
  call: Phone,
  email: Mail,
  meeting: Calendar,
  followup: Clock
};

const taskTypeColors = {
  call: 'bg-green-100 text-green-800',
  email: 'bg-blue-100 text-blue-800',
  meeting: 'bg-purple-100 text-purple-800',
  followup: 'bg-orange-100 text-orange-800'
};

export default function DealsPage() {
  const [deals, setDeals] = useState(mockDeals);
  const [tasks, setTasks] = useState(mockTasks);
  const [selectedPipeline, setSelectedPipeline] = useState('Trial');
  const [activeTab, setActiveTab] = useState('pipeline');

  const handleStageChange = (dealId: string, newStage: string) => {
    setDeals(prev => prev.map(deal => 
      deal.id === dealId ? { ...deal, stage: newStage } : deal
    ));
    
    // TODO: Sync with Google Sheets
    console.log(`Deal ${dealId} moved to ${newStage}`);
  };

  const handlePipelineChange = (dealId: string, newPipeline: string) => {
    setDeals(prev => prev.map(deal => 
      deal.id === dealId ? { ...deal, pipeline: newPipeline, stage: 'Новый' } : deal
    ));
    
    // TODO: Sync with Google Sheets
    console.log(`Deal ${dealId} moved to pipeline ${newPipeline}`);
  };

  const handleTaskStatusChange = (taskId: string, newStatus: Task['status']) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, status: newStatus } : task
    ));
  };

  const getDealsByStage = (stage: string) => {
    return deals.filter(deal => deal.stage === stage && deal.pipeline === selectedPipeline);
  };

  const getStageCount = (stage: string) => {
    return getDealsByStage(stage).length;
  };

  const getStageValue = (stage: string) => {
    return getDealsByStage(stage).reduce((sum, deal) => sum + deal.value, 0);
  };

  const getTasksByStatus = (status: Task['status']) => {
    return tasks.filter(task => task.status === status);
  };

  const getUrgentTasks = () => {
    return tasks.filter(task => task.priority === 'high' && task.status === 'pending');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Сделки и задачи"
        description="Управление сделками, воронками продаж и задачами"
        breadcrumbs={[{ label: 'Сделки' }]}
        actions={
          <div className="flex items-center space-x-3">
            <select
              value={selectedPipeline}
              onChange={(e) => setSelectedPipeline(e.target.value)}
              className="px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-2xl bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            >
              {Object.entries(pipelines).map(([key, pipeline]) => (
                <option key={key} value={key}>{pipeline.name}</option>
              ))}
            </select>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Новая сделка
            </Button>
          </div>
        }
      />

      {/* Tabs */}
      <div className="flex space-x-1 bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab('pipeline')}
          className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'pipeline'
              ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
          }`}
        >
          <Target className="w-4 h-4 inline mr-2" />
          Воронка продаж
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'tasks'
              ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
          }`}
        >
          <AlertCircle className="w-4 h-4 inline mr-2" />
          Задачи ({getUrgentTasks().length})
        </button>
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'overview'
              ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
          }`}
        >
          <TrendingUp className="w-4 h-4 inline mr-2" />
          Обзор
        </button>
      </div>

      {/* Pipeline View */}
      {activeTab === 'pipeline' && (
        <>
          {/* Pipeline Overview */}
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {pipelines[selectedPipeline as keyof typeof pipelines].stages.map((stage) => (
                  <div key={stage} className="text-center">
                    <div className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-1">
                      {getStageCount(stage)}
                    </div>
                    <div className="text-sm text-neutral-600 dark:text-neutral-400 mb-2">
                      {stage}
                    </div>
                    <div className="text-lg font-semibold text-brand-600 dark:text-brand-400">
                      {getStageValue(stage).toLocaleString()} ₸
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Kanban Board */}
          <div className="flex space-x-6 overflow-x-auto pb-4">
            {pipelines[selectedPipeline as keyof typeof pipelines].stages.map((stage) => (
              <KanbanColumn
                key={stage}
                title={stage}
                count={getStageCount(stage)}
                wip={getStageCount(stage)}
                maxWip={10}
                variant={stage.includes('Закрыто') ? 'success' : 'default'}
                className="flex-shrink-0"
              >
                <Reorder.Group
                  axis="y"
                  values={getDealsByStage(stage)}
                  onReorder={(newOrder) => {
                    // Update deals order
                    const updatedDeals = [...deals];
                    newOrder.forEach((deal, index) => {
                      const dealIndex = updatedDeals.findIndex(d => d.id === deal.id);
                      if (dealIndex !== -1) {
                        updatedDeals[dealIndex] = { ...deal, stage };
                      }
                    });
                    setDeals(updatedDeals);
                  }}
                  className="space-y-3"
                >
                  {getDealsByStage(stage).map((deal) => (
                    <Reorder.Item
                      key={deal.id}
                      value={deal}
                      className="cursor-move"
                    >
                      <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Card className="hover:shadow-soft-lg transition-all duration-200 cursor-pointer">
                          <CardContent className="p-4">
                            <div className="space-y-3">
                              {/* Header */}
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h4 className="font-medium text-neutral-900 dark:text-neutral-100 text-sm mb-1">
                                    {deal.title}
                                  </h4>
                                  <p className="text-xs text-neutral-600 dark:text-neutral-400">
                                    {deal.contact}
                                  </p>
                                </div>
                                <Button variant="ghost" size="icon" className="h-6 w-6">
                                  <MoreVertical className="w-3 h-3" />
                                </Button>
                              </div>

                              {/* Priority & Value */}
                              <div className="flex items-center justify-between">
                                <Badge className={priorityColors[deal.priority]} variant="outline">
                                  {priorityLabels[deal.priority]}
                                </Badge>
                                <div className="text-sm font-semibold text-brand-600 dark:text-brand-400">
                                  {deal.value.toLocaleString()} ₸
                                </div>
                              </div>

                              {/* Next Action */}
                              {deal.nextAction && (
                                <div className="text-xs text-neutral-600 dark:text-neutral-400 bg-neutral-50 dark:bg-neutral-800 p-2 rounded">
                                  <strong>Следующее действие:</strong> {deal.nextAction}
                                </div>
                              )}

                              {/* Details */}
                              <div className="space-y-2">
                                {deal.assignedTo && (
                                  <div className="flex items-center space-x-2 text-xs text-neutral-600 dark:text-neutral-400">
                                    <Users className="w-3 h-3" />
                                    <span>{deal.assignedTo}</span>
                                  </div>
                                )}
                                
                                {deal.dueDate && (
                                  <div className="flex items-center space-x-2 text-xs text-neutral-600 dark:text-neutral-400">
                                    <Calendar className="w-3 h-3" />
                                    <span>{new Date(deal.dueDate).toLocaleDateString('ru-RU')}</span>
                                  </div>
                                )}

                                <div className="flex items-center space-x-2 text-xs text-neutral-600 dark:text-neutral-400">
                                  <Target className="w-3 h-3" />
                                  <span>{deal.source}</span>
                                </div>

                                {deal.lastActivity && (
                                  <div className="flex items-center space-x-2 text-xs text-neutral-600 dark:text-neutral-400">
                                    <Clock className="w-3 h-3" />
                                    <span>{deal.lastActivity}</span>
                                  </div>
                                )}
                              </div>

                              {/* Actions */}
                              <div className="flex items-center space-x-2 pt-2 border-t border-neutral-200 dark:border-neutral-700">
                                <Button size="sm" variant="ghost" className="h-6 px-2">
                                  <Phone className="w-3 h-3" />
                                </Button>
                                <Button size="sm" variant="ghost" className="h-6 px-2">
                                  <Mail className="w-3 h-3" />
                                </Button>
                                <Button size="sm" variant="ghost" className="h-6 px-2">
                                  <DollarSign className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              </KanbanColumn>
            ))}
          </div>
        </>
      )}

      {/* Tasks View */}
      {activeTab === 'tasks' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {(['pending', 'in_progress', 'completed'] as const).map((status) => {
            const statusTasks = getTasksByStatus(status);
            const statusLabels = {
              pending: 'Ожидает',
              in_progress: 'В работе',
              completed: 'Завершено'
            };
            const statusColors = {
              pending: 'bg-yellow-50 border-yellow-200',
              in_progress: 'bg-blue-50 border-blue-200',
              completed: 'bg-green-50 border-green-200'
            };

            return (
              <Card key={status} className={statusColors[status]}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{statusLabels[status]}</span>
                    <Badge variant="outline">{statusTasks.length}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {statusTasks.map((task) => {
                      const TaskIcon = taskTypeIcons[task.type];
                      return (
                        <motion.div
                          key={task.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white dark:bg-neutral-800 p-3 rounded-lg border border-neutral-200 dark:border-neutral-700"
                        >
                          <div className="flex items-start gap-2 mb-2">
                            <div className={`p-2 rounded-lg ${taskTypeColors[task.type]}`}>
                              <TaskIcon className="w-4 h-4" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-medium text-neutral-900 dark:text-neutral-100 text-sm">
                                {task.title}
                              </h4>
                              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                                {task.description}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between text-xs text-neutral-500 mb-2">
                            <span>⏰ {task.dueDate}</span>
                            <Badge className={`text-xs ${priorityColors[task.priority]}`}>
                              {priorityLabels[task.priority]}
                            </Badge>
                          </div>

                          {task.relatedContact && (
                            <div className="text-xs text-neutral-600 dark:text-neutral-400 mb-2">
                              👤 {task.relatedContact}
                            </div>
                          )}

                          <div className="flex items-center space-x-2">
                            <Button size="sm" variant="outline" className="h-6 px-2">
                              <Phone className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="outline" className="h-6 px-2">
                              <Mail className="w-3 h-3" />
                            </Button>
                            {status === 'pending' && (
                              <Button 
                                size="sm" 
                                className="h-6 px-2 bg-green-500 hover:bg-green-600 text-white"
                                onClick={() => handleTaskStatusChange(task.id, 'in_progress')}
                              >
                                Начать
                              </Button>
                            )}
                            {status === 'in_progress' && (
                              <Button 
                                size="sm" 
                                className="h-6 px-2 bg-green-500 hover:bg-green-600 text-white"
                                onClick={() => handleTaskStatusChange(task.id, 'completed')}
                              >
                                Завершить
                              </Button>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Overview View */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-brand-100 dark:bg-brand-900/20 rounded-2xl">
                  <TrendingUp className="w-6 h-6 text-brand-600 dark:text-brand-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
                    Общая стоимость
                  </p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                    {deals
                      .filter(deal => deal.pipeline === selectedPipeline)
                      .reduce((sum, deal) => sum + deal.value, 0)
                      .toLocaleString()} ₸
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-success-100 dark:bg-success-900/20 rounded-2xl">
                  <CheckCircle className="w-6 h-6 text-success-600 dark:text-success-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
                    Активные сделки
                  </p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                    {deals.filter(deal => deal.pipeline === selectedPipeline).length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-warning-100 dark:bg-warning-900/20 rounded-2xl">
                  <Target className="w-6 h-6 text-warning-600 dark:text-warning-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
                    Срочные задачи
                  </p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                    {getUrgentTasks().length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
