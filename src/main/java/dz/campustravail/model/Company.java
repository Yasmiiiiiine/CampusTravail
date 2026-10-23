package dz.campustravail.model;

import jakarta.persistence.*;

/** Entreprise qui ne gère que ses propres offres et candidatures. */
@Entity
@Table(name = "company")
public class Company {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, length = 160) private String name;
    @Column(nullable = false, length = 120) private String sector;
    @Column(nullable = false, length = 100) private String city;
    @Column(columnDefinition = "text") private String description;
    @OneToOne(optional = false) @JoinColumn(name = "user_id", nullable = false, unique = true) private AppUser user;

    protected Company() { }
    public Company(String name, String sector, String city, String description, AppUser user) {
        this.name = name; this.sector = sector; this.city = city; this.description = description; this.user = user;
    }
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getSector() { return sector; }
    public String getCity() { return city; }
    public String getDescription() { return description; }
    public AppUser getUser() { return user; }
    public void update(String name,String sector,String city,String description){this.name=name;this.sector=sector;this.city=city;this.description=description;}
}
