
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
    render,
    screen,
    waitFor,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import GoalsList from "./GoalsList";

import {
    getGoals,
    createGoal,
    deleteGoal,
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

const testGoal = {
    id: 1,
    name: "Копилка на ноутбук",
    target_amount: 50000,
    balance: 10000,
    progress: 20,
};

describe("GoalsList", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        getGoals.mockResolvedValue([testGoal]);
        createGoal.mockResolvedValue({});
        deleteGoal.mockResolvedValue({});
        getTransactions.mockResolvedValue([]);
        createTransaction.mockResolvedValue({});
    });

    it("загружает и отображает список копилок", async () => {
        render(<GoalsList />);

        expect(
            await screen.findByRole("heading", {
                name: "Копилка на ноутбук",
            })
        ).toBeInTheDocument();

        expect(screen.getByText(/50\s*000/)).toBeInTheDocument();
    });

    it("создаёт новую копилку", async () => {
        const user = userEvent.setup();

        getGoals
            .mockResolvedValueOnce([])
            .mockResolvedValueOnce([testGoal]);

        render(<GoalsList />);

        await screen.findByText(
            "У тебя пока нет копилок. Создай первую!"
        );

        await user.type(
            screen.getByPlaceholderText("Название копилки"),
            "Новый телефон"
        );

        await user.type(
            screen.getByPlaceholderText("Целевая сумма"),
            "30000"
        );

        await user.click(
            screen.getByRole("button", {
                name: "Создать копилку",
            })
        );

        await waitFor(() => {
            expect(createGoal).toHaveBeenCalledWith(
                "Новый телефон",
                30000
            );
        });

        expect(
            await screen.findByRole("heading", {
                name: "Копилка на ноутбук",
            })
        ).toBeInTheDocument();
    });

    it("удаляет копилку после подтверждения", async () => {
        const user = userEvent.setup();

        vi.spyOn(window, "confirm").mockReturnValue(true);

        render(<GoalsList />);

        await screen.findByRole("heading", {
            name: "Копилка на ноутбук",
        });

        await user.click(
            screen.getByRole("button", {
                name: "Удалить",
            })
        );

        await waitFor(() => {
            expect(deleteGoal).toHaveBeenCalledWith(1);
        });
    });
});
