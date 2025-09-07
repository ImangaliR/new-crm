'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GoogleSheetsTab } from '@/components/sheets/google-sheets-tab';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings, Database, Phone, CreditCard, BarChart3 } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-blue-100 rounded-2xl">
              <Settings className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 to-blue-900 bg-clip-text text-transparent">
                Настройки
              </h1>
              <p className="text-slate-600 text-lg mt-2">
                Конфигурация системы и интеграций
              </p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-6">
          <Tabs defaultValue="sheets" className="w-full">
            <TabsList className="grid w-full grid-cols-4 h-16 bg-white/80 backdrop-blur-sm border border-slate-200/50 rounded-2xl shadow-lg">
              <TabsTrigger 
                value="sheets" 
                className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200 rounded-xl"
              >
                <Database className="w-4 h-4" />
                Google Sheets
              </TabsTrigger>
              <TabsTrigger 
                value="telephony" 
                className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200 rounded-xl"
              >
                <Phone className="w-4 h-4" />
                Телефония
              </TabsTrigger>
              <TabsTrigger 
                value="payments" 
                className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200 rounded-xl"
              >
                <CreditCard className="w-4 h-4" />
                Платежи
              </TabsTrigger>
              <TabsTrigger 
                value="analytics" 
                className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200 rounded-xl"
              >
                <BarChart3 className="w-4 h-4" />
                Аналитика
              </TabsTrigger>
            </TabsList>

            <TabsContent value="sheets" className="mt-8">
              <GoogleSheetsTab />
            </TabsContent>

            <TabsContent value="telephony" className="mt-8">
              <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm rounded-2xl">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-3 text-2xl text-slate-900">
                    <div className="p-2 bg-blue-100 rounded-xl">
                      <Phone className="w-6 h-6 text-blue-600" />
                    </div>
                    Настройки телефонии
                  </CardTitle>
                  <CardDescription className="text-slate-600 text-lg">
                    Конфигурация SIP и WebRTC соединений
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
                      <h4 className="font-semibold text-slate-900 mb-2">SIP Настройки</h4>
                      <p className="text-slate-600 text-sm">Конфигурация SIP сервера и учетных данных</p>
                    </div>
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
                      <h4 className="font-semibold text-slate-900 mb-2">WebRTC</h4>
                      <p className="text-slate-600 text-sm">Настройка WebRTC для браузерных звонков</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="payments" className="mt-8">
              <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm rounded-2xl">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-3 text-2xl text-slate-900">
                    <div className="p-2 bg-green-100 rounded-xl">
                      <CreditCard className="w-6 h-6 text-green-600" />
                    </div>
                    Платежные системы
                  </CardTitle>
                  <CardDescription className="text-slate-600 text-lg">
                    Настройка способов оплаты и интеграций
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
                      <h4 className="font-semibold text-slate-900 mb-2">Банковские карты</h4>
                      <p className="text-slate-600 text-sm">Visa, MasterCard, МИР</p>
                    </div>
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
                      <h4 className="font-semibold text-slate-900 mb-2">Электронные кошельки</h4>
                      <p className="text-slate-600 text-sm">ЮMoney, QIWI, WebMoney</p>
                    </div>
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
                      <h4 className="font-semibold text-slate-900 mb-2">Криптовалюты</h4>
                      <p className="text-slate-600 text-sm">Bitcoin, Ethereum, USDT</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics" className="mt-8">
              <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm rounded-2xl">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-3 text-2xl text-slate-900">
                    <div className="p-2 bg-purple-100 rounded-xl">
                      <BarChart3 className="w-6 h-6 text-purple-600" />
                    </div>
                    Аналитика
                  </CardTitle>
                  <CardDescription className="text-slate-600 text-lg">
                    Настройка метрик, отчетов и дашбордов
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
                      <h4 className="font-semibold text-slate-900 mb-2">Метрики</h4>
                      <p className="text-slate-600 text-sm">KPI, конверсии, воронки продаж</p>
                    </div>
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
                      <h4 className="font-semibold text-slate-900 mb-2">Отчеты</h4>
                      <p className="text-slate-600 text-sm">Автоматические отчеты и уведомления</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
