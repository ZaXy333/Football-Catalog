package com.example.FootballCatalog.controller;

import com.example.FootballCatalog.model.Liga;
import com.example.FootballCatalog.repository.LigaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;



@RestController
@RequestMapping("/api/ligi") // Pod tym adresem będą dane
public class LigaController {

    @Autowired
    private LigaRepository ligaRepository;

    @GetMapping
    public List<Liga> getAllLigi() {
        return ligaRepository.findAll();
    }


    // dodawanie
    @PostMapping
    public Liga addLiga(@RequestBody Liga liga) {
        return ligaRepository.save(liga);
    }

    //usuwanie
    @DeleteMapping("/{id}")
    public void deleteLiga(@PathVariable Long id) {
        ligaRepository.deleteById(id);
    }

    // edycja
    @GetMapping("/{id}")
    public Liga getLiga(@PathVariable Long id) {
        return ligaRepository.findById(id).orElseThrow();
    }

    // aktualizacja - do edycji
    @PutMapping("/{id}")
    public Liga updateLiga(@PathVariable Long id, @RequestBody Liga liga) {
        liga.setId(id);
        return ligaRepository.save(liga);
    }
}