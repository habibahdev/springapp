/**
 * Représente le profil d'un utilisateur
 */
export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  phone: string|null;
}

/**
 * Informations nécessaires à la modification du profil
 */
export interface ProfileRequest {
  fullName: string;
}

/**
 * Informations nécessaires au changement de mot de passe
 */
export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
  confirmation: string;
}
