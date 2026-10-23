package dz.campustravail.controller;

import dz.campustravail.model.Student;
import dz.campustravail.repository.StudentRepository;
import dz.campustravail.repository.DocumentRepository;
import dz.campustravail.model.Document;
import dz.campustravail.model.DocumentType;
import dz.campustravail.service.AuditService;
import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/** CV PDF privé hors des ressources web publiques. */
@RestController @RequestMapping("/api/student/me/cv")
public class CvController {
    private final StudentRepository students; private final DocumentRepository documents; private final AuditService audit; private final Path storage;
    public CvController(StudentRepository s,DocumentRepository d,AuditService a,@Value("${app.cv.storage-dir}") String dir){students=s;documents=d;audit=a;storage=Path.of(dir).toAbsolutePath().normalize();}
    @PostMapping(consumes=MediaType.MULTIPART_FORM_DATA_VALUE) public java.util.Map<String,String> upload(@RequestParam("file") MultipartFile file,@RequestParam(defaultValue="CV") DocumentType type,Authentication auth)throws IOException{
        if(file.isEmpty()||file.getSize()>2L*1024*1024)throw new IllegalArgumentException("Le CV doit peser au maximum 2 Mo.");
        byte[] bytes=file.getBytes();if(bytes.length<5||bytes[0]!='%'||bytes[1]!='P'||bytes[2]!='D'||bytes[3]!='F'||bytes[4]!='-')throw new IllegalArgumentException("Seuls les vrais fichiers PDF sont acceptés.");
        Student s=students.findByUser_EmailIgnoreCase(auth.getName()).orElseThrow();Files.createDirectories(storage);String name=UUID.randomUUID()+".pdf";Path target=storage.resolve(name).normalize();if(!target.startsWith(storage))throw new AccessDeniedException("Chemin refusé");Files.write(target,bytes,StandardOpenOption.CREATE_NEW);documents.save(new Document(s,type,name));if(type==DocumentType.CV)s.getProfile().setCvPath(name);audit.record(auth.getName(),"UPLOAD_DOCUMENT","Student",s.getId(),type+" PDF privé ajouté");return java.util.Map.of("message","Document PDF enregistré dans un espace privé.");
    }
}
