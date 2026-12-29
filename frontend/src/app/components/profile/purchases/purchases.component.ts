import {CurrencyPipe, DatePipe} from '@angular/common';
import {Component, DestroyRef, inject, OnInit, signal} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';

import {PurchaseService} from '../../../core/services/purchase.service';
import {Purchase, PurchaseStatus} from '../../../core/models/purchase.model';
import {apiErrorMessage} from '../../../shared/api_error';

/**
 * Composant affichant l'historique des commandes de l'utilisateur connecté.
 *
 * Présente les commandes de la plus récente à la plus ancienne,
 * ainsi que leurs produits, leurs montants et leurs statuts.
 */
@Component({
  selector: 'app-purchases',
  standalone: true,
  imports: [DatePipe, CurrencyPipe],
  templateUrl: './purchases.component.html',
  styleUrl: './purchases.component.css'
})
export class PurchasesComponent implements OnInit {
  private readonly purchaseService = inject(PurchaseService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly purchases = signal<Purchase[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly expandedPurchaseId = signal<number | null>(null);

  /**
   * Charge les commandes de l'utilisateur connecté.
   */
  ngOnInit(): void {
    this.loadPurchases();
  }

  /**
   * Récupère l'historique des commandes depuis l'API.
   */
  private loadPurchases(): void {
    this.purchaseService.myPurchases()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: purchases => {
          this.purchases.set(purchases);
          this.loading.set(false);
        },
        error: error => {
          this.error.set(
            apiErrorMessage(error, 'Impossible de récupérer vos commandes.')
          );
          this.loading.set(false);
        }
      });
  }

  /**
   * Affiche ou masque les détails d'une commande.
   *
   * @param purchaseId identifiant de la commande
   */
  protected toggleDetails(purchaseId: number): void {
    this.expandedPurchaseId.update(current =>
      current === purchaseId ? null : purchaseId
    );
  }

  /**
   * Indique si les détails d'une commande sont affichés.
   *
   * @param purchaseId identifiant de la commande
   * @returns true si les détails sont visibles
   */
  protected isExpanded(purchaseId: number): boolean {
    return this.expandedPurchaseId() === purchaseId;
  }

  /**
   * Retourne le libellé français associé au statut.
   *
   * @param status statut de la commande
   * @returns libellé à afficher
   */
  protected getStatusLabel(status: PurchaseStatus): string {
    const labels: Record<PurchaseStatus, string> = {
      PENDING: 'En attente',
      PAID: 'Payée',
      SHIPPED: 'Expédiée',
      CANCELLED: 'Annulée'
    };

    return labels[status];
  }

  /**
   * Retourne la classe CSS associée au statut.
   *
   * @param status statut de la commande
   * @returns classe CSS du badge
   */
  protected getStatusClass(status: PurchaseStatus): string {
    const classes: Record<PurchaseStatus, string> = {
      PENDING: 'status-pending',
      PAID: 'status-paid',
      SHIPPED: 'status-shipped',
      CANCELLED: 'status-cancelled'
    };

    return classes[status];
  }
}
