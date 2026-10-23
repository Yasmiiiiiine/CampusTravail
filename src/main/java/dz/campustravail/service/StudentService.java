package dz.campustravail.service;

import dz.campustravail.dto.StudentDtos.*;
import dz.campustravail.model.*;
import dz.campustravail.repository.*;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentService {
    private final StudentRepository students; private final UniversityRepository universities; private final AuditService audit;
    public StudentService(StudentRepository students, UniversityRepository universities, AuditService audit) { this.students=students; this.universities=universities; this.audit=audit; }
    @Transactional public List<StudentPublicDto> search(String specialty,String skills,String level,String city,String actor) {
        var result=students.searchAvailable(Availability.DISPONIBLE, blank(specialty),blank(skills),blank(level),blank(city));
        audit.record(actor,"SEARCH_PUBLIC_PROFILES","Student",null,"Résultats candidats publics");
        return result.stream().map(this::publicDto).toList();
    }
    @Transactional(readOnly=true) public StudentFullDto own(String email) { return full(students.findByUser_EmailIgnoreCase(email).orElseThrow()); }
    @Transactional public StudentFullDto updateProfile(String email, ProfileUpdateRequest r) {
        var s=students.findByUser_EmailIgnoreCase(email).orElseThrow();
        s.getProfile().update(r.bio(),r.skills(),r.languages(),r.experiences(),r.city(),r.profileVisible());
        if(r.availability()!=null){if(s.getProfile().getAvailability()==Availability.EMPLOYE)throw new IllegalArgumentException("Un profil recruté ne peut pas redevenir disponible dans ce prototype.");s.getProfile().setAvailability(r.availability());}
        audit.record(email,"UPDATE_PROFILE","Student",s.getId(),"Profil professionnel modifié"); return full(s);
    }
    @Transactional(readOnly=true) public List<StudentFullDto> universityStudents(String email) {
        if (universities.findByUser_EmailIgnoreCase(email).isEmpty()) throw new IllegalArgumentException("Université introuvable");
        return students.findByUniversity_User_EmailIgnoreCase(email).stream().map(this::full).toList();
    }
    @Transactional public StudentFullDto updateAcademic(String email,Long id,AcademicUpdateRequest r) {
        var s=students.findById(id).orElseThrow();
        if (!s.getUniversity().getUser().getEmail().equalsIgnoreCase(email)) throw new org.springframework.security.access.AccessDeniedException("Cette université ne possède pas ce dossier");
        s.updateAcademic(r.diploma(),r.specialty(),r.studyLevel(),r.graduationYear(),r.average(),r.verificationStatus());
        audit.record(email,"UPDATE_ACADEMIC","Student",id,"Données académiques modifiées par l'université"); return full(s);
    }
    public StudentPublicDto publicDto(Student s) { var p=s.getProfile(); return new StudentPublicDto(s.getId(),s.getFirstName()+" "+s.getLastName().substring(0,1)+".",s.getDiploma(),s.getSpecialty(),s.getStudyLevel(),split(p.getSkills()),split(p.getLanguages()),p.getCity(),p.getAvailability(),s.getVerificationStatus()==VerificationStatus.VERIFIE_PAR_UNIVERSITE,p.getBio()); }
    public StudentFullDto full(Student s) { var p=s.getProfile(); return new StudentFullDto(s.getId(),s.getMatricule(),s.getFirstName(),s.getLastName(),s.getBirthDate(),s.getDiploma(),s.getSpecialty(),s.getStudyLevel(),s.getGraduationYear(),s.getAverage(),s.getVerificationStatus(),p.getBio(),split(p.getSkills()),split(p.getLanguages()),split(p.getExperiences()),p.getCity(),p.getAvailability(),p.isVisible()); }
    private static List<String> split(String s) { return s==null||s.isBlank()?List.of():Arrays.stream(s.split("[,;]" )).map(String::trim).filter(x->!x.isBlank()).toList(); }
    private static String blank(String s) { return s==null||s.isBlank()?null:s.trim(); }
}
