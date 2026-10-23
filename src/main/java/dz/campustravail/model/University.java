package dz.campustravail.model;

import jakarta.persistence.*;

/** Établissement qui possède les droits d'écriture sur les dossiers académiques. */
@Entity
@Table(name = "university", uniqueConstraints = @UniqueConstraint(name = "uk_university_code", columnNames = "code"))
public class University {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 180)
    private String name;
    @Column(nullable = false, length = 100)
    private String city;
    @Column(nullable = false, length = 30)
    private String code;
    @OneToOne(optional = false) @JoinColumn(name = "user_id", nullable = false, unique = true)
    private AppUser user;

    protected University() { }
    public University(String name, String city, String code, AppUser user) {
        this.name = name; this.city = city; this.code = code; this.user = user;
    }
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getCity() { return city; }
    public String getCode() { return code; }
    public AppUser getUser() { return user; }
}
