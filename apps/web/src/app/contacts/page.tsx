'use client'

import { useState } from 'react'
import { Search, Plus, Phone, Mail, Calendar, MoreVertical, Filter, Clock, Target, AlertCircle, History, Users } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { motion } from 'framer-motion'

interface Contact {
  id: string
  name: string
  phone: string
  email?: string
  source: string
  level?: string
  status: 'new' | 'contacted' | 'qualified' | 'converted'
  lastContact: string
  deals: number
  totalValue: number
  company?: string
  nextAction?: string
  priority: 'low' | 'medium' | 'high'
  assignedTo?: string
}

interface Task {
  id: string
  type: 'call' | 'email' | 'meeting' | 'followup'
  title: string
  description: string
  dueDate: string
  priority: 'low' | 'medium' | 'high'
  status: 'pending' | 'in_progress' | 'completed'
  contactId: string
}

interface Call {
  id: string
  direction: 'inbound' | 'outbound'
  number: string
  contactName: string
  status: 'answered' | 'missed' | 'failed'
  startedAt: string
  duration: number
  notes?: string
}

const mockContacts: Contact[] = [
  {
    id: '1',
    name: 'Айнур Абдуллаева',
    phone: '+7 777 123 45 67',
    email: 'ainur@example.com',
    source: 'Google Ads',
    level: 'A0',
    status: 'qualified',
    lastContact: '2 часа назад',
    deals: 2,
    totalValue: 45990,
    company: 'ООО "Технологии"',
    nextAction: 'Перезвонить для уточнения деталей',
    priority: 'high',
    assignedTo: 'Алия'
  },
  {
    id: '2',
    name: 'Дамир Кенжебаев',
    phone: '+7 777 234 56 78',
    source: 'Instagram',
    level: 'A1',
    status: 'contacted',
    lastContact: '1 день назад',
    deals: 1,
    totalValue: 990,
    company: 'ИП "Строитель"',
    nextAction: 'Подтвердить время пробника',
    priority: 'medium',
    assignedTo: 'Дамир'
  },
  {
    id: '3',
    name: 'Алиса Нурланова',
    phone: '+7 777 345 67 89',
    email: 'alisa@example.com',
    source: 'Facebook',
    level: 'B1',
    status: 'new',
    lastContact: '3 дня назад',
    deals: 0,
    totalValue: 0,
    company: 'ООО "Торговый центр"',
    nextAction: 'Отправить коммерческое предложение',
    priority: 'high',
    assignedTo: 'Алиса'
  }
]

const mockTasks: Task[] = [
  {
    id: '1',
    type: 'call',
    title: 'Перезвонить Айнур Абдуллаева',
    description: 'Уточнить детали по курсу А0-А1 для команды',
    dueDate: 'Сегодня 18:00',
    priority: 'high',
    status: 'pending',
    contactId: '1'
  },
  {
    id: '2',
    type: 'email',
    title: 'Отправить КП Алисе Нурлановой',
    description: 'Коммерческое предложение по курсу "Бизнес-русский"',
    dueDate: 'Завтра 12:00',
    priority: 'high',
    status: 'pending',
    contactId: '3'
  },
  {
    id: '3',
    type: 'call',
    title: 'Подтвердить время пробника',
    description: 'Согласовать время пробного урока с Дамиром',
    dueDate: 'Сегодня 16:00',
    priority: 'medium',
    status: 'in_progress',
    contactId: '2'
  }
]

const mockCalls: Call[] = [
  {
    id: '1',
    direction: 'inbound',
    number: '+7 777 123 45 67',
    contactName: 'Айнур Абдуллаева',
    status: 'answered',
    startedAt: '2025-08-26 14:30:00',
    duration: 245,
    notes: 'Интересуется курсом для 5 сотрудников'
  },
  {
    id: '2',
    direction: 'outbound',
    number: '+7 777 234 56 78',
    contactName: 'Дамир Кенжебаев',
    status: 'answered',
    startedAt: '2025-08-26 13:15:00',
    duration: 180
  },
  {
    id: '3',
    direction: 'inbound',
    number: '+7 777 345 67 89',
    contactName: 'Алиса Нурланова',
    status: 'missed',
    startedAt: '2025-08-26 12:45:00',
    duration: 0
  }
]

const statusColors = {
  new: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  contacted: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  qualified: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  converted: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
}

const statusLabels = {
  new: 'Новый',
  contacted: 'Связались',
  qualified: 'Квалифицирован',
  converted: 'Конвертирован'
}

const priorityColors = {
  low: 'bg-green-100 text-green-800 border-green-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  high: 'bg-red-100 text-red-800 border-red-200'
}

const priorityLabels = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий'
}

const taskTypeIcons = {
  call: Phone,
  email: Mail,
  meeting: Calendar,
  followup: Clock
}

const taskTypeColors = {
  call: 'bg-green-100 text-green-800',
  email: 'bg-blue-100 text-blue-800',
  meeting: 'bg-purple-100 text-purple-800',
  followup: 'bg-orange-100 text-orange-800'
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState(mockContacts)
  const [tasks, setTasks] = useState(mockTasks)
  const [calls, setCalls] = useState(mockCalls)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [activeTab, setActiveTab] = useState('contacts')

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.phone.includes(searchTerm) ||
                         contact.email?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = selectedStatus === 'all' || contact.status === selectedStatus
    return matchesSearch && matchesStatus
  })

  const getTasksByContact = (contactId: string) => {
    return tasks.filter(task => task.contactId === contactId)
  }

  const getCallsByContact = (contactId: string) => {
    const contact = contacts.find(c => c.id === contactId)
    return calls.filter(call => call.contactName === contact?.name)
  }

  const getUrgentTasks = () => {
    return tasks.filter(task => task.priority === 'high' && task.status === 'pending')
  }

  const columns = [
    {
      key: 'name' as keyof Contact,
      header: 'Контакт',
      render: (value: any, contact: Contact) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-brand-100 dark:bg-brand-900/20 rounded-full flex items-center justify-center">
            <span className="text-brand-600 dark:text-brand-400 font-medium text-sm">
              {contact.name.charAt(0)}
            </span>
          </div>
          <div>
            <div className="font-medium text-neutral-900 dark:text-neutral-100">
              {contact.name}
            </div>
            {contact.company && (
              <div className="text-sm text-neutral-600 dark:text-neutral-400">
                {contact.company}
              </div>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'phone' as keyof Contact,
      header: 'Телефон',
      render: (value: any) => (
        <div className="flex items-center space-x-2">
          <Phone className="w-4 h-4 text-neutral-400" />
          <span className="font-mono text-sm">{value}</span>
        </div>
      )
    },
    {
      key: 'email' as keyof Contact,
      header: 'Email',
      render: (value: any) => value ? (
        <div className="flex items-center space-x-2">
          <Mail className="w-4 h-4 text-neutral-400" />
          <span className="text-sm">{value}</span>
        </div>
      ) : (
        <span className="text-neutral-400 text-sm">—</span>
      )
    },
    {
      key: 'source' as keyof Contact,
      header: 'Источник',
      render: (value: any) => (
        <Badge variant="outline" className="text-xs">
          {value}
        </Badge>
      )
    },
    {
      key: 'status' as keyof Contact,
      header: 'Статус',
      render: (value: any) => (
        <Badge className={statusColors[value as keyof typeof statusColors]}>
          {statusLabels[value as keyof typeof statusLabels]}
        </Badge>
      )
    },
    {
      key: 'priority' as keyof Contact,
      header: 'Приоритет',
      render: (value: any) => (
        <Badge className={`text-xs ${priorityColors[value as keyof typeof priorityColors]}`}>
          {priorityLabels[value as keyof typeof priorityLabels]}
        </Badge>
      )
    },
    {
      key: 'deals' as keyof Contact,
      header: 'Сделки',
      render: (value: any, contact: Contact) => (
        <div className="text-sm">
          <div className="font-medium">{value} сделок</div>
          <div className="text-neutral-500">{contact.totalValue.toLocaleString()} ₸</div>
        </div>
      )
    },
    {
      key: 'lastContact' as keyof Contact,
      header: 'Последний контакт',
      render: (value: any) => (
        <div className="flex items-center space-x-2 text-sm text-neutral-600 dark:text-neutral-400">
          <Clock className="w-4 h-4" />
          <span>{value}</span>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Контакты</h1>
          <p className="text-gray-600 dark:text-gray-400">Управление базой клиентов и задачами</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Новый контакт
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-16 bg-white/80 backdrop-blur-sm border border-slate-200/50 rounded-2xl shadow-lg">
          <TabsTrigger 
            value="contacts" 
            className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200 rounded-xl"
          >
            <Users className="w-4 h-4" />
            Контакты ({filteredContacts.length})
          </TabsTrigger>
          <TabsTrigger 
            value="tasks" 
            className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200 rounded-xl"
          >
            <AlertCircle className="w-4 h-4" />
            Задачи ({getUrgentTasks().length})
          </TabsTrigger>
          <TabsTrigger 
            value="calls" 
            className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200 rounded-xl"
          >
            <History className="w-4 h-4" />
            Звонки ({calls.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="contacts" className="mt-8">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Поиск по имени, телефону или email..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">Все статусы</option>
                    <option value="new">Новые</option>
                    <option value="contacted">Связались</option>
                    <option value="qualified">Квалифицированы</option>
                    <option value="converted">Конвертированы</option>
                  </select>
                  <Button variant="outline" size="sm">
                    <Filter className="w-4 h-4 mr-2" />
                    Фильтры
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contacts Table */}
          <Card>
            <CardHeader>
              <CardTitle>Контакты ({filteredContacts.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Контакт</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Источник</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Уровень</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Статус</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Приоритет</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Сделки</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Последний контакт</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContacts.map((contact, index) => (
                      <motion.tr
                        key={contact.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      >
                        <td className="py-4 px-4">
                          <div>
                            <div className="font-medium text-gray-900 dark:text-white">{contact.name}</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">{contact.phone}</div>
                            {contact.email && (
                              <div className="text-sm text-gray-500 dark:text-gray-500">{contact.email}</div>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <Badge variant="outline">{contact.source}</Badge>
                        </td>
                        <td className="py-4 px-4">
                          {contact.level && (
                            <Badge variant="secondary">{contact.level}</Badge>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <Badge className={statusColors[contact.status]}>
                            {statusLabels[contact.status]}
                          </Badge>
                        </td>
                        <td className="py-4 px-4">
                          <Badge className={`text-xs ${priorityColors[contact.priority]}`}>
                            {priorityLabels[contact.priority]}
                          </Badge>
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-sm">
                            <div className="font-medium">{contact.deals} сделок</div>
                            <div className="text-gray-500">{contact.totalValue.toLocaleString()} ₸</div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400">
                          {contact.lastContact}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2">
                            <Button size="sm" variant="outline">
                              <Phone className="w-4 h-4 mr-1" />
                              Позвонить
                            </Button>
                            <Button size="sm" variant="outline">
                              <Mail className="w-4 h-4 mr-1" />
                              Email
                            </Button>
                            <Button size="sm" variant="ghost">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks" className="mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {(['pending', 'in_progress', 'completed'] as const).map((status) => {
              const statusTasks = tasks.filter(task => task.status === status);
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
                        const contact = contacts.find(c => c.id === task.contactId);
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

                            {contact && (
                              <div className="text-xs text-neutral-600 dark:text-neutral-400 mb-2">
                                👤 {contact.name}
                              </div>
                            )}

                            <div className="flex items-center space-x-2">
                              <Button size="sm" variant="outline" className="h-6 px-2">
                                <Phone className="w-3 h-3" />
                              </Button>
                              <Button size="sm" variant="outline" className="h-6 px-2">
                                <Mail className="w-3 h-3" />
                              </Button>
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
        </TabsContent>

        <TabsContent value="calls" className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>История звонков</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {calls.map((call, index) => (
                  <motion.div
                    key={call.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`p-2 rounded-full ${
                        call.direction === 'inbound' 
                          ? 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400'
                          : 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400'
                      }`}>
                        {call.direction === 'inbound' ? (
                          <Phone className="w-4 h-4" />
                        ) : (
                          <Target className="w-4 h-4" />
                        )}
                      </div>
                      
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {call.number}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {call.contactName}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {call.startedAt} • {Math.floor(call.duration / 60)}:{(call.duration % 60).toString().padStart(2, '0')}
                        </div>
                        {call.notes && (
                          <div className="text-xs text-gray-500">
                            {call.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Badge className={
                        call.status === 'answered' ? 'bg-green-100 text-green-800' :
                        call.status === 'missed' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }>
                        {call.status === 'answered' && 'Отвечен'}
                        {call.status === 'missed' && 'Пропущен'}
                        {call.status === 'failed' && 'Неудачный'}
                      </Badge>
                      
                      <div className="flex space-x-1">
                        <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                          <Phone className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                          <Mail className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
