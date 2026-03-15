import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { ActivatedRoute, Router } from '@angular/router';
import { formatDate } from '@angular/common';
import { PopoverController } from '@ionic/angular';
import { Vibration } from '@awesome-cordova-plugins/vibration/ngx';
import { finalize } from 'rxjs';
import { HttpClientService } from '@app/services/http-client.service';
import { Uris } from '@app/utils/uris-app';
// import { CamarasService } from '@app/services/camaras.service';
import { LocalStorageService } from '@app/services/local-storage.service';
import { ColectadaSinPedidoService } from '../../../services/colectada-sin-pedido.service';
import { ToastController } from '@ionic/angular';

import { DebugService } from '../../../services/debug.service';
import { Mensajes } from '../../../utils/mensajes';

// COMPONENTE BARCODE SCANNER
import { BarcodeScanningModalComponent } from '@app/features/barcode-scanning/barcode-scanning-modal.component';
import { LensFacing } from '@capacitor-mlkit/barcode-scanning';
import { DialogService } from '@app/features/barcode-scanning/dialog/dialog.service';

@Component({
  selector: 'app-colectada-sin-pedido',
  templateUrl: './collection-no-order.page.html',
  styleUrls: ['./collection-no-order.page.scss'],
})
export class CollectionNoOrderPage implements OnInit {
  @ViewChild('scanManualSearch') scanManualSearch: any;
  @ViewChild('inputSucursal') inputSucursal: any;
  @ViewChild('inputHidden') inputHidden: any; // Lo uso para cambio de foco en las honeywell
  @ViewChild('inputCamion') inputCamion: any;
  @ViewChild('inputMarca') inputMarca: any;
  @ViewChild('inputCliente') inputCliente: any;

  // TODO: definir tipos de variables
  scannedResult: any;
  codeInfo: any;
  codeInfoLastSuccess: any = {};
  codeText: string = '';
  scanDate: any;
  formattedDate: any;
  offlineMode: boolean = false;
  showUltimoColectado: boolean = false;
  lectorMode: any;
  prodExiste: boolean = true;
  scannerHasFocus: boolean = false;
  minDate!: string;
  maxDate!: string;

  // NUEVO PROCESO
  actualProcess: string = '';
  actualProcessDateTime: string = '';
  actualProcessTag: string = '';
  scannedArtDenom: string = 'S/D';
  scannedArtCodigo: string = '';
  scannedArtResult: string = '';
  scannedProNumber: number = 0;
  scannedProItem: number = 0;
  scannedProKilos: number = 0;
  resolvingScan: boolean = false;
  storageObj: string = 'colectadaSinPedidoObj';
  errorsToday: number = 0;
  friCodigo: number = 0;

  // COLECTADA
  cliente: any = '';
  camion: any = '';
  sucursal: any = '';
  marca: string = '';

  showManualInput: boolean = false;

  constructor(
    private httpC: HttpClientService,
    private storage: Storage,
    private router: Router,
    private popoverController: PopoverController,
    private cdRef: ChangeDetectorRef,
    private vibration: Vibration,
    private colectadaSinPedidoService: ColectadaSinPedidoService,
    private localStorageService: LocalStorageService,
    private activatedRoute: ActivatedRoute,
    private debugService: DebugService,
    private toastController: ToastController,
    private readonly dialogService: DialogService,
  ) {}

  async ngOnInit() {
    // Inicializo el storage
    await this.storage.create();
  }

  // Acciones a tomar cuando cierro la app
  ngOnDestroy(): void {}

  // Se ejecuta una vez que termino de inicalizar la pagina, sirve para cuando me voy y vuelvo a la pagina
  async ngAfterViewInit() {}

  // Para poner el foco en el campo de busqueda al iniciar la app y termina de iniciallizar, no es lo mismo que el ngOnInit()
  async ionViewDidEnter() {
    this.resetState();
    this.cargarDatosLocalStorage();

    this.scanDate = new Date().toISOString();
    this.errorsToday = this.localStorageService.getScansQttyByObjStatusDate(
      this.storageObj,
    );

    this.setScanDate();
    this.calcularRangoFechas();
    this.handleIncomingParams();

    this.setInitialFocus();
  }

  ionViewWillEnter() {
    this.prodExiste = true;
    this.storage.create();
    this.scannedResult = '';
    this.codeInfo = {};
    this.refreshModel();
  }

  private calcularRangoFechas() {
    const hoy = new Date();

    // El máximo es hoy (asumiendo que no pueden cargar fechas futuras)
    this.maxDate = hoy.toISOString();

    // El mínimo es hoy restándole un mes
    const fechaMinima = new Date();
    fechaMinima.setMonth(hoy.getMonth() - 1);
    this.minDate = fechaMinima.toISOString();
  }

  private handleIncomingParams() {
    const params = this.activatedRoute.snapshot.paramMap;
    const scannedCode = params.get('scannedCode');

    if (scannedCode) {
      this.codeText = scannedCode;
      // Usamos el operador + o Number() de forma limpia
      this.cliente = Number(params.get('cliente') || 0);
      this.camion = Number(params.get('camion') || 0);
      this.sucursal = Number(params.get('sucursal') || 0);

      // Ejecutamos la lógica de escaneo
      this.getCodeData();
      this.refreshModel();
    }
  }

  private resetState() {
    this.codeInfoLastSuccess = {};
    this.showManualInput = false;
    this.cliente = '';
    this.sucursal = '';
    this.camion = '';
    this.marca = '';
  }

  async cargarDatosLocalStorage(): Promise<void> {
    this.friCodigo = (await this.storage.get('selectedFrigorificoId')) || -1;
    this.actualProcess = localStorage.getItem('actualProcess') || '';
    this.actualProcessTag = localStorage.getItem('actualProcessTag') || '';
    this.actualProcessDateTime =
      localStorage.getItem('actualProcessDateTime') || '';
    this.offlineMode = await this.storage.get('offlineMode');
    this.showUltimoColectado = (await this.storage.get('showUltimoColectado'))
      ? true
      : false;
    this.lectorMode = (await this.storage.get('lectorMode')) ? true : false;
  }

  private setInitialFocus() {
    // Un solo timeout para asegurar que el DOM está listo para el foco
    setTimeout(() => {
      if (this.lectorMode && this.scanManualSearch) {
        this.scanManualSearch.setFocus();
      }
    }, 300);
  }

  // Metodo para actualizar el "scope", similaral $scope.$apply
  refreshModel() {
    this.cdRef.detectChanges();
  }

  // Metodo para ir a la pantalla de reporte del scanner usando el router
  goToScanReports() {
    this.router.navigate(['/offline-scans', this.storageObj]);
  }

  goToHome() {
    this.router.navigate(['/home']);
  }

  isNumber(string: string): boolean {
    // Usa una expresión regular para verificar que la cadena contenga solo dígitos
    const regex = /^[0-9]+$/;
    return regex.test(string);
  }

  onScanFocus() {
    this.scannerHasFocus = true;
  }

  onScanBlur() {
    this.scannerHasFocus = false;
  }

  onScanKey(event: KeyboardEvent) {
    event.preventDefault();

    if (event.key === 'Enter') {
      if (this.codeText.length > 0) {
        this.getCodeData();
      }
      return;
    }

    if (event.key.length === 1) {
      if (event.key != 'Unidentified' && event.key != undefined)
        this.codeText += event.key;
    }
  }

  async getCodeData(): Promise<void> {
    this.prepareForScan();

    // 1. Validación de formato
    if (!this.isNumber(this.scannedResult)) {
      this.handleInvalidFormat();
      return;
    }

    // 2. Lógica según conexión
    const isOffline = (await this.storage.get('offlineMode')) === true;

    if (isOffline) {
      this.processOffline();
    } else {
      this.processOnline();
    }
  }

  // --- Métodos de Soporte (Privados) ---

  private prepareForScan() {
    this.showManualInput = false;
    this.codeInfo = { art_denom: 'S/D' };
    this.prodExiste = false;
    this.resolvingScan = true;
    this.inputHidden.setFocus();

    if (this.codeText !== '') {
      this.vibration.vibrate([1001]);
      this.scannedResult = this.codeText;
    }
  }

  private handleInvalidFormat() {
    this.resolvingScan = false;
    this.codeInfo.art_denom = 'Formato inválido';
    this.codeText = '';
    this.finalizeScanEffect();
  }

  private finalizeScanEffect() {
    this.codeText = '';
    setTimeout(() => {
      if (this.lectorMode) this.scanManualSearch.setFocus();
      this.errorsToday = this.localStorageService.getScansQttyByObjStatusDate(
        this.storageObj,
      );
      this.refreshModel();
    }, 250);
  }

  private processOffline() {
    const data = this.mapToColectadaData(false); // false porque no está validado por API
    this.codeInfo.art_denom = 'Producto agregado al listado a sincronizar';
    this.prodExiste = true;

    this.colectadaSinPedidoService.addStorageData(
      this.actualProcessTag,
      this.actualProcessDateTime,
      data,
    );

    this.finalizeScanEffect();
  }

  private processOnline() {
    this.httpC
      .get(Uris.URI_ESCANEOS, this.scannedResult)
      .pipe(finalize(() => this.finalizeScanEffect()))
      .subscribe({
        next: (res) => {
          this.resolvingScan = false;
          if (res.pro_numero) {
            this.handleOnlineSuccess(res);
          }
        },
        error: (err) => this.handleOnlineError(err),
      });
  }

  private handleOnlineSuccess(res: any) {
    this.debugService.ifDebugMode(
      Mensajes.DEBUG_GET_EXITOSO + 'escaneos: ' + JSON.stringify(res),
      'INFO',
    );
    this.codeInfo = res;
    this.prodExiste = true;
    this.scannedArtDenom = res.art_denom;
    this.scannedArtCodigo = this.scannedResult;
    this.scannedProKilos = res.pro_kilos;
    this.scannedProNumber = res.pro_numero;
    this.scannedProItem = res.pro_item;

    const data = this.mapToColectadaData(true, res.pro_identif);
    this.insertarColectada(data);
  }

  private handleOnlineError(error: HttpErrorResponse) {
    this.debugService.ifDebugMode(
      `${Mensajes.DEBUG_HTTP_ERROR} escaneos: ${JSON.stringify(error)}`,
    );
    this.resolvingScan = false;
    this.scannedResult = this.codeText;
    this.codeInfo.art_denom = 'El producto no fue encontrado';
    this.scannedArtResult = '';
  }

  // Factoría de datos: Centraliza la creación del objeto para evitar errores de dedo
  private mapToColectadaData(procesado: boolean, proIdentif: any = null) {
    return {
      procesado,
      resultado: '',
      detalle: {
        producto: { numeroScanner: this.scannedResult },
        cue_codigo: this.cliente,
        csuc_numero: this.sucursal,
        cole_camion: this.camion,
        cole_marca: this.marca,
        ped_fecha: this.scanDate.split('T')[0],
        ...(proIdentif && { pro_identif: proIdentif }), // Solo agrega pro_identif si existe
      },
      fri_codigo: this.friCodigo,
    };
  }

  insertarColectada(colectadaData: any) {
    const postData = this.buildPostData();

    this.httpC
      .post(Uris.URI_COLECTADA_SIN_PEDIDO, postData)
      .pipe(finalize(() => this.onFinalizeInsert()))
      .subscribe({
        next: (res) => this.handleSuccess(res, colectadaData),
        error: (err) => this.handleError(err),
      });
  }

  // 1. Separamos la construcción del objeto (más limpio de leer)
  private buildPostData() {
    return {
      tag: new Date(),
      detalles: [
        {
          procesado: false,
          resultado: '',
          detalle: {
            producto: { numeroScanner: this.scannedResult },
            cue_codigo: this.cliente,
            csuc_numero: this.sucursal,
            cole_camion: this.camion,
            cole_marca: this.marca,
            ped_fecha: this.scanDate.split('T')[0],
          },
          fri_codigo: this.friCodigo,
        },
      ],
    };
  }

  // 2. Manejo de éxito
  private handleSuccess(res: any, colectadaData: any) {
    this.debugService.ifDebugMode(
      `${Mensajes.DEBUG_POST_EXITOSO} colectada: ${JSON.stringify(res)}`,
      'INFO',
    );

    const detalleRes = res.detalles?.[0]; // Optional chaining para evitar errores
    this.scannedArtResult =
      res.procesado === false ? res.alertas?.[0] : detalleRes?.resultado;

    // Si no hay error en el resultado, guardamos
    if (!this.scannedArtResult.length) {
      this.codeInfoLastSuccess = detalleRes?.detalle?.producto;
      this.colectadaSinPedidoService.addStorageData(
        this.actualProcessTag,
        this.actualProcessDateTime,
        colectadaData,
      );
    }
  }

  // 3. Manejo de error
  private handleError(error: HttpErrorResponse) {
    this.debugService.ifDebugMode(
      `${Mensajes.DEBUG_HTTP_ERROR} colectada: ${JSON.stringify(error)}`,
    );
    this.scannedResult = this.codeText;
    this.codeInfo.art_denom = 'Error al insertar el producto';
  }

  // 4. Limpieza final (se ejecuta siempre)
  private onFinalizeInsert() {
    this.resolvingScan = false;
    if (this.lectorMode) this.scanManualSearch.setFocus();
    this.refreshModel();
  }

  resetProduct() {
    ((this.scannedArtDenom = 'S/D'),
      (this.scannedArtCodigo = this.scannedResult));
    this.scannedProNumber = 0;
    this.scannedProItem = 0;
    this.scannedProKilos = 0;
  }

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
    const formatted = formatDate(date, format, tz);
    return formatted;
  }

  // Ejecuta el dismiss de los popover
  async closeDateTimePicker() {
    await this.popoverController.dismiss();
  }

  verificarNumero(event: any) {
    const valor = event.target.value;
    if (isNaN(valor) || valor < 0) {
      this.presentToast('El valor debe ser un número positivo.', 'middle');
      this.camion = '';
      this.inputCamion.setFocus();
    } else {
      this.scanManualSearch.setFocus();
    }
  }

  validarAlfanumerico(event: any, from: string) {
    const valor = event.target.value;

    // RegExp para permitir solo caracteres alfanuméricos (letras y números)
    const regexp = /^[a-zA-Z0-9]*$/;

    if (!regexp.test(valor)) {
      this.presentToast('Solo se permiten letras y números.', 'middle');
      switch (from) {
        case 'cliente':
          this.cliente = '';
          this.inputCliente.setFocus();
          break;
        case 'marca':
          this.marca = '';
          this.inputMarca.setFocus();
          break;
        case 'sucursal':
          this.sucursal = '';
          this.inputSucursal.setFocus();
          break;
        default:
          break;
      }
    }
  }

  async presentToast(msg: string = '', position: 'top' | 'middle' | 'bottom') {
    const toast = await this.toastController.create({
      message: msg,
      duration: 2000,
      position: position,
      color: 'danger',
    });

    await toast.present();
  }

  // CAMERA SCANNER nuevo
  async leerCodigo(): Promise<void> {
    const lensFacing = LensFacing.Back;
    const element = await this.dialogService.showModal({
      component: BarcodeScanningModalComponent,
      cssClass: 'barcode-scanning-modal',
      showBackdrop: false,
      componentProps: {
        lensFacing: lensFacing,
      },
    });

    element.onDidDismiss().then(async (result: any) => {
      this.codeText = result.data.barcode.rawValue;
      this.getCodeData();
    });
  }

  toggleManualInput() {
    this.codeText = '';
    this.showManualInput = !this.showManualInput;
  }
}
