package com.koun.app;

import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/**
 * La page est chiffrée dans l'APK (assets/koun.bin, AES-128-CBC, clé tirée à chaque construction) : on ne peut pas l'extraire de l'APK et l'ouvrir
 * ailleurs sans limite de durée. L'application la déchiffre à l'ouverture, seulement si la version est encore utilisable.
 */
final class Coffre {
    private Coffre() {}

    static byte[] hex(String h) {
        byte[] b = new byte[h.length() / 2];
        for (int i = 0; i < b.length; i++) b[i] = (byte) Integer.parseInt(h.substring(2 * i, 2 * i + 2), 16);
        return b;
    }

    static String ouvrir(byte[] chiffre, String cleHex, String ivHex) throws Exception {
        Cipher c = Cipher.getInstance("AES/CBC/PKCS5Padding");
        c.init(Cipher.DECRYPT_MODE, new SecretKeySpec(hex(cleHex), "AES"), new IvParameterSpec(hex(ivHex)));
        return new String(c.doFinal(chiffre), "UTF-8");
    }
}
