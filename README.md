# URL Checker Service

Сервис асинхронной проверки списка URL.

## Стек

- **Backend:** NestJS, TypeScript, in-memory хранилище
- **Frontend:** React, TypeScript, Zustand, Vite

## Запуск через Docker

```bash
docker-compose up --build
```

- Frontend: http://localhost:80
- Backend API: http://localhost:3210

## Ручной запуск

### Backend

```bash
cd backend
npm install
npm run start:dev
```

Сервер запустится на http://localhost:3210

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Приложение запустится на http://localhost:5173

## API

| Метод    | Путь            | Описание                        |
|----------|-----------------|---------------------------------|
| `POST`   | `/api/jobs`     | Создать задание со списком URL  |
| `GET`    | `/api/jobs`     | Получить список заданий         |
| `GET`    | `/api/jobs/:id` | Получить детали задания         |
| `DELETE` | `/api/jobs/:id` | Отменить задание                |

### POST /api/jobs

```json
{
  "urls": ["https://example.com", "https://google.com"]
}
```

Ответ: `{ "jobId": "uuid" }`
