import Link from 'next/link';
import { 
  Users, 
  Target, 
  Phone, 
  BarChart3, 
  Settings,
  ArrowRight,
  Clock,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const features = [
  {
    name: 'Контакты',
    description: 'Управление базой клиентов и лидов',
    icon: Users,
    href: '/contacts',
    color: 'bg-blue-500',
    count: 156,
    trend: '+12%',
    isPositive: true
  },
  {
    name: 'Сделки',
    description: 'Воронка продаж и управление сделками',
    icon: Target,
    href: '/deals',
    color: 'bg-green-500',
    count: 89,
    trend: '+8%',
    isPositive: true
  },
  {
    name: 'Телефония',
    description: 'WebRTC звонки и история разговоров',
    icon: Phone,
    href: '/telephony',
    color: 'bg-purple-500',
    count: 342,
    trend: '+15%',
    isPositive: true
  },
  {
    name: 'Отчеты',
    description: 'Аналитика и ключевые метрики',
    icon: BarChart3,
    href: '/reports',
    color: 'bg-orange-500',
    count: '57%',
    trend: '+5%',
    isPositive: true
  },
  {
    name: 'Настройки',
    description: 'Конфигурация системы и интеграций',
    icon: Settings,
    href: '/settings',
    color: 'bg-gray-500',
    count: '✅',
    trend: 'Активно',
    isPositive: true
  },
];

// Активные задачи и уведомления
const activeTasks = [
  {
    id: '1',
    type: 'call',
    title: 'Перезвонить Айнур Абдуллаева',
    description: 'Интересуется курсом А0-А1 для команды',
    priority: 'high',
    dueDate: 'Сегодня 18:00',
    contact: '+7 777 123 45 67',
    status: 'pending'
  },
  {
    id: '2',
    type: 'deal',
    title: 'Сделка "Курс А0-А1" требует внимания',
    description: 'Клиент готов к оплате, нужен финальный звонок',
    priority: 'high',
    dueDate: 'Завтра 12:00',
    contact: 'Айнур Абдуллаева',
    status: 'urgent'
  },
  {
    id: '3',
    type: 'contact',
    title: 'Новый лид из Google Ads',
    description: 'Дамир Кенжебаев - строительная компания',
    priority: 'medium',
    dueDate: 'В течение дня',
    contact: '+7 777 234 56 78',
    status: 'new'
  },
  {
    id: '4',
    type: 'sheet',
    title: 'Синхронизация с Google Sheets',
    description: 'Обновление данных о пробниках',
    priority: 'low',
    dueDate: 'Автоматически',
    contact: 'Система',
    status: 'syncing'
  }
];

// Последние активности
const recentActivities = [
  {
    id: '1',
    type: 'call',
    title: 'Звонок Айнур Абдуллаева',
    description: 'Пробник забронирован на завтра',
    time: '2 минуты назад',
    status: 'success'
  },
  {
    id: '2',
    type: 'deal',
    title: 'Сделка "Индивидуальное обучение"',
    description: 'Перемещена в стадию "Оплачен"',
    time: '15 минут назад',
    status: 'success'
  },
  {
    id: '3',
    type: 'contact',
    title: 'Новый контакт добавлен',
    description: 'Алиса Нурланова из Facebook',
    time: '1 час назад',
    status: 'info'
  },
  {
    id: '4',
    type: 'sheet',
    title: 'Google Sheets синхронизация',
    description: 'Импортировано 25 новых записей',
    time: '2 часа назад',
    status: 'success'
  }
];

const getTaskIcon = (type: string) => {
  switch (type) {
    case 'call': return Phone;
    case 'deal': return Target;
    case 'contact': return Users;
    case 'sheet': return BarChart3;
    default: return Clock;
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high': return 'bg-red-100 text-red-800 border-red-200';
    case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'low': return 'bg-green-100 text-green-800 border-green-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
    case 'new': return 'bg-green-100 text-green-800 border-green-200';
    case 'syncing': return 'bg-purple-100 text-purple-800 border-purple-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Hero Section */}
      <div className="text-center py-12">
        <h1 className="text-4xl font-bold text-neutral-900 mb-4">
          Добро пожаловать в CRM систему
        </h1>
        <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
          Все задачи, контакты и сделки в одном месте
        </p>
      </div>

      {/* Quick Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature) => (
          <Card key={feature.name} className="hover:shadow-lg transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-xl ${feature.color} text-white`}>
                  <feature.icon className="w-6 h-6" />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-neutral-900">{feature.count}</div>
                  <div className={`text-sm ${feature.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                    {feature.trend}
                  </div>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-neutral-900 mt-4">{feature.name}</h3>
              <p className="text-neutral-600 text-sm mt-2">{feature.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Active Tasks & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-500" />
              Активные задачи
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeTasks.map((task) => {
                const TaskIcon = getTaskIcon(task.type);
                return (
                  <div key={task.id} className="flex items-start gap-3 p-3 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors">
                    <div className="p-2 bg-neutral-100 rounded-lg">
                      <TaskIcon className="w-4 h-4 text-neutral-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-neutral-900 text-sm">{task.title}</h4>
                        <Badge className={`text-xs ${getPriorityColor(task.priority)}`}>
                          {task.priority === 'high' ? 'Высокий' : 
                           task.priority === 'medium' ? 'Средний' : 'Низкий'}
                        </Badge>
                        <Badge className={`text-xs ${getStatusColor(task.status)}`}>
                          {task.status === 'pending' ? 'Ожидает' :
                           task.status === 'urgent' ? 'Срочно' :
                           task.status === 'new' ? 'Новый' : 'Синхронизация'}
                        </Badge>
                      </div>
                      <p className="text-neutral-600 text-sm mb-2">{task.description}</p>
                      <div className="flex items-center justify-between text-xs text-neutral-500">
                        <span>📞 {task.contact}</span>
                        <span>⏰ {task.dueDate}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t border-neutral-200">
              <Link href="/deals">
                <Button variant="outline" className="w-full">
                  Посмотреть все задачи
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-500" />
              Последние активности
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => {
                const ActivityIcon = getTaskIcon(activity.type);
                return (
                  <div key={activity.id} className="flex items-start gap-3 p-3 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors">
                    <div className={`p-2 rounded-lg ${
                      activity.status === 'success' ? 'bg-green-100 text-green-600' :
                      activity.status === 'info' ? 'bg-blue-100 text-blue-600' :
                      'bg-neutral-100 text-neutral-600'
                    }`}>
                      <ActivityIcon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-neutral-900 text-sm mb-1">{activity.title}</h4>
                      <p className="text-neutral-600 text-sm mb-2">{activity.description}</p>
                      <span className="text-xs text-neutral-500">{activity.time}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t border-neutral-200">
              <Link href="/reports">
                <Button variant="outline" className="w-full">
                  Посмотреть все активности
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            Быстрые действия
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/telephony">
              <Button className="w-full h-20 flex-col gap-2 bg-green-500 hover:bg-green-600">
                <Phone className="w-6 h-6" />
                <span>Позвонить</span>
              </Button>
            </Link>
            <Link href="/contacts">
              <Button className="w-full h-20 flex-col gap-2 bg-blue-500 hover:bg-blue-600">
                <Users className="w-6 h-6" />
                <span>Новый контакт</span>
              </Button>
            </Link>
            <Link href="/deals">
              <Button className="w-full h-20 flex-col gap-2 bg-purple-500 hover:bg-purple-600">
                <Target className="w-6 h-6" />
                <span>Новая сделка</span>
              </Button>
            </Link>
            <Link href="/settings">
              <Button className="w-full h-20 flex-col gap-2 bg-orange-500 hover:bg-orange-600">
                <Settings className="w-6 h-6" />
                <span>Настройки</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature) => (
          <Link
            key={feature.name}
            href={feature.href}
            className="group bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
          >
            <div className="flex items-start space-x-4">
              <div className={`p-3 rounded-xl ${feature.color} text-white`}>
                <feature.icon className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-neutral-900 group-hover:text-brand transition-colors">
                  {feature.name}
                </h3>
                <p className="text-neutral-600 mt-2">
                  {feature.description}
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-brand group-hover:translate-x-1 transition-all" />
            </div>
          </Link>
        ))}
      </div>

      {/* System Status */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-neutral-600">API</span>
              </div>
              <div className="text-lg font-semibold text-neutral-900">✅ Работает</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-neutral-600">Google Sheets</span>
              </div>
              <div className="text-lg font-semibold text-neutral-900">✅ Подключен</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-neutral-600">SIP</span>
              </div>
              <div className="text-lg font-semibold text-neutral-900">✅ Зарегистрирован</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-neutral-600">База данных</span>
              </div>
              <div className="text-lg font-semibold text-neutral-900">✅ Синхронизирована</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
