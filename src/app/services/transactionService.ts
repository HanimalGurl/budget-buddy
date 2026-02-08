import apiRequest from "./api";
import type { Transaction } from "../types";

export const transactionService = {
  async getAll(): Promise<Transaction[]> {
    return apiRequest<Transaction[]>("/transactions", {
      method: "GET",
    });
  },

  async getById(id: string): Promise<Transaction> {
    return apiRequest<Transaction>(`/transactions/${id}`, {
      method: "GET",
    });
  },

  async getByDateRange(
    startDate: string,
    endDate: string,
  ): Promise<Transaction[]> {
    return apiRequest<Transaction[]>("/transactions/by-date-range", {
      method: "GET",
      queryParams: { startDate, endDate },
    });
  },

  async getByType(type: string): Promise<Transaction[]> {
    return apiRequest<Transaction[]>(`/transactions/by-type/${type}`, {
      method: "GET",
    });
  },

  async getByCategory(category: string): Promise<Transaction[]> {
    return apiRequest<Transaction[]>(`/transactions/by-category/${category}`, {
      method: "GET",
    });
  },

  async create(transaction: Omit<Transaction, "id">): Promise<Transaction> {
    return apiRequest<Transaction>("/transactions", {
      method: "POST",
      body: JSON.stringify(transaction),
    });
  },

  async update(
    id: string,
    transaction: Partial<Transaction>,
  ): Promise<Transaction> {
    return apiRequest<Transaction>(`/transactions/${id}`, {
      method: "PUT",
      body: JSON.stringify(transaction),
    });
  },

  async delete(id: string): Promise<void> {
    return apiRequest<void>(`/transactions/${id}`, {
      method: "DELETE",
    });
  },
};
