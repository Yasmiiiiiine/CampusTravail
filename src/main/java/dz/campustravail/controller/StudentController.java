package dz.campustravail.controller;

import dz.campustravail.dto.StudentDtos.*;
import dz.campustravail.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
public class StudentController {
    private final StudentService service;
    public StudentController(StudentService service){this.service=service;}
    @GetMapping("/api/students") public java.util.List<StudentPublicDto> search(@RequestParam(required=false) String specialty,@RequestParam(required=false) String skills,@RequestParam(required=false) String level,@RequestParam(required=false) String city,Authentication a){return service.search(specialty,skills,level,city,a.getName());}
    @GetMapping("/api/student/me") public StudentFullDto own(Authentication a){return service.own(a.getName());}
    @PutMapping("/api/student/me/profile") public StudentFullDto profile(@Valid @RequestBody ProfileUpdateRequest r,Authentication a){return service.updateProfile(a.getName(),r);}
    @GetMapping("/api/university/students") public java.util.List<StudentFullDto> universityStudents(Authentication a){return service.universityStudents(a.getName());}
    @PutMapping("/api/university/students/{id}/academic") public StudentFullDto academic(@PathVariable Long id,@Valid @RequestBody AcademicUpdateRequest r,Authentication a){return service.updateAcademic(a.getName(),id,r);}
}
