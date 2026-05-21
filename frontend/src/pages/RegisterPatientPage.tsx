import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faIdCard, faAddressCard, faUsers, faHeart, faUser } from '@fortawesome/free-solid-svg-icons'
import { createPatient } from '../services/patientService'
import { useLanguage } from '../contexts/LanguageContext'
import styles from './RegisterPatientPage.module.css'
import PageTitle from '../components/PageTitle'

interface RegisterPatientForm {
  legalName: string
  nameToUse: string
  pronouns: string
  surname: string
  secondSurname: string
  dni: string
  dateOfBirth: string
  email: string
  phoneNumber: string
  genderIdentity: string
  clinicalUseSex: string
  administrativeSex: string
}

const EMPTY_FORM: RegisterPatientForm = {
  legalName: '',
  nameToUse: '',
  pronouns: '',
  surname: '',
  secondSurname: '',
  dni: '',
  dateOfBirth: '',
  email: '',
  phoneNumber: '',
  genderIdentity: '',
  clinicalUseSex: '',
  administrativeSex: '',
}

const GENDER_OPTIONS = ['MALE', 'FEMALE', 'OTHER', 'NONBINARY', 'UNKNOWN']
const SEX_OPTIONS = ['FEMALE', 'MALE', 'COMPLEX', 'UNKNOWN']
const PATHOLOGIES = [
  'TENDINOPATHY', 'LUMBAR_PAIN', 'CERVICAL_PAIN', 'PLANTAR_FASCIITIS',
  'ROTATOR_CUFF_INJURY', 'KNEE_OSTEOARTHRITIS', 'ANKLE_SPRAIN',
  'FIBROMYALGIA', 'SPORT_INJURY', 'POST_SURGICAL_RECOVERY',
]

export default function RegisterPatientPage() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [form, setForm] = useState<RegisterPatientForm>(EMPTY_FORM)
  const [pathology, setPathology] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof RegisterPatientForm | 'pathology', string>>>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    setFieldErrors(prev => ({ ...prev, [name]: undefined }))
  }

  function validate(): Partial<Record<keyof RegisterPatientForm | 'pathology', string>> {
    const errs: Partial<Record<keyof RegisterPatientForm | 'pathology', string>> = {}
    if (!/^\d{9}$/.test(form.phoneNumber)) errs.phoneNumber = t('reg_patient_error_phone')
    if (!/^\d{8}[A-Za-z]$/.test(form.dni)) errs.dni = t('reg_patient_error_dni')
    if (!/^[^\d]+\/[^\d]+$/.test(form.pronouns)) errs.pronouns = t('reg_patient_error_pronouns')
    if (!form.dateOfBirth) errs.dateOfBirth = t('reg_patient_error_dob')
    if (!form.genderIdentity) errs.genderIdentity = t('reg_patient_error_dropdown')
    if (!form.clinicalUseSex) errs.clinicalUseSex = t('reg_patient_error_dropdown')
    if (!form.administrativeSex) errs.administrativeSex = t('reg_patient_error_dropdown')
    if (!pathology) errs.pathology = t('reg_patient_error_pathology')
    return errs
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs)
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await createPatient({ ...form, phoneNumber: parseInt(form.phoneNumber, 10), pathology: pathology || undefined })
      navigate('/patients')
    } catch {
      setError(t('reg_patient_error'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.page}>
      <PageTitle title={t('register_patient_title')} subtitle={t('reg_patient_subtitle')} />

      <div className={styles.layout}>
        <form
          id="register-patient-form"
          aria-label="Register patient"
          onSubmit={handleSubmit}
          className={styles.formCard}
        >
          {/* Personal Information */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <FontAwesomeIcon icon={faIdCard} /> {t('reg_patient_section_personal')}
            </h2>

            <div className={styles.field}>
              <label htmlFor="legalName">{t('reg_patient_legal_name')}</label>
              <input
                id="legalName"
                name="legalName"
                type="text"
                value={form.legalName}
                onChange={handleChange}
                placeholder={t('reg_patient_legal_name_placeholder')}
                required
              />
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="nameToUse">{t('reg_patient_name_to_use')}</label>
                <input
                  id="nameToUse"
                  name="nameToUse"
                  type="text"
                  value={form.nameToUse}
                  onChange={handleChange}
                  placeholder={t('reg_patient_name_to_use_placeholder')}
                  required
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="pronouns">{t('reg_patient_pronouns')}</label>
                <input
                  id="pronouns"
                  name="pronouns"
                  type="text"
                  value={form.pronouns}
                  onChange={handleChange}
                  placeholder={t('reg_patient_pronouns_placeholder')}
                  className={fieldErrors.pronouns ? 'is-invalid' : ''}
                  required
                />
                {fieldErrors.pronouns && <div className="invalid-feedback d-block">{fieldErrors.pronouns}</div>}
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="surname">{t('reg_patient_surname')}</label>
                <input
                  id="surname"
                  name="surname"
                  type="text"
                  value={form.surname}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="secondSurname">{t('reg_patient_second_surname')}</label>
                <input
                  id="secondSurname"
                  name="secondSurname"
                  type="text"
                  value={form.secondSurname}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="dni">{t('reg_patient_dni')}</label>
                <input
                  id="dni"
                  name="dni"
                  type="text"
                  value={form.dni}
                  onChange={handleChange}
                  placeholder={t('reg_patient_dni_placeholder')}
                  className={fieldErrors.dni ? 'is-invalid' : ''}
                  required
                />
                {fieldErrors.dni && <div className="invalid-feedback d-block">{fieldErrors.dni}</div>}
              </div>
              <div className={styles.field}>
                <label htmlFor="dateOfBirth">{t('reg_patient_dob')}</label>
                <input
                  id="dateOfBirth"
                  name="dateOfBirth"
                  type="date"
                  value={form.dateOfBirth}
                  onChange={handleChange}
                  className={fieldErrors.dateOfBirth ? 'is-invalid' : ''}
                  required
                />
                {fieldErrors.dateOfBirth && <div className="invalid-feedback d-block">{fieldErrors.dateOfBirth}</div>}
              </div>
            </div>
          </section>

          {/* Contact Details */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <FontAwesomeIcon icon={faAddressCard} /> {t('reg_patient_section_contact')}
            </h2>

            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="email">{t('reg_patient_email')}</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder={t('reg_patient_email_placeholder')}
                  required
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="phoneNumber">{t('reg_patient_phone')}</label>
                <input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  value={form.phoneNumber}
                  onChange={handleChange}
                  placeholder={t('reg_patient_phone_placeholder')}
                  className={fieldErrors.phoneNumber ? 'is-invalid' : ''}
                  required
                />
                {fieldErrors.phoneNumber && <div className="invalid-feedback d-block">{fieldErrors.phoneNumber}</div>}
              </div>
            </div>
          </section>

          {/* Clinical & Administrative Identity */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <FontAwesomeIcon icon={faUsers} /> {t('reg_patient_section_clinical')}
            </h2>

            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="genderIdentity">{t('reg_patient_gender')}</label>
                <select
                  id="genderIdentity"
                  name="genderIdentity"
                  value={form.genderIdentity}
                  onChange={handleChange}
                  className={fieldErrors.genderIdentity ? 'is-invalid' : ''}
                  required
                >
                  <option value="" disabled>{t('reg_patient_select_option')}</option>
                  {GENDER_OPTIONS.map(opt => (
                    <option key={opt} value={opt}>{t(`gender_${opt}`)}</option>
                  ))}
                </select>
                {fieldErrors.genderIdentity && <div className="invalid-feedback d-block">{fieldErrors.genderIdentity}</div>}
              </div>
              <div className={styles.field}>
                <label htmlFor="clinicalUseSex">{t('reg_patient_clinical_sex')}</label>
                <select
                  id="clinicalUseSex"
                  name="clinicalUseSex"
                  value={form.clinicalUseSex}
                  onChange={handleChange}
                  className={fieldErrors.clinicalUseSex ? 'is-invalid' : ''}
                  required
                >
                  <option value="" disabled>{t('reg_patient_select_option')}</option>
                  {SEX_OPTIONS.map(opt => (
                    <option key={opt} value={opt}>{t(`sex_${opt}`)}</option>
                  ))}
                </select>
                {fieldErrors.clinicalUseSex && <div className="invalid-feedback d-block">{fieldErrors.clinicalUseSex}</div>}
              </div>
              <div className={styles.field}>
                <label htmlFor="administrativeSex">{t('reg_patient_admin_sex')}</label>
                <select
                  id="administrativeSex"
                  name="administrativeSex"
                  value={form.administrativeSex}
                  onChange={handleChange}
                  className={fieldErrors.administrativeSex ? 'is-invalid' : ''}
                  required
                >
                  <option value="" disabled>{t('reg_patient_select_option')}</option>
                  {SEX_OPTIONS.map(opt => (
                    <option key={opt} value={opt}>{t(`sex_${opt}`)}</option>
                  ))}
                </select>
                {fieldErrors.administrativeSex && <div className="invalid-feedback d-block">{fieldErrors.administrativeSex}</div>}
              </div>
            </div>
          </section>

          {/* Pathology */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <FontAwesomeIcon icon={faHeart} /> {t('patient_pathology')}
            </h2>
            <div className={styles.field}>
              <label htmlFor="pathology">{t('patient_pathology')}</label>
              <select
                id="pathology"
                value={pathology}
                onChange={e => { setPathology(e.target.value); setFieldErrors(prev => ({ ...prev, pathology: undefined })) }}
                className={fieldErrors.pathology ? 'is-invalid' : ''}
                required
              >
                <option value="" disabled>{t('patient_pathology_placeholder')}</option>
                {PATHOLOGIES.map(p => (
                  <option key={p} value={p}>{t('pathology_' + p.toLowerCase())}</option>
                ))}
              </select>
              {fieldErrors.pathology && <div className="invalid-feedback d-block">{fieldErrors.pathology}</div>}
            </div>
          </section>

          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
        </form>

        <aside className={styles.polarCard}>
          <div className={styles.polarIconWrap}>
            <FontAwesomeIcon icon={faHeart} className={styles.polarIcon} />
          </div>
          <h3 className={styles.polarTitle}>{t('reg_patient_polar_title')}</h3>
          <p className={styles.polarDesc}>{t('reg_patient_polar_desc')}</p>
          <p className={styles.polarNote}>{t('reg_patient_polar_note')}</p>
          <p className={styles.polarCaption}>{t('reg_patient_polar_caption')}</p>
        </aside>
      </div>

      <div className={styles.footer}>
        <button
          type="submit"
          form="register-patient-form"
          disabled={submitting}
          className="btn btn-primary"
        >
          {submitting ? t('common_loading') : <><FontAwesomeIcon icon={faUser} /> {t('register_patient_submit')}</>}
        </button>
      </div>
    </div>
  )
}
