import {Component, DestroyRef, inject, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ProfileService} from '../../../core/services/profile.service';
import {apiErrorMessage} from '../../../shared/api_error';

/**
 * Rubrique de consultation et de modification des informations personnelles.
 *
 * Permet à l'utilisateur de consulter son adresse e-mail
 * et de modifier son nom complet.
 */
@Component({
  selector: 'app-information',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './information.component.html',
  styleUrl: './information.component.css'
})
export class InformationComponent {

  /** Service de gestion du profil utilisateur. */
  private readonly profileService = inject(ProfileService);

  /** Constructeur du formulaire réactif. */
  private readonly fb = inject(FormBuilder);

  /** Référence utilisée pour gérer la destruction des abonnements. */
  private readonly destroyRef = inject(DestroyRef);

  protected readonly phone = signal<string | null>(null);

  /** Adresse e-mail de l'utilisateur connecté. */
  protected readonly email = signal('');

  /** Indique si le profil est en cours de chargement. */
  protected readonly loading = signal(true);

  /** Indique si une modification est en cours. */
  protected readonly updating = signal(false);

  /** Message d'erreur. */
  protected readonly error = signal<string | null>(null);

  /** Message de succès. */
  protected readonly success = signal<string | null>(null);

  /** Formulaire de modification des informations personnelles. */
  protected readonly informationForm = this.fb.group({
    fullName: ['', [
      Validators.required,
      Validators.maxLength(255)
    ]]
  });

  /**
   * Initialise la rubrique et récupère les informations du profil.
   */
  constructor() {
    this.loadProfile();
  }

  /**
   * Récupère les informations de l'utilisateur connecté.
   */
  private loadProfile(): void {
    this.profileService.getProfile()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (profile) => {
          this.informationForm.patchValue({
            fullName: profile.fullName
          });

          this.email.set(profile.email);
          this.phone.set(profile.phone);
          this.loading.set(false);
        },
        error: (error) => {
          this.error.set(
            apiErrorMessage(
              error,
              'Impossible de récupérer vos informations.'
            )
          );

          this.loading.set(false);
        }
      });
  }

  /**
   * Modifie le nom complet de l'utilisateur.
   */
  protected updateInformation(): void {
    if (this.informationForm.invalid) {
      this.informationForm.markAllAsTouched();
      return;
    }

    const fullName =
      this.informationForm.controls.fullName.value?.trim();

    if (!fullName) {
      return;
    }

    this.updating.set(true);
    this.error.set(null);
    this.success.set(null);

    this.profileService.updateProfile({fullName})
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (profile) => {
          this.informationForm.patchValue({
            fullName: profile.fullName
          });

          this.email.set(profile.email);
          this.phone.set(profile.phone);

          this.success.set('Vos informations ont été mises à jour.');

          this.updating.set(false);
        },
        error: (error) => {
          this.error.set(
            apiErrorMessage(
              error, 'Impossible de modifier vos informations.')
          );

          this.updating.set(false);
        }
      });
  }
}
