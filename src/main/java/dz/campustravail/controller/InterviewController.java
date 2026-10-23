package dz.campustravail.controller;

import dz.campustravail.dto.InterviewDtos.*;
import dz.campustravail.service.InterviewService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController public class InterviewController {
    private final InterviewService service; public InterviewController(InterviewService s){service=s;}
    @GetMapping("/api/student/interviews") public List<InterviewView> student(Authentication a){return service.studentAgenda(a.getName());}
    @GetMapping("/api/company/interviews") public List<InterviewView> company(Authentication a){return service.companyAgenda(a.getName());}
    @PostMapping("/api/student/applications/{id}/interview/propose") public InterviewView studentPropose(@PathVariable Long id,@Valid @RequestBody ProposalRequest r,Authentication a){return service.studentPropose(a.getName(),id,r);}
    @PostMapping("/api/company/applications/{id}/interview/propose") public InterviewView companyPropose(@PathVariable Long id,@Valid @RequestBody ProposalRequest r,Authentication a){return service.companyPropose(a.getName(),id,r);}
    @PostMapping("/api/student/interviews/{id}/accept") public InterviewView accept(@PathVariable Long id,Authentication a){return service.accept(a.getName(),id);}
    @PostMapping("/api/company/interviews/{id}/confirm") public InterviewView confirm(@PathVariable Long id,Authentication a){return service.confirm(a.getName(),id);}
    @PostMapping("/api/company/interviews/{id}/complete") public InterviewView complete(@PathVariable Long id,Authentication a){return service.finish(a.getName(),id);}
}
