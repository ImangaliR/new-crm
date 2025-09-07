'use client';

import { useState, useEffect } from 'react';
import { 
  Phone, PhoneOff, Mic, MicOff, Volume2, VolumeX, Settings, History,
  PhoneIncoming, PhoneOutgoing, Clock, User, MoreVertical, Activity, Grid3X3
} from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion, AnimatePresence } from 'framer-motion';

interface Call {
  id: string;
  number: string;
  contact?: string;
  direction: 'incoming' | 'outgoing';
  status: 'ringing' | 'connected' | 'ended' | 'missed';
  duration: number;
  timestamp: string;
  recording?: string;
}

const mockCalls: Call[] = [
  {
    id: '1',
    number: '+7 777 123 45 67',
    contact: 'Айнур Абдуллаева',
    direction: 'incoming',
    status: 'ended',
    duration: 180,
    timestamp: '2025-08-26T14:30:00Z',
    recording: '/recordings/call_1.wav'
  },
  {
    id: '2',
    number: '+7 777 234 56 78',
    contact: 'Дамир Кенжебаев',
    direction: 'outgoing',
    status: 'connected',
    duration: 240,
    timestamp: '2025-08-26T13:15:00Z'
  },
  {
    id: '3',
    number: '+7 777 345 67 89',
    direction: 'incoming',
    status: 'missed',
    duration: 0,
    timestamp: '2025-08-26T12:45:00Z'
  }
];

const keypadNumbers = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['*', '0', '#']
];

export default function TelephonyPage() {
  const [sipStatus, setSipStatus] = useState<'registered' | 'unregistered' | 'connecting'>('connecting');
  const [currentCall, setCurrentCall] = useState<Call | null>(null);
  const [incomingCall, setIncomingCall] = useState<Call | null>(null);
  const [dialedNumber, setDialedNumber] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [calls, setCalls] = useState(mockCalls);
  const [activeTab, setActiveTab] = useState('dialer');

  // Simulate SIP registration
  useEffect(() => {
    const timer = setTimeout(() => {
      setSipStatus('registered');
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  // Simulate incoming call
  useEffect(() => {
    const timer = setTimeout(() => {
      if (Math.random() > 0.7) {
        const newCall: Call = {
          id: Date.now().toString(),
          number: '+7 777 ' + Math.floor(Math.random() * 900 + 100) + ' ' + Math.floor(Math.random() * 90 + 10) + ' ' + Math.floor(Math.random() * 90 + 10),
          direction: 'incoming',
          status: 'ringing',
          duration: 0,
          timestamp: new Date().toISOString()
        };
        setIncomingCall(newCall);
      }
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  const handleDial = (digit: string) => {
    if (digit === 'clear') {
      setDialedNumber('');
    } else if (digit === 'backspace') {
      setDialedNumber(prev => prev.slice(0, -1));
    } else {
      setDialedNumber(prev => prev + digit);
    }
  };

  const handleCall = () => {
    if (dialedNumber.length > 0) {
      const newCall: Call = {
        id: Date.now().toString(),
        number: dialedNumber,
        direction: 'outgoing',
        status: 'connected',
        duration: 0,
        timestamp: new Date().toISOString()
      };
      setCurrentCall(newCall);
      setCalls(prev => [newCall, ...prev]);
      setDialedNumber('');
    }
  };

  const handleEndCall = () => {
    if (currentCall) {
      setCalls(prev => prev.map(call => 
        call.id === currentCall.id 
          ? { ...call, status: 'ended', duration: Math.floor(Math.random() * 300) + 60 }
          : call
      ));
      setCurrentCall(null);
    }
  };

  const handleAnswerCall = () => {
    if (incomingCall) {
      setCurrentCall({ ...incomingCall, status: 'connected' });
      setCalls(prev => [incomingCall, ...prev]);
      setIncomingCall(null);
    }
  };

  const handleRejectCall = () => {
    if (incomingCall) {
      setCalls(prev => [incomingCall, ...prev]);
      setIncomingCall(null);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('ru-RU', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Телефония"
        description="WebRTC звонилка и управление звонками"
        breadcrumbs={[{ label: 'Телефония' }]}
        actions={
          <div className="flex items-center space-x-3">
            <Badge 
              variant={sipStatus === 'registered' ? 'success' : sipStatus === 'connecting' ? 'warning' : 'destructive'}
            >
              SIP: {sipStatus === 'registered' ? '✅ Зарегистрирован' : 
                     sipStatus === 'connecting' ? '⏳ Подключение...' : '❌ Не зарегистрирован'}
            </Badge>
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Настройки
            </Button>
          </div>
        }
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-16 bg-white/80 backdrop-blur-sm border border-slate-200/50 rounded-2xl shadow-lg">
          <TabsTrigger 
            value="dialer" 
            className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200 rounded-xl"
          >
            <Grid3X3 className="w-4 h-4" />
            Звонилка
          </TabsTrigger>
          <TabsTrigger 
            value="calls" 
            className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200 rounded-xl"
          >
            <History className="w-4 h-4" />
            История звонков
          </TabsTrigger>
          <TabsTrigger 
            value="activity" 
            className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200 rounded-xl"
          >
            <Activity className="w-4 h-4" />
            Активность
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dialer" className="mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Dialer */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Phone className="w-5 h-5" />
                  <span>Звонилка</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Number Display */}
                <div className="text-center">
                  <div className="text-3xl font-mono font-bold text-neutral-900 dark:text-neutral-100 mb-2">
                    {dialedNumber || 'Введите номер'}
                  </div>
                  {currentCall && (
                    <div className="text-sm text-neutral-600 dark:text-neutral-400">
                      Длительность: {formatDuration(currentCall.duration)}
                    </div>
                  )}
                </div>

                {/* Keypad */}
                <div className="grid grid-cols-3 gap-3">
                  {keypadNumbers.map((row, rowIndex) => (
                    <div key={rowIndex} className="flex space-x-3">
                      {row.map((digit) => (
                        <Button
                          key={digit}
                          variant="outline"
                          size="lg"
                          className="h-16 text-xl font-mono flex-1"
                          onClick={() => handleDial(digit.toString())}
                        >
                          {digit}
                        </Button>
                      ))}
                    </div>
                  ))}
                </div>

                {/* Control Buttons */}
                <div className="flex items-center justify-center space-x-4">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-12 w-12"
                    onClick={() => handleDial('backspace')}
                  >
                    ←
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-12 w-12"
                    onClick={() => handleDial('clear')}
                  >
                    C
                  </Button>
                </div>

                {/* Call Controls */}
                <div className="flex items-center justify-center space-x-4">
                  {currentCall ? (
                    <>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-16 w-16"
                        onClick={() => setIsMuted(!isMuted)}
                      >
                        {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                      </Button>
                      <Button
                        size="icon"
                        className="h-16 w-16 bg-danger-500 hover:bg-danger-600"
                        onClick={handleEndCall}
                      >
                        <PhoneOff className="w-6 h-6" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-16 w-16"
                        onClick={() => setIsSpeakerOn(!isSpeakerOn)}
                      >
                        {isSpeakerOn ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="lg"
                      className="h-16 px-8 text-lg"
                      onClick={handleCall}
                      disabled={dialedNumber.length === 0}
                    >
                      <Phone className="w-6 h-6 mr-2" />
                      Позвонить
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Phone className="w-5 h-5" />
                  <span>Быстрые действия</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" className="h-20 flex-col gap-2">
                    <Phone className="w-6 h-6" />
                    <span>Позвонить</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col gap-2">
                    <History className="w-6 h-6" />
                    <span>История</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col gap-2">
                    <Settings className="w-6 h-6" />
                    <span>Настройки</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col gap-2">
                    <User className="w-6 h-6" />
                    <span>Контакты</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="calls" className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <History className="w-5 h-5" />
                <span>История звонков</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {calls.map((call) => (
                  <motion.div
                    key={call.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-neutral-800 rounded-2xl hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-full ${
                        call.direction === 'incoming' 
                          ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400'
                          : 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                      }`}>
                        {call.direction === 'incoming' ? (
                          <PhoneIncoming className="w-4 h-4" />
                        ) : (
                          <PhoneOutgoing className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-neutral-900 dark:text-neutral-100">
                          {call.contact || call.number}
                        </div>
                        <div className="text-sm text-neutral-600 dark:text-neutral-400">
                          {call.number}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                          {formatTimestamp(call.timestamp)}
                        </div>
                        {call.duration > 0 && (
                          <div className="text-xs text-neutral-600 dark:text-neutral-400">
                            {formatDuration(call.duration)}
                          </div>
                        )}
                      </div>
                      
                      <Badge 
                        variant={
                          call.status === 'connected' ? 'success' :
                          call.status === 'ended' ? 'default' :
                          call.status === 'missed' ? 'destructive' : 'warning'
                        }
                        className="text-xs"
                      >
                        {call.status === 'ringing' ? 'Звонит' :
                         call.status === 'connected' ? 'Разговор' :
                         call.status === 'ended' ? 'Завершен' : 'Пропущен'}
                      </Badge>
                      
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="w-5 h-5" />
                <span>Активность телефонии</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-6 bg-blue-50 rounded-xl">
                  <div className="text-3xl font-bold text-blue-600 mb-2">342</div>
                  <div className="text-sm text-blue-600">Звонков за месяц</div>
                </div>
                <div className="text-center p-6 bg-green-50 rounded-xl">
                  <div className="text-3xl font-bold text-green-600 mb-2">187</div>
                  <div className="text-sm text-green-600">Средняя длительность (сек)</div>
                </div>
                <div className="text-center p-6 bg-purple-50 rounded-xl">
                  <div className="text-3xl font-bold text-purple-600 mb-2">89%</div>
                  <div className="text-sm text-purple-600">Процент ответов</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Incoming Call Modal */}
      <AnimatePresence>
        {incomingCall && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="bg-white dark:bg-neutral-800 rounded-3xl p-8 text-center shadow-soft-lg"
            >
              <div className="w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <PhoneIncoming className="w-10 h-10 text-green-600 dark:text-green-400" />
              </div>
              
              <h3 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">
                Входящий звонок
              </h3>
              <p className="text-lg text-neutral-600 dark:text-neutral-400 mb-6">
                {incomingCall.contact || incomingCall.number}
              </p>
              
              <div className="flex items-center justify-center space-x-4">
                <Button
                  size="lg"
                  className="h-16 px-8 bg-green-500 hover:bg-green-600"
                  onClick={handleAnswerCall}
                >
                  <Phone className="w-6 h-6 mr-2" />
                  Ответить
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-16 px-8 bg-red-500 hover:bg-red-600 text-white border-red-500"
                  onClick={handleRejectCall}
                >
                  <PhoneOff className="w-6 h-6 mr-2" />
                  Отклонить
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
