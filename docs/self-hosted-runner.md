# Настройка self-hosted GitHub Actions Runner

Этот шаг выполняется вручную на сервере — у CI нет доступа к вашей инфраструктуре.
Ниже полная последовательность для Ubuntu 22.04.

## 1. Получить токен регистрации

В репозитории: **Settings → Actions → Runners → New self-hosted runner → Linux x64**.
На странице будет одноразовый токен вида `A...` — он действует один час.

## 2. Установить runner

```bash
sudo useradd -m -s /bin/bash github-runner
sudo usermod -aG docker github-runner   # нужен для job'а docker compose
sudo mkdir -p /opt/github-runner && sudo chown github-runner:github-runner /opt/github-runner
sudo -u github-runner bash <<'SETUP'
cd /opt/github-runner

# Актуальная версия runner'а
RUNNER_VERSION=$(curl -fsSL https://api.github.com/repos/actions/runner/releases/latest \
  | grep -oP '"tag_name": "v\K[^"]+')
curl -fsSL -o actions-runner.tar.gz \
  "https://github.com/actions/runner/releases/download/v${RUNNER_VERSION}/actions-runner-linux-x64-${RUNNER_VERSION}.tar.gz"
tar xzf actions-runner.tar.gz && rm actions-runner.tar.gz

./config.sh --unattended \
  --url https://github.com/glsfull/plan-fit \
  --token "СЕКРЕТНЫЙ_ТОКЕН" \
  --name production-runner \
  --labels self-hosted,linux,x64,production \
  --work _work
SETUP
```

## 3. Запустить как сервис

```bash
cd /opt/github-runner
sudo ./svc.sh install github-runner
sudo ./svc.sh start
sudo ./svc.sh status
```

Проверка: **Settings → Actions → Runners** — runner должен быть в статусе **Idle**.

## 4. Подготовить окружение на сервере

```bash
# Node.js 20 + PM2
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pm2
sudo -u github-runner pm2 startup systemd -u github-runner --hp /home/github-runner

# Docker для PostgreSQL и Redis
sudo apt-get install -y docker.io docker-compose-plugin
```

## 5. Включить деплой

Workflow `deploy.yml` намеренно пропускается, пока runner не зарегистрирован —
иначе задание встало бы в очередь навсегда. После шага 3:

1. **Settings → Environments → New environment** → `production` (при необходимости
   `staging`), добавить protection rules.
2. **Settings → Secrets and variables → Actions → Variables** → `DEPLOY_ENABLED = true`.
   Дополнительно можно задать `SITE_URL` и `RUNNER_LABEL = self-hosted` (тогда на
   self-hosted runner'е будет выполняться и CI).
3. **Secrets** — добавить значения из таблицы ниже.

| Секрет | Описание |
| --- | --- |
| `LEMANA_CLIENT_ID` | Client ID для API Лемана ПРО |
| `LEMANA_CLIENT_SECRET` | Client Secret для API Лемана ПРО |
| `DB_PASSWORD` | Пароль PostgreSQL |
| `REDIS_PASSWORD` | Пароль Redis |
| `S3_ACCESS_KEY` | Ключ доступа к S3-хранилищу |
| `S3_SECRET_KEY` | Секретный ключ S3 |
| `TELEGRAM_BOT` | Токен бота для уведомлений |
| `CHAT_ID` | ID чата для уведомлений |

## 6. Откат (rollback)

PM2 хранит предыдущий процесс, поэтому откат — это возврат к предыдущему коммиту
и повторный запуск деплоя:

```bash
sudo -u github-runner bash -c 'cd /opt/github-runner/_work/plan-fit/plan-fit && git checkout <ПРЕДЫДУЩИЙ_SHA>'
# затем запустить workflow вручную: Actions → Deploy to Production → Run workflow
```
