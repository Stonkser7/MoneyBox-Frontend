import { useEffect, useState } from "react";

import {
    getGoals,
    createGoal,
    deleteGoal,
} from "../services/api";

import TransactionsPanel from "./TransactionsPanel";

function formatMoney(value) {
    return new Intl.NumberFormat("ru-RU", {
        style: "currency",
        currency: "RUB",
    }).format(Number(value));
}

function GoalsList() {
    const [goals, setGoals] = useState([]);
    const [name, setName] = useState("");
    const [targetAmount, setTargetAmount] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Первоначальная загрузка копилок
    useEffect(() => {
        let ignore = false;

        getGoals()
            .then((data) => {
                if (ignore) return;

                setGoals(data);
                setError("");
            })
            .catch((err) => {
                if (!ignore) {
                    setError(err.message);
                }
            })
            .finally(() => {
                if (!ignore) {
                    setLoading(false);
                }
            });

        return () => {
            ignore = true;
        };
    }, []);

    // Повторная загрузка копилок
    async function loadGoals() {
        try {
            setError("");

            const data = await getGoals();
            setGoals(data);
        } catch (err) {
            setError(err.message);
        }
    }

    // Создание новой копилки
    async function handleCreate(event) {
        event.preventDefault();

        const amount = Number(targetAmount);

        if (!name.trim()) {
            setError("Введите название копилки.");
            return;
        }

        if (!Number.isFinite(amount) || amount <= 0) {
            setError("Укажите корректную целевую сумму.");
            return;
        }

        try {
            setSubmitting(true);
            setError("");

            await createGoal(name.trim(), amount);

            setName("");
            setTargetAmount("");

            await loadGoals();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    // Удаление копилки
    async function handleDelete(goalId) {
        const confirmed = window.confirm(
            "Вы действительно хотите удалить эту копилку?"
        );

        if (!confirmed) return;

        try {
            setError("");

            await deleteGoal(goalId);
            await loadGoals();
        } catch (err) {
            setError(err.message);
        }
    }

    if (loading) {
        return <p>Загрузка копилок...</p>;
    }

    return (
        <section className="goals-section">
            <h2>Мои копилки</h2>

            <form className="goal-form" onSubmit={handleCreate}>
                <input
                    type="text"
                    placeholder="Название копилки"
                    value={name}
                    maxLength={100}
                    onChange={(event) => setName(event.target.value)}
                    required
                />

                <input
                    type="number"
                    placeholder="Целевая сумма"
                    min="0.01"
                    step="0.01"
                    value={targetAmount}
                    onChange={(event) =>
                        setTargetAmount(event.target.value)
                    }
                    required
                />

                <button type="submit" disabled={submitting}>
                    {submitting ? "Создание..." : "Создать копилку"}
                </button>
            </form>

            {error && (
                <p className="error-message" role="alert">
                    {error}
                </p>
            )}

            {goals.length === 0 ? (
                <p className="empty-message">
                    У тебя пока нет копилок. Создай первую!
                </p>
            ) : (
                <div className="goals-list">
                    {goals.map((goal) => (
                        <article className="goal-card" key={goal.id}>
                            <div className="goal-card-header">
                                <h3>{goal.name}</h3>

                                <button
                                    type="button"
                                    className="delete-button"
                                    onClick={() => handleDelete(goal.id)}
                                >
                                    Удалить
                                </button>
                            </div>

                            <p>
                                Накоплено:{" "}
                                <strong>
                                    {formatMoney(goal.balance)}
                                </strong>
                            </p>

                            <p>
                                Цель:{" "}
                                <strong>
                                    {formatMoney(goal.target_amount)}
                                </strong>
                            </p>

                            <div className="progress-info">
                                <span>Выполнено</span>
                                <strong>
                                    {Number(goal.progress).toFixed(2)}%
                                </strong>
                            </div>

                            <div className="progress-bar">
                                <div
                                    className="progress-bar-fill"
                                    style={{
                                        width: `${Math.min(
                                            100,
                                            Math.max(
                                                0,
                                                Number(goal.progress) || 0
                                            )
                                        )}%`,
                                    }}
                                />
                            </div>

                            <TransactionsPanel
                                goalId={goal.id}
                                onTransactionChanged={loadGoals}
                            />
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default GoalsList;
