
import { useState } from "react";

import { normalizeServerUrl, saveServerUrl } from "../utils/serverUrl";


function getAddressSpace(url) {
    const hostname = new URL(url).hostname.toLowerCase();

    // Loopback: localhost, 127.0.0.1, ::1
    if (
        hostname === "localhost" ||
        hostname === "127.0.0.1" ||
        hostname === "[::1]"
    ) {
        return "loopback";
    }

    // Частные IPv4-адреса локальной сети
    const isPrivateIpv4 =
        /^10\./.test(hostname) ||
        /^192\.168\./.test(hostname) ||
        /^172\.(1[6-9]|2\d|3[01])\./.test(hostname);

    if (isPrivateIpv4 || hostname.endsWith(".local")) {
        return "local";
    }

    return null;
}


function ServerSettings({ initialValue = "", onConnected }) {
    const [serverAddress, setServerAddress] = useState(initialValue);

    const [status, setStatus] = useState("idle");
    const [message, setMessage] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();

        setStatus("checking");
        setMessage("");

        let normalizedUrl;

        // Проверяем введённый адрес
        try {
            normalizedUrl = normalizeServerUrl(serverAddress);
        } catch (error) {
            setStatus("error");
            setMessage(error.message);
            return;
        }

        const controller = new AbortController();

        const timeoutId = window.setTimeout(() => {
            controller.abort();
        }, 8000);

        try {
            // Отправляем запрос на проверку сервера
            const requestOptions = {
                method: "GET",
                mode: "cors",
                signal: controller.signal,
            };

            // Современные браузеры могут требовать
            // указания адресного пространства для локального сервера.
            const addressSpace = getAddressSpace(normalizedUrl);

            if (addressSpace) {
                requestOptions.targetAddressSpace = addressSpace;
            }

            const response = await fetch(
                `${normalizedUrl}/health`,
                requestOptions
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || `Ошибка сервера: ${response.status}`
                );
            }

            if (
                data.status !== "ok" ||
                data.database !== "connected"
            ) {
                throw new Error(
                    "Сервер ответил, но база данных недоступна"
                );
            }

            // Сохраняем адрес только после успешной проверки
            const savedUrl = saveServerUrl(normalizedUrl);

            setServerAddress(savedUrl);
            setStatus("success");
            setMessage("Сервер успешно подключён!");

            if (onConnected) {
                onConnected(savedUrl);
            }

        } catch (error) {

            setStatus("error");

            if (error.name === "AbortError") {
                setMessage(
                    "Сервер не ответил за 8 секунд. Проверьте его доступность."
                );
            } else if (error instanceof TypeError) {
                setMessage(
                    "Не удалось подключиться. Проверьте адрес, запуск сервера, настройки CORS и разрешение браузера на доступ к локальной сети."
                );
            } else {
                setMessage(error.message);
            }

        } finally {
            window.clearTimeout(timeoutId);
        }
    }


    return (
        <main className="connection-page">

            <section className="connection-card">

                <div className="connection-icon">
                    <span>₽</span>
                </div>

                <h1>Moneybox</h1>

                <p className="connection-description">
                    Подключите сервер, чтобы управлять
                    своими накоплениями.
                </p>

                <form onSubmit={handleSubmit}>

                    <label htmlFor="server-address">
                        Адрес сервера
                    </label>

                    <input
                        id="server-address"
                        type="text"
                        value={serverAddress}
                        onChange={(event) => {
                            setServerAddress(event.target.value);
                            setStatus("idle");
                            setMessage("");
                        }}
                        placeholder="http://localhost:8000"
                        autoComplete="url"
                        required
                    />

                    <p className="input-hint">
                        Например: http://localhost:8000
                    </p>

                    <button
                        type="submit"
                        className="connect-button"
                        disabled={status === "checking"}
                    >
                        {status === "checking"
                            ? "Проверка соединения..."
                            : "Проверить подключение"}
                    </button>

                </form>

                {message && (
                    <div
                        className={`connection-message ${status}`}
                        role={status === "error" ? "alert" : "status"}
                    >
                        {message}
                    </div>
                )}

                <div className="connection-footer">
                    Moneybox API · Подключение к серверу
                </div>

            </section>

        </main>
    );
}


export default ServerSettings;
