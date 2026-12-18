
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
    render,
    screen,
    waitFor,
    within,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import TransactionsPanel from "./TransactionsPanel";

import {
    getTransactions,
    createTransaction,
} from "../services/api";

// Подменяем API, чтобы тесты не зависели от работающего backend
vi.mock("../services/api", () => ({
    getGoals: vi.fn(),
    createGoal: vi.fn(),
    deleteGoal: vi.fn(),
    getTransactions: vi.fn(),
    createTransaction: vi.fn(),
}));

describe("TransactionsPanel", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        getTransactions.mockResolvedValue([
            {
                id: 1,
                amount: 100,
                operation_type: "deposit",
                created_at: "2026-12-18T10:00:00",
            },
        ]);

        createTransaction.mockResolvedValue({});
    });

    it("создаёт операцию пополнения", async () => {
        const user = userEvent.setup();
        const onTransactionChanged = vi.fn();

        render(
            <TransactionsPanel
                goalId={1}
                onTransactionChanged={onTransactionChanged}
            />
        );

        // Вводим сумму
        await user.type(
            screen.getByPlaceholderText("Сумма операции"),
            "100"
        );

        // Выбираем пополнение
        await user.selectOptions(
            screen.getByRole("combobox"),
            "deposit"
        );

        // Отправляем форму
        await user.click(
            screen.getByRole("button", {
                name: "Выполнить",
            })
        );

        // Проверяем отправку операции на сервер
        await waitFor(() => {
            expect(createTransaction).toHaveBeenCalledWith(
                1,
                100,
                "deposit"
            );
        });

        // Проверяем обновление копилки
        expect(onTransactionChanged).toHaveBeenCalled();

        // Проверяем появление записи в истории
        const transaction = await screen.findByRole("article");

        expect(
            within(transaction).getByText("Пополнение")
        ).toBeInTheDocument();

        expect(
            within(transaction).getByText(/\+100/)
        ).toBeInTheDocument();
    });

    it("создаёт операцию снятия", async () => {
        const user = userEvent.setup();

        render(
            <TransactionsPanel
                goalId={1}
                onTransactionChanged={vi.fn()}
            />
        );

        // Вводим сумму
        await user.type(
            screen.getByPlaceholderText("Сумма операции"),
            "50"
        );

        // Выбираем снятие
        await user.selectOptions(
            screen.getByRole("combobox"),
            "withdrawal"
        );

        // Отправляем форму
        await user.click(
            screen.getByRole("button", {
                name: "Выполнить",
            })
        );

        // Проверяем отправку операции на сервер
        await waitFor(() => {
            expect(createTransaction).toHaveBeenCalledWith(
                1,
                50,
                "withdrawal"
            );
        });
    });
});
