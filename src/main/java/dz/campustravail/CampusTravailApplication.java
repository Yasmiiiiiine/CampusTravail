package dz.campustravail;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/** Point de démarrage de Campus Travail. */
@SpringBootApplication
public class CampusTravailApplication {
    /** Rappel explicite : aucune passerelle PROGRES n'est active dans ce prototype. */
    public static final String PROGRES_STATUS = "Intégration PROGRES : non fonctionnelle (prévue ultérieurement)";
    public static void main(String[] args) { SpringApplication.run(CampusTravailApplication.class, args); }
}
