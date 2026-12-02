package com.guesslol.model;

import java.util.Map;

public class Champion {
    private String name;
    private String championImage;
    private Map<String, String> spellImages;
    private Map<String, String> spellHints = Map.of();

    public Champion(String name, String championImage, Map<String, String> spellImages) {
        this.name = name;
        this.championImage = championImage;
        this.spellImages = spellImages;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getChampionImage() { return championImage; }
    public void setChampionImage(String championImage) { this.championImage = championImage; }
    public Map<String, String> getSpellImages() { return spellImages; }
    public void setSpellImages(Map<String, String> spellImages) { this.spellImages = spellImages; }
    public Map<String, String> getSpellHints() { return spellHints; }
    public void setSpellHints(Map<String, String> spellHints) { this.spellHints = spellHints; }
}
