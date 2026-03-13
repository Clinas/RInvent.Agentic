import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { formatDate } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Mensajes } from '@app/utils/mensajes';
import { Uris } from '@app/utils/uris-app';
import { DebugService } from '@app/services/debug.service';
import { HttpClientService } from '@app/services/http-client.service';

@Component({
  selector: 'app-consulta-colectado-detalle',
  templateUrl: './consulta-colectado-camion-detalle.page.html',
  styleUrls: ['./consulta-colectado-camion-detalle.page.scss'],
})
export class ConsultaColectadoCamionDetallePage implements OnInit {
  offlineMode: boolean = false;

  // Colectada
  pedido: string = '';
  pedidoInProcess: any;
  nroPedido: string = '';
  clienteDenom: string = '';
  detallePedido: any;
  detalleColectado: any;
  colectado: any;

  expandedColectados: boolean = true;
  expandedPedidos: boolean = true;

  groupedArticulos: any = {};
  expandedArticulos: { [art_codigo: number]: boolean } = {};

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private httpC: HttpClientService,
    private debugService: DebugService,
  ) {}

  async ngOnInit() {
    this.activatedRoute.queryParams.subscribe((queryParams) => {
      const pedidoRaw = queryParams['pedido'];

      if (pedidoRaw) {
        try {
          this.pedidoInProcess = JSON.parse(pedidoRaw);

          this.detallePedido = [];
          this.detalleColectado = this.pedidoInProcess?.pedidos || [];

          console.log('Detalle Colectado:', this.detalleColectado);

          // 3. Agrupamos solo si tenemos datos
          if (this.detalleColectado.length > 0) {
            this.colectado = this.detalleColectado[0];
            this.groupByArticulo(this.detalleColectado);
            console.log('Agrupados:', this.groupedArticulos);
          }
        } catch (error) {
          console.error('Error al procesar el pedido de la URL', error);
        }
      }
    });
  }

  // Para poner el foco en el campo de busqueda al iniciar la app y termina de iniciallizar, no es lo mismo que el ngOnInit()
  async ionViewDidEnter() {}

  goToConsultaColectados() {
    this.router.navigate(['/consulta-colectados']);
  }

  get KilosColectados() {
    let totalKilos: number = 0;
    this.detalleColectado.forEach((item: any) => {
      totalKilos += item.pro_kilos || 0;
    });
    return totalKilos;
  }

  /** Devuelve un array con la información agrupada por art_codigo */
  groupByArticulo(data: any[]): {
    art_codigo: number;
    art_denom: string;
    cantidad: number; // cuántos ítems hay en el grupo
    totalKilos: number; // suma de pro_kilos
    items: any[]; // ítems originales (opcional para detalle)
  }[] {
    const map: {
      [codigo: number]: {
        art_codigo: number;
        art_denom: string;
        cantidad: number;
        totalKilos: number;
        items: any[];
      };
    } = {};

    data.forEach((it) => {
      const codigo = it.art_codigo;
      const kilos = it.pro_kilos || 0;

      if (!map[codigo]) {
        map[codigo] = {
          art_codigo: codigo,
          art_denom: it.art_denom,
          cantidad: 0,
          totalKilos: 0,
          items: [],
        };
      }

      map[codigo].cantidad += 1;
      map[codigo].totalKilos += kilos;
      map[codigo].items.push(it);
    });

    /* Convertimos a array para usar con *ngFor */
    this.groupedArticulos = Object.values(map);

    return Object.values(map);
  }

  toggleGroup(articulo: any) {
    const codigo = articulo.art_codigo;
    this.expandedArticulos[codigo] = !this.expandedArticulos[codigo];
  }

  async cancelarColectada(
    pedido: any,
    indexHijo: number,
    grupoPadre: any,
  ): Promise<void> {
    // Cambiamos el estado a cancelado (3)
    pedido.eprc_codigo = 3;

    this.httpC.put(Uris.URI_COLECTADA_ACTUALIZAR_ESTADO, pedido).subscribe({
      next: (res) => {
        // Pasamos el índice al success para saber qué borrar
        this.handleSuccessCancelacion(res, indexHijo, grupoPadre, pedido);
      },
      error: (err) => this.handleError(err),
    });
  }

  private handleSuccessCancelacion(
    res: any,
    indexHijo: number,
    grupoPadre: any,
    pedidoAEliminar: any,
  ) {
    this.debugService.ifDebugMode(
      Mensajes.DEBUG_GET_EXITOSO + 'Cancelado: ' + JSON.stringify(res),
      'INFO',
    );

    // 1. Borramos el ítem del hijo
    grupoPadre.items.splice(indexHijo, 1);

    // 2. Actualizamos el "resumen" del encabezado gris del grupo
    this.detalleColectado = this.detalleColectado.filter(
      (p: any) => p.pro_identif !== pedidoAEliminar.pro_identif,
    );

    grupoPadre.totalKilos -= pedidoAEliminar.pro_kilos;
    grupoPadre.cantidad -= 1;
    if (grupoPadre.items.length === 0) {
      delete this.expandedArticulos[grupoPadre.art_codigo];

      this.groupedArticulos = this.groupedArticulos.filter(
        (grupo: any) => grupo.art_codigo !== grupoPadre.art_codigo,
      );
    }

    if (this.groupedArticulos.length === 0) {
      console.log('Lista vacía: redirigiendo...');
      this.goToConsultaColectados();
    }
  }

  private handleError(error: HttpErrorResponse) {
    this.debugService.ifDebugMode(
      `${Mensajes.DEBUG_HTTP_ERROR} escaneos: ${JSON.stringify(error)}`,
    );
  }
}
