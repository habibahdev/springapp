package com.habibah.springapp.dto.profile;

/**
 * Infos publiques du profil utilisateur.
 * @param id identifiant de l'utilisateur
 * @param fullName nom complet
 * @param email adresse e-mail
 * @param phone numéro de téléphone
 */
public record ProfileResponse(
        Long id,
        String fullName,
        String email,
        String phone
) {
}
