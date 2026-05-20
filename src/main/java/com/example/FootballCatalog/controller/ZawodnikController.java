package com.example.FootballCatalog.controller;

import com.example.FootballCatalog.model.Zawodnik;
import com.example.FootballCatalog.repository.ZawodnikRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/zawodnicy")
public class ZawodnikController {

    @Autowired
    private ZawodnikRepository zawodnikRepository;

    @GetMapping
    public List<Zawodnik> getAllZawodnicy() {
        return zawodnikRepository.findAll();
    }


    //dodawanie
    @PostMapping
    public Zawodnik addZawodnik(@RequestBody Zawodnik zawodnik) {
        return zawodnikRepository.save(zawodnik);
    }

    //usuwanie
    @DeleteMapping("/{id}")
    public void deleteZawodnik(@PathVariable Long id) {
        zawodnikRepository.deleteById(id);
    }

    //edycja
    @GetMapping("/{id}")
    public Zawodnik getZawodnik(@PathVariable Long id) {
        return zawodnikRepository.findById(id).orElseThrow();
    }

    //aktualizacja - do edycji
    @PutMapping("/{id}")
    public Zawodnik updateZawodnik(@PathVariable Long id, @RequestBody Zawodnik zawodnik) {
        zawodnik.setId(id);
        return zawodnikRepository.save(zawodnik);
    }

    //filtry
    @GetMapping("/klub/{idKlubu}")
    public List<Zawodnik> getZawodnicyByKlub(@PathVariable Long idKlubu) {
        return zawodnikRepository.findByKlubId(idKlubu);
    }
}