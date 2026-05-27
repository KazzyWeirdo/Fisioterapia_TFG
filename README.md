# Bones pràctiques en enginyeria de software: DDD, TDD, Clean/Hexagonal, CI/CD

## Table of contents

- [Context](#context)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Seed Data](#seed-data)
- [API Keys Configuration](#api-keys-configuration)
- [Application Calls](#application-calls)
- [Architecture Overview](#architecture-overview)
- [Domain Concepts](#domain-concepts)
- [Test Coverage](#test-coverage)

## Context

Aquest Treball de Fi de Grau (TFG) tracta sobre el disseny i la creació d’un sistema per a professionals de la fisioteràpia que permet registrar de manera digital i centralitzada els tractaments de rehabilitació a llarg termini d’una patologia musculoesquelètica, com per exemple la tendinopàtia crònica.

El sistema combina dades de tres tipus de tractament: sessions de radiofreqüència amb la màquina INDIBA, indicadors PNI obtinguts amb dispositius Polar, i sessions d’entrenament de rehabilitació esportiva que els fisioterapeutes introdueixen manualment.

L'objectiu principal d'aquesta elecció és no només facilitar el seguiment clínic de cada pacient, sinó també crear un conjunt de dades que es recull al llarg del temps, que sigui organitzat, fiable i fàcil de repetir, per permetre l'anàlisi i la creació d'estudis científics de qualitat sobre l'eficàcia de protocols de rehabilitació complexos. Quan es registren prou casos amb la mateixa estructura, el sistema passa de ser una eina de gestió a una font potencial de dades estructurades per a futures anàlisis clíniques, pendent de validació en un entorn real.

A més, l'aplicació permet veure l'historial complet de cada pacient i totes les seves sessions, cosa que dóna suport exploratori a la presa de decisions clíniques, sempre dins d'un entorn validat, i ofereix als investigadors una visió general del progrés en grups de pacients.

A més de la funcionalitat en salut, aquest TFG es basa en l’ús d’un conjunt d’arquitectures i bones pràctiques de desenvolupament:
- Arquitectura Hexagonal: Per aïllar la lògica de negoci dels detalls externs, assegurant millor escalabilitat i fàcil manteniment.
- DDD (Domain-Driven Design): Juntament amb l'anterior, per modelar l’aplicació al voltant del domini real de la fisioteràpia.
- TDD (Test-Driven Development): Per guiar el desenvolupament a través de proves abans de fer el codi, garantint la robustesa.
- Principis SOLID: Per garantir un disseny de codi net i flexible.
- CI/CD: Per establir un flux de treball automatitzat d'integració i desplegament.


## Project Structure

```
DanielBarbancho_TFG/
├── backend/
│   └── Fisioterapia_TFG/
│       ├── adapter/                  # Adaptadors d'entrada (REST) i sortida (persistència)
│       │   └── src/main/java/com/tfg/adapter/
│       │       ├── in/
│       │       │   ├── auditaspect/  # Aspecte AOP per registrar auditoria automàticament
│       │       │   ├── rest/         # Controladors REST, un per domini
│       │       │   │   ├── auditlog/
│       │       │   │   ├── common/
│       │       │   │   ├── exercisetemplate/
│       │       │   │   ├── indiba/
│       │       │   │   ├── passwordreset/
│       │       │   │   ├── patient/
│       │       │   │   ├── physiotherapist/
│       │       │   │   ├── pni/
│       │       │   │   ├── polar/
│       │       │   │   ├── statistics/
│       │       │   │   └── trainingsession/
│       │       │   └── scheduler/polar/  # Sincronització periòdica amb l'API Polar
│       │       └── out/
│       │           ├── mail/         # Enviament de correus (reset de contrasenya)
│       │           ├── persistence/  # Repositoris JPA (PostgreSQL) i MongoDB
│       │           ├── polar/        # Client de l'API Polar
│       │           └── springsecurity/  # UserDetails i filtre JWT
│       ├── application/              # Casos d'ús, ports i serveis de domini
│       │   └── src/main/java/com/tfg/
│       │       ├── exceptions/       # Excepcions de domini
│       │       ├── pojos/            # Objectes de transferència (paginació, queries)
│       │       ├── port/
│       │       │   ├── in/           # Ports d'entrada (interfícies de cas d'ús)
│       │       │   └── out/          # Ports de sortida (repositoris, serveis externs)
│       │       └── service/          # Implementacions dels casos d'ús
│       ├── bootstrap/                # Punt d'entrada i configuració de l'aplicació
│       ├── model/                    # Entitats i objectes de valor del domini pur
│       ├── nginx/                    # Configuració del reverse proxy per a desplegament
│       ├── docker-compose.yml        # Definició dels contenidors (PostgreSQL, MongoDB, app)
│       └── Dockerfile                # Imatge del backend per al desplegament
├── frontend/
│   ├── src/
│   │   ├── api/                      # Client HTTP centralitzat (axios)
│   │   ├── components/               # Components reutilitzables organitzats per domini
│   │   │   ├── auth/                 # Botons, camps i targetes del flux d'autenticació
│   │   │   ├── auditlog/             # Components per a la pàgina de logs d'auditoria
│   │   │   ├── layout/               # DashboardLayout, Header, Sidebar i LanguageSwitcher
│   │   │   ├── patient/              # Tabs de detall (INDIBA, PNI, entrenament, estadístiques) i PatientInfoCard
│   │   │   ├── Breadcrumb.tsx        # Component de navegació jeràrquica
│   │   │   ├── ExerciseList.tsx      # Llista d'exercicis reutilitzable per a plantilles
│   │   │   ├── PageTitle.tsx         # Capçalera estandarditzada de pàgina
│   │   │   ├── TabBar.tsx            # Pestanyes reutilitzables per a vistes amb seccions
│   │   │   └── Toast.tsx             # Notificacions emergents (èxit/error)
│   │   ├── contexts/                 # Contextos globals (AuthContext, LanguageContext)
│   │   ├── i18n/                     # Fitxers de traducció (en.json, es.json) i configuració
│   │   ├── pages/                    # Pàgines de l'aplicació, una per ruta
│   │   ├── services/                 # Capa de servei per domini (crida a l'API backend)
│   │   ├── utils/                    # Utilitats transversals (JWT, exportació CSV)
│   │   ├── App.tsx                   # Component arrel i configuració del router
│   │   └── main.tsx                  # Punt d'entrada de l'aplicació
│   ├── e2e/                          # Tests end-to-end amb Playwright
│   ├── Dockerfile                    # Imatge del frontend per al desplegament
│   ├── nginx.conf                    # Configuració de nginx per servir la SPA
│   ├── playwright.config.ts          # Configuració dels tests E2E
│   └── vite.config.ts                # Configuració del bundler Vite
├── docs/                             # Documentació tècnica complementària del TFG
├── features/                         # Especificacions BDD (Gherkin) de casos d'ús
├── openspec/                         # Canvis OpenSpec proposats i aplicats
└── .github/
    └── workflows/                    # Pipeline CI/CD (GitHub Actions)
```

| Mòdul / Carpeta | Descripció |
|-----------------|-----------|
| `adapter/in/rest` | Controladors REST. Un controlador per cas d'ús, sense lògica de negoci |
| `adapter/in/rest/exercisetemplate` | Controladors per crear i consultar plantilles d'exercicis |
| `adapter/in/rest/passwordreset` | Controladors per al flux de recuperació de contrasenya |
| `adapter/in/rest/common` | Components REST compartits (gestió d'errors, respostes paginades) |
| `adapter/in/auditaspect` | Aspecte AOP que intercepta crides als serveis i persisteix logs d'auditoria a MongoDB |
| `adapter/in/scheduler` | Scheduler de Spring que sincronitza dades de l'API Polar periòdicament |
| `adapter/out/persistence` | Repositoris JPA per a PostgreSQL i repositoris MongoDB per als logs |
| `adapter/out/persistence/exercisetemplate` | Entitat JPA, mapper i repositori de plantilles d'exercicis |
| `adapter/out/springsecurity` | Implementació de `UserDetails` i filtre d'autenticació JWT |
| `application/port/in` | Interfícies dels casos d'ús que el domini exposa cap enfora |
| `application/port/out` | Interfícies de repositoris i serveis externs que el domini necessita |
| `application/service` | Implementació de la lògica de negoci, sense dependències d'infraestructura |
| `model` | Entitats pures de domini sense anotacions de framework |
| `bootstrap` | Launcher principal, `application.properties` i fitxer `.env` |
| `frontend/pages` | Login, registre de pacient, registre de fisioterapeuta, llistat de pacients, detall de pacient, registre i detall de sessions INDIBA, registre i detall de sessions d'entrenament, detall d'informe PNI, recuperació de contrasenya, auditoria, creació de plantilles d'exercicis |
| `frontend/services` | Una capa de servei per domini: auth, patient, physiotherapist, indiba, pniReport, training, statistics, auditLog, exerciseTemplate |
| `frontend/i18n` | Fitxers de traducció en anglès i espanyol per a la internacionalització de la interfície |
| `frontend/e2e` | Tests end-to-end del frontend executats amb Playwright |
| `features` | Escenaris BDD en sintaxi Gherkin que documenten els casos d'ús del sistema |
| `docs` | Documentació tècnica i diagrames complementaris del TFG |

## Prerequisites

- IntelliJ IDEA Ultimate (o qualsevol IDE compatible amb Java/Maven)
- Java Development Kit 21 o superior
- Docker Desktop (i Docker Compose v2)
- Git CLI o GitHub Desktop
- Maven 3.8.7 o superior
- Node.js LTS (v20 o superior)
- npm (inclòs amb Node.js)

## Getting Started

<h3> Clonar el repositori </h3>

```
git clone https://github.com/KazzyWeirdo/Fisioterapia_TFG.git
```

<h3> Obrir el projecte en IntelliJ IDEA </h3>

1. Obre IntelliJ IDEA.
2. Selecciona "Open" i navega fins a la carpeta on has clonat el repositori.
3. Selecciona el arxiu `pom.xml` del projecte i fes clic a "Open as Project".
4. IntelliJ carregarà el projecte i baixarà totes les dependències necessàries.

<h3> Configurar les variables d'entorn </h3>

Posa aquesta commanda en una terminal Linux dintre de l'entorn IntelliJ.

```
cp ./backend/Fisioterapia_TFG/bootstrap/src/main/resources/.env.example ./backend/Fisioterapia_TFG/bootstrap/src/main/resources/.env
```
o
```
cp ./bootstrap/src/main/resources/.env.example ./bootstrap/src/main/resources/.env
```
<h3> Configurar la base de dades </h3>

En cas de que estiguis en una altre carpeta, entra dintre de la carpeta del backend del projecte en una terminal Linux de IntelliJ.

```
cd ./backend/Fisioterapia_TFG
```

Si vols obrir els ports de les bases de dades, pots fer un arxiu `docker-compose.override.yml` amb el següent contingut:

```
services:
  postgres-db:
    ports:
      - "5432:5432"

  mongo-db:
    ports:
      - "27017:27017"
```

Pots iniciar els contenidors de la base de dades a docker amb la següent comanda:

```
docker-compose -f ./backend/Fisioterapia_TFG/docker-compose.yml up -d
```

Si ho fas amb l'arxiu `docker-compose.override.yml` també, la comanda seria:

``` 
docker-compose -f ./backend/Fisioterapia_TFG/docker-compose.yml -f ./backend/Fisioterapia_TFG/docker-compose.override.yml up -d
```

<h3> Compilar i executar el backend </h3>

Compila el projecte sense executar els tests:

```
mvn -f backend/Fisioterapia_TFG/pom.xml clean install -DskipTests
```

Arrenca l'aplicació generada:

```
java -jar backend/Fisioterapia_TFG/bootstrap/target/fisioterapia-app.jar
```

L'API estarà disponible a `http://localhost:8080` i la documentació Swagger a `http://localhost:8080/swagger-ui/index.html`.

<h3> Executar els tests </h3>

Pots executar tots els tests amb cobertura JaCoCo:

```
mvn -f backend/Fisioterapia_TFG/pom.xml clean verify
```

O només els d'un mòdul concret:

```
mvn -f backend/Fisioterapia_TFG/pom.xml test -pl application
```

<h3> Iniciar el frontend </h3>

Obre una nova terminal i executa:

```bash
cd frontend
npm install
npm run dev
```

El frontend estarà disponible a `http://localhost:5173`.

Per executar els tests end-to-end de Playwright:

```bash
cd frontend
npm run test:e2e
```

## Seed Data

El fitxer `backend/Fisioterapia_TFG/bootstrap/src/main/resources/data.sql` s'executa automàticament en arrencar l'aplicació amb el perfil `dev`. Insereix les següents entitats de prova:

### Fisioterapeutes (`psychiatrists`)

| ID | Nom | Cognoms | Email | Rols | Contrasenya |
|----|-----|---------|-------|------|-------------|
| 1 | Laura | Martínez | laura.martinez@fisio.com | ADMIN, USER | `Admin1234!` |
| 2 | Carlos | López | carlos.lopez@fisio.com | USER | `Admin1234!` |

### Pacients (`patients`)

| ID | Nom legal | Cognoms | DNI | Gènere | Email |
|----|-----------|---------|-----|--------|-------|
| 1 | Ana | García Ruiz | 12345678A | FEMALE | ana.garcia@email.com |
| 2 | Miquel | Puig Torres | 23456789B | MALE | miquel.puig@email.com |
| 3 | Alex | Fernández | 34567890C | NONBINARY | alex.fernandez@email.com |
| 4 | Sara | Gómez Molina | 45678901D | FEMALE | sara.gomez@email.com |
| 5 | David | Navarro Blanco | 56789012E | MALE | david.navarro@email.com |

### Sessions INDIBA (`indiba_sessions`)

| ID | Pacient | Data | Àrea | Mode | Intensitat | Fisioterapeuta |
|----|---------|------|------|------|-----------|----------------|
| 1 | Ana García | 2026-01-10 | Lumbar | CAPACITIVE | 3.5 | Laura |
| 2 | Ana García | 2026-01-17 | Lumbar | RESISTIVE | 4.0 | Laura |
| 3 | Miquel Puig | 2026-01-12 | Genoll dret | DUAL | 3.0 | Carlos |
| 4 | Alex Fernández | 2026-02-05 | Espatlla | CAPACITIVE | 2.5 | Laura |
| 5 | Sara Gómez | 2026-02-18 | Cervical | RESISTIVE | 3.0 | Carlos |

### Informes PNI (`pni_reports`)

| ID | Pacient | Data | Hores de son | HR mig | HR mínim | Son profund (min) | Continuïtat |
|----|---------|------|--------------|--------|----------|-------------------|-------------|
| 1 | Ana García | 2026-01-09 | 7.5 | 58.0 | 48 | 85 | 3.8 |
| 2 | Ana García | 2026-01-16 | 8.0 | 55.0 | 45 | 100 | 4.5 |
| 3 | Miquel Puig | 2026-01-11 | 6.0 | 65.0 | 55 | 60 | 2.7 |
| 4 | Alex Fernández | 2026-02-04 | 7.0 | 60.0 | 50 | 75 | 3.5 |
| 5 | Sara Gómez | 2026-02-17 | 5.5 | 70.0 | 62 | 40 | 2.2 |
| 6 | David Navarro | 2026-03-01 | 8.5 | 52.0 | 42 | 110 | 4.8 |
| 7 | David Navarro | 2026-03-08 | 8.0 | 54.0 | 44 | 105 | 4.6 |

### Sessions d'entrenament (`training_sessions`) i exercicis

Cada sessió d'entrenament està associada a una plantilla d'exercicis (`exercise_templates`) que conté els exercicis i les sèries realitzades.

| Sessió ID | Pacient | Data | Plantilla | Exercicis (sèries) |
|-----------|---------|------|-----------|--------------------|
| 1 | Miquel Puig | 2026-01-14 | Entrenament Cames | Sentadilla (3), Press banca (2) |
| 2 | Miquel Puig | 2026-01-21 | Entrenament Pit | Peso muerto (2) |
| 3 | David Navarro | 2026-03-03 | Entrenament Esquena | Remo con barra (2) |
| 4 | David Navarro | 2026-03-10 | Recuperació | Extensió de quàdriceps (2) |

### Plantilles d'exercicis independents (`exercise_templates`)

Plantilles reutilitzables no vinculades a cap sessió, disponibles per a futurs entrenaments:

| ID | Nom | Exercicis |
|----|-----|-----------|
| 10 | Protocol de Genoll | Extensió de genoll, Flexió de genoll, Premsa de cames |
| 11 | Protocol Lumbar | Pont gluti, Bird-dog, Planxa abdominal |
| 12 | Protocol d'Espatlla | Elevació lateral, Press militar, Rotació externa |

## API Keys Configuration

Copia el fitxer d'exemple i omple les teves credencials:

```bash
cp backend/Fisioterapia_TFG/bootstrap/src/main/resources/.env.example \
   backend/Fisioterapia_TFG/bootstrap/src/main/resources/.env
```

| Variable | Descripció |
|----------|-----------|
| `POSTGRES_USER` | Usuari de la base de dades PostgreSQL |
| `POSTGRES_PASSWORD` | Contrasenya de l'usuari PostgreSQL |
| `POSTGRES_DB` | Nom de la base de dades PostgreSQL |
| `MONGO_INITDB_ROOT_USERNAME` | Usuari root de MongoDB (logs d'auditoria) |
| `MONGO_INITDB_ROOT_PASSWORD` | Contrasenya de l'usuari root de MongoDB |
| `APPLICATION_SECRET_KEY_JWT` | Clau secreta per signar els tokens JWT |
| `POLAR_CLIENT_ID` | Client ID de l'API Polar (dispositius de PNI) |
| `POLAR_CLIENT_SECRET` | Client Secret de l'API Polar |
| `MAIL_USERNAME` | Adreça de correu per enviar notificacions (reset de contrasenya) |
| `MAIL_PASSWORD` | Contrasenya o token d'aplicació del compte de correu |

## Application Calls

La documentació interactiva completa està disponible a:

```
http://localhost:8080/swagger-ui/index.html
```

Els endpoints estan protegits amb JWT excepte els marcats com a públics. La capçalera requerida és `Authorization: Bearer <token>`.

### Autenticació (`/physiotherapist`)

| Mètode | Endpoint | Descripció | Auth |
|--------|----------|-----------|------|
| `POST` | `/physiotherapist/login` | Inici de sessió, retorna token JWT | Públic |
| `POST` | `/physiotherapist/register` | Registre d'un nou fisioterapeuta | ADMIN |
| `GET` | `/physiotherapist/{physiotherapistId}` | Obté dades d'un fisioterapeuta | ADMIN |

### Reset de contrasenya (`/password`)

| Mètode | Endpoint | Descripció | Auth |
|--------|----------|-----------|------|
| `POST` | `/password/forgot` | Envia correu de reset de contrasenya | Públic |
| `POST` | `/password/reset` | Aplica la nova contrasenya amb el token rebut | Públic |

### Pacients (`/patients`)

| Mètode | Endpoint | Descripció | Auth |
|--------|----------|-----------|------|
| `POST` | `/patients/create` | Crea un nou pacient | USER |
| `GET` | `/patients/list` | Llista tots els pacients (paginat) | USER |
| `GET` | `/patients/export` | Exporta tots els pacients (CSV) | USER |
| `GET` | `/patients/{patientId}` | Obté les dades d'un pacient | USER |
| `PUT` | `/patients/{patientId}` | Actualitza les dades d'un pacient | USER |
| `DELETE` | `/patients/{id}` | Elimina un pacient del sistema | ADMIN |
| `PATCH` | `/patients/{id}/discharge` | Dona d'alta (discharge) un pacient | USER |
| `PATCH` | `/patients/{id}/functional-score` | Actualitza la puntuació funcional d'un pacient (0–100) | USER |

### Sessions INDIBA (`/indiba`)

| Mètode | Endpoint | Descripció | Auth |
|--------|----------|-----------|------|
| `POST` | `/indiba/create` | Crea una nova sessió INDIBA | USER |
| `GET` | `/indiba/export` | Exporta totes les sessions (CSV) | USER |
| `GET` | `/indiba/session/{sessionId}` | Obté una sessió INDIBA per ID | USER |
| `GET` | `/indiba/{patientId}` | Llista les sessions INDIBA d'un pacient | USER |

### Informes PNI (`/pni`)

| Mètode | Endpoint | Descripció | Auth |
|--------|----------|-----------|------|
| `GET` | `/pni/export` | Exporta tots els informes PNI (CSV) | USER |
| `GET` | `/pni/report/{reportId}` | Obté un informe PNI per ID | USER |
| `GET` | `/pni/{patientId}` | Llista els informes PNI d'un pacient | USER |

### Sessions d'entrenament (`/training-session`)

| Mètode | Endpoint | Descripció | Auth |
|--------|----------|-----------|------|
| `POST` | `/training-session/{patientId}/create` | Crea una sessió d'entrenament per a un pacient | Públic |
| `GET` | `/training-session/export` | Exporta totes les sessions (CSV) | USER |
| `GET` | `/training-session/session/{sessionId}` | Obté una sessió d'entrenament per ID | USER |
| `GET` | `/training-session/{patientId}` | Llista les sessions d'entrenament d'un pacient | USER |

### Estadístiques (`/statistics`)

| Mètode | Endpoint | Descripció | Auth |
|--------|----------|-----------|------|
| `GET` | `/statistics/{patientId}/{exerciseName}/workload-progression` | Progressió de càrrega per exercici | USER |
| `GET` | `/statistics/{patientId}/{year}/patient-transition-ratio` | Ràtio de transició de fases anual | USER |
| `GET` | `/statistics/rehabilitation-by-pathology` | Dies mitjans de rehabilitació per patologia | USER |
| `GET` | `/patients/{id}/indiba-stats` | Estadístiques de sessions INDIBA d'un pacient | USER |

### Logs d'auditoria (`/auditlogs`)

| Mètode | Endpoint | Descripció | Auth |
|--------|----------|-----------|------|
| `GET` | `/auditlogs/list` | Llista tots els logs d'auditoria | ADMIN |

### Plantilles d'exercicis (`/exercise-template`)

| Mètode | Endpoint | Descripció | Auth |
|--------|----------|-----------|------|
| `POST` | `/exercise-template` | Crea una nova plantilla d'exercicis | USER |
| `GET` | `/exercise-template` | Llista totes les plantilles disponibles | USER |
| `GET` | `/exercise-template/{id}` | Obté una plantilla per ID | USER |

### Integració Polar (`/auth/polar`, `/polar`)

| Mètode | Endpoint | Descripció | Auth |
|--------|----------|-----------|------|
| `GET` | `/auth/polar/authorize` | Inicia el flux OAuth2 amb Polar (redirigeix al proveïdor) | Públic |
| `GET` | `/auth/polar/callback` | Callback OAuth2, finalitza la connexió amb Polar | Públic |
| `POST` | `/polar/sync/{patientId}` | Sincronitza manualment les dades Polar d'un pacient | USER |

## Architecture Overview

El projecte implementa una **arquitectura hexagonal (ports i adaptadors)** combinada amb **DDD**, estructurada en quatre mòduls Maven independents. La lògica de negoci (`model` i `application`) no conté cap dependència d'infraestructura: és el mòdul `adapter` qui connecta el món exterior (HTTP, bases de dades, APIs externes) amb el domini a través dels ports definits a `application`.

```mermaid
flowchart TB
      FE["Frontend (React)"]

      subgraph ADAPTER["adapter"]
          direction TB
          IN["REST Controllers<br/>(entrada)"]
          CROSS["Scheduler (Polar)<br/>AOP Audit Aspect"]

          subgraph APP["application"]
              MODEL["model — Entitats de domini pures"]
          end

          OUT["Repositoris JPA · MongoDB · Mail · Polar"]
      end

      PG[("PostgreSQL")]
      MG[("MongoDB")]
      POLAR(["Polar API"])

      FE -->|HTTP / REST| IN
      IN -->|port.in| APP
      CROSS -.->|port.in| APP
      APP -->|port.out| OUT
      OUT --> PG
      OUT --> MG
      OUT --> POLAR

      classDef adapterStyle fill:#fef3c7,stroke:#d97706,stroke-width:2px
      classDef appStyle fill:#dbeafe,stroke:#2563eb,stroke-width:2px
      classDef modelStyle fill:#dcfce7,stroke:#16a34a,stroke-width:2px
      classDef extStyle fill:#f3f4f6,stroke:#6b7280,stroke-width:1px

      class IN,CROSS,OUT adapterStyle
      class APP appStyle
      class MODEL modelStyle
      class FE,PG,MG,POLAR extStyle
```

La seguretat es gestiona amb **JWT**: Spring Security intercepta totes les peticions (excepte les d'autenticació) i valida el token abans d'arribar als controladors. El pipeline **CI/CD** de GitHub Actions executa els tests, genera el badge de cobertura JaCoCo i publica les imatges Docker (backend i frontend) al GitHub Container Registry (GHCR).

### Pila tecnològica

- **Backend**: Java 21, Spring Boot 3, Spring Security, Spring Data JPA, Spring Data MongoDB, Spring AOP, Maven multi-mòdul.
- **Frontend**: React 19, TypeScript, Vite, React Router, i18next, axios, CSS Modules.
- **Bases de dades**: PostgreSQL (dades relacionals), MongoDB (logs d'auditoria).
- **Testing**: JUnit 5, Mockito, TestContainers, REST Assured, ArchUnit, JaCoCo, Playwright (E2E frontend).
- **Infraestructura**: Docker, Docker Compose, nginx (reverse proxy), GitHub Actions, GitHub Container Registry.

## Domain Concepts

### Pacient (`Patient`)
Persona que rep tractament al centre de fisioteràpia. Conté dades personals i és l'entitat central al voltant de la qual s'organitzen totes les sessions i informes.

### Fisioterapeuta (`Physiotherapist`)
Professional que atorga i registra els tractaments. Té rol `USER` o `ADMIN`. Les credencials s'utilitzen per autenticar-se a l'aplicació via JWT.

### Sessió INDIBA (`IndibaSession`)
Tractament de radiofreqüència aplicat a un pacient. Registra la data, l'àrea corporal tractada, el mode (CAPACITIVE, RESISTIVE, DUAL) i la intensitat. Es pot crear manualment o importar des de l'API Polar.

### Informe PNI (`PniReport`)
Informe de psiconeuroimmunologia vinculat a un pacient. Recull indicadors de recuperació basats en el son i la freqüència cardíaca: hores de son, freqüència cardíaca mitjana (avg HR), freqüència cardíaca mínima (min HR), minuts de son profund i puntuació de continuïtat del son (escala 1–5). Les dades provenen del dispositiu Polar o s'introdueixen manualment.

### Sessió d'entrenament (`TrainingSession`)
Sessió de rehabilitació esportiva amb un conjunt d'exercicis. Cada exercici té nom, sèries, repeticions i càrrega. Es registra manualment pel fisioterapeuta.

### Plantilla d'exercicis (`ExerciseTemplate`)
Catàleg de programes d'exercici estandarditzats que el fisioterapeuta pot definir de forma independent a qualsevol sessió. Cada plantilla té un nom i una llista d'exercicis associats, i pot ser reutilitzada en múltiples sessions d'entrenament.

### Log d'auditoria (`AuditLog`)
Registre immutable de cada acció executada sobre el sistema (creació, modificació, eliminació). Es genera automàticament via AOP i es persisteix a MongoDB. Només visible per als usuaris amb rol `ADMIN`.

## Test Coverage
<img width="1534" height="755" alt="image" src="https://github.com/user-attachments/assets/0e5751d6-11bf-42f8-9d84-2cc80fd22a35" />
<img width="1363" height="473" alt="image" src="https://github.com/user-attachments/assets/6e91fdd5-986a-46d0-b59d-6dc44ed711f2" />
<img width="1364" height="337" alt="image" src="https://github.com/user-attachments/assets/301e5178-a63e-4e09-bed9-0cca74d9d7dd" />
