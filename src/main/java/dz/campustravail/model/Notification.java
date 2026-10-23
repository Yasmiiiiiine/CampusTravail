package dz.campustravail.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Notification enregistrée pour un compte. */
@Entity @Table(name="notification",indexes=@Index(name="idx_notification_user_lue",columnList="user_id, lue"))
public class Notification {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional=false,fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false) private AppUser user;
    @Column(nullable=false,length=500) private String message;
    @Column(nullable=false) private boolean lue=false;
    @Column(name="date_notification",nullable=false) private LocalDateTime createdAt=LocalDateTime.now();
    protected Notification() { }
    public Notification(AppUser user,String message){this.user=user;this.message=message;}
    public Long getId(){return id;} public String getMessage(){return message;} public boolean isRead(){return lue;} public LocalDateTime getCreatedAt(){return createdAt;} public void markRead(){this.lue=true;}
}
