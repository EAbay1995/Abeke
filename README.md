# Abeke

Notification System API

## Установка

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev
```

## Запуск

```bash
npm run dev
```

## API Эндпоинты

### GET /api/v1/notifications

Получение списка уведомлений с пагинацией

**Query параметры:**
- `page` (number, optional) - номер страницы (по умолчанию: 1)
- `limit` (number, optional) - количество элементов на странице (по умолчанию: 20)
- `unread` (boolean, optional) - фильтр по непрочитанным (true) или прочитанным (false)

**Headers:**
- `x-user-id` (required) - ID пользователя

**Ответ:**
```json
{
  "data": [
    {
      "id": "clxxx",
      "userId": "user123",
      "title": "Новое уведомление",
      "message": "Текст уведомления",
      "type": "info",
      "isRead": false,
      "createdAt": "2025-11-08T10:00:00.000Z",
      "updatedAt": "2025-11-08T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5,
    "unreadCount": 15
  }
}
```

**Примеры:**
- `GET /api/v1/notifications` - все уведомления
- `GET /api/v1/notifications?unread=true` - только непрочитанные
- `GET /api/v1/notifications?page=2&limit=10` - вторая страница по 10 элементов

### PATCH /api/v1/notifications

Отметить уведомление(я) как прочитанное

**Query параметры:**
- `id` (string, optional) - ID конкретного уведомления

**Headers:**
- `x-user-id` (required) - ID пользователя

**Поведение:**
- С параметром `id` - отмечает одно уведомление как прочитанное
- Без параметра `id` - отмечает все непрочитанные уведомления как прочитанные

**Ответ (с id):**
```json
{
  "message": "Notification marked as read",
  "data": {
    "id": "clxxx",
    "isRead": true,
    ...
  }
}
```

**Ответ (без id):**
```json
{
  "message": "All notifications marked as read",
  "count": 15
}
```

**Примеры:**
- `PATCH /api/v1/notifications?id=clxxx` - отметить одно
- `PATCH /api/v1/notifications` - отметить все

### DELETE /api/v1/notifications

Удалить уведомление(я)

**Query параметры:**
- `id` (string, optional) - ID конкретного уведомления

**Headers:**
- `x-user-id` (required) - ID пользователя

**Поведение:**
- С параметром `id` - удаляет конкретное уведомление
- Без параметра `id` - удаляет все прочитанные уведомления

**Ответ (с id):**
```json
{
  "message": "Notification deleted"
}
```

**Ответ (без id):**
```json
{
  "message": "All read notifications deleted",
  "count": 10
}
```

**Примеры:**
- `DELETE /api/v1/notifications?id=clxxx` - удалить одно
- `DELETE /api/v1/notifications` - удалить все прочитанные

## База данных

Схема PostgreSQL с таблицами:
- `User` - пользователи
- `Notification` - уведомления с индексами для оптимизации