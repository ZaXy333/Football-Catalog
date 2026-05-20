package com.example.FootballCatalog.model;

import jakarta.persistence.*;

@Entity
@Table(name = "LIGI") // Musi pasować do nazwy tabeli w Oracle
public class Liga {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID_LIGI")
    private Long id;

    @Column(name = "NAZWA")
    private String nazwa;

    @Column(name = "KRAJ")
    private String kraj;

    // Pusty konstruktor jest wymagany przez JPA
    public Liga() {
    }

    // Gettery i Settery
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNazwa() {
        return nazwa;
    }

    public void setNazwa(String nazwa) {
        this.nazwa = nazwa;
    }

    public String getKraj() {
        return kraj;
    }

    public void setKraj(String kraj) {
        this.kraj = kraj;
    }
}