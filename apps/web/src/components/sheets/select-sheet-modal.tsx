'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, ChevronLeft, ChevronRight, FileSpreadsheet, User, Calendar, Database, X, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { getGoogleSpreadsheets } from '@/lib/api';

interface GoogleSpreadsheet {
  id: string;
  name: string;
  modifiedTime: string;
  iconLink: string;
  webViewLink: string;
  owners?: { emailAddress: string }[];
}

interface SpreadsheetsResponse {
  files: GoogleSpreadsheet[];
  nextPageToken?: string;
}

interface SelectSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (sheetId: string, sheetUrl?: string) => void;
  userId: string;
}

export function SelectSheetModal({ isOpen, onClose, onSelect, userId }: SelectSheetModalProps) {
  const [spreadsheets, setSpreadsheets] = useState<GoogleSpreadsheet[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadSpreadsheets();
    }
  }, [isOpen, searchQuery]);

  const loadSpreadsheets = async (pageToken?: string) => {
    setLoading(true);
    try {
      const data = await getGoogleSpreadsheets(userId, searchQuery);
      
      if (pageToken) {
        setSpreadsheets(prev => [...prev, ...data.sheets]);
      } else {
        setSpreadsheets(data.sheets);
      }
    } catch (error) {
      console.error('Failed to load spreadsheets:', error);
      toast.error('Ошибка загрузки таблиц');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadSpreadsheets();
  };

  const handleLoadMore = () => {
    if (nextPageToken) {
      loadSpreadsheets(nextPageToken);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleSelect = (sheetId: string, sheetUrl?: string) => {
    onSelect(sheetId, sheetUrl);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 border-b border-blue-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Database className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Выбор Google таблицы</h2>
                <p className="text-slate-600">Выберите таблицу для синхронизации с CRM</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-blue-100 rounded-xl transition-colors"
            >
              <X className="w-6 h-6 text-slate-600" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="p-6 border-b border-slate-200">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                type="text"
                placeholder="Поиск по названию таблицы..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-3 rounded-xl border-slate-200 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Поиск...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Найти
                </>
              )}
            </Button>
          </form>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading && spreadsheets.length === 0 ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-slate-600">Загрузка таблиц...</p>
            </div>
          ) : spreadsheets.length === 0 ? (
            <div className="text-center py-12">
              <Database className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-700 mb-2">Таблицы не найдены</h3>
              <p className="text-slate-600">Попробуйте изменить поисковый запрос</p>
            </div>
          ) : (
            <div className="space-y-3">
              {spreadsheets.map((sheet) => (
                <div
                  key={sheet.id}
                  className="flex items-center space-x-4 p-4 border border-slate-200 rounded-2xl hover:bg-slate-50 hover:border-blue-300 cursor-pointer transition-all duration-200 group"
                  onClick={() => handleSelect(sheet.id, sheet.webViewLink)}
                >
                  <div className="p-3 bg-green-100 rounded-xl group-hover:bg-green-200 transition-colors">
                    <FileSpreadsheet className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                      {sheet.name}
                    </h4>
                    <p className="text-sm text-slate-500">
                      Изменено: {formatDate(sheet.modifiedTime)}
                    </p>
                    {sheet.owners && sheet.owners.length > 0 && (
                      <p className="text-xs text-slate-400">
                        Владелец: {sheet.owners[0].emailAddress}
                      </p>
                    )}
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <ArrowRight className="w-5 h-5 text-blue-500" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Load More */}
          {hasMore && (
            <div className="text-center pt-6">
              <Button
                onClick={handleLoadMore}
                disabled={loading}
                variant="outline"
                className="border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300 rounded-xl"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                    Загрузка...
                  </>
                ) : (
                  'Загрузить еще'
                )}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
