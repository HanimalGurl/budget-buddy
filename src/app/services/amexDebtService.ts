import apiRequest from "./api";
import type { AmexDebt } from "../types";

export const amexDebtService = {
  async getAll(): Promise<AmexDebt[]> {
    return apiRequest<AmexDebt[]>("/amex-debts", {
      method: "GET",
    });
  },

  async getById(id: string): Promise<AmexDebt> {
    return apiRequest<AmexDebt>(`/amex-debts/${id}`, {
      method: "GET",
    });
  },

  async getUnpaid(): Promise<AmexDebt[]> {
    return apiRequest<AmexDebt[]>("/amex-debts/unpaid", {
      method: "GET",
    });
  },

  async getPaid(): Promise<AmexDebt[]> {
    return apiRequest<AmexDebt[]>("/amex-debts/paid", {
      method: "GET",
    });
  },

  async getByDueDateRange(
    startDate: string,
    endDate: string,
  ): Promise<AmexDebt[]> {
    return apiRequest<AmexDebt[]>("/amex-debts/by-due-date", {
      method: "GET",
      queryParams: { startDate, endDate },
    });
  },

  async create(debt: Omit<AmexDebt, "id">): Promise<AmexDebt> {
    return apiRequest<AmexDebt>("/amex-debts", {
      method: "POST",
      body: JSON.stringify(debt),
    });
  },

  async update(id: string, debt: Partial<AmexDebt>): Promise<AmexDebt> {
    return apiRequest<AmexDebt>(`/amex-debts/${id}`, {
      method: "PUT",
      body: JSON.stringify(debt),
    });
  },

  async delete(id: string): Promise<void> {
    return apiRequest<void>(`/amex-debts/${id}`, {
      method: "DELETE",
    });
  },
};
