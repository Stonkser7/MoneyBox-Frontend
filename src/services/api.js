
import { getSavedServerUrl } from "../utils/serverUrl";

async function request(path, options = {}) {
    const serverUrl = getSavedServerUrl();

    if (!serverUrl) {
        throw new Error("Сначала настройте адрес сервера.");
    }

    let response;

    try {
        response = await fetch(`${serverUrl}${path}`, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...options.headers,
            },
        });
    } catch {
        throw new Error(
            "Не удалось связаться с сервером. Проверьте его доступность и адрес."
        );
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const detail = data?.detail;

        throw new Error(
            typeof detail === "string"
                ? detail
                : `Ошибка сервера: ${response.status}`
        );
    }

    return data;
}

// Получить список целей
export function getGoals() {
    return request("/goals");
}

// Получить одну цель
export function getGoal(goalId) {
    return request(`/goals/${goalId}`);
}

// Создать цель
export function createGoal(name, targetAmount) {
    return request("/goals", {
        method: "POST",
        body: JSON.stringify({
            name,
            target_amount: targetAmount,
        }),
    });
}

// Удалить цель
export function deleteGoal(goalId) {
    return request(`/goals/${goalId}`, {
        method: "DELETE",
    });
}

// Получить операции по цели
export function getTransactions(goalId) {
    return request(`/goals/${goalId}/transactions`);
}

// Создать операцию пополнения или снятия
export function createTransaction(goalId, amount, operationType) {
    return request(`/goals/${goalId}/transactions`, {
        method: "POST",
        body: JSON.stringify({
            amount,
            operation_type: operationType,
        }),
    });
}
