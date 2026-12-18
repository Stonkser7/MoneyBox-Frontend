
const STORAGE_KEY = "moneybox_server_url";

/**
 * Проверяет и нормализует адрес сервера.
 *
 * Например:
 * localhost:8000 -> http://localhost:8000
 * http://localhost:8000/ -> http://localhost:8000
 */
export function normalizeServerUrl(value) {
    const input = value.trim();

    if (!input) {
        throw new Error("Введите адрес сервера");
    }

    // Если пользователь не указал протокол,
    // автоматически добавляем http://
    const address = /^https?:\/\//i.test(input)
        ? input
        : `http://${input}`;

    let url;

    try {
        url = new URL(address);
    } catch {
        throw new Error("Некорректный адрес сервера");
    }

    // Разрешаем только HTTP и HTTPS
    if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error("Разрешены только HTTP и HTTPS");
    }

    // Не разрешаем адреса с логином и паролем
    if (url.username || url.password) {
        throw new Error("Адрес не должен содержать логин или пароль");
    }

    // Наш сервер ожидается в корне адреса
    if (url.pathname !== "/" || url.search || url.hash) {
        throw new Error(
            "Укажите адрес сервера без дополнительных путей"
        );
    }

    return url.origin;
}


/**
 * Сохраняет адрес сервера в localStorage.
 */
export function saveServerUrl(value) {
    const normalizedUrl = normalizeServerUrl(value);

    try {
        localStorage.setItem(STORAGE_KEY, normalizedUrl);
    } catch {
        throw new Error(
            "Не удалось сохранить адрес в браузере"
        );
    }

    return normalizedUrl;
}


/**
 * Получает сохранённый адрес сервера.
 */
export function getSavedServerUrl() {
    try {
        const savedUrl = localStorage.getItem(STORAGE_KEY);

        if (!savedUrl) {
            return "";
        }

        return normalizeServerUrl(savedUrl);
    } catch {
        return "";
    }
}


/**
 * Удаляет сохранённый адрес сервера.
 */
export function clearSavedServerUrl() {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch {
        // Браузер может запрещать доступ к localStorage.
    }
}
