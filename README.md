# MoneyBox

MoneyBox — приложение для создания финансовых целей, управления накоплениями и отслеживания денежных операций.

**Открыть приложение:**  
https://stonkser7.github.io/MoneyBox-Frontend/

## 1. Требования

Для использования приложения необходимы:

- Docker Desktop (Windows) или Docker Engine с Docker Compose (Linux/macOS).
- Git для загрузки серверной части.
- Подключение к интернету для загрузки Docker-образов.

**Node.js и npm устанавливать не требуется.** Пользовательский интерфейс уже опубликован на GitHub Pages.

## 2. Запуск приложения

### Шаг 1. Скачать серверную часть

Откройте терминал и выполните:

```powershell
git clone https://github.com/Stonkser7/MoneyBox.git
```

Перейдите в папку проекта:

```powershell
cd MoneyBox
```

### Шаг 2. Настроить подключение к базе данных

Создайте файл `.env` на основе примера:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**Linux/macOS:**

```bash
cp .env.example .env
```

Откройте созданный файл `.env` и укажите собственный пароль базы данных в параметре `DB_PASSWORD`.

Остальные параметры можно оставить без изменений при использовании стандартной конфигурации.

Не публикуйте файл `.env` и не передавайте пароль третьим лицам.

### Шаг 3. Скачать Docker-образы

Выполните команду:

```powershell
docker compose -f compose.release.yaml pull
```

Будут загружены необходимые образы:

- Backend приложения MoneyBox;
- PostgreSQL.

Используемый Docker-образ Backend:

```text
ghcr.io/stonkser7/moneybox:latest
```

### Шаг 4. Запустить приложение

Выполните:

```powershell
docker compose -f compose.release.yaml up -d
```

Docker Compose автоматически запустит серверное приложение и базу данных.

### Шаг 5. Проверить работу сервера

Выполните:

```powershell
docker compose -f compose.release.yaml ps
```

Контейнеры должны быть запущены. База данных должна иметь статус `healthy`.

Проверить работоспособность Backend можно в браузере:

- API: http://localhost:8000/
- Проверка состояния сервера: http://localhost:8000/health
- Документация API: http://localhost:8000/docs

## 3. Использование приложения

После запуска Backend:

1. Откройте [MoneyBox](https://stonkser7.github.io/MoneyBox-Frontend/) в браузере.
2. Введите адрес сервера:

   ```text
   http://localhost:8000
   ```

3. Нажмите кнопку подключения.
4. После успешной проверки сервера откроется основной интерфейс приложения.

В приложении доступны следующие возможности:

- Создание копилок с указанием названия и целевой суммы.
- Просмотр списка созданных копилок.
- Отображение текущего баланса и прогресса накопления.
- Пополнение копилок.
- Снятие накопленных средств.
- Просмотр истории денежных операций.
- Удаление копилок.

Данные сохраняются в базе PostgreSQL и остаются доступными после перезапуска приложения.

**Важно:** адрес `localhost` означает, что Backend должен быть запущен на том же компьютере, на котором открыт браузер. Для подключения к серверу на другом компьютере необходимо использовать его доступный сетевой адрес и обеспечить сетевой доступ к Backend.

## 4. Управление приложением

Все команды выполняются в терминале из папки `MoneyBox`, где находится файл `compose.release.yaml`.

**Посмотреть состояние контейнеров:**

```powershell
docker compose -f compose.release.yaml ps
```

**Остановить приложение:**

```powershell
docker compose -f compose.release.yaml stop
```

**Запустить остановленное приложение:**

```powershell
docker compose -f compose.release.yaml start
```

**Перезапустить Backend:**

```powershell
docker compose -f compose.release.yaml restart app
```

**Посмотреть логи Backend:**

```powershell
docker compose -f compose.release.yaml logs -f app
```

**Остановить приложение и удалить контейнеры:**

```powershell
docker compose -f compose.release.yaml down
```

При обычной остановке данные базы PostgreSQL сохраняются в Docker Volume `postgres_data`.

**Внимание!** Команда:

```powershell
docker compose -f compose.release.yaml down -v
```

удаляет также том базы данных. Все сохранённые копилки и операции будут потеряны. Не используйте её без необходимости.

## 5. Устранение возможных проблем

### Не открывается приложение

Проверьте, запущен ли Docker Desktop и работают ли контейнеры:

```powershell
docker compose -f compose.release.yaml ps
```

### Backend недоступен

Посмотрите логи:

```powershell
docker compose -f compose.release.yaml logs --tail=100 app
```

Также проверьте состояние базы данных и правильность параметра `DB_PASSWORD` в `.env`.

### Ошибка подключения к порту

Убедитесь, что порты `8000` и `5433` не заняты другими приложениями.

### Не удаётся подключиться с сайта к серверу

Убедитесь, что Backend запущен и доступен по адресу:

```text
http://localhost:8000/health
```

Также проверьте, что браузеру разрешены необходимые сетевые запросы.

## 6. Репозитории проекта

**Frontend:**  
https://github.com/Stonkser7/MoneyBox-Frontend

**Backend:**  
https://github.com/Stonkser7/MoneyBox

**Docker Image:**  
`ghcr.io/stonkser7/moneybox:latest`

**Опубликованное приложение:**  
https://stonkser7.github.io/MoneyBox-Frontend/
