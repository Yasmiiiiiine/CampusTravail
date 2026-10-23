package dz.campustravail.service;

import dz.campustravail.model.AuditLog;
import dz.campustravail.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

@Service
public class AuditService {
    private final AuditLogRepository logs;
    public AuditService(AuditLogRepository logs) { this.logs = logs; }
    public void record(String actor, String action, String type, Object id, String details) {
        logs.save(new AuditLog(actor, action, type, id == null ? null : String.valueOf(id), details));
    }
}
