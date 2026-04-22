# Intelligent Task Manager

Веб-приложение для управления задачами с интеграцией LLM (Claude). Бэкенд — FastAPI + SQLAlchemy + SQLite, фронтенд — React + Vite.

## Реализованные функции

| ID | Функция | Статус |
|----|---------|--------|
| US-1 | CRUD задач (название, описание, приоритет, статус, срок) | ✅ |
| US-2 | Фильтрация по статусу, приоритету + текстовый поиск (серверная сторона) | ✅ |
| US-3 | LLM: Умная категоризация задачи | ✅ |
| US-4 | LLM: Декомпозиция на подзадачи | ✅ |
| US-5 | LLM: Предложение приоритета | ✅ |
| US-6 | LLM: Сводка нагрузки | ✅ |

---

## Быстрый старт (Docker)

```bash
cp .env.example .env
# Вставить ANTHROPIC_API_KEY в .env

docker compose up --build
```

Приложение доступно на **http://localhost**. Данные SQLite сохраняются в Docker volume `db_data`.

---

## Установка и запуск (без Docker)

### Требования

- Python 3.11+
- Node.js 18+
- Anthropic API Key (для LLM-функций)

---

### Бэкенд

```bash
cd backend

# Создать и активировать виртуальное окружение
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

# Установить зависимости
pip install -r requirements.txt

# Настроить переменные окружения
cp .env.example .env
# Открыть .env и вставить свой ANTHROPIC_API_KEY

# Запустить сервер
uvicorn app.main:app --reload --port 8000
```

API будет доступно на `http://localhost:8000`  
Документация: `http://localhost:8000/docs`

---

### Фронтенд

```bash
cd frontend

npm install
npm run dev
```

Приложение откроется на `http://localhost:5173`

---

## Архитектурные решения

### Бэкенд

```
backend/app/
├── config.py          # Pydantic Settings (env vars)
├── database.py        # SQLAlchemy engine + session + Base
├── models/            # SQLAlchemy ORM модели
├── schemas/           # Pydantic схемы (request/response/LLM)
├── repositories/      # Слой доступа к данным (SQL-запросы изолированы здесь)
├── services/          # Бизнес-логика (task_service, llm_service)
└── routers/           # FastAPI роутеры (tasks, llm)
```

**Разделение ответственности:** Router → Service → Repository → Model. Бизнес-логика не попадает в роутеры, SQL — только в репозитории.

**API версионирование:** все эндпоинты под префиксом `/api/v1`.

**LLM:** все промпты требуют JSON-ответа с чёткой схемой, есть парсинг markdown code blocks и структурированные ошибки при невалидном выводе.

**БД:** SQLite для zero-config запуска. Таблицы создаются автоматически при старте (`Base.metadata.create_all`). Для production — заменить DATABASE_URL на PostgreSQL.

### Фронтенд

- React 18 hooks (useState, useEffect, useCallback) — без Redux, достаточно для MVP
- Vite proxy `/api → localhost:8000` — никаких CORS-проблем в dev
- Компоненты: App (state) → FilterBar, TaskList → TaskCard (LLM actions inline), TaskForm, WorkloadSummary
- Индикаторы загрузки на каждой LLM-кнопке, toast для ошибок
- Поиск с debounce 300ms (не спамит API)

---

## Эндпоинты API

| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/v1/tasks` | Список задач (фильтры: status, priority, search, due_before, due_after) |
| POST | `/api/v1/tasks` | Создать задачу |
| GET | `/api/v1/tasks/{id}` | Получить задачу |
| PATCH | `/api/v1/tasks/{id}` | Обновить задачу (частичное) |
| DELETE | `/api/v1/tasks/{id}` | Удалить задачу |
| POST | `/api/v1/llm/tasks/{id}/categorize` | LLM: категория |
| POST | `/api/v1/llm/tasks/{id}/decompose` | LLM: декомпозиция |
| POST | `/api/v1/llm/tasks/{id}/suggest-priority` | LLM: приоритет |
| POST | `/api/v1/llm/workload-summary` | LLM: сводка нагрузки |

