package com.example.FootballCatalog.controller;

import com.example.FootballCatalog.model.Klub;
import com.example.FootballCatalog.model.Zawodnik;
import com.example.FootballCatalog.repository.KlubRepository;
import com.example.FootballCatalog.repository.ZawodnikRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class DashboardController {

    @Autowired private ZawodnikRepository zawodnikRepository;
    @Autowired private KlubRepository klubRepository;

    // Klasa pomocnicza do wysyłania danych
    public static class StatItem {
        public String label;
        public String subLabel;
        public Long value;
        public Long id;
        public String type;

        public StatItem(String label, String subLabel, Long value, Long id, String type) {
            this.label = label;
            this.subLabel = subLabel;
            this.value = value;
            this.id = id;
            this.type = type;
        }
    }


    public static class DashboardData {
        public List<StatItem> topPlayers;
        public List<StatItem> topClubs;

        public DashboardData(List<StatItem> topPlayers, List<StatItem> topClubs) {
            this.topPlayers = topPlayers;
            this.topClubs = topClubs;
        }
    }

    @GetMapping("/dashboard-stats")
    public DashboardData getStats() {
        List<Zawodnik> allZawodnicy = zawodnikRepository.findAll();

        List<StatItem> topPlayers = allZawodnicy.stream()
                .sorted(Comparator.comparing(Zawodnik::getWartosc).reversed()) // Sortuj malejąco
                .limit(5)
                .map(z -> new StatItem(
                        z.getImie() + " " + z.getNazwisko(),
                        z.getKlub() != null ? z.getKlub().getNazwa() : "Brak klubu",
                        z.getWartosc().longValue(),
                        z.getId(),
                        "zawodnicy"
                ))
                .collect(Collectors.toList());

        Map<Klub, Long> clubValues = allZawodnicy.stream()
                .filter(z -> z.getKlub() != null)
                .collect(Collectors.groupingBy(
                        Zawodnik::getKlub,
                        Collectors.summingLong(Zawodnik::getWartosc)
                ));

        List<StatItem> topClubs = clubValues.entrySet().stream()
                .sorted(Map.Entry.<Klub, Long>comparingByValue().reversed())
                .limit(5)
                .map(entry -> new StatItem(
                        entry.getKey().getNazwa(),
                        entry.getKey().getLiga() != null ? entry.getKey().getLiga().getKraj() : "-",
                        entry.getValue(),
                        entry.getKey().getId(),
                        "kluby"
                ))
                .collect(Collectors.toList());

        return new DashboardData(topPlayers, topClubs);
    }
}