package com.example.FootballCatalog.controller;

import com.example.FootballCatalog.model.Klub;
import com.example.FootballCatalog.repository.KlubRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/kluby")
public class KlubController{
    @Autowired
    private KlubRepository klubRepository;

    @GetMapping
    public List<Klub> getAllKluby(){
        return klubRepository.findAll();
    }


    //dodawanie
    @PostMapping
    public Klub addKlub(@RequestBody Klub klub) {
        return klubRepository.save(klub);
    }

    //usuwanie
    @DeleteMapping("/{id}")
    public void deleteKlub(@PathVariable Long id) {
        klubRepository.deleteById(id);
    }

    //edycja
    @GetMapping("/{id}")
    public Klub getKlub(@PathVariable Long id) {
        return klubRepository.findById(id).orElseThrow();
    }

    //aktualizacja - do edycji
    @PutMapping("/{id}")
    public Klub updateKlub(@PathVariable Long id, @RequestBody Klub klub) {
        klub.setId(id);
        return klubRepository.save(klub);
    }

    //filtry
    @GetMapping("/liga/{idLigi}")
    public List<Klub> getKlubyByLiga(@org.springframework.web.bind.annotation.PathVariable Long idLigi) {
        return klubRepository.findByLigaId(idLigi);
    }
}