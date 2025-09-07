'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { 
  getGoogleAuthUrl, 
  getGoogleAccount, 
  disconnectGoogle,
  getGoogleSpreadsheets
} from '@/lib/api';

export function GoogleSheetsTab() {
  const [isConnected, setIsConnected] = useState(false);
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSheetsModal, setShowSheetsModal] = useState(false);
  const [spreadsheets, setSpreadsheets] = useState<any[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<any>(null);
  const userId = 'demo-user-123';

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      console.log('🔍 Проверяю подключение к Google...');
      const account = await getGoogleAccount(userId);
      console.log('✅ Ответ от API:', account);
      setIsConnected(account.connected || false);
      setEmail(account.email || '');
      if (!account.connected) {
        console.log('ℹ️ Google аккаунт не подключен - это нормально');
      }
    } catch (error) {
      console.error('❌ Ошибка при проверке подключения:', error);
      setIsConnected(false);
      setEmail('');
    }
  };

  const handleConnect = async () => {
    try {
      setIsLoading(true);
      console.log('🔗 Получаю реальный OAuth URL для подключения к Google...');
      
      const { url } = await getGoogleAuthUrl(userId);
      console.log('✅ OAuth URL получен:', url);
      
      // РЕАЛЬНОЕ перенаправление на Google OAuth
      toast.success('Перенаправление на Google для авторизации...');
      console.log('🌐 Перенаправляю на Google OAuth:', url);
      
      // Открываем Google OAuth в новом окне
      window.open(url, '_blank', 'width=500,height=600');
      
    } catch (error) {
      console.error('❌ Ошибка при получении OAuth URL:', error);
      toast.error('Ошибка подключения к Google');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnectGoogle(userId);
      setIsConnected(false);
      setEmail('');
      setSelectedSheet(null);
      toast.success('Google аккаунт отключен');
    } catch (error) {
      console.error('Failed to disconnect:', error);
      toast.error('Ошибка отключения');
    }
  };

  const handleSelectSheet = async () => {
    try {
      console.log('📊 Загружаю список Google Sheets...');
      const data = await getGoogleSpreadsheets(userId);
      console.log('✅ Sheets загружены:', data);
      
      if (data.success && data.sheets.length > 0) {
        setSpreadsheets(data.sheets);
        setShowSheetsModal(true);
        toast.success(`Найдено ${data.sheets.length} таблиц`);
      } else {
        toast.info('Таблицы не найдены');
      }
    } catch (error) {
      console.error('❌ Ошибка при загрузке таблиц:', error);
      toast.error('Ошибка загрузки таблиц');
    }
  };

  const handleSheetSelection = (sheet: any) => {
    setSelectedSheet(sheet);
    setShowSheetsModal(false);
    toast.success(`Выбрана таблица: ${sheet.name}`);
    console.log('✅ Выбрана таблица:', sheet);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="text-2xl">🌐</span>
            Подключение к Google
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            Подключите Google аккаунт для работы с Sheets
          </p>
          
          {!isConnected ? (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <div className="text-6xl mb-4">🌐</div>
              <h3 className="text-lg font-semibold mb-2">Google не подключен</h3>
              <p className="text-muted-foreground mb-4">
                Для работы с Google Sheets необходимо авторизоваться в Google аккаунте
              </p>
              <Button 
                onClick={handleConnect} 
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isLoading ? 'Подключение...' : 'Подключить Google'}
              </Button>
              <p className="text-xs text-gray-500 mt-2">
                РЕАЛЬНАЯ интеграция с Google Sheets API
              </p>
              <p className="text-xs text-green-500 mt-1">
                ВЕРСИЯ: 4.0 - РЕАЛЬНАЯ интеграция с Google OAuth
              </p>
              <p className="text-xs text-blue-500 mt-1">
                Подключитесь к вашему Google аккаунту для доступа к таблицам
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div>
                    <p className="font-medium text-green-800">Google подключен</p>
                    <p className="text-sm text-green-600">{email}</p>
                  </div>
                </div>
                <div className="text-green-600 text-sm">Активен</div>
              </div>
              
              {selectedSheet && (
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <div>
                      <p className="font-medium text-blue-800">Выбрана таблица</p>
                      <p className="text-sm text-blue-600">{selectedSheet.name}</p>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="flex gap-3">
                <Button 
                  onClick={handleSelectSheet}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {selectedSheet ? 'Изменить таблицу' : 'Выбрать Google Sheet'}
                </Button>
                <Button 
                  onClick={handleDisconnect} 
                  variant="outline"
                  className="border-red-300 text-red-600 hover:bg-red-50"
                >
                  Отключить
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Модальное окно для выбора таблиц */}
      {showSheetsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Выберите Google Sheet</h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {spreadsheets.map((sheet) => (
                <button
                  key={sheet.id}
                  onClick={() => handleSheetSelection(sheet)}
                  className="w-full p-3 text-left border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="font-medium">{sheet.name}</div>
                  <div className="text-sm text-gray-500">ID: {sheet.id}</div>
                </button>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <Button 
                onClick={() => setShowSheetsModal(false)}
                variant="outline"
                className="flex-1"
              >
                Отмена
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
