package com.example.FootballCatalog.model;

import jakarta.persistence.*;

@Entity
@Table(name = "ZAWODNICY")
public class Zawodnik {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID_ZAWODNIKA")
    private Long id;

    @Column(name = "IMIE")
    private String imie;

    @Column(name = "NAZWISKO")
    private String nazwisko;

    @Column(name = "POZYCJA")
    private String pozycja;

    @Column(name = "NARODOWOSC")
    private String narodowosc;

    @Column(name = "WARTOSC_RYNKOWA")
    private Long wartosc;

    @ManyToOne // Wielu zawodników -> Jeden klub
    @JoinColumn(name = "ID_KLUBU") // klucz obcy
    private Klub klub;

    public Zawodnik() {}

    // Gettery i Settery
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getImie() { return imie; }
    public void setImie(String imie) { this.imie = imie; }

    public String getNazwisko() { return nazwisko; }
    public void setNazwisko(String nazwisko) { this.nazwisko = nazwisko; }

    public String getPozycja() { return pozycja; }
    public void setPozycja(String pozycja) { this.pozycja = pozycja; }

    public String getNarodowosc() { return narodowosc; }
    public void setNarodowosc(String narodowosc) { this.narodowosc = narodowosc; }

    public Long getWartosc() { return wartosc; }
    public void setWartosc(Long wartosc) { this.wartosc = wartosc; }

    public Klub getKlub() {
        return klub;
    }

    public void setKlub(Klub klub) {
        this.klub = klub;
    }
}