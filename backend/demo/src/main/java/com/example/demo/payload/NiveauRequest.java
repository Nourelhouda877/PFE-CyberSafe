package com.example.demo.payload;

import com.example.demo.enums.Niveau;

public class NiveauRequest {
    private Niveau niveau;

    // ======= Constructeurs =======
    public NiveauRequest() {}

    public NiveauRequest(Niveau niveau) {
        this.niveau = niveau;
    }

    // ======= Getters & Setters =======
    public Niveau getNiveau() {
        return niveau;
    }

    public void setNiveau(Niveau niveau) {
        this.niveau = niveau;
    }
}
