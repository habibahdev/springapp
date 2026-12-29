import {Component, DestroyRef, inject, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ProfileService} from '../../../core/services/profile.service';
import {apiErrorMessage} from '../../../shared/api_error';

/**
 * Composant permettant à l'utilisateur de modifier son mot de passe.
 */
@Component({
  selector: 'app-password',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './password.component.html',
  styleUrl: './password.component.css'
})
export class PasswordComponent {
  private readonly profileService = inject(ProfileService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly updating = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly success = signal<string | null>(null);

  protected readonly passwordForm = this.fb.group({
    currentPassword: ['', [Validators.required]],
    newPassword: ['', [
      Validators.required,
      Validators.minLength(8)
    ]],
    confirmation: ['', [Validators.required]]
  });

  /**
   * Vérifie que les deux nouveaux mots de passe correspondent.
   */
  protected get passwordsDoNotMatch(): boolean {
    const {newPassword, confirmation} = this.passwordForm.controls;

    return Boolean(
      confirmation.value
      && newPassword.value !== confirmation.value
    );
  }

  /**
   * Envoie la demande de changement de mot de passe.
   */
  protected changePassword(): void {
    if (this.passwordForm.invalid || this.passwordsDoNotMatch) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const request = this.passwordForm.getRawValue();

    this.updating.set(true);
    this.error.set(null);
    this.success.set(null);

    this.profileService.changePassword({
      currentPassword: request.currentPassword!,
      newPassword: request.newPassword!,
      confirmation: request.confirmation!
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.passwordForm.reset();
          this.success.set('Votre mot de passe a été modifié avec succès.');
          this.updating.set(false);
        },
        error: error => {
          this.error.set(
            apiErrorMessage(error, 'Impossible de modifier votre mot de passe.')
          );
          this.updating.set(false);
        }
      });
  }
}
