package com.example.demo.payload;

import com.example.demo.enums.Niveau;
import com.fasterxml.jackson.annotation.JsonSetter;
import com.fasterxml.jackson.annotation.Nulls;

public class NiveauRequest {
    private Niveau niveau;

    /**
     * Si true, il s'agit d'un quiz de positionnement initial.
     * La validation de transition de niveau est bypassée pour permettre
     * toute assignation (ex: PROFESSIONNEL qui repasse le quiz de positionnement).
     */
    private Boolean positioning;

    // ======= Constructeurs =======
    public NiveauRequest() {}

    public NiveauRequest(Niveau niveau) {
        this.niveau = niveau;
    }

    // ======= Getters & Setters =======
    public Niveau getNiveau() {
        return niveau;
    }

    /**
     * Accepte à la fois un objet Niveau et une String JSON (ex: "INTERMEDIAIRE").
     * Évite les NullPointerException quand Jackson ne peut pas désérialiser directement.
     */
    @JsonSetter(nulls = Nulls.SKIP)
    public void setNiveau(Object value) {
        if (value == null) return;
        if (value instanceof Niveau n) {
            this.niveau = n;
        } else {
            try {
                this.niveau = Niveau.valueOf(value.toString().trim().toUpperCase());
            } catch (IllegalArgumentException e) {
                // niveau reste null → le controller retournera 400
            }
        }
    }

    public Boolean getPositioning() {
        return positioning;
    }

    public void setPositioning(Boolean positioning) {
        this.positioning = positioning;
    }
}
