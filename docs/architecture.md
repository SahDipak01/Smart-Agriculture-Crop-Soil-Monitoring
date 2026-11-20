# Smart Agriculture Crop & Soil Monitoring System
## Complete System Architecture & Engineering Blueprint (Phase 0)

**Document Version:** 1.0.0 (Phase 0 Architecture Specification)  
**Target Environment:** Node.js 20/24, Express, MongoDB 7.x, React 18, Vite, Tailwind CSS  
**Target User Base:** Indian Farmers (low-end devices, mobile 3G/4G, vernacular needs), Agricultural Extension Officers, and Central Administrators.

---

## 1. High-Level Architectural Pattern

The application is structured as a decoupled, service-oriented monolithic architecture using the **MERN** stack, adhering to strict multi-layer separation of concerns.

```mermaid
graph TD
    subgraph Client["Client Tier (React 18 + Vite + Tailwind CSS)"]
        PWA["PWA Shell & Service Worker (Cache First for Shell)"]
        I18n["react-i18next Vernacular Layer (EN, HI, regional)"]
        UI_Mobile["Mobile UX (Bottom Nav, Touch >= 44px, Font >= 16px)"]
        QuickAdd["Quick Add FAB (<= 3 taps for logs)"]
        OfflineQueue["Offline Queue (IndexedDB/localStorage)"]
        DraftManager["Form Draft Autosave Engine"]
        GISMap["Leaflet / OpenStreetMap Engine (India Bounding)"]
    end

    subgraph SecurityGateway["API & Security Gateway (Express 4.x)"]
        RateLimiter["express-rate-limit (Strict Auth & Mutation Limits)"]
        HelmetMW["Helmet (Security Headers & CSP)"]
        CorsMW["Strict CORS Allowlist"]
        SanitizeMW["express-mongo-sanitize (NoSQL Injection Defense)"]
        JWTAuth["JWT Auth (15-min Access Token + Rotating httpOnly Refresh Token)"]
        StatusGuard["User Status Verifier (ACTIVE / PENDING / SUSPENDED)"]
        OwnershipMW["Universal checkOwnership Middleware (Multi-Tenant Isolation)"]
    end

    subgraph BusinessLayer["Service & Agronomic Layer"]
        SoilService["Soil Analysis Service (ICAR Benchmarks)"]
        STCRService["Nutrient & STCR Fertilizer Calculator"]
        IrrigationService["FAO 56 Water & Evapotranspiration Engine"]
        RecommendationEngine["Rule-Based Advisory Engine (Data Completeness Checks)"]
        WeatherProvider["Abstracted Weather Service (Open-Meteo with Fallback)"]
        ReportService["CSV & PDF Generation Service"]
        AuditService["Pino Logger & Immutable Audit Log Service"]
    end

    subgraph DataLayer["Persistence Layer (MongoDB 7.x)"]
        MongooseODM["Mongoose ODM (18 Normalized Schemas with Compound Indexes)"]
        ArchivePattern["Soft Delete / Archival Engine (isArchived)"]
    end

    subgraph ExtensionHooks["Future Phase Extension Hooks (Out of v1 Scope)"]
        IoTHook["[Reserved] IoT Telemetry MQTT/HTTP Ingestion Bridge"]
        VisionAIHook["[Reserved] Plant Pathology Vision Model Endpoint"]
    end

    Client --> SecurityGateway
    SecurityGateway --> BusinessLayer
    BusinessLayer --> DataLayer
    BusinessLayer -.-> ExtensionHooks
```

---

## 2. Low-Bandwidth & Offline-First Strategy

1. **Progressive Web App (PWA)**:
   - Service Worker caches the app shell (HTML, bundled CSS/JS, Lucide icon SVGs, Leaflet map tiles for current active region).
   - Manifest declares responsive mobile orientation and standalone app experience.
2. **Offline Data Queue**:
   - Daily logs (Irrigation, Fertilizer Application, Crop Foliar Symptoms) can be recorded without network connectivity.
   - When offline, logs are serialized to `localStorage` / `IndexedDB` with a generated clientUUID and a prominent amber badge: `Pending Sync (N logs)`.
   - When network connectivity is restored (`window.addEventListener('online')`), the queue is processed sequentially, confirmed against the backend, and reconciled.
3. **Draft Autosave**:
   - Long multi-step forms (Soil Test Diagnostic Entry, Crop Cycle Sowing) continuously persist dirty state into local draft storage keyed by `draft_<userId>_<formType>`.
   - On accidental reload or connection drop, the user is greeted with: *"We restored your unsaved draft from [timestamp]. Clear or Continue"*.
4. **Bandwidth Optimization**:
   - Route-level code splitting using `React.lazy` and dynamic imports.
   - Image uploads compressed on the client side using canvas/WebP compression (max 1024px, quality 0.75, target <= 500 KB) before transmission.

---

## 3. Authentication & Multi-Tenant Authorization Architecture

### 3.1 Token Lifecycles & Rotation
- **Access Token**: Short-lived (15 minutes), passed as Bearer token in the `Authorization` HTTP header.
- **Refresh Token**: Long-lived (7 days), stored in an `httpOnly`, `Secure`, `SameSite=Strict` cookie.
- **Rotation**: On calling `/api/v1/auth/refresh`, the refresh token is rotated; previous tokens are invalidated in the database/session store to detect token replay attacks.

### 3.2 Login Identifier Agnostic
- Authentication endpoint accepts either an **Email address** or a **Mobile phone number** (10-digit Indian standard format `+91 / [6-9][0-9]{9}`).
- User password hashing utilizes `bcrypt` with salt rounds $\ge 12$.

### 3.3 Account Status Gating
Every request verified by `protect` middleware evaluates `user.status`:
- `ACTIVE`: Normal access.
- `PENDING_APPROVAL`: Permitted to view pending status page only (e.g., Agricultural Officers awaiting Administrator verification).
- `SUSPENDED` / `DEACTIVATED`: All requests blocked with `403 Forbidden` and explicit explanatory message.

### 3.4 Reusable Ownership Middleware (`checkOwnership`)
To ensure zero cross-tenant data leakage, a generic ownership middleware intercepts entity access:
```javascript
// Example middleware signature
checkOwnership(Model, paramKey = 'id', ownerField = 'farmer')
```
If a farmer attempts to inspect, modify, or delete a plot, soil test, crop, irrigation log, or health record belonging to another farmer, the query strictly returns `404 Not Found` (to avoid leaking resource existence) or `403 Forbidden`.

---

## 4. Design Extension Points (Out of Scope for v1)

The system is strictly designed with decoupled interface hooks so that v1 requires zero refactoring when subsequent capabilities are introduced:
1. **IoT Sensor Ingestion**: `SoilTest` and `IrrigationRecord` models incorporate a `dataSource: 'sensor'` enum flag. A dedicated route hook `/api/v1/telemetry/ingest` is architected for future MQTT/LoRaWAN sensor gateways.
2. **Plant Pathology AI/ML Engine**: `CropHealthRecord` retains an `mlDiagnostics: { modelVersion, confidence, detectedDisease }` sub-document placeholder, distinct from certified officer diagnoses.
3. **Vernacular Text-to-Speech (TTS)**: Clean string externalization through `react-i18next` enables future integration of Web Speech API or Bhashini voice synthesis.
