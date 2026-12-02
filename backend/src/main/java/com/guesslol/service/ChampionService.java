package com.guesslol.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.guesslol.model.Champion;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.*;

@Service
public class ChampionService {
    private static final String CDN = "https://ddragon.leagueoflegends.com/cdn/14.19.1/";
    private static final List<String> KEYS = List.of("Q","W","E","R");
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(6)).build();
    private final ObjectMapper json = new ObjectMapper();
    public final List<String> championsIDs = new ArrayList<>();

    @PostConstruct
    public void init() { getChampionsNames(); }

    private JsonNode getData(String path) {
        HttpRequest request = HttpRequest.newBuilder(URI.create(CDN + "data/en_US/" + path))
                .timeout(Duration.ofSeconds(7)).GET().build();
        try {
            var response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 200) return json.readTree(response.body()).path("data");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } catch (java.io.IOException ignored) {
            // The next round can retry the catalog.
        }
        return json.createObjectNode();
    }

    public synchronized void getChampionsNames() {
        if (championsIDs.isEmpty()) getData("champion.json").fieldNames().forEachRemaining(championsIDs::add);
    }

    public List<Champion> generateRandomChampionsWithImages() {
        getChampionsNames();
        List<String> pool;
        synchronized (this) { pool = new ArrayList<>(championsIDs); }
        Collections.shuffle(pool);
        List<Champion> result = new ArrayList<>();
        for (String id : pool.subList(0, Math.min(10, pool.size()))) {
            JsonNode data = getData("champion/" + id + ".json").path(id);
            if (data.isMissingNode()) continue;
            Map<String,String> images = new LinkedHashMap<>();
            Map<String,String> hints = new LinkedHashMap<>();
            for (int i = 0; i < Math.min(4, data.path("spells").size()); i++) {
                JsonNode spell = data.path("spells").get(i);
                images.put(KEYS.get(i), CDN + "img/spell/" + spell.path("image").path("full").asText());
                hints.put(KEYS.get(i), spell.path("name").asText());
            }
            Champion champion = new Champion(id, CDN + "img/champion/" + data.path("image").path("full").asText(), images);
            champion.setSpellHints(hints);
            result.add(champion);
        }
        return result;
    }
}
