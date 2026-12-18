import { useState } from "react";

import ServerSettings from "./components/ServerSettings";

import {
    getSavedServerUrl,
    clearSavedServerUrl,
} from "./utils/serverUrl";

import "./App.css";


function App() {

    // Получаем адрес, сохранённый при предыдущем запуске
    const [savedServerUrl, setSavedServerUrl] = useState(
        () => getSavedServerUrl()
    );

    // Состояние успешного подключения
    const [isConnected, setIsConnected] = useState(false);


    // Вызывается после успешной проверки сервера
    function handleConnected(url) {
        setSavedServerUrl(url);
        setIsConnected(true);
    }


    // Позволяет подключиться к другому серверу
    function handleChangeServer() {
        clearSavedServerUrl();
        setSavedServerUrl("");
        setIsConnected(false);
    }


    return (
        <div className="app">

            <header className="app-header">
                <div className="header-content">
                    <div className="brand">
                        <span className="brand-icon">₽</span>
                        <span>Moneybox</span>
                    </div>

                    <span className="header-label">
                        Денежная копилка
                    </span>
                </div>
            </header>


            {isConnected ? (

                <main className="connected-page">

                    <section className="connected-card">

                        <div className="success-icon">
                            ✓
                        </div>

                        <h1>Сервер подключён!</h1>

                        <p>
                            Соединение с Moneybox API установлено.
                        </p>

                        <div className="server-address">
                            <span>Адрес сервера</span>
                            <strong>{savedServerUrl}</strong>
                        </div>

                        <div className="connected-notice">
                            Подключение работает. На следующем этапе
                            добавим загрузку и управление копилками.
                        </div>

                        <button
                            className="change-server-button"
                            onClick={handleChangeServer}
                        >
                            Изменить сервер
                        </button>

                    </section>

                </main>

            ) : (

                <ServerSettings
                    initialValue={savedServerUrl}
                    onConnected={handleConnected}
                />

            )}

        </div>
    );
}


export default App;
