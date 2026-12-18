import { useState } from "react";

import {
    getTransactions,
    createTransaction,
} from "../services/api";

function formatMoney(value) {
    return new Intl.NumberFormat("ru-RU", {
        style: "currency",
        currency: "RUB",
    }).format(Number(value));
}

function formatDate(value) {
    return new Date(value).toLocaleString("ru-RU");
}

function TransactionsPanel({ goalId, onTransactionChanged }) {
    const [transactions, setTransactions] = useState([]);
    const [amount, setAmount] = useState("");
    const [operationType, setOperationType] = useState("deposit");

    const [showHistory, setShowHistory] = useState(false);
    const [historyLoaded, setHistoryLoaded] = useState(false);

    const [loadingHistory, setLoadingHistory] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Загрузка истории операций
    async function loadTransactions() {
        try {
            setLoadingHistory(true);
            setError("");

            const data = await getTransactions(goalId);

            setTransactions(data);
            setHistoryLoaded(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoadingHistory(false);
        }
    }

    // Открытие и закрытие истории
    async function handleToggleHistory() {
        const nextState = !showHistory;

        setShowHistory(nextState);

        if (nextState && !historyLoaded) {
            await loadTransactions();
        }
    }

    // Создание операции
    async function handleSubmit(event) {
        event.preventDefault();

        const parsedAmount = Number(amount);

        if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
            setError("Введите корректную сумму.");
            return;
        }

        try {
            setSubmitting(true);
            setError("");

            await createTransaction(
                goalId,
                parsedAmount,
                operationType
            );

            setAmount("");

            // Обновляем баланс и прогресс копилки
            await onTransactionChanged?.();

            // Обновляем историю
            await loadTransactions();

            setShowHistory(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section className="transactions-panel">
            <h4>Операции с копилкой</h4>

            <form
                className="transaction-form"
                onSubmit={handleSubmit}
            >
                <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Сумма операции"
                    value={amount}
                    onChange={(event) =>
                        setAmount(event.target.value)
                    }
                    required
                />

                <select
                    value={operationType}
                    onChange={(event) =>
                        setOperationType(event.target.value)
                    }
                >
                    <option value="deposit">
                        Пополнение
                    </option>

                    <option value="withdrawal">
                        Снятие
                    </option>
                </select>

                <button
                    type="submit"
                    disabled={submitting}
                >
                    {submitting ? "Обработка..." : "Выполнить"}
                </button>
            </form>

            {error && (
                <p className="error-message" role="alert">
                    {error}
                </p>
            )}

            <button
                type="button"
                className="history-toggle"
                onClick={handleToggleHistory}
                aria-expanded={showHistory}
            >
                {showHistory
                    ? "Скрыть историю"
                    : "Показать историю операций"}
            </button>

            {showHistory && (
                <div className="transactions-history">
                    <h4>История операций</h4>

                    {loadingHistory ? (
                        <p>Загрузка истории...</p>
                    ) : transactions.length === 0 ? (
                        <p>Операций пока нет.</p>
                    ) : (
                        <div className="transactions-list">
                            {transactions.map((transaction) => {
                                const isDeposit =
                                    transaction.operation_type === "deposit";

                                return (
                                    <article
                                        className="transaction-item"
                                        key={transaction.id}
                                    >
                                        <div>
                                            <strong>
                                                {isDeposit
                                                    ? "Пополнение"
                                                    : "Снятие"}
                                            </strong>

                                            <p>
                                                {formatDate(
                                                    transaction.created_at
                                                )}
                                            </p>
                                        </div>

                                        <strong
                                            className={
                                                isDeposit
                                                    ? "deposit-amount"
                                                    : "withdrawal-amount"
                                            }
                                        >
                                            {isDeposit ? "+" : "−"}
                                            {formatMoney(transaction.amount)}
                                        </strong>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

export default TransactionsPanel;
