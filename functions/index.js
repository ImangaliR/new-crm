const functions = require('firebase-functions');
const fetch = require('node-fetch');

// API прокси функция
exports.apiProxy = functions.https.onRequest(async (req, res) => {
  // Устанавливаем CORS заголовки
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // Обрабатываем preflight запросы
  if (req.method === 'OPTIONS') {
    res.status(200).send();
    return;
  }

  try {
    // Получаем путь API из URL
    const apiPath = req.path;
    
    // Формируем URL для ngrok
    const ngrokUrl = 'https://9440c2dd193e.ngrok-free.app';
    const targetUrl = `${ngrokUrl}${apiPath}`;
    
    console.log(`🔄 Проксирую запрос: ${req.method} ${apiPath} → ${targetUrl}`);

    // Копируем заголовки
    const headers = { ...req.headers };
    delete headers.host; // Удаляем host заголовок

    // Выполняем запрос к ngrok API
    const response = await fetch(targetUrl, {
      method: req.method,
      headers: headers,
      body: req.method !== 'GET' ? JSON.stringify(req.body) : undefined,
    });

    // Получаем данные ответа
    const data = await response.text();
    
    // Устанавливаем статус и заголовки
    res.status(response.status);
    
    // Копируем заголовки ответа
    response.headers.forEach((value, key) => {
      if (key.toLowerCase() !== 'access-control-allow-origin') {
        res.set(key, value);
      }
    });

    // Отправляем ответ
    res.send(data);
    
    console.log(`✅ Прокси успешен: ${response.status} ${apiPath}`);

  } catch (error) {
    console.error(`❌ Ошибка прокси: ${error.message}`);
    
    res.status(500).json({
      error: 'API прокси ошибка',
      message: error.message,
      path: req.path
    });
  }
});
