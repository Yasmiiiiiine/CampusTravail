package dz.campustravail.service;

import java.util.List;

/** Référentiel officiel des 58 wilayas d'Algérie regroupées par pôle (NORD, CENTRE, SUD). */
public final class WilayaCatalog {
    public record Wilaya(String code, String name, String pole) { }

    public static final List<Wilaya> ALL = List.of(
            new Wilaya("01", "Adrar", "SUD"),
            new Wilaya("02", "Chlef", "NORD"),
            new Wilaya("03", "Laghouat", "CENTRE"),
            new Wilaya("04", "Oum El Bouaghi", "CENTRE"),
            new Wilaya("05", "Batna", "CENTRE"),
            new Wilaya("06", "Béjaïa", "NORD"),
            new Wilaya("07", "Biskra", "SUD"),
            new Wilaya("08", "Béchar", "SUD"),
            new Wilaya("09", "Blida", "NORD"),
            new Wilaya("10", "Bouira", "CENTRE"),
            new Wilaya("11", "Tamanrasset", "SUD"),
            new Wilaya("12", "Tébessa", "CENTRE"),
            new Wilaya("13", "Tlemcen", "NORD"),
            new Wilaya("14", "Tiaret", "CENTRE"),
            new Wilaya("15", "Tizi Ouzou", "NORD"),
            new Wilaya("16", "Alger", "NORD"),
            new Wilaya("17", "Djelfa", "CENTRE"),
            new Wilaya("18", "Jijel", "NORD"),
            new Wilaya("19", "Sétif", "CENTRE"),
            new Wilaya("20", "Saïda", "CENTRE"),
            new Wilaya("21", "Skikda", "NORD"),
            new Wilaya("22", "Sidi Bel Abbès", "NORD"),
            new Wilaya("23", "Annaba", "NORD"),
            new Wilaya("24", "Guelma", "NORD"),
            new Wilaya("25", "Constantine", "NORD"),
            new Wilaya("26", "Médéa", "CENTRE"),
            new Wilaya("27", "Mostaganem", "NORD"),
            new Wilaya("28", "M'Sila", "CENTRE"),
            new Wilaya("29", "Mascara", "NORD"),
            new Wilaya("30", "Ouargla", "SUD"),
            new Wilaya("31", "Oran", "NORD"),
            new Wilaya("32", "El Bayadh", "SUD"),
            new Wilaya("33", "Illizi", "SUD"),
            new Wilaya("34", "Bordj Bou Arréridj", "CENTRE"),
            new Wilaya("35", "Boumerdès", "NORD"),
            new Wilaya("36", "El Tarf", "NORD"),
            new Wilaya("37", "Tindouf", "SUD"),
            new Wilaya("38", "Tissemsilt", "CENTRE"),
            new Wilaya("39", "El Oued", "SUD"),
            new Wilaya("40", "Khenchela", "CENTRE"),
            new Wilaya("41", "Souk Ahras", "NORD"),
            new Wilaya("42", "Tipaza", "NORD"),
            new Wilaya("43", "Mila", "NORD"),
            new Wilaya("44", "Aïn Defla", "CENTRE"),
            new Wilaya("45", "Naâma", "SUD"),
            new Wilaya("46", "Aïn Témouchent", "NORD"),
            new Wilaya("47", "Ghardaïa", "SUD"),
            new Wilaya("48", "Relizane", "NORD"),
            new Wilaya("49", "Timimoun", "SUD"),
            new Wilaya("50", "Bordj Badji Mokhtar", "SUD"),
            new Wilaya("51", "Ouled Djellal", "SUD"),
            new Wilaya("52", "Béni Abbès", "SUD"),
            new Wilaya("53", "In Salah", "SUD"),
            new Wilaya("54", "In Guezzam", "SUD"),
            new Wilaya("55", "Touggourt", "SUD"),
            new Wilaya("56", "Djanet", "SUD"),
            new Wilaya("57", "El M'Ghair", "SUD"),
            new Wilaya("58", "El Meniaa", "SUD")
    );

    private WilayaCatalog() { }

    public static List<Wilaya> findByPole(String pole) {
        if (pole == null || pole.isBlank()) return ALL;
        String target = pole.trim().toUpperCase();
        return ALL.stream().filter(w -> w.pole().equals(target)).toList();
    }
}
