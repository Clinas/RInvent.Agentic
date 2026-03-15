# Plan de Ejecución: TKT-001 - Tech Stack Upgrade

## Estado Actual
- **Angular**: 18.2.x
- **Capacitor**: 6.0.0
- **Ionic**: 8.0.x
- **TypeScript**: 5.5.x
- **Target Android SDK**: 34

## Objetivos Finales (Alcanzados a nivel de configuración)
- **Angular**: 18.x [OK]
- **Capacitor**: 6.x [OK]
- **Ionic**: 8.x [OK]
- **TypeScript**: 5.5+ [OK]
- **Target Android SDK**: 34 [OK]
- **Gradle**: 8.2.1+ [OK]
- **Java**: 21 (Configuración en archivos) [Pendiente Refinado]

---

## Fases de Ejecución

### Fase 1: Capacitor 6 & Android Base
- [x] Actualizar dependencias de Capacitor a v6 (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, etc.).
- [x] Subir `targetSdkVersion` a 34 en `variables.gradle` (Vía cap migrate).
- [x] Actualizar Gradle Wrapper a 8.2.1 en `gradle-wrapper.properties` (Vía cap migrate).
- [x] Validar configuración de `namespace` en `build.gradle` (Iniciado).
- [x] Ejecutar `npx cap migrate` (Capturar cambios estructurales en archivos).

### Fase 2: Angular 15 -> 17 (Transición)
- [x] Actualizar `@angular/cli` y `@angular/core` a v16.
- [x] Ejecutar migraciones automáticas (si están disponibles vía `ng update`).
- [x] Actualizar a v17.
- [x] Resolver conflictos de tipos y dependencias (RxJS, Zone.js).

### Fase 3: Angular 18 & TypeScript 5.4+
- [x] Actualizar a Angular 18.
- [x] Forzar versión de TypeScript a 5.5+.
- [x] Revisar compatibilidad de plugins (`@capacitor-mlkit/barcode-scanning`, etc.).

### Fase 4: Ionic 8
- [x] Actualizar `@ionic/angular` a v8.
- [x] Validar cambios en componentes UI y breaking changes de Ionic.

### Fase 5: Refinado Final (Android/Build)
- [ ] Configurar `sourceCompatibility` y `targetCompatibility` a Java 21 en `build.gradle`.
- [ ] Revisar `MainActivity` y estructura de paquetes final.
- [ ] Limpieza de dependencias obsoletas.

---

## Log de Cambios (Por Commit)

### Commit #0: Estado Inicial & Plan
- [x] Creación de `workflow/tickets/current/TKT-001-progress.md`.
- [x] Sincronización de visión del ticket con el usuario.

### Commit #1: Capacitor 6 & Angular 16 Baseline
- [x] Upgrade Capacitor a v6.
- [x] Upgrade Gradle Wrapper a 8.2.1.
- [x] Baseline Angular 16.

### Commit #2: Angular 17 State
- [x] Upgrade a Angular 17.3.x vía CLI.

### Hito Actual: Angular 18 & Ionic 8 (Final Setup)
- [x] Upgrade a Angular 18.2.x.
- [x] Upgrade a Ionic 8.0.x.
- [x] Sincronización de ESLint 18 y TypeScript 5.5.
