package com.koun.app;

/**
 * Durée d'utilisation (propriétaire, 2026-11-29 : « utilisable deux jours seulement ») : une version est utilisable de DEBUT (sa construction) à FIN,
 * à une date fixe : réinstaller l'application ne remet pas le compteur à zéro. L'application garde l'heure la plus tardive qu'elle a vue : reculer
 * l'horloge du téléphone ne rend pas le temps passé. FIN = 0 : version sans limite.
 */
final class Duree {
    static final int UTILISABLE = 0, TERMINEE = 1, HORLOGE_RECULEE = 2, HORLOGE_AVANT = 3;
    static final long RECUL_TOLERE = 10L * 60 * 1000;        // 10 minutes (réglage de l'heure, changement de fuseau)
    static final long AVANCE_TOLEREE = 12L * 3600 * 1000;    // 12 heures (fuseaux horaires)

    private Duree() {}

    /** État de la version au temps « maintenant », sachant l'heure la plus tardive déjà vue sur ce téléphone (0 si jamais ouverte). */
    static int etat(long maintenant, long dejaVu, long debut, long fin) {
        if (fin <= 0) return UTILISABLE;
        if (maintenant >= fin || dejaVu >= fin) return TERMINEE;
        if (dejaVu > 0 && maintenant < dejaVu - RECUL_TOLERE) return HORLOGE_RECULEE;
        if (maintenant < debut - AVANCE_TOLEREE) return HORLOGE_AVANT;
        return UTILISABLE;
    }
}
