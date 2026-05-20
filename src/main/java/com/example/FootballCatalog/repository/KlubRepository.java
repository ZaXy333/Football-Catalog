package com.example.FootballCatalog.repository;

import com.example.FootballCatalog.model.Klub;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface KlubRepository extends JpaRepository<Klub, Long> {

    List<Klub> findByLigaId(Long idLigi);

    //SELECT * FROM KLUBY
    //WHERE ID_LIGI = [twoja liczba];
}