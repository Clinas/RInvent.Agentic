import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { MenuController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { formatDate } from '@angular/common';
import { PopoverController } from '@ionic/angular';
import { Vibration } from '@awesome-cordova-plugins/vibration/ngx';
import { finalize } from 'rxjs';
import { HttpClientService } from '@app/services/http-client.service';
import { Uris } from '@app/utils/uris-app';
import { CamarasService } from '@app/services/camaras.service';
import { CambioCamaraService } from '@app/services/cambio-camara.service';
import { LocalStorageService } from '@app/services/local-storage.service';

import { DebugService } from '../../services/debug.service';
import { Mensajes } from '../../utils/mensajes';

// COMPONENTE BARCODE SCANNER
import { BarcodeScanningModalComponent } from '@app/features/barcode-scanning/barcode-scanning-modal.component';
import { LensFacing } from '@capacitor-mlkit/barcode-scanning';
import { DialogService } from '@app/features/barcode-scanning/dialog/dialog.service';

@Component({
  selector: 'app-cambio-camara',
  templateUrl: './chamber-transfer.page.html',
  styleUrls: ['./chamber-transfer.page.scss'],
})
export class ChamberTransferPage implements OnInit {
  @ViewChild('scanManualSearch') scanManualSearch: any;

  // TODO: definir tipos de variables
  scannedResult: any;
  codeInfo: any;
  errorMessage: any;
  codeText: string = '';
  selectedCId: number = -1;
  selectedCDenom: any;
  scanDate: any;
  formattedDate: any;
  maxCalendarDate: any; // Parametrizables desde API?
  minCalendarDate: any; // Parametrizables desde API?
  outOfSyncProducts: number = 0;
  syncedProducts: number = 0;
  outOfSyncBadgeColor: string = 'success';
  listadoCamaras: any = [];
  offlineMode: boolean = false;
  sessionScans: any = [];
  allScans: any;
  allScansObj: any;
  localStorageCamaras: any;
  lectorMode: any;
  prodExiste: boolean = true;
  scannerHasFocus: boolean = false;

  // NUEVO PROCESO
  actualProcess: string = '';
  actualProcessDateTime: string = '';
  actualProcessTag: string = '';
  scannedArtDenom: string = 'S/D';
  scannedArtCodigo: string = '';
  scannedArtResult: string = '';
  scannedProNumber: number = 0;
  scannedProItem: number = 0;
  scannedProIdentif: number = 0;
  scannedProKilos: number = 0;
  resolvingScan: boolean = false;
  storageObj: string = 'camaraObj';
  errorsToday: number = 0;
  friCodigo: number = 0;
  showManualInput: boolean = false;

  constructor(
    private httpC: HttpClientService,
    private camarasService: CamarasService,
    private storage: Storage,
    private menuCtrl: MenuController,
    private router: Router,
    private popoverController: PopoverController,
    private cdRef: ChangeDetectorRef,
    private vibration: Vibration,
    private cambioCamaraService: CambioCamaraService,
    private localStorageService: LocalStorageService,
    private activatedRoute: ActivatedRoute,
    private debugService: DebugService,
    private readonly dialogService: DialogService,
  ) {}

  async ngOnInit() {
    // Inicializo el storage
    await this.storage.create();
    this.friCodigo = (await this.storage.get('selectedFrigorificoId')) || -1;
  }

  // Acciones a tomar cuando cierro la app
  ngOnDestroy(): void {}

  // Para poner el foco en el campo de busqueda al iniciar la app y termina de iniciallizar, no es lo mismo que el ngOnInit()
  async ionViewDidEnter() {
    this.showManualInput = false;

    this.selectedCId = -1;
    this.listadoCamaras = await this.camarasService.getCamaras();

    // Si no tengo internet el get camarasa sale por el try/catch y devuelve undefined, no es lo mismo que ponerse offline
    // el servicio http se emcarga de setear el modo offline pero las camaras las tengo que obtener igualmente por fuera
    // del servicio de camaras
    if (this.listadoCamaras == undefined) {
      console.log('Sin internet, obtengo camaras del loal storage');
      this.localStorageCamaras = localStorage.getItem('localStorageCamaras');
      let localStorageCamaras = JSON.parse(this.localStorageCamaras);
      this.listadoCamaras =
        this.camarasService.generateCamarasList(localStorageCamaras);
    }

    this.actualProcess = localStorage.getItem('actualProcess') || '';
    this.actualProcessTag = localStorage.getItem('actualProcessTag') || '';
    this.actualProcessDateTime =
      localStorage.getItem('actualProcessDateTime') || '';
    this.offlineMode = await this.storage.get('offlineMode');
    this.lectorMode = (await this.storage.get('lectorMode')) ? true : false;
    this.errorsToday = this.localStorageService.getScansQttyByObjStatusDate(
      this.storageObj,
    );

    setTimeout(() => {
      this.maxCalendarDate = new Date(
        new Date().setDate(new Date().getDate()),
      ).toISOString();
      this.minCalendarDate = new Date(
        new Date().setMonth(new Date().getMonth() - 1),
      ).toISOString();
      this.scanDate = new Date(
        new Date().setDate(new Date().getDate()),
      ).toISOString();

      // Seteo la fecha al dia de hoy por defecto
      if (this.activatedRoute.snapshot.paramMap.get('scanDate')) {
        this.scanDate = this.activatedRoute.snapshot.paramMap.get('scanDate');
      }

      this.setScanDate();
      this.refreshModel();
    }, 250);

    if (this.activatedRoute.snapshot.paramMap.get('scannedCode')) {
      this.codeText =
        this.activatedRoute.snapshot.paramMap.get('scannedCode') ?? '';
      this.selectedCId = parseInt(
        this.activatedRoute.snapshot.paramMap.get('selectedCId') || '',
      );

      setTimeout(() => {
        this.getCodeData();
        this.refreshModel();
      }, 250);
    }

    setTimeout(() => {
      if (this.lectorMode) {
        this.scanManualSearch.setFocus();
      }
    }, 250);
  }

  ionViewWillEnter() {
    this.prodExiste = true;
    this.storage.create();
    // this.calcOutOfSync();
    this.scannedResult = '';
    this.codeInfo = {};
    // this.getLocalStorageConfig();
    this.refreshModel();
  }

  // Metodo para actualizar el "scope", similaral $scope.$apply
  refreshModel() {
    this.cdRef.detectChanges();
  }

  // Metodo para ir a la pantalla de settings usando el router
  goToSettings() {
    this.menuCtrl.close();
    this.router.navigate(['/settings']);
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

  async getCodeData() {
    if (this.showManualInput == true) {
      this.showManualInput = false;
    }
    // alert(await this.storage.get("offlineMode"));

    this.codeInfo = {};
    this.scannedArtResult = '';
    this.codeInfo.art_denom = 'S/D';
    this.prodExiste = false;
    this.resolvingScan = true;

    if (this.codeText != '') {
      this.vibration.vibrate([1001]);
      this.scannedResult = this.codeText;
    }
    if (!this.isNumber(this.scannedResult)) {
      this.resolvingScan = false;
      this.codeInfo.art_denom = 'Formato inválido';
      this.vibration.vibrate([1001, 300, 1001, 300, 1001]);
      if (this.lectorMode) {
        this.scanManualSearch.setFocus();
      }
      // this.scanManualSearch.setFocus();
      this.codeText = '';
      this.refreshModel();
      return;
    }

    // Si estoy en modo offline agrego al listado sin pegarle a la API
    if ((await this.storage.get('offlineMode')) === true) {
      this.scannedResult = this.codeText;
      this.codeInfo.art_denom = 'Producto agregado al listado a sincronizar';
      this.prodExiste = true;
      this.resolvingScan = false;

      let inventarioData = {
        procesado: false,
        resultado: '',
        detalle: {
          inv_fecha: this.scanDate,
          numeroScanner: this.scannedResult,
          inv_camara: this.selectedCId,
          art_denom: '',
          art_codigo: 0,
          pro_kilos: 0,
          pro_numero: 0,
          pro_item: 0,
          fri_codigo: this.friCodigo,
        },
      };

      // this.inventarioService.addDetailToTag(this.actualProcessDateTime,inventarioData);
      this.cambioCamaraService.addStorageData(
        this.actualProcessTag,
        this.actualProcessDateTime,
        inventarioData,
      );
      this.codeText = '';

      // Recalculo los errores para refrescar el front
      this.errorsToday = this.localStorageService.getScansQttyByObjStatusDate(
        this.storageObj,
      );

      setTimeout(() => {
        if (this.lectorMode) this.scanManualSearch.setFocus();
      }, 250);

      // TODO: mostrar info del codigo que agregue offline (en amarillo?)
      return;
    }
    try {
      this.httpC
        .get(Uris.URI_ESCANEOS, this.scannedResult)
        .pipe(
          finalize(() => {
            this.codeText = '';
            setTimeout(() => {
              if (this.lectorMode) {
                this.scanManualSearch.setFocus();
              }
              this.errorsToday =
                this.localStorageService.getScansQttyByObjStatusDate(
                  this.storageObj,
                );
              this.refreshModel();
            }, 250);
          }),
        )
        .subscribe(
          (res) => {
            this.debugService.ifDebugMode(
              Mensajes.DEBUG_GET_EXITOSO + 'escaneos: ' + JSON.stringify(res),
              'INFO',
            );

            this.resolvingScan = false;
            if (res.pro_numero != '') {
              // alert(JSON.stringify(res));

              this.codeInfo = res;
              this.prodExiste = true;

              // Genero datos para el post a inventario
              this.scannedArtDenom = res.art_denom;
              this.scannedArtCodigo = this.scannedResult; // Para mostrarlo en la tarjeta de resultado
              // this.scannedArtResult = this.scannedResult; // Para mostrarlo en la tarjeta de resultado
              this.scannedProKilos = res.pro_kilos;
              this.scannedProNumber = res.pro_numero;
              this.scannedProItem = res.pro_item;
              this.scannedProIdentif = res.pro_identif;

              let inventarioData = {
                procesado: true,
                resultado: '',
                detalle: {
                  inv_fecha: this.scanDate,
                  numeroScanner: this.scannedResult,
                  inv_camara: this.selectedCId,
                  art_denom: this.scannedArtDenom,
                  pro_kilos: this.scannedProKilos,
                  pro_numero: this.scannedProNumber,
                  pro_item: this.scannedProItem,
                  pro_identif: this.scannedProIdentif,
                  fri_codigo: this.friCodigo,
                },
              };
              this.cambioCamaraService.addStorageData(
                this.actualProcessTag,
                this.actualProcessDateTime,
                inventarioData,
              );
              this.cambioCamara();
            } else {
              setTimeout(() => {
                if (this.lectorMode) this.scanManualSearch.setFocus();
              }, 250);
            }
          },
          (error: HttpErrorResponse) => {
            this.debugService.ifDebugMode(
              Mensajes.DEBUG_HTTP_ERROR + 'escaneos: ' + JSON.stringify(error),
            );

            this.resolvingScan = false;
            // alert("ERROR GET");
            // alert(JSON.stringify(error));
            this.scannedResult = this.codeText;
            this.codeInfo.art_denom = 'El producto no fue encontrado';
            this.scannedArtResult = '';

            setTimeout(() => {
              if (this.lectorMode) {
                this.scanManualSearch.setFocus();
              }
            }, 250);

            // this.inventarioService.addStorageData(this.actualProcessTag,this.actualProcessDateTime,inventarioData);
          },
        );
    } catch (error) {
      this.debugService.ifDebugMode(
        Mensajes.DEBUG_API_ERROR + 'escaneos: ' + JSON.stringify(error),
      );
    }
  }

  cambioCamara() {
    this.scannedArtResult = '';
    let postData = {
      procesado: false,
      resultado: '',
      detalle: {
        inv_fecha: this.scanDate,
        numeroScanner: this.scannedResult,
        inv_camara: this.selectedCId,
        art_denom: this.scannedArtDenom,
        pro_kilos: this.scannedProKilos,
        fri_codigo: this.friCodigo,
      },
    };

    try {
      // console.log(JSON.stringify(postData));
      this.httpC
        .put(Uris.URI_CAMBIO_CAMARA, postData)
        .pipe(
          finalize(() => {
            // Foco sobre el input para pode volver a escanear con el lector
            if (this.lectorMode) this.scanManualSearch.setFocus();
            this.refreshModel();
          }),
        )
        .subscribe(
          (res) => {
            this.debugService.ifDebugMode(
              Mensajes.DEBUG_PUT_EXITOSO + 'camara: ' + JSON.stringify(res),
              'INFO',
            );

            if (res.ok === false) {
              // console.log(res.alertas[0]);
              // this.codeInfo.art_denom += "( "+ res.alertas[0] +" )";
              this.scannedArtResult = res.alertas[0];
            }
            this.scannedArtResult = res.resultado;
            this.resolvingScan = false;
          },
          (error: HttpErrorResponse) => {
            this.debugService.ifDebugMode(
              Mensajes.DEBUG_HTTP_ERROR + 'camara: ' + JSON.stringify(error),
            );

            this.resolvingScan = false;
            this.scannedArtResult = error.error;
            // this.scannedResult = this.codeText;
            // this.codeInfo.art_denom = "";
            // this.refreshModel();
          },
        );
    } catch (error) {
      this.debugService.ifDebugMode(
        Mensajes.DEBUG_API_ERROR + 'camara: ' + JSON.stringify(error),
      );
    }
  }

  // Obtengo denominacion de la camara para enviarlo a la pantalla de escaneo como parametro
  setCamaraSelected(event: any) {
    this.selectedCId = parseInt(event.target.value);
    this.selectedCDenom = this.listadoCamaras.find(
      (camara: { cam_codigo: any }) => camara.cam_codigo === this.selectedCId,
    );
    this.selectedCDenom = this.selectedCDenom.cam_denom;
  }

  onCamaraDismissed() {
    if (this.lectorMode) {
      requestAnimationFrame(() => {
        this.scanManualSearch.setFocus();
      });
    }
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
    const formatted = formatDate(date, format, tz);
    return formatted;
  }

  // Ejecuta el dismiss de los popover
  async closeDateTimePicker() {
    await this.popoverController.dismiss();
  }

  resetProduct() {
    ((this.scannedArtDenom = 'S/D'),
      (this.scannedArtCodigo = this.scannedResult));
    this.scannedProNumber = 0;
    this.scannedProItem = 0;
    this.scannedProKilos = 0;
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
      //this.codigos.push(result.data.barcode.rawValue);
    });
  }

  toggleManualInput() {
    this.codeText = '';
    this.showManualInput = !this.showManualInput;
  }
}
