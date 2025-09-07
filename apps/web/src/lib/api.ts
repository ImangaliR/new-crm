// API utility functions for Google OAuth and Sheets integration
// РЕАЛЬНАЯ интеграция с Google API

const API_BASE = 'https://93c74fa97d9c.ngrok-free.app/api';

export async function getGoogleAuthUrl(userId: string) {
  try {
    console.log('🔗 Получаю реальный OAuth URL для пользователя:', userId);
    const response = await fetch(`${API_BASE}/google/oauth/url?userId=${userId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Реальный OAuth URL получен:', data.url);
    return data;
  } catch (error) {
    console.error('❌ Ошибка при получении OAuth URL:', error);
    throw error;
  }
}

export async function getGoogleAccount(userId: string) {
  try {
    console.log('🔍 Проверяю реальный Google аккаунт для пользователя:', userId);
    const response = await fetch(`${API_BASE}/google/oauth/account?userId=${userId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Реальный аккаунт получен:', data);
    return data;
  } catch (error) {
    console.error('❌ Ошибка при проверке аккаунта:', error);
    throw error;
  }
}

export async function disconnectGoogle(userId: string) {
  try {
    console.log('🔌 Отключаю реальный Google аккаунт для пользователя:', userId);
    const response = await fetch(`${API_BASE}/google/oauth/disconnect`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Реальное отключение выполнено:', data);
    return data;
  } catch (error) {
    console.error('❌ Ошибка при отключении:', error);
    throw error;
  }
}

export async function getGoogleSpreadsheets(userId: string, query?: string) {
  try {
    console.log('📊 Получаю реальные Google Sheets для пользователя:', userId, 'query:', query);
    const url = query 
      ? `${API_BASE}/google/sheets?userId=${userId}&query=${encodeURIComponent(query)}`
      : `${API_BASE}/google/sheets?userId=${userId}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Реальные Sheets получены:', data);
    return data;
  } catch (error) {
    console.error('❌ Ошибка при получении Sheets:', error);
    throw error;
  }
}

export async function checkSheetAccess(userId: string, sheetId: string) {
  try {
    console.log('🔐 Проверяю реальный доступ к таблице:', sheetId);
    const response = await fetch(`${API_BASE}/google/sheets/access`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, sheetId }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Реальная проверка доступа выполнена:', data);
    return data;
  } catch (error) {
    console.error('❌ Ошибка при проверке доступа:', error);
    throw error;
  }
}

export async function getSheetsSettings(userId: string) {
  try {
    console.log('⚙️ Получаю реальные настройки Sheets для пользователя:', userId);
    const response = await fetch(`${API_BASE}/google/sheets/settings?userId=${userId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Реальные настройки получены:', data);
    return data;
  } catch (error) {
    console.error('❌ Ошибка при получении настроек:', error);
    throw error;
  }
}

export async function updateSheetsSettings(userId: string, settings: any) {
  try {
    console.log('💾 Обновляю реальные настройки Sheets для пользователя:', userId, settings);
    const response = await fetch(`${API_BASE}/google/sheets/settings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, ...settings }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Реальные настройки обновлены:', data);
    return data;
  } catch (error) {
    console.error('❌ Ошибка при обновлении настроек:', error);
    throw error;
  }
}
