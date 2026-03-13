import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { Router } from '@angular/router';
import { formatDate } from '@angular/common';
import { PopoverController } from '@ionic/angular';
import { finalize } from 'rxjs';
import { HttpClientService } from '@app/services/http-client.service';
import { Uris } from '@app/utils/uris-app';
import { LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-consulta-colectados',
  templateUrl: './consulta-colectados.page.html',
  styleUrls: ['./consulta-colectados.page.scss'],
})
export class ConsultaColectadosPage implements OnInit {
  @ViewChild('scanManualSearch') scanManualSearch: any;

  // TODO: definir tipos de variables
  scanDateFrom: any;
  scanDateTo: any;
  formattedDateFrom: any;
  formattedDateTo: any;
  maxCalendarDateFrom: any; // Parametrizables desde API?
  minCalendarDateFrom: any; // Parametrizables desde API?
  maxCalendarDateTo: any; // Parametrizables desde API?
  minCalendarDateTo: any; // Parametrizables desde API?
  offlineMode: boolean = false;

  // NUEVO PROCESO
  actualProcess: string = '';
  actualProcessDateTime: string = '';
  actualProcessTag: string = '';

  listPedidos: any = [];
  selectedPedido: any = '';
  dateToDisabled: boolean = true;
  qttyPedidos: number = 0;
  clientFilter: string = '';

  opcionesColectados: any;
  selectedOption: string = '';

  selectedTab: string = 'detalles';

  groupedFechaCuenta: any = [];
  groupedCamion: any = [];

  // Lista agrupada por fechas
  groupedData: { [key: string]: any[] } = {};
  expandedGroups: { [key: string]: boolean } = {};
  expandedFechas: { [fecha: string]: boolean } = {};

  constructor(
    private httpC: HttpClientService,
    private storage: Storage,
    private router: Router,
    private popoverController: PopoverController,
    private cdRef: ChangeDetectorRef,
    public loadingController: LoadingController,
  ) {}

  async ngOnInit() {
    // Inicializo el storage
    await this.storage.create();
  }

  // Se ejecuta una vez que termino de inicalizar la pagina, sirve para cuando me voy y vuelvo a la pagina
  async ngAfterViewInit() {}

  // Para poner el foco en el campo de busqueda al iniciar la app y termina de iniciallizar, no es lo mismo que el ngOnInit()
  async ionViewDidEnter() {
    this.cargarEInicializarCombo();
    this.clearOrderedData();

    this.listPedidos = [];
    this.selectedPedido = '';
    this.qttyPedidos = 0;
    this.clientFilter = '';

    // 1. Seteamos los límites del calendario (min/max)
    this.setFechas();

    // 2. IMPORTANTE: Esperamos a que los datos carguen antes de seguir
    await this.cargarDatosLocalStorage();

    // 3. Ahora que scanDateFrom/To tienen valor SEGURO, formateamos
    this.setScanDateFrom();
    this.setScanDateTo();
    this.refreshModel();

    // this.getPedidos();
  }

  private async cargarDatosLocalStorage(): Promise<void> {
    this.actualProcess = localStorage.getItem('actualProcess') || '';
    this.actualProcessTag = localStorage.getItem('actualProcessTag') || '';
    this.actualProcessDateTime =
      localStorage.getItem('actualProcessDateTime') || '';
    this.offlineMode = await this.storage.get('offlineMode');

    const today = new Date();

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    this.scanDateFrom =
      localStorage.getItem('formattedDateFromBusquedaColectados') ||
      yesterday.toISOString();
    this.scanDateTo =
      localStorage.getItem('formattedDateToBusquedaColectados') ||
      today.toISOString();
    this.selectedOption =
      localStorage.getItem('lastSearchColectadaTipo') || 'Todos';

    if (localStorage.getItem('formattedDateFromBusquedaColectados')) {
      await this.getPedidos();
    }
  }

  private setFechas() {
    this.maxCalendarDateFrom = new Date(
      new Date().setDate(new Date().getDate()),
    ).toISOString();
    this.minCalendarDateFrom = new Date(
      new Date().setDate(new Date().getDate() - 30),
    ).toISOString();

    this.maxCalendarDateTo = new Date(
      new Date().setDate(new Date().getDate()),
    ).toISOString();
    this.minCalendarDateTo = new Date(
      new Date().setDate(new Date().getDate() - 30),
    ).toISOString();
  }

  private cargarEInicializarCombo() {
    this.opcionesColectados = [
      { value: 'ConPedido', desc: 'Con Pedido' },
      { value: 'SinPedido', desc: 'Sin Pedido' },
      { value: 'Todos', desc: 'Todos' },
    ];

    this.selectedOption = 'Todos';
  }

  // Metodo para actualizar el "scope", similaral $scope.$apply
  refreshModel() {
    this.cdRef.detectChanges();
  }

  goToLanding() {
    this.router.navigate(['/landing']);
  }

  goToDetalleColectado() {
    this.router.navigate(
      ['/consulta-colectado-detalle/' + this.selectedPedido.ped_numero],
      { queryParams: { pedido: JSON.stringify(this.selectedPedido) } },
    );
  }

  goToDetalleColectadoCamion() {
    this.router.navigate(
      ['/consulta-colectado-camion-detalle/' + this.selectedPedido.ped_numero],
      { queryParams: { pedido: JSON.stringify(this.selectedPedido) } },
    );
  }

  async getPedidos() {
    // 1. Persistencia y preparación
    localStorage.setItem('lastSearchColectadaTipo', this.selectedOption);
    this.setScanDateFrom();
    this.selectedPedido = '';

    const loading = await this.loadingController.create({
      message: 'Cargando colectados...',
    });
    await loading.present();

    // 2. Definición de parámetros para claridad
    const params = {
      fechaDesde: this.scanDateFrom,
      fechaHasta: this.scanDateTo,
      tipo: this.selectedOption,
    };

    // 3. Petición HTTP optimizada
    this.httpC
      .get(Uris.URI_GET_COLECTADOS_BY_DATE, params)
      .pipe(finalize(() => loading.dismiss()))
      .subscribe({
        next: (res) => this.handlePedidosSuccess(res),
        error: (error: HttpErrorResponse) => {
          console.error('Error en getPedidos:', error);
          console.log(JSON.stringify(error));
          // Aquí podrías disparar un Toast de error para el usuario
        },
      });
  }

  private handlePedidosSuccess(res: any[]) {
    this.listPedidos = res || [];
    this.qttyPedidos = this.listPedidos.length;

    if (this.listPedidos.length > 0) {
      this.groupByFecha();
      this.groupedFechaCuenta = this.groupByFechaCuenta(this.listPedidos);
      this.groupedCamion = this.groupByFechaYCamion(this.listPedidos);
    }
  }

  setPedido(pedido: any) {
    this.selectedPedido = pedido;
    this.goToDetalleColectado();
  }

  setPedidoCamion(camion: any) {
    this.selectedPedido = camion;
    // console.log(JSON.stringify(camion));
    this.goToDetalleColectadoCamion();
  }

  // Obtengo fecha del calendario para enviarlo a la pantalla de escaneo como parametro y llamo funcion custom de formateo
  setScanDateFrom() {
    this.formattedDateFrom = this.formatCustomDate(
      this.scanDateFrom,
      'dd/MM/yyyy',
      'en-US',
    );
    this.dateToDisabled = false;
    localStorage.setItem(
      'formattedDateFromBusquedaColectados',
      this.scanDateFrom,
    );
  }

  setScanDateTo() {
    this.formattedDateTo = this.formatCustomDate(
      this.scanDateTo,
      'dd/MM/yyyy',
      'en-US',
    );
    localStorage.setItem('formattedDateToBusquedaColectados', this.scanDateTo);
  }

  formatCustomDate(
    date: string,
    format: string = 'dd/MM/yyyy',
    tz: string = 'en-US',
  ) {
    const formatted = formatDate(date, format, tz);
    return formatted;
  }

  // Ejecuta el dismiss de los popover
  async closeDateTimePicker() {
    await this.popoverController.dismiss();
  }

  async clientFilterLocal() {
    if (this.clientFilter == '') return;

    const loading = await this.loadingController.create({
      message: 'Cargando pedidos...',
    });
    await loading.present();

    if (this.clientFilter != '') {
      const pedidosTmp = this.listPedidos.filter((detalle: any) =>
        detalle.cue_denom
          .toUpperCase()
          .includes(this.clientFilter.toUpperCase()),
      );
      this.listPedidos = pedidosTmp;
      this.qttyPedidos = this.listPedidos.length;
    }

    loading.dismiss();
  }

  async clearFilterLocal() {
    if (this.clientFilter == '') return;

    const loading = await this.loadingController.create({
      message: 'Cargando pedidos...',
    });
    await loading.present();
    this.clientFilter = '';
    this.getPedidos();
    this.qttyPedidos = this.listPedidos.length;
    loading.dismiss();
  }

  calcularkilosByPedido(pedido: any) {
    let totalKilos: number = 0;
    pedido.forEach((item: any) => {
      totalKilos += item.pro_kilos;
    });
    return totalKilos;
  }

  calcularkilosByDate(fecha: any) {
    let totalKilos: number = 0;
    this.groupedData[fecha].forEach((item: any) => {
      item.detalle.forEach((pro: any) => {
        totalKilos += pro.pro_kilos;
      });
    });
    return totalKilos;
  }

  // Metodos para agrupar resultados por fecha
  groupByFechaCuenta(pedidos: any[]): any {
    /*  Estructura final:
        {
          '2025-05-15': {
            totalKilosFecha: 282,
            cuentas: {
              1164: {
                cue_codigo: 1164,
                cue_denom: 'MASSAFRA JOSE MIGUEL',
                pedidos: [ … ],
                totalKilos: 282
              },
              …
            }
          },
          …
        }
    */
    const result: {
      [fecha: string]: {
        totalKilosFecha: number;
        cuentas: {
          [cuenta: string]: {
            cue_codigo: number;
            cue_denom: string;
            pedidos: any[];
            totalKilos: number;
          };
        };
      };
    } = {};

    pedidos.forEach((p) => {
      const fecha = p.cole_fecha; // 1º clave
      const cuenta = p.cue_codigo; // 2º clave
      const kilos = p.pro_kilos || 0; // kilos del ítem

      // Crear fecha si no existe
      if (!result[fecha]) {
        result[fecha] = { totalKilosFecha: 0, cuentas: {} };
      }

      // Crear cuenta dentro de la fecha si no existe
      if (!result[fecha].cuentas[cuenta]) {
        result[fecha].cuentas[cuenta] = {
          cue_codigo: cuenta,
          cue_denom: p.cue_denom,
          pedidos: [],
          totalKilos: 0,
        };
      }

      // Agregar pedido
      result[fecha].cuentas[cuenta].pedidos.push(p);

      // Sumar kilos a la cuenta y a la fecha
      result[fecha].cuentas[cuenta].totalKilos += kilos;
      result[fecha].totalKilosFecha += kilos;
    });

    return result; // sigue siendo un objeto indexado por fecha
  }

  groupByFechaYCamion(data: any[]): any {
    const grouped: {
      [fecha: string]: {
        totalKilos: number;
        camiones: {
          [camion: string]: {
            pedidos: any[];
            totalKilos: number;
          };
        };
      };
    } = {};

    data.forEach((item) => {
      const fecha = item.cole_fecha;
      const camion = item.cole_camion;
      const kilos = item.pro_kilos || 0;

      if (!grouped[fecha]) {
        grouped[fecha] = {
          totalKilos: 0,
          camiones: {},
        };
      }

      if (!grouped[fecha].camiones[camion]) {
        grouped[fecha].camiones[camion] = {
          pedidos: [],
          totalKilos: 0,
        };
      }

      grouped[fecha].camiones[camion].pedidos.push(item);
      grouped[fecha].camiones[camion].totalKilos += kilos;

      // Total de kilos por fecha
      grouped[fecha].totalKilos += kilos;
    });

    return grouped;
  }

  groupByFecha() {
    this.clearOrderedData();
    this.listPedidos.forEach((item: { cole_fecha: any }) => {
      const fecha = item.cole_fecha;

      if (!this.groupedData[fecha]) {
        this.groupedData[fecha] = [];
      }
      // this.qttyPedidos ++;
      this.groupedData[fecha].push(item);
    });
  }

  clearOrderedData() {
    this.groupedData = {};
    this.groupedCamion = {};
    this.groupedFechaCuenta = {};
    this.expandedGroups = {};
  }

  // Agrupamientos nuevos
  objectKeys(obj: any): string[] {
    return obj ? Object.keys(obj) : [];
  }

  getTotalPedidosPorFecha(fecha: string): number {
    let total = 0;
    const cuentas = this.groupedFechaCuenta[fecha]?.cuentas;
    if (!cuentas) return 0;

    for (const cuenta of Object.keys(cuentas)) {
      total += cuentas[cuenta].pedidos.length;
    }
    return total;
  }

  calcularkilosByPedidos(pedidos: any[]): number {
    let total = 0;
    pedidos.forEach((p) => {
      if (p.detalle && Array.isArray(p.detalle)) {
        total += p.detalle.reduce(
          (sum: any, d: { det_kilos: any }) => sum + (d.det_kilos || 0),
          0,
        );
      }
    });
    return total;
  }

  toggleGroup(key: string) {
    this.expandedGroups[key] = !this.expandedGroups[key];
  }

  toggleGroupFecha(fecha: string) {
    this.expandedFechas[fecha] = !this.expandedFechas[fecha];
  }
}
