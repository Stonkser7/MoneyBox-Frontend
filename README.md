
# MoneyBox Frontend

React-интерфейс для приложения MoneyBox.

## Технологии

- React
- Vite
- JavaScript
- Vitest
- React Testing Library
- ESLint
- GitHub Actions
- GitHub Pages

## Запуск frontend

Установите Node.js 22 или новее.

Установите зависимости:

```bash
npm ci
```

Запустите приложение:

```bash
npm run dev
```

## Проверки

```bash
npm run lint
npm run test:run
npm run build
```

Общая проверка:

```bash
npm run check
```

## Backend

Backend проекта:

https://github.com/Stonkser7/MoneyBox

Docker image:

`ghcr.io/stonkser7/moneybox:latest`

Для запуска backend необходимо скачать его репозиторий,
создать `.env` на основе `.env.example`,
указать пароль базы данных и выполнить:

```bash
docker compose -f compose.release.yaml pull
docker compose -f compose.release.yaml up -d
```

После запуска API доступен по адресу:

`http://localhost:8000`

Документация API:

`http://localhost:8000/docs`

## Публикация

Frontend размещён на GitHub Pages:

https://stonkser7.github.io/MoneyBox-Frontend/
