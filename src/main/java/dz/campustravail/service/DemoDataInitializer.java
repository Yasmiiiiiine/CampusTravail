package dz.campustravail.service;

import dz.campustravail.model.*;
import dz.campustravail.repository.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Crée les comptes et dossiers fictifs sur une base de démonstration vide. */
/** Comptes de démonstration (mot de passe public) : désactivés par défaut, à n'activer qu'en local (app.demo-data.enabled=true). */
@org.springframework.boot.autoconfigure.condition.ConditionalOnProperty(name = "app.demo-data.enabled", havingValue = "true")
@Component public class DemoDataInitializer implements CommandLineRunner {
    private final AppUserRepository users; private final UniversityRepository universities; private final StudentRepository students;
    private final CompanyRepository companies; private final JobOfferRepository offers; private final ApplicationRepository applications;
    private final InterviewRepository interviews; private final NotificationRepository notifications; private final PasswordEncoder encoder;
    public DemoDataInitializer(AppUserRepository u,UniversityRepository un,StudentRepository s,CompanyRepository c,JobOfferRepository o,ApplicationRepository a,InterviewRepository i,NotificationRepository n,PasswordEncoder e){users=u;universities=un;students=s;companies=c;offers=o;applications=a;interviews=i;notifications=n;encoder=e;}
    @Override public void run(String... args){if(users.findByEmailIgnoreCase("admin@demo.campustravail.dz").isPresent())return;
        String pass=encoder.encode("CampusDemo2026!");AppUser admin=saveUser("admin@demo.campustravail.dz",pass,UserRole.ADMIN);
        AppUser uniUser=saveUser("universite@demo.campustravail.dz",pass,UserRole.UNIVERSITY);AppUser companyUser=saveUser("entreprise@demo.campustravail.dz",pass,UserRole.COMPANY);
        University alger=universities.save(new University("Université d'Alger 1","Alger","ALG1",uniUser));
        University usthb=universities.save(new University("Akli Mohand Oulhadj","Bouira","AMO",saveUser("amo@demo.campustravail.dz",pass,UserRole.UNIVERSITY)));
        University constantine=universities.save(new University("Université Constantine 1","Constantine","UC1",saveUser("constantine@demo.campustravail.dz",pass,UserRole.UNIVERSITY)));
        Company tech=companies.save(new Company("TechAlger Solutions","Informatique","Alger","Entreprise fictive de démonstration",companyUser));
        Company bati=companies.save(new Company("BatiPlus Algérie","BTP","Alger","Entreprise fictive",saveUser("batiplus@demo.campustravail.dz",pass,UserRole.COMPANY)));
        Company pharma=companies.save(new Company("PharmaVie DZ","Santé","Constantine","Entreprise fictive",saveUser("pharmavie@demo.campustravail.dz",pass,UserRole.COMPANY)));
        Company digi=companies.save(new Company("DigiMarket Oran","Marketing","Oran","Entreprise fictive",saveUser("digimarket@demo.campustravail.dz",pass,UserRole.COMPANY)));
        Company bouiraTech=companies.save(new Company("Bouira Tech","Informatique","Bouira","Entreprise fictive de démonstration à Bouira",saveUser("bouiratech@demo.campustravail.dz",pass,UserRole.COMPANY)));
        Student ib=student(alger,"ibtessam","K","Docteure vétérinaire + informatique et cybersécurité","Informatique et cybersécurité","Master","Python, Linux, réseaux","arabe, français, anglais",Availability.DISPONIBLE,VerificationStatus.VERIFIE_PAR_UNIVERSITE);
        Student am=student(usthb,"amine","B","Master Génie logiciel","Génie logiciel","Master","Java, Spring Boot, SQL, Git","arabe, français, anglais",Availability.DISPONIBLE,VerificationStatus.VERIFIE_PAR_UNIVERSITE);
        Student sa=student(alger,"sarah","M","Licence Gestion","Gestion","Licence","Excel, comptabilité","arabe, français",Availability.DISPONIBLE,VerificationStatus.NON_VERIFIE);
        Student ya=student(usthb,"yacine","T","Ingénieur Génie civil","Génie civil","Ingénieur","AutoCAD, chantier","arabe, français",Availability.EN_PROCESSUS,VerificationStatus.VERIFIE_PAR_UNIVERSITE);
        Student li=student(alger,"lina","H","Master Marketing digital","Marketing digital","Master","SEO, réseaux sociaux","arabe, français, anglais",Availability.DISPONIBLE,VerificationStatus.VERIFIE_PAR_UNIVERSITE);
        Student ka=student(usthb,"karim","D","Master Réseaux","Réseaux","Master","Linux, réseaux, sécurité","arabe, français",Availability.EMPLOYE,VerificationStatus.VERIFIE_PAR_UNIVERSITE);
        Student no=student(constantine,"nour","S","Pharmacie","Pharmacie","Pharmacie","pharmacie, conseil patient","arabe, français",Availability.DISPONIBLE,VerificationStatus.VERIFIE_PAR_UNIVERSITE);
        Student wa=student(constantine,"walid","R","Master Data Science","Data Science","Master","Python, SQL, Power BI","arabe, français, anglais",Availability.DISPONIBLE,VerificationStatus.VERIFIE_PAR_UNIVERSITE);
        Student me=student(usthb,"meryem","A","Master Informatique","Informatique","Master","JavaScript, React, SQL, Git","arabe, français, anglais",Availability.DISPONIBLE,VerificationStatus.VERIFIE_PAR_UNIVERSITE);
        Student so=student(usthb,"sofiane","K","Ingénieur Génie civil","Génie civil","Ingénieur","AutoCAD, BTP, Topographie","arabe, français",Availability.DISPONIBLE,VerificationStatus.VERIFIE_PAR_UNIVERSITE);
        JobOffer java=offer(tech,"Développeur Java Junior","Rejoignez notre équipe logicielle.","Génie logiciel","Java, Spring Boot, SQL","Master","Alger",ContractType.CDI);
        JobOffer data=offer(tech,"Analyste Data","Analyse et visualisation de données.","Data Science","Python, SQL, Power BI","Master","Alger",ContractType.CDD);
        JobOffer network=offer(bati,"Technicien Réseaux","Support réseau fictif.","Réseaux","Linux, réseaux","Master","Alger",ContractType.CDI);
        JobOffer civil=offer(bati,"Ingénieur Chantier","Suivi de chantier.","Génie civil","AutoCAD, chantier","Ingénieur","Alger",ContractType.CDD);
        JobOffer community=offer(digi,"Community Manager","Animation de communauté.","Marketing digital","SEO, réseaux sociaux","Master","Oran",ContractType.CDI);
        JobOffer pharmacy=offer(pharma,"Pharmacien Adjoint","Accueil et conseil.","Pharmacie","Conseil patient","Pharmacie","Constantine",ContractType.CDI);
        JobOffer fullstackBouira=offer(bouiraTech,"Développeur Full-Stack Junior","Développement web pour des clients de la wilaya de Bouira.","Informatique","JavaScript, React, SQL","Master","Bouira",ContractType.CDI);
        JobOffer civilBouira=offer(bati,"Chargé d'études Génie Civil","Suivi et métré sur chantier à Bouira.","Génie civil","AutoCAD, BTP","Licence","Bouira",ContractType.STAGE);
        seedApp(am,java,ApplicationStatus.APPLIED);seedApp(wa,data,ApplicationStatus.UNDER_REVIEW);seedApp(sa,pharmacy,ApplicationStatus.ADMITTED);
        seedApp(me,fullstackBouira,ApplicationStatus.UNDER_REVIEW);seedApp(so,civilBouira,ApplicationStatus.APPLIED);
        seedApp(ya,civil,ApplicationStatus.INTERVIEW_SCHEDULED);seedApp(li,community,ApplicationStatus.INTERVIEW_DONE);seedApp(ka,network,ApplicationStatus.EMPLOYED);
        seedApp(no,pharmacy,ApplicationStatus.REJECTED);seedApp(ib,network,ApplicationStatus.WAITLIST);seedApp(am,data,ApplicationStatus.DRAFT);
        seedApp(sa,java,ApplicationStatus.WITHDRAWN);seedApp(li,data,ApplicationStatus.ADMITTED);seedApp(no,community,ApplicationStatus.APPLIED);
        notifications.save(new Notification(users.findByEmailIgnoreCase("amine@demo.campustravail.dz").orElseThrow(),"Bienvenue. Complétez votre dossier avant de postuler."));
        notifications.save(new Notification(companyUser,"Une candidature fictive est prête à examiner."));
    }
    private AppUser saveUser(String email,String hash,UserRole role){return users.save(new AppUser(email,hash,role));}
    private Student student(University u,String login,String initial,String diploma,String specialty,String level,String skills,String langs,Availability availability,VerificationStatus verified){
        String email=login+"@demo.campustravail.dz";AppUser user=saveUser(email,encoder.encode("CampusDemo2026!"),UserRole.STUDENT);String first=login.substring(0,1).toUpperCase()+login.substring(1);
        String matricule = login.equals("amine") ? "33142605" : "DEMO-"+login.toUpperCase();
        Student s=students.save(new Student(u,user,matricule,initial,first,LocalDate.of(2000,1,1),diploma,specialty,level,2025,15.48,verified));
        s.setProfile(new StudentProfile(s,"Profil fictif de démonstration.",skills,langs,"Projet universitaire",u.getCity(),availability,true));return students.save(s);
    }
    private JobOffer offer(Company c,String title,String desc,String specialty,String skills,String level,String city,ContractType type){return offers.save(new JobOffer(c,title,desc,specialty,skills,level,city,type));}
    private void seedApp(Student s,JobOffer o,ApplicationStatus target){
        List<ApplicationStatus> path=switch(target){
            case DRAFT->List.of(ApplicationStatus.DRAFT);case APPLIED->List.of(ApplicationStatus.APPLIED);
            case UNDER_REVIEW->List.of(ApplicationStatus.APPLIED,ApplicationStatus.UNDER_REVIEW);
            case ADMITTED->List.of(ApplicationStatus.APPLIED,ApplicationStatus.UNDER_REVIEW,ApplicationStatus.ADMITTED);
            case INTERVIEW_SCHEDULED,INTERVIEW_DONE,EMPLOYED->List.of(ApplicationStatus.APPLIED,ApplicationStatus.UNDER_REVIEW,ApplicationStatus.ADMITTED,ApplicationStatus.INTERVIEW_SCHEDULED,ApplicationStatus.INTERVIEW_DONE,ApplicationStatus.EMPLOYED).subList(0,switch(target){case INTERVIEW_SCHEDULED->4;case INTERVIEW_DONE->5;default->6;});
            case WAITLIST->List.of(ApplicationStatus.APPLIED,ApplicationStatus.UNDER_REVIEW,ApplicationStatus.WAITLIST);
            case REJECTED->List.of(ApplicationStatus.APPLIED,ApplicationStatus.REJECTED);case WITHDRAWN->List.of(ApplicationStatus.APPLIED,ApplicationStatus.WITHDRAWN);
        };
        Application a=applications.save(new Application(s,o,path.get(0)));a.addHistory(null,path.get(0),"systeme-demo","Donnée fictive de démonstration.");
        ApplicationStatus previous=path.get(0);for(int n=1;n<path.size();n++){ApplicationStatus next=path.get(n);String comment=next==ApplicationStatus.INTERVIEW_SCHEDULED?"Admission prononcée avant la convocation.":"Étape fictive de démonstration.";a.changeStatus(next,comment);a.addHistory(previous,next,"systeme-demo",comment);previous=next;}
        if(target==ApplicationStatus.INTERVIEW_SCHEDULED||target==ApplicationStatus.INTERVIEW_DONE||target==ApplicationStatus.EMPLOYED){
            Interview i=new Interview(a,target==ApplicationStatus.INTERVIEW_SCHEDULED?LocalDateTime.now().plusDays(4):LocalDateTime.now().minusDays(2),InterviewMode.VISIO,"Lien de démonstration (inactif)","entreprise@demo.campustravail.dz",true);interviews.save(i);i.confirm();if(target!=ApplicationStatus.INTERVIEW_SCHEDULED)i.finish();
        }
        if(target==ApplicationStatus.EMPLOYED){s.getProfile().setAvailability(Availability.EMPLOYE);s.getProfile().update(s.getProfile().getBio(),s.getProfile().getSkills(),s.getProfile().getLanguages(),s.getProfile().getExperiences(),s.getProfile().getCity(),false);}
        applications.save(a);
    }
}
