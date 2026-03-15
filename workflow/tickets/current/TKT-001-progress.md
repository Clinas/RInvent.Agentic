# Plan de Ejecución: TKT-001 - Tech Stack Upgrade

## Estado Actual
- **Angular**: 15.0.0
- **Capacitor**: 5.0.0 (Migración parcial iniciada)
- **Ionic**: 7.0.0
- **TypeScript**: 4.8.2
- **Target Android SDK**: 33

## Objetivos Finales
- **Angular**: 18.x
- **Capacitor**: 6.x
- **Ionic**: 8.x
- **TypeScript**: 5.4+
- **Target Android SDK**: 34
- **Gradle**: 8.2.1+
- **Java**: 21 (Configuración en archivos)

---

## Fases de Ejecución

### Fase 1: Capacitor 6 & Android Base
- [x] Actualizar dependencias de Capacitor a v6 (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, etc.).
- [x] Subir `targetSdkVersion` a 34 en `variables.gradle` (Vía cap migrate).
- [N] Actualizar Gradle Wrapper a 8.2.1 en `gradle-wrapper.properties` (Vía cap migrate).
- [ ] Validar configuración de `namespace` en `build.gradle` (Iniciado).
- [ ] Ejecutar `npx cap migrate` (Capturar cambios estructurales en archivos).

### Fase 2: Angular 15 -> 17 (Transición)
- [ ] Actualizar `@angular/cli` y `@angular/core` a v16.
- [ ] Ejecutar migraciones automáticas (si están disponibles vía `ng update`).
- [ ] Actualizar a v17.
- [ ] Resolver conflictos de tipos y dependencias (RxJS, Zone.js).

### Fase 3: Angular 18 & TypeScript 5.4+
- [ ] Actualizar a Angular 18.
- [ ] Forzar versión de TypeScript a 5.4+.
- [ ] Revisar compatibilidad de plugins (`@capacitor-mlkit/barcode-scanning`, etc.).

### Fase 4: Ionic 8
- [ ] Actualizar `@ionic/angular` a v8.
- [ ] Validar cambios en componentes UI y breaking changes de Ionic.

### Fase 5: Refinado Final (Android/Build)
- [ ] Configurar `sourceCompatibility` y `targetCompatibility` a Java 21 en `build.gradle`.
- [ ] Revisar `MainActivity` y estructura de paquetes final.
- [ ] Limpieza de dependencias obsoletas.

---

## Log de Cambios (Por Commit)

### Commit #0: Estado Inicial & Plan
- [x] Creación de `workflow/tickets/current/TKT-001-progress.md`.
- [x] Sincronización de visión del ticket con el usuario.
