# Reinvent App - Architecture
This document describes the technical architecture for cold storage and meat processing environments.

## Core Concepts
- **Offline First**: Actions are stored in `localStorage` due to unreliable connectivity.
- **Feature-based Architecture**: Modules are organized in `src/app/features/`.
- **Legacy Support**: MinSDK 22 for industrial handhelds.

## Tech Stack
- **Framework**: Ionic / Angular / Capacitor.
- **Styling**: Vanilla CSS (Preferred).
- **Backend Communication**: `HttpClientService` (JWT Based).
