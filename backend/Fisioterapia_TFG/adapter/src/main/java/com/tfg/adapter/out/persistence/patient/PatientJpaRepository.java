package com.tfg.adapter.out.persistence.patient;

import com.tfg.model.patient.PatientDNI;
import com.tfg.model.patient.PatientEmail;
import com.tfg.model.patient.Patient;
import com.tfg.model.patient.PatientId;
import com.tfg.application.pojos.pagedpojos.PageQuery;
import com.tfg.application.pojos.pagedpojos.PagedResponse;
import com.tfg.application.pojos.query.PatientSummaryElement;
import com.tfg.application.port.out.persistence.PatientRepository;
import jakarta.transaction.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class PatientJpaRepository implements PatientRepository {

    private final PatientJpaDataRepository patientJpaDataRepository;

    public PatientJpaRepository(PatientJpaDataRepository patientJpaDataRepository) {
        this.patientJpaDataRepository = patientJpaDataRepository;
    }

    @Override
    @Transactional
    public void save(Patient patient) {
        patientJpaDataRepository.save(PatientJpaMapper.toJpaEntity(patient));
    }

    @Override
    @Transactional
    public void deleteAll() {
        patientJpaDataRepository.deleteAll();
    }

    @Override
    @Transactional
    public void deleteById(PatientId patientId) {
        patientJpaDataRepository.deleteById(patientId.value());
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void update(PatientId patientId, Patient patient) {
        patientJpaDataRepository.updatePatientById(
                patientId.value(),
                patient.getEmail().value(),
                patient.getDni().value(),
                patient.getGenderIdentity(),
                patient.getAdministrativeSex(),
                patient.getLegalName(),
                patient.getNameToUse(),
                patient.getSurname(),
                patient.getSecondSurname(),
                patient.getPronouns(),
                patient.getDateOfBirth(),
                patient.getPhoneNumber()
        );
    }

    @Override
    @Transactional
    public void updateFunctionalScore(PatientId patientId, Patient patient) {
        patientJpaDataRepository.setFunctionalScoreById(patientId.value(), patient.getFunctionalScore());
    }

    @Override
    @Transactional
    public void updateDischargeDate(PatientId patientId, Patient patient) {
        patientJpaDataRepository.setDischargeDateById(patientId.value(), patient.getDischargeDate());
    }

    @Override
    public Optional<Patient> findById(PatientId id) {
        Optional<PatientJpaEntity> patientJpaEntity = patientJpaDataRepository.findById(id.value());
        return patientJpaEntity.map(PatientJpaMapper::toModelEntity);
    }

    @Override
    public Optional<Patient> findByEmail(PatientEmail email) {
        Optional<PatientJpaEntity> patientJpaEntity = patientJpaDataRepository.findByEmail(email.value());
        return patientJpaEntity.map(PatientJpaMapper::toModelEntity);
    }

    @Override
    public Optional<Patient> findByDni(PatientDNI dni) {
        Optional<PatientJpaEntity> patientJpaEntity = patientJpaDataRepository.findByDni(dni.value());
        return patientJpaEntity.map(PatientJpaMapper::toModelEntity);
    }

    @Override
    public PagedResponse<PatientSummaryElement> findAllSummaries(PageQuery query) {
        String field = query.sortField() != null ? query.sortField() : "nameToUse";
        Sort sort = query.sortDir().equalsIgnoreCase("DESC")
                ? Sort.by(field).descending()
                : Sort.by(field).ascending();
        Pageable pageable = PageRequest.of(query.page(), query.size(), sort);

        Page<PatientSummaryJpaProjection> page = patientJpaDataRepository.findSummaries(pageable);

        List<PatientSummaryElement> content = page.getContent().stream()
                .map(proj -> new PatientSummaryElement(proj.id(), proj.name(), proj.surname(), proj.secondSurname(),
                        proj.pathology() != null ? proj.pathology().name() : null, proj.functionalScore(), proj.dischargeDate()))
                .toList();

        return new PagedResponse<>(
                content,
                page.getTotalElements(),
                page.getTotalPages(),
                page.getNumber(),
                page.isLast()
        );
    }

    @Override
    public List<Patient> findAllWithPolarToken() {
        List<PatientJpaEntity> patientJpaEntities = patientJpaDataRepository.findAllWithPolarToken();
        return patientJpaEntities.stream().map(PatientJpaMapper::toModelEntity).toList();
    }

    @Override
    public List<Patient> findAll() {
        return patientJpaDataRepository.findAll().stream()
                .map(PatientJpaMapper::toModelEntity)
                .toList();
    }

    @Override
    public List<Patient> findAllDischarged() {
        return patientJpaDataRepository.findByDischargeDateIsNotNull()
                .stream()
                .map(PatientJpaMapper::toModelEntity)
                .toList();
    }
}
