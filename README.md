# plan-fit — Дизайн-планировщик интерьера

Веб- и мобильный сервис: пользователь загружает фотографию комнаты с размерами,
сервис подбирает мебель и отделочные материалы из реального каталога и
показывает варианты дизайна с расстановкой. Полное техническое задание — в
[issue #1](https://github.com/glsfull/plan-fit/issues/1).

> **Статус:** этап 1 дорожной карты (инфраструктура). Загрузка фото, генерация
> дизайна и интеграция с каталогом реализуются в следующих итерациях.

![Главная страница веб-приложения](docs/screenshots/web-home.png)

## Структура монорепозитория

```
/
├── backend/          Node.js + Express + TypeScript, REST API
│   ├── src/
│   │   ├── config/            загрузка и валидация переменных окружения
│   │   └── modules/
│   │       ├── health/        health-check эндпоинт
│   │       └── catalog/       клиент API Лемана ПРО (client credentials)
│   └── tests/                 тесты на node:test
├── frontend/         Next.js 15 (App Router, SSR), robots.txt, sitemap.xml, Schema.org
├── mobile/           React Native (каркас, нативные проекты генерируются отдельно)
├── docs/             документация, в т.ч. настройка self-hosted runner
├── .github/workflows/
│   ├── ci.yml        typecheck, тесты, сборка, проверка docker compose
│   └── deploy.yml    деплой на self-hosted runner
├── docker-compose.yml  PostgreSQL + Redis для локальной разработки
└── .env.example
```

## Быстрый старт

Требования: Node.js 20+, Docker с плагином `compose`.

```bash
cp .env.example .env

# 1. Поднять PostgreSQL и Redis
docker compose up -d --wait

# 2. Backend (http://localhost:3001/api/health)
cd backend && npm install && npm run dev

# 3. Frontend (http://localhost:3000)
cd frontend && npm install && npm run dev
```

Остановить инфраструктуру: `docker compose down` (с `-v` — вместе с данными).

## Проверки перед коммитом

```bash
cd backend  && npm run typecheck && npm test && npm run build
cd frontend && npm run build
```

Те же шаги выполняет workflow `CI` при каждом push и pull request.

## Переменные окружения

Все значения перечислены в [`.env.example`](.env.example). Секреты в коде не
хранятся: в production они приходят из GitHub Secrets, локально — из `.env`
(файл в `.gitignore`).

Доступ к Marketplace API Лемана ПРО выдаётся по заявке после подписания
договора мерчанта. Пока `LEMANA_CLIENT_ID` / `LEMANA_CLIENT_SECRET` не заданы,
`LemanaClient.isConfigured()` возвращает `false`, а запрос токена завершается
ошибкой `LemanaCredentialsMissingError` — остальная часть API работает штатно.

## CI/CD

* **CI** (`ci.yml`) — typecheck, тесты и сборка backend'а, сборка frontend'а,
  проверка, что `docker compose` поднимает PostgreSQL и Redis. По умолчанию
  выполняется на GitHub-hosted runner'ах; переменная репозитория
  `RUNNER_LABEL=self-hosted` переносит CI на собственный сервер.
* **Deploy** (`deploy.yml`) — сборка и рестарт через PM2 на self-hosted runner'е,
  уведомление в Telegram. Пропускается, пока не задана переменная
  `DEPLOY_ENABLED=true`, чтобы задание не висело в очереди без runner'а.

Пошаговая инструкция по установке runner'а и настройке секретов:
[docs/self-hosted-runner.md](docs/self-hosted-runner.md).
