'use client'

import { useState } from 'react'
import { Search, Phone, PhoneIncoming, PhoneOutgoing, Play, Download, Filter, Calendar } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { motion } from 'framer-motion'

interface Call {
  id: string
  direction: 'inbound' | 'outbound'
  number: string
  contactName?: string
  status: 'answered' | 'missed' | 'failed'
  startedAt: string
  duration: number
  recordingPath?: string
  recordingUrl?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
}

const mockCalls: Call[] = [
  {
    id: '1',
    direction: 'inbound',
    number: '+7 777 123 45 67',
    contactName: 'Айнур Абдуллаева',
    status: 'answered',
    startedAt: '2025-08-26 14:30:00',
    duration: 245,
    recordingPath: '/recordings/call_1.wav',
    recordingUrl: '/api/calls/1/recording',
    utmSource: 'google',
    utmMedium: 'cpc',
    utmCampaign: 'russian_course'
  },
  {
    id: '2',
    direction: 'outbound',
    number: '+7 777 234 56 78',
    contactName: 'Дамир Кенжебаев',
    status: 'answered',
    startedAt: '2025-08-26 13:15:00',
    duration: 180,
    recordingPath: '/recordings/call_2.wav',
    recordingUrl: '/api/calls/2/recording'
  },
  {
    id: '3',
    direction: 'inbound',
    number: '+7 777 345 67 89',
    status: 'missed',
    startedAt: '2025-08-26 12:45:00',
    duration: 0
  }
]

const statusColors = {
  answered: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  missed: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  failed: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
}

const directionIcons = {
  inbound: PhoneIncoming,
  outbound: PhoneOutgoing
}

export default function CallsPage() {
  const [calls, setCalls] = useState(mockCalls)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [playingCall, setPlayingCall] = useState<string | null>(null)

  const filteredCalls = calls.filter(call => {
    const matchesSearch = call.number.includes(searchTerm) ||
                         call.contactName?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = selectedStatus === 'all' || call.status === selectedStatus
    return matchesSearch && matchesStatus
  })

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handlePlayRecording = (callId: string, recordingUrl: string) => {
    setPlayingCall(callId)
    // TODO: Implement audio player
    console.log('Playing recording:', recordingUrl)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Звонки</h1>
          <p className="text-gray-600 dark:text-gray-400">История и записи звонков</p>
        </div>
        <Button>
          <Phone className="w-4 h-4 mr-2" />
          Новый звонок
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Поиск по номеру или имени..."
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
                <option value="answered">Отвеченные</option>
                <option value="missed">Пропущенные</option>
                <option value="failed">Неудачные</option>
              </select>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Фильтры
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calls List */}
      <Card>
        <CardHeader>
          <CardTitle>Звонки ({filteredCalls.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredCalls.map((call, index) => {
              const DirectionIcon = directionIcons[call.direction]
              return (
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
                      <DirectionIcon className="w-4 h-4" />
                    </div>
                    
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {call.number}
                        </span>
                        {call.contactName && (
                          <Badge variant="outline" className="text-xs">
                            {call.contactName}
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {call.startedAt} • {formatDuration(call.duration)}
                      </div>
                      {call.utmSource && (
                        <div className="text-xs text-gray-500">
                          UTM: {call.utmSource} / {call.utmMedium} / {call.utmCampaign}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Badge className={statusColors[call.status]}>
                      {call.status === 'answered' && 'Отвечен'}
                      {call.status === 'missed' && 'Пропущен'}
                      {call.status === 'failed' && 'Неудачный'}
                    </Badge>
                    
                    {call.recordingPath && (
                      <div className="flex space-x-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handlePlayRecording(call.id, call.recordingUrl!)}
                          className="h-8 w-8 p-0"
                        >
                          <Play className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 w-8 p-0"
                        >
                          <Download className="w-3 h-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Audio Player Modal */}
      {playingCall && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-96">
            <CardHeader>
              <CardTitle>Прослушивание записи</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <audio controls className="w-full">
                  <source src={`/api/calls/${playingCall}/recording`} type="audio/wav" />
                  Ваш браузер не поддерживает аудио элемент.
                </audio>
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setPlayingCall(null)}
                  >
                    Закрыть
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
