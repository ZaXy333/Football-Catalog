package com.example.FootballCatalog.repository;

import com.example.FootballCatalog.model.Zawodnik;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ZawodnikRepository extends JpaRepository<Zawodnik, Long> {
    List<Zawodnik> findByKlubId(Long idKlubu);
}