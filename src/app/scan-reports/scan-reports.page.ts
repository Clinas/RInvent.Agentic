import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { AlertController } from '@ionic/angular';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { HttpClientService } from '@app/services/http-client.service';
import { Uris } from '@app/utils/uris-app';
import { LocalStorageService } from '@app/services/local-storage.service';
import { CamarasService } from '@app/services/camaras.service';

@Component({
  selector: 'app-scan-reports',
  templateUrl: './scan-reports.page.html',
  styleUrls: ['./scan-reports.page.scss'],
})
export class ScanReportsPage implements OnInit {
  allScans: any;
  allScansObj: any;
  syncDisabled: boolean = true;
  offlineMode: boolean = false;
  uriGETEscaneos: string = '';
  uriPOSTInventariosInsertar: string = '';
  arrayToSync: any = [];
  colorBadgeFilter: string = '';

  storageObj: string = '';
  filteredObjSuccess: any;
  filteredObjError: any;
  totalScansSuccess: number = 0;
  detailError: any;
  groupByProcessDateErrors: any = [];
  totalScansError: number = 0;
  detailSuccess: any;
  filterError: boolean = true;
  datesAndTags: any;
  selectedDateAndTag: any;
  allScansByTag: any;
  actualProcess: any;
  actualURI: any;
  onlyPendants: boolean = true;

  editList: any = [];
  listadoCamaras: any = [];
  localStorageCamaras: any;
  camaraGeneral: number = -1;
  checkAll: boolean = false;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertController: AlertController,
    private cdRef: ChangeDetectorRef,
    private httpC: HttpClientService,
    private localStorageService: LocalStorageService,
    private storage: Storage,
    private camarasService: CamarasService,
  ) {}

  async ngOnInit() {
    await this.storage.create();

    this.totalScansSuccess = 0;
    this.totalScansError = 0;
    this.colorBadgeFilter = 'primary';

    this.detailError = [];
    this.detailSuccess = [];
    this.syncDisabled = true;

    this.editList = [];

    // Traigo las URI para la api
    this.uriGETEscaneos = localStorage.getItem('uriGETEscaneos') || '';
    this.uriPOSTInventariosInsertar =
      localStorage.getItem('uriPOSTInventariosInsertar') || '';
  }

  ionViewWillEnter() {
    this.storageObj =
      this.activatedRoute.snapshot.paramMap.get('storageObj') || '';

    // Este metodo trae TODAS las sicronizaciones
    // this.datesAndTags = this.localStorageService.getObjectTagAndDateTime(this.storageObj);

    // Este metodo trae SOLAMENTE fechas que tengan sincronizaciones fallidas
    this.datesAndTags =
      this.localStorageService.getObjectTagAndDateTimeByDetalleProcesado(
        this.storageObj,
        false,
      );
  }

  async ionViewDidEnter() {
    this.offlineMode = await this.storage.get('offlineMode');
    this.actualProcess = localStorage.getItem('actualProcess') || '';
    this.listadoCamaras = await this.camarasService.getCamaras();
    if (this.listadoCamaras == undefined) {
      console.log('Sin internet, obtengo camaras del loal storage');
      this.localStorageCamaras = localStorage.getItem('localStorageCamaras');
      let localStorageCamaras = JSON.parse(this.localStorageCamaras);
      this.listadoCamaras =
        this.camarasService.generateCamarasList(localStorageCamaras);
    }

    this.selectedDateAndTag = '';
    this.detailError = [];
    this.detailSuccess = [];
    this.editList = [];
    this.totalScansError = 0;
    this.totalScansSuccess = 0;
    this.filterError = true;
    this.onlyPendants = true;
    this.camaraGeneral = -1;
    this.checkSyncStatus();
    this.refreshModel();
  }

  setDatesList() {
    if (this.onlyPendants) {
      // Este metodo trae SOLAMENTE fechas que tengan sincronizaciones fallidas
      this.datesAndTags =
        this.localStorageService.getObjectTagAndDateTimeByDetalleProcesado(
          this.storageObj,
          false,
        );
    } else {
      // Este metodo trae TODAS las sicronizaciones
      this.datesAndTags = this.localStorageService.getObjectTagAndDateTime(
        this.storageObj,
      );
    }
    this.refreshModel();
  }

  confirmDeleteSynced() {
    this.presentAlertConfirmDelete();
  }

  confirmDeleteNotSynced() {
    this.presentAlertConfirmDeleteNotSynced();
  }

  generateSuccessErrorBadges() {
    // console.log(this.localStorageService.getObjectData(this.storageObj));
    // console.log(this.filteredObjError);
    // console.log(this.filteredObjSuccess);
    // Cuento los errores
    this.filteredObjError.forEach((obj: { total: number; detalles: any }) => {
      obj.detalles.forEach((element: any) => {
        // La fecha existe solo para inventario y cambio de camara
        if (element.detalle.inv_fecha) {
          let fecha = element.detalle.inv_fecha.split('T');
          element.detalle.inv_fecha = fecha[0];
        }
        element.detalle.resultado = element.resultado;
        element.detalle.procesado = element.procesado;
        element.detalle.checked = false;
        this.detailError.push(element.detalle);
      });
      this.totalScansError += obj.total;
    });
    // Cuento los success
    this.filteredObjSuccess.forEach((obj: { total: number; detalles: any }) => {
      obj.detalles.forEach((element: any) => {
        // La fecha existe solo para inventario y cambio de camara
        if (element.detalle.inv_fecha) {
          let fecha = element.detalle.inv_fecha.split('T');
          element.detalle.inv_fecha = fecha[0];
        }
        element.detalle.resultado =
          element.resultado == '' ? 'Ok' : element.resultado;
        this.detailSuccess.push(element.detalle);
      });
      this.totalScansSuccess += obj.total;
    });
    if (this.totalScansError == 0) {
      this.filterError = false;
    } else {
      this.filterError = true;
    }
    // console.log(this.detailSuccess);
  }

  // POPUPS para alertas
  // TODO: analizar si paso TODOS los popups a una componente de angular

  async presentGenericAlert(msg: string = '') {
    const alert = await this.alertController.create({
      message: msg,
      cssClass: 'alertDanger',
      backdropDismiss: true,
      buttons: [
        {
          text: 'OK',
        },
      ],
    });
    await alert.present();
    setTimeout(() => {
      alert.dismiss();
    }, 3000);
  }

  async presentAlertConfirmSync() {
    const alert = await this.alertController.create({
      message: 'Se sincronizarán los escaneos pendientes, continuar?',
      cssClass: 'alertDanger',
      backdropDismiss: true,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {},
        },
        {
          text: 'Aceptar',
          handler: () => {
            this.allScansByTag =
              this.localStorageService.filterObjectByProcessedByDateTime(
                this.storageObj,
                '',
                this.selectedDateAndTag,
              );
            if (this.actualProcess == 'inventario') {
              this.actualURI = Uris.URI_INVENTARIO_INSERTAR_MASIVO;
              this.syncTags();
            } else if (this.actualProcess == 'cambio-camara') {
              this.actualURI = Uris.URI_MASIVO_CAMARA;
              this.syncTagsPut();
            } else if (this.actualProcess == 'asignacion-marca') {
              this.actualURI = Uris.URI_MASIVO_MARCA;
              this.syncTagsPut();
            } else if (this.actualProcess == 'colectada-sin-pedido') {
              this.actualURI = Uris.URI_COLECTADA_SIN_PEDIDO;
              this.syncTags();
            }
          },
        },
      ],
    });
    await alert.present();
  }

  async presentAlertConfirmDelete() {
    const alert = await this.alertController.create({
      message: 'Se eliminara los escaneos procesados, continuar?',
      cssClass: 'alertDanger',
      backdropDismiss: true,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {},
        },
        {
          text: 'Aceptar',
          handler: () => {
            this.localStorageService.clearObjectByProcessStatus(
              this.storageObj,
              true,
            );
            this.detailError = [];
            this.detailSuccess = [];
            this.onlyPendants = true;
            this.totalScansSuccess = 0;
            this.setDatesList();
          },
        },
      ],
    });
    await alert.present();
  }

  async presentAlertConfirmDeleteNotSynced() {
    const alert = await this.alertController.create({
      message: 'Se eliminara los escaneos pendientes, continuar?',
      cssClass: 'alertDanger',
      backdropDismiss: true,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {},
        },
        {
          text: 'Aceptar',
          handler: () => {
            // console.log(this.storageObj);return;
            if (this.storageObj != 'colectadaSinPedidoObj') {
              this.localStorageService.deleteNotSync(
                this.storageObj,
                this.editList,
              );
            } else {
              this.localStorageService.deleteNotSyncColectado(
                this.storageObj,
                this.editList,
              );
            }
            this.resetEdit();
          },
        },
      ],
    });
    await alert.present();
  }

  async presentAlertConfirmCambioCamara() {
    const alert = await this.alertController.create({
      message:
        'se modificarán las cámaras de los elementos seleccionados, continuar?',
      cssClass: 'alertDanger',
      backdropDismiss: true,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {},
        },
        {
          text: 'Aceptar',
          handler: () => {
            this.localStorageService.updateMasivoCamaras(
              this.storageObj,
              this.editList,
              this.camaraGeneral,
            );
            this.resetEdit();
          },
        },
      ],
    });
    await alert.present();
  }

  // FIN POPUPS

  goToOrigin() {
    switch (this.storageObj) {
      case 'camaraObj':
        this.router.navigate(['/cambio-camara/']);
        break;
      case 'inventarioObj':
        this.router.navigate(['/inventario/']);
        break;
      case 'marcaObj':
        this.router.navigate(['/asignacion-marca/']);
        break;
      case 'colectadaObj':
        this.router.navigate(['/colectada/']);
        break;
      case 'colectadaSinPedidoObj':
        this.router.navigate(['/colectada-sin-pedido/']);
        break;
      default:
        break;
    }
  }

  confirmSyncTags() {
    this.presentAlertConfirmSync();
  }

  async syncTagsPut() {
    this.httpC
      .put(this.actualURI, this.allScansByTag[0])
      .pipe(
        finalize(() => {
          this.getScansByDate();
          this.refreshModel();
        }),
      )
      .subscribe(
        (res) => {
          this.localStorageService.replaceTag(
            this.storageObj,
            this.allScansByTag,
            res,
          );
        },
        (error: HttpErrorResponse) => {
          // TODO: Borro si falla tambien (Ver si queda de esta forma o si se hacec un log de errores)
          // this.removeProdFromNotSync(postData);
          if (error.status != 500) {
          } else {
            alert(JSON.stringify('No se pudo procesar la solicitud.'));
          }
          this.refreshModel();
        },
      );
    this.refreshModel();
  }

  async syncTags() {
    // console.log( this.allScansByTag);
    // console.log( this.allScansByTag[0]);

    this.httpC
      .post(this.actualURI, this.allScansByTag[0])
      .pipe(
        finalize(() => {
          this.getScansByDate();
          this.refreshModel();
        }),
      )
      .subscribe(
        (res) => {
          // console.log(res);
          this.localStorageService.replaceTag(
            this.storageObj,
            this.allScansByTag,
            res,
          );
        },
        (error: HttpErrorResponse) => {
          // TODO: Borro si falla tambien (Ver si queda de esta forma o si se hacec un log de errores)
          if (error.status != 500) {
          } else {
            alert(
              JSON.stringify(
                'No se pudo procesar la solicitud, verifique la conexion a la red.',
              ),
            );
          }
          this.refreshModel();
        },
      );
    this.refreshModel();
  }
  getScansByDate() {
    this.detailError = [];
    this.detailSuccess = [];
    this.totalScansError = 0;
    this.totalScansSuccess = 0;
    this.filteredObjError = [];
    this.filteredObjSuccess = [];
    this.filteredObjError =
      this.localStorageService.filterObjectByProcessedByDateTime(
        this.storageObj,
        false,
        this.selectedDateAndTag,
      );
    this.filteredObjSuccess =
      this.localStorageService.filterObjectByProcessedByDateTime(
        this.storageObj,
        true,
        this.selectedDateAndTag,
      );
    // console.log(JSON.stringify(this.filteredObjError));
    // console.log(JSON.stringify(this.filteredObjSuccess));
    this.editList = [];
    this.checkAll = false;

    this.generateSuccessErrorBadges();
    this.checkSyncStatus();
    this.refreshModel();
  }

  checkSyncStatus() {
    // Habilito el checbox para filtrar sucess o errores si tengo escaneos para el filtro seleccionado
    // if(this.totalScansError  + this.totalScansSuccess > 0){
    if (this.totalScansError > 0) {
      this.syncDisabled = false;
    } else {
      this.syncDisabled = true;
    }
  }

  filterScans(checkStatus: any) {
    this.filterError = checkStatus.detail.checked;
    this.refreshModel();
  }

  // Metodo para actualizar el "scope"
  refreshModel() {
    this.cdRef.detectChanges();
  }

  addToEditList(detalle: any) {
    let index: number;

    if (this.actualProcess != 'colectada-sin-pedido') {
      index = this.editList.findIndex(
        (item: { numeroScanner: any; inv_camara: any }) =>
          item.numeroScanner === detalle.numeroScanner &&
          item.inv_camara === detalle.inv_camara,
      );
    } else {
      index = this.editList.findIndex(
        (item: { producto: any; csuc_numero: any }) =>
          item.producto.numeroScanner === detalle.producto.numeroScanner &&
          item.csuc_numero === detalle.csuc_numero,
      );
    }

    if (index === -1) {
      // No existe, lo agrego
      detalle.checked = true;
      this.editList.push(detalle);
    } else {
      // Ya existe, lo elimino
      detalle.checked = false;
      this.editList.splice(index, 1);
    }

    // Si esta todo selecconado selecciono el check all, sino no
    if (this.editList.length == this.detailError.length) {
      this.checkAll = true;
    } else {
      this.checkAll = false;
    }
  }

  resetEdit() {
    this.editList = [];
    this.setDatesList();
    this.getScansByDate();
  }

  checkAllEdit() {
    this.detailError.forEach(
      (detalle: { checked: boolean; numeroScanner: any }) => {
        detalle.checked = this.checkAll;

        if (detalle.checked) {
          // Agregar si no está ya
          const yaExiste = this.editList.some(
            (e: { numeroScanner: any }) =>
              e.numeroScanner === detalle.numeroScanner,
          );
          if (!yaExiste) {
            this.editList.push(detalle);
          }
        } else {
          // Eliminar si existe
          this.editList = this.editList.filter(
            (e: { numeroScanner: any }) =>
              e.numeroScanner !== detalle.numeroScanner,
          );
        }
      },
    );
  }

  checkAllEditColectado() {
    this.detailError.forEach(
      (detalle: { producto: any; checked: boolean; numeroScanner: any }) => {
        detalle.checked = this.checkAll;

        if (detalle.checked) {
          // Agregar si no está ya
          const yaExiste = this.editList.some(
            (e: { producto: any; numeroScanner: any }) =>
              e.producto.numeroScanner === detalle.producto.numeroScanner,
          );

          if (!yaExiste) {
            this.editList.push(detalle);
          }
        } else {
          // Eliminar si existe
          this.editList = this.editList.filter(
            (e: { producto: any; numeroScanner: any }) =>
              e.producto.numeroScanner !== detalle.producto.numeroScanner,
          );
        }
      },
    );
  }
}
