import { Component, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../services/transaction.service';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
    transactionService = inject(TransactionService);

    description = '';
    amount: number | null = null;
    type: 'income' | 'expense' = 'expense';
    category = '';

    categories = {
        income: ['Salario', 'Freelance', 'Inversiones', 'Otros Ingresos'],
        expense: ['Comida', 'Transporte', 'Vivienda', 'Entretenimiento', 'Salud', 'Otros Gastos']
    };

    get availableCategories() {
        return this.categories[this.type];
    }

    // Ensure category changes when type changes
    onTypeChange() {
        this.category = this.availableCategories[0];
    }

    addTransaction() {
        if (!this.description || !this.amount || !this.category) return;

        this.transactionService.addTransaction({
            description: this.description,
            amount: this.amount,
            type: this.type,
            category: this.category
        });

        // Reset form
        this.description = '';
        this.amount = null;
    }
}
