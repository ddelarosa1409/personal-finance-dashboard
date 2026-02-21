import { Injectable, signal, computed } from '@angular/core';
import { Transaction } from '../models/transaction.model';

@Injectable({
    providedIn: 'root'
})
export class TransactionService {
    private readonly STORAGE_KEY = 'finance_transactions';

    // State
    private _transactions = signal<Transaction[]>(this.loadTransactions());

    // Public signal for transactions
    readonly transactions = this._transactions.asReadonly();

    // Computed values
    readonly totalIncome = computed(() =>
        this._transactions().filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
    );

    readonly totalExpense = computed(() =>
        this._transactions().filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
    );

    readonly balance = computed(() => this.totalIncome() - this.totalExpense());

    constructor() { }

    private loadTransactions(): Transaction[] {
        const data = localStorage.getItem(this.STORAGE_KEY);
        if (data) {
            try {
                const parsed = JSON.parse(data);
                return parsed.map((item: any) => ({
                    ...item,
                    date: new Date(item.date)
                }));
            } catch (e) {
                console.error('Failed to parse transactions from local storage', e);
                return [];
            }
        }
        return [];
    }

    private saveTransactions(transactions: Transaction[]): void {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(transactions));
        this._transactions.set(transactions);
    }

    addTransaction(transaction: Omit<Transaction, 'id' | 'date'>): void {
        const newTransaction: Transaction = {
            ...transaction,
            // Use crypto.randomUUID() if available, else a fallback
            id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
            date: new Date()
        };

        // Sort transactions by date descending (newest first)
        const updated = [newTransaction, ...this._transactions()];
        this.saveTransactions(updated);
    }

    deleteTransaction(id: string): void {
        const updated = this._transactions().filter(t => t.id !== id);
        this.saveTransactions(updated);
    }
}
