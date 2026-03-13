import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { formatDate } from '@angular/common';
import { HttpClientService } from '@app/services/http-client.service';
import { Uris } from '@app/utils/uris-app';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { DebugService } from '@app/services/debug.service';
import { Mensajes } from '@app/utils/mensajes';

@Component({
  selector: 'app-consulta-colectado-detalle',
  templateUrl: './consulta-colectado-detalle.page.html',
  styleUrls: ['./consulta-colectado-detalle.page.scss'],
})
export class ConsultaColectadoDetallePage implements OnInit {
  // TODO: definir tipos de variables
  scanDate: any;
  formattedDate: any;
  offlineMode: boolean = false;

  // Colectada
  pedido: string = '';
  pedidoInProcess: any;
  nroPedido: string = '';
  clienteDenom: string = '';
  detallePedido: any;
  detalleColectado: any;

  expandedColectados: boolean = true;
  expandedPedidos: boolean = true;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private httpC: HttpClientService,
    private debugService: DebugService,
  ) {}

  async ngOnInit() {
    this.activatedRoute.queryParams.subscribe((params) => {
      const pedidoRaw = params['pedido'];

      if (pedidoRaw) {
        try {
          this.pedidoInProcess = JSON.parse(pedidoRaw);

          this.detallePedido = [];
          this.detalleColectado = this.pedidoInProcess?.pedidos || [];
          console.log('this.detalleColectado', this.detalleColectado);
        } catch (error) {
          console.error('Error parseando el pedido:', error);
        }
      }
    });
  }

  // Para poner el foco en el campo de busqueda al iniciar la app y termina de iniciallizar, no es lo mismo que el ngOnInit()
  async ionViewDidEnter() {
    this.clienteDenom = this.pedidoInProcess.cue_denom;
  }

  goToConsultaColectados() {
    this.router.navigate(['/consulta-colectados']);
  }

  // Obtengo fecha del calendario para enviarlo a la pantalla de escaneo como parametro y llamo funcion custom de formateo
  setScanDate() {
    this.formattedDate = this.formatCustomDate(
      this.scanDate,
      'dd/MM/yyyy',
      'en-US',
    );
  }

  formatCustomDate(
    date: string,
    format: string = 'dd/MM/yyyy',
    tz: 'en-US',
  ): string {
    return formatDate(date, format, tz);
  }

  get kilosPedidos() {
    let totalKilos: number = 0;
    this.detallePedido.forEach((item: any) => {
      totalKilos += item.pedd_kilos;
    });
    return totalKilos;
  }

  get KilosColectados() {
    let totalKilos: number = 0;
    this.detalleColectado.forEach((item: any) => {
      totalKilos += item.pro_kilos || 0;
    });
    return totalKilos;
  }

  toggleColectados() {
    this.expandedColectados = !this.expandedColectados;
  }

  togglePedidos() {
    this.expandedPedidos = !this.expandedPedidos;
  }

  async cancelarColectada(pedido: any, index: number): Promise<void> {
    // Cambiamos el estado a cancelado (3)
    pedido.eprc_codigo = 3;

    // Mostramos un mensaje de "procesando" si quieres,
    // pero vamos directo a la petición:
    this.httpC.put(Uris.URI_COLECTADA_ACTUALIZAR_ESTADO, pedido).subscribe({
      next: (res) => {
        // Pasamos el índice al success para saber qué borrar
        this.handleSuccessCancelacion(res, index);
      },
      error: (err) => this.handleError(err),
    });
  }

  private handleSuccessCancelacion(res: any, i: number) {
    this.debugService.ifDebugMode(
      Mensajes.DEBUG_GET_EXITOSO + 'Cancelado: ' + JSON.stringify(res),
      'INFO',
    );

    // 1. ELIMINAR DEL ARRAY LOCAL
    // Splice quita 1 elemento en la posición 'i'
    if (i > -1) {
      this.detalleColectado.splice(i, 1);
    }

    // 2. OPCIONAL: Actualizar contadores si los usas en esta pantalla
    // this.qttyPedidos = this.detalleColectado.length;

    // 3. Notificación al usuario
    console.log('Índice eliminado con éxito:', i);
  }

  private handleError(error: HttpErrorResponse) {
    this.debugService.ifDebugMode(
      `${Mensajes.DEBUG_HTTP_ERROR} escaneos: ${JSON.stringify(error)}`,
    );
  }
}
