import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {Address, AddressRequest} from '../models/address.model';

/**
 * Service responsable de la gestion des adresses de livraison.
 */
@Injectable({providedIn: 'root'})
export class AddressService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/addresses';

  /**
   * Récupère les adresses de l'utilisateur connecté.
   */
  getAddresses(): Observable<Address[]> {
    return this.http.get<Address[]>(this.apiUrl);
  }

  /**
   * Crée une nouvelle adresse.
   *
   * @param request les infos pour créer une nouvelle adresse
   */
  createAddress(request: AddressRequest): Observable<Address> {
    return this.http.post<Address>(this.apiUrl, request);
  }

  /**
   * Modifie une nouvelle adresse.
   *
   * @param id identifiant de l'adresse à modifier
   * @param request données de l'adresse
   */
  updateAddress(id: number, request: AddressRequest): Observable<Address> {
    return this.http.put<Address>(`${this.apiUrl}/${id}`, request);
  }

  /**
   * Supprime une adresse.
   *
   * @param id identifiant de l'adresse
   */
  deleteAddress(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /**
   * Définit une adresse comme adresse par défaut.
   *
   * @param id identifiant de l'adresse
   */
  setDefaultAddress(id: number): Observable<Address> {
    return this.http.patch<Address>(`${this.apiUrl}/${id}/default`, {});
  }
}
