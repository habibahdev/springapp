import {HttpClient} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {environment} from '../../../environments/environment';
import {PasswordChangeRequest, UserProfile, ProfileRequest} from '../models/profile.model';

/**
 * Service responsable de la gestion du compte utilisateur.
 * Il permet de récupérer le profil, de modifier le nom complet et
 * de changer le mot de passe.
 */
@Injectable({providedIn: 'root'})
export class ProfileService {
  /** Client HTTP utilisé pour communiquer avec l'API. */
  private readonly http = inject(HttpClient);

  /** URL de base des endpoints du compte utilisateur. */
  private readonly url = `${environment.apiUrl}/users/me`;

  /**
   * Récupère le profil de l'utilisateur connecté.
   *
   * @returns informations du profil utilisateur
   */
  getProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(this.url);
  }

  /**
   * Modifie le nom complet de l'utilisateur.
   *
   * @param request nouveau nom complet
   * @returns profil actualisé
   */
  updateProfile(request: ProfileRequest): Observable<UserProfile> {
    return this.http.put<UserProfile>(this.url, request);
  }

  /**
   * Modifie le mot de passe de l'utilisateur connecté.
   *
   * @param request ancien et nouveau mot de passe
   * @returns réponse HTTP sans contenu
   */
  changePassword(request: PasswordChangeRequest): Observable<void> {
    return this.http.put<void>(`${this.url}/password`, request);
  }
}
