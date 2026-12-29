import {Component, DestroyRef, inject, OnInit, signal} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {FormsModule} from '@angular/forms';
import {Address, AddressRequest} from '../../../core/models/address.model';
import {AddressService} from '../../../core/services/address.service';
import {apiErrorMessage} from '../../../shared/api_error';

@Component({
  selector: 'app-addresses',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './addresses.component.html',
  styleUrl: './addresses.component.css'
})
export class AddressesComponent implements OnInit {
  private readonly addressService = inject(AddressService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly addresses = signal<Address[]>([]);
  protected readonly loading = signal(true);
  protected readonly submitting = signal(false);
  protected readonly error = signal<string|null>(null);
  protected readonly success = signal<string|null>(null);
  protected readonly showForm = signal(false);
  protected readonly editingAddressId = signal<number|null>(null);

  /** Données du formulaire d'adresse. */
  protected form: AddressRequest = this.emptyForm();

  /**
   * Initialise le chargement des adresses.
   */
  ngOnInit(): void {
    this.loadAddresses();
  }

  /**
   * Retourne un formulaire vide.
   *
   * @private
   */
  private emptyForm(): AddressRequest {
    return {
      label: '',
      recipientName: '',
      street: '',
      additionalAddress: '',
      postalCode: '',
      city: '',
      country: '',
      phone: '',
      defaultAddress: false
    };
  }

  /**
   * Récupère les adresses de l'utilisateur connecté.
   *
   * @private
   */
  private loadAddresses(): void {
    this.loading.set(true);
    this.error.set(null);

    this.addressService.getAddresses()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: addresses => {
          this.addresses.set(addresses);
          this.loading.set(false);
        },
        error: error => {
          this.error.set(apiErrorMessage(error, 'Impossible de récupérer vos adresses'));
          this.loading.set(false);
        }
      });
  }

  /**
   * Retourne le nombre d'adresses enregistrées.
   */
  protected getAddressCount(): number {
    return this.addresses().length;
  }

  /**
   * Ouvre le formulaire de création d'une adresse.
   *
   * @protected
   */
  protected openCreateForm(): void {
    this.form = this.emptyForm();
    this.editingAddressId.set(null);
    this.showForm.set(true);
    this.error.set(null);
    this.success.set(null);
  }

  /**
   * Ouvre le formulaire avec les informations d'une adresse existante.
   *
   * @param address
   * @protected
   */
  protected openEditForm(address: Address): void {
    this.form = {
      label: address.label,
      recipientName: address.recipientName,
      street: address.street,
      additionalAddress: address.additionalAddress ?? '',
      postalCode: address.postalCode,
      city: address.city,
      country: address.country,
      phone: address.phone,
      defaultAddress: address.defaultAddress
    };

    this.editingAddressId.set(address.id);
    this.showForm.set(true);
    this.error.set(null);
    this.success.set(null);
  }

  /**
   * Ferme le formulaire et réinitialise ses données.
   *
   * @protected
   */
  protected closeForm(): void {
    this.showForm.set(false);
    this.editingAddressId.set(null);
    this.form = this.emptyForm();
  }

  /**
   * Enregistre une nouvelle adresse ou modifie une adresse existante.
   *
   * @protected
   */
  protected saveAddress(): void {
    if (this.submitting()) {
      return;
    }

    this.error.set(null);
    this.success.set(null);
    this.submitting.set(true);

    const addressId = this.editingAddressId();

    const request: AddressRequest = {
      ...this.form,
      additionalAddress: this.form.additionalAddress?.trim() || null
    };

    const operation = addressId !== null
      ? this.addressService.updateAddress(addressId, request)
      : this.addressService.createAddress(request);

    operation
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.success.set(
            addressId !== null
              ? 'Votre adresse a été modifiée avec succès.'
              : 'Votre adresse a été ajoutée avec succès.'
          );

          this.closeForm();
          this.submitting.set(false);
          this.loadAddresses();
        },
        error: error => {
          this.error.set(apiErrorMessage(error, 'Impossible d\'enregistrer votre adresse.'));
          this.submitting.set(false);
        }
      });
  }

  /**
   * Supprime une adresse après confirmation.
   *
   * @param address adresse à supprimer
   * @protected
   */
  protected deleteAddress(address: Address): void {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer l'adresse "${address.label}" ?`
    );

    if (!confirmed) {
      return;
    }

    this.error.set(null);
    this.success.set(null);

    this.addressService.deleteAddress(address.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.success.set('Votre adresse a été supprimée avec succès');
          this.loadAddresses();
        },
        error: error => {
          this.error.set(apiErrorMessage(error, 'Impossible de supprimer cette adresse'));
        }
      });
  }

  /**
   * Définit une adresse comme adresse par défaut.
   *
   * @param address adresse à définir par défaut
   * @protected
   */
  protected setDefaultAddress(address: Address): void {
    if (address.defaultAddress) {
      return;
    }

    this.error.set(null);
    this.success.set(null);

    this.addressService.setDefaultAddress(address.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.success.set('Votre adresse par défaut a été modifiée avec succès');
          this.loadAddresses();
        },
        error: error => {
          this.error.set(apiErrorMessage(error, 'Impossible de modifier l\'adresse par défaut'));
        }
      });
  }
}
