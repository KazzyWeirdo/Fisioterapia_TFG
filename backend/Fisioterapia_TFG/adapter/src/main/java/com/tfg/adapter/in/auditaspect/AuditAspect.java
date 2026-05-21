package com.tfg.adapter.in.auditaspect;

import com.tfg.model.auditlog.AuditLog;
import com.tfg.model.auditlog.AuditLogId;
import com.tfg.model.indiba.IndibaSession;
import com.tfg.model.patient.Patient;
import com.tfg.model.patient.PatientId;
import com.tfg.model.physiotherapist.Physiotherapist;
import com.tfg.model.pni.PniReport;
import com.tfg.application.port.out.persistence.AuditLogRepository;
import com.tfg.model.trainingsession.ExerciseTemplate;
import com.tfg.model.trainingsession.TrainingSession;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.concurrent.ThreadLocalRandom;

@Aspect
@Component
public class AuditAspect {

    private static final Logger log = LoggerFactory.getLogger(AuditAspect.class);

    private final AuditLogRepository auditLogRepository;

    public AuditAspect(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @AfterReturning(
            "execution(* com.tfg.adapter.out.persistence..*.save(..))" +
            " && !within(com.tfg.adapter.out.persistence.auditlog..*)"
    )
    public void logAfterSave(JoinPoint joinPoint) {
        Object[] args = joinPoint.getArgs();
        if (args == null || args.length == 0) return;
        Object entity = args[0];
        if (!isDomainEntity(entity)) return;
        try {
            writeLog(entity, "CREATE");
        } catch (Exception e) {
            log.error("Audit log failed for save on {}: {}", entity.getClass().getSimpleName(), e.getMessage());
        }
    }

    @AfterReturning("execution(* com.tfg.adapter.out.persistence..*.update*(..))")
    public void logAfterUpdate(JoinPoint joinPoint) {
        Object[] args = joinPoint.getArgs();
        if (args == null || args.length < 2) return;
        try {
            writeLog(args[1], "UPDATE");
        } catch (Exception e) {
            log.error("Audit log failed for update: {}", e.getMessage());
        }
    }

    @Before("execution(* com.tfg.adapter.out.persistence.patient.PatientJpaRepository.deleteById(..))")
    public void logBeforePatientDelete(JoinPoint joinPoint) {
        Object[] args = joinPoint.getArgs();
        if (args == null || args.length == 0) return;
        try {
            PatientId patientId = (PatientId) args[0];
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String user = (auth != null) ? auth.getName() : "system";
            auditLogRepository.save(new AuditLog(
                    new AuditLogId(ThreadLocalRandom.current().nextInt(1_000_000)),
                    "Patient",
                    "DELETE",
                    LocalDateTime.now().toString(),
                    "PatientId: " + patientId.value(),
                    user
            ));
        } catch (Exception e) {
            log.error("Audit log failed for patient delete: {}", e.getMessage());
        }
    }

    private void writeLog(Object entity, String action) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String user = (auth != null) ? auth.getName() : "system";

        auditLogRepository.save(new AuditLog(
                new AuditLogId(ThreadLocalRandom.current().nextInt(1_000_000)),
                entity.getClass().getSimpleName(),
                action,
                LocalDateTime.now().toString(),
                buildDetails(entity),
                user
        ));
    }

    private boolean isDomainEntity(Object entity) {
        return entity instanceof Patient
                || entity instanceof IndibaSession
                || entity instanceof PniReport
                || entity instanceof TrainingSession
                || entity instanceof Physiotherapist
                || entity instanceof ExerciseTemplate;
    }

    private String buildDetails(Object entity) {
        if (entity instanceof Patient p) {
            return p.getLegalName() + " " + p.getSurname();
        }
        if (entity instanceof IndibaSession s) {
            return "Patient: " + s.getPatient().getLegalName() + " " + s.getPatient().getSurname()
                    + " | Area: " + s.getTreatedArea();
        }
        if (entity instanceof PniReport r) {
            return "Patient: " + r.getPatient().getLegalName() + " " + r.getPatient().getSurname();
        }
        if (entity instanceof TrainingSession t) {
            return "Patient: " + t.getPatient().getLegalName() + " " + t.getPatient().getSurname();
        }
        if (entity instanceof Physiotherapist ph) {
            return ph.getEmail().value();
        }
        if (entity instanceof ExerciseTemplate et) {
            return et.getName();
        }
        return entity.getClass().getSimpleName();
    }
}
