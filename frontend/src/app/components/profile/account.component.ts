import {Component, DestroyRef, inject, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ProfileService} from '../../core/services/profile.service';
import {apiErrorMessage} from '../../shared/api_error';
import {RouterOutlet,RouterLink,RouterLinkActive} from '@angular/router';

/**
 * Page de gestion du compte utilisateur.
 *
 * Contient la navigation entre les différentes rubriques de gestion du compte.
 */
@Component({
  selector: 'app-account',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './account.component.html',
  styleUrl: './account.component.css'
})
export class AccountComponent {

  /** Service de gestion du compte utilisateur. */
  private readonly userService = inject(ProfileService);

  /** Constructeur des formulaires réactifs. */
  private readonly fb = inject(FormBuilder);

  /** Référence utilisée pour gérer la destruction du composant. */
  private readonly destroyRef = inject(DestroyRef);

  /** Adresse e-mail de l'utilisateur, affichée en lecture seule. */
  protected readonly email = signal('');

  /** Indique si le profil est en cours de chargement. */
  protected readonly loading = signal(true);

  /** Indique si une modification du profil est en cours. */
  protected readonly updatingProfile = signal(false);

  /** Indique si un changement de mot de passe est en cours. */
  protected readonly updatingPassword = signal(false);

  /** Message d'erreur associé au profil. */
  protected readonly profileError = signal<string | null>(null);

  /** Message de succès associé au profil. */
  protected readonly profileSuccess = signal<string | null>(null);

  /** Message d'erreur associé au mot de passe. */
  protected readonly passwordError = signal<string | null>(null);

  /** Message de succès associé au mot de passe. */
  protected readonly passwordSuccess = signal<string | null>(null);

  /** Formulaire de modification du nom complet. */
  protected readonly profileForm = this.fb.group({
    fullName: ['', [
      Validators.required,
      Validators.maxLength(255)
    ]]
  });

  /** Formulaire de changement du mot de passe. */
  protected readonly passwordForm = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.maxLength(100)
    ]],
    confirmation: ['', Validators.required]
  });

  /**
   * Initialise la page et récupère les informations du profil.
   */
  constructor() {
    this.loadProfile();
  }

  /**
   * Récupère les informations personnelles de l'utilisateur connecté.
   */
  private loadProfile(): void {
    this.userService.getProfile()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (profile) => {
          this.profileForm.patchValue({
            fullName: profile.fullName
          });

          this.email.set(profile.email);
          this.loading.set(false);
        },
        error: (error) => {
          this.profileError.set(
            apiErrorMessage(error, 'Impossible de récupérer votre profil.')
          );
          this.loading.set(false);
        }
      });
  }

  /**
   * Modifie le nom complet de l'utilisateur.
   */
  protected updateProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.updatingProfile.set(true);
    this.profileError.set(null);
    this.profileSuccess.set(null);

    const request = {
      fullName: this.profileForm.controls.fullName.value!.trim()
    };

    this.userService.updateProfile(request)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.profileForm.patchValue({
            fullName: response.fullName
          });

          this.email.set(response.email);
          this.profileSuccess.set(
            'Votre nom complet a été mis à jour.'
          );

          this.updatingProfile.set(false);
        },
        error: (error) => {
          this.profileError.set(
            apiErrorMessage(error, 'Impossible de modifier votre profil.')
          );
          this.updatingProfile.set(false);
        }
      });
  }

  /**
   * Change le mot de passe de l'utilisateur connecté.
   */
  protected changePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const {currentPassword, newPassword, confirmation} =
      this.passwordForm.getRawValue();

    if (newPassword !== confirmation) {
      this.passwordError.set(
        'Les nouveaux mots de passe ne correspondent pas.'
      );
      return;
    }

    this.updatingPassword.set(true);
    this.passwordError.set(null);
    this.passwordSuccess.set(null);

    this.userService.changePassword({
      currentPassword: currentPassword!,
      newPassword: newPassword!,
      confirmation: confirmation!
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.passwordForm.reset();
          this.passwordSuccess.set(
            'Votre mot de passe a été modifié.'
          );
          this.updatingPassword.set(false);
        },
        error: (error) => {
          this.passwordError.set(
            apiErrorMessage(error, 'Impossible de modifier votre mot de passe.')
          );
          this.updatingPassword.set(false);
        }
      });
  }
}
