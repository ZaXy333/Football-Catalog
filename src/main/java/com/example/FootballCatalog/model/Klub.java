package com.example.FootballCatalog.model;

import jakarta.persistence.*;

@Entity
@Table(name= "Kluby")
public class Klub {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID_KLUBU")
    private Long id;

    @Column(name = "NAZWA")
    private String nazwa;

    @Column(name = "ROK_ZALOZENIA")
    private Integer rokZalozenia;

    @Column(name = "STADION")
    private String stadion;

    @ManyToOne
    @JoinColumn(name = "ID_LIGI")
    private Liga liga; // Klucz obcy jako zwykła liczba

    // Pusty konstruktor
    public Klub() {}

    // Gettery i Settery
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNazwa() { return nazwa; }
    public void setNazwa(String nazwa) { this.nazwa = nazwa; }

    public Integer getRokZalozenia() { return rokZalozenia; }
    public void setRokZalozenia(Integer rokZalozenia) { this.rokZalozenia = rokZalozenia; }

    public String getStadion() { return stadion; }
    public void setStadion(String stadion) { this.stadion = stadion; }

    public Liga getLiga() { return liga; }
    public void setLiga(Liga liga) { this.liga = liga; }
}
