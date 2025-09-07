'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, MoreVertical, Phone, Mail, Calendar } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface Deal {
  id: string
  title: string
  contact: {
    name: string
    phone: string
    email?: string
  }
  amount: number
  stage: string
  pipeline: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  lastActivity: string
}

interface Pipeline {
  id: string
  name: string
  deals: Deal[]
}

const mockPipelines: Pipeline[] = [
  {
    id: 'trial',
    name: 'Пробный урок',
    deals: [
      {
        id: '1',
        title: 'Пробник Айнур',
        contact: { name: 'Айнур Абдуллаева', phone: '+7 777 123 45 67' },
        amount: 990,
        stage: 'Новый',
        pipeline: 'trial',
        priority: 'high',
        lastActivity: '2 часа назад'
      },
      {
        id: '2',
        title: 'Пробник Дамир',
        contact: { name: 'Дамир Кенжебаев', phone: '+7 777 234 56 78' },
        amount: 990,
        stage: 'Пробник забронирован',
        pipeline: 'trial',
        priority: 'medium',
        lastActivity: '1 день назад'
      }
    ]
  },
  {
    id: 'course',
    name: 'Основной курс',
    deals: [
      {
        id: '3',
        title: 'Курс А0-А1',
        contact: { name: 'Айнур Абдуллаева', phone: '+7 777 123 45 67' },
        amount: 45000,
        stage: 'Оффер озвучен',
        pipeline: 'course',
        priority: 'high',
        lastActivity: '30 минут назад'
      }
    ]
  }
]

const stages = {
  trial: ['Новый', 'Пробник забронирован', 'Оплачен 990', 'Пробник пройден', 'Оффер озвучен', 'Закрыто'],
  course: ['Новый', 'Квалификация', 'Оффер озвучен', 'Оплачен', 'В процессе', 'Завершен']
}

export default function PipelinePage() {
  const [pipelines, setPipelines] = useState(mockPipelines)
  const [draggedDeal, setDraggedDeal] = useState<Deal | null>(null)

  const handleDragStart = (deal: Deal) => {
    setDraggedDeal(deal)
  }

  const handleDragOver = (e: React.DragEvent, stage: string, pipelineId: string) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent, stage: string, pipelineId: string) => {
    e.preventDefault()
    if (!draggedDeal) return

    setPipelines(prev => {
      const newPipelines = prev.map(p => {
        // Remove from old pipeline
        if (p.id === draggedDeal.pipeline) {
          return {
            ...p,
            deals: p.deals.filter(d => d.id !== draggedDeal.id)
          }
        }
        // Add to new pipeline/stage
        if (p.id === pipelineId) {
          const updatedDeal = { ...draggedDeal, stage, pipeline: pipelineId }
          return {
            ...p,
            deals: [...p.deals, updatedDeal]
          }
        }
        return p
      })
      return newPipelines
    })

    setDraggedDeal(null)
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500'
      case 'high': return 'bg-orange-500'
      case 'medium': return 'bg-yellow-500'
      case 'low': return 'bg-green-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Pipeline</h1>
          <p className="text-gray-600 dark:text-gray-400">Управление воронками продаж</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Новая сделка
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {pipelines.map((pipeline) => (
          <Card key={pipeline.id} className="bg-white dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{pipeline.name}</span>
                <Badge variant="outline">{pipeline.deals.length} сделок</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stages[pipeline.id as keyof typeof stages].map((stage) => (
                  <div key={stage} className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 px-3 py-2 rounded">
                      {stage}
                    </h4>
                    <div
                      className="min-h-[100px] p-2 bg-gray-50 dark:bg-gray-700 rounded border-2 border-dashed border-gray-300 dark:border-gray-600"
                      onDragOver={(e) => handleDragOver(e, stage, pipeline.id)}
                      onDrop={(e) => handleDrop(e, stage, pipeline.id)}
                    >
                      {pipeline.deals
                        .filter(deal => deal.stage === stage)
                        .map(deal => (
                          <motion.div
                            key={deal.id}
                            layout
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="bg-white dark:bg-gray-800 p-3 rounded shadow-sm border cursor-move hover:shadow-md transition-shadow"
                            draggable
                            onDragStart={() => handleDragStart(deal)}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h5 className="font-medium text-gray-900 dark:text-white text-sm">
                                  {deal.title}
                                </h5>
                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                  {deal.contact.name}
                                </p>
                                <div className="flex items-center space-x-2 mt-2">
                                  <Badge 
                                    variant="outline" 
                                    className="text-xs"
                                  >
                                    {deal.amount.toLocaleString()} ₸
                                  </Badge>
                                  <div className={`w-2 h-2 rounded-full ${getPriorityColor(deal.priority)}`} />
                                </div>
                              </div>
                              <Button variant="ghost" size="icon" className="h-6 w-6">
                                <MoreVertical className="h-3 w-3" />
                              </Button>
                            </div>
                            <div className="flex items-center space-x-2 mt-2">
                              <Button size="sm" variant="outline" className="h-6 px-2">
                                <Phone className="w-3 h-3 mr-1" />
                                Позвонить
                              </Button>
                              <Button size="sm" variant="outline" className="h-6 px-2">
                                <Mail className="w-3 h-3 mr-1" />
                                Email
                              </Button>
                            </div>
                            <p className="text-xs text-gray-500 mt-2">
                              {deal.lastActivity}
                            </p>
                          </motion.div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
