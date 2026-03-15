# Reinvent App - Business Domain
This document explains the business context for cold storage and meat processing plants.

## Key Concepts

*   **Products (Productos):** Meat products identified by unique barcodes.
*   **Cold Storage Rooms (Cámaras frigoríficas):** Physical locations where products are stored at specific temperatures.
*   **Chamber Transfer (Cambio de Cámara):** The process of moving a product from its current cold storage room to a new one.
*   **Collections (Colectadas):** Scanning product barcodes to group them based on specific criteria (e.g., for a specific customer or date).
*   **Orders (Pedidos):** A specific type of collection where products are scanned to fulfill a pre-existing customer order.
*   **Marking (Marca):** A personal label or "mark" applied to products by specific actors (salespeople, quality control, etc.) to "claim" or identify specific items for later ordering.
*   **Offline First:** The app MUST store actions in `localStorage` for later synchronization due to unreliable connectivity (thick walls/interference) in cold storage areas.

## User Roles
*   **Operators:** Perform scans and physical movements.
*   **Sales/Quality Control:** Apply marks to products.
*   **Supervisors:** Review reports and collection status.
