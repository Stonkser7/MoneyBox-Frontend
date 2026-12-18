import { useState } from "react";

import GoalsList from "./components/GoalsList";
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
                <main className="dashboard-page">
                    <div className="dashboard-heading">
                        <div>
                            <h1>Мои копилки</h1>
                            <p>
                                Подключённый сервер: {savedServerUrl}
                            </p>
                        </div>

                        <button
                            className="dashboard-change-server"
                            onClick={handleChangeServer}
                        >
                            Изменить сервер
                        </button>
                    </div>

                    <GoalsList />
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
