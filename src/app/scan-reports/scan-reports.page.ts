import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { AlertController } from '@ionic/angular';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { HttpClientService } from '@app/services/htttp-client.service';
import { Uris } from '@app/utils/uris-app';
import { LocalStorageService } from '@app/services/local-storage.service';

@Component({
  selector: 'app-scan-reports',
  templateUrl: './scan-reports.page.html',
  styleUrls: ['./scan-reports.page.scss'],
})
export class ScanReportsPage implements OnInit {
  allScans:any;
  allScansObj:any;
  syncDisabled: boolean = true;
  offlineMode: boolean = false;
  uriGETEscaneos: string ="";
  uriPOSTInventariosInsertar: string ="";
  arrayToSync: any = [];
  colorBadgeFilter: string = "";

  storageObj: string = "";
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

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertController: AlertController,
    private cdRef:ChangeDetectorRef,
    private httpC: HttpClientService,
    private localStorageService: LocalStorageService,
    private storage: Storage,
  ) { }

  async ngOnInit() {
    await this.storage.create();

    this.totalScansSuccess = 0;
    this.totalScansError = 0;
    this.colorBadgeFilter = "primary";
    

    this.detailError = [];
    this.detailSuccess = [];
    this.syncDisabled = true;

    // Traigo las URI para la api
    this.uriGETEscaneos = localStorage.getItem('uriGETEscaneos') || ""; 
    this.uriPOSTInventariosInsertar = localStorage.getItem('uriPOSTInventariosInsertar') || ""; 

    // alert(localStorage.getItem("allScans"));
  }

  ionViewWillEnter(){
    this.storageObj = this.activatedRoute.snapshot.paramMap.get('storageObj') || "";
    // this.datesAndTags = this.localStorageService.getObjectTagAndDates(this.storageObj);
    this.datesAndTags = this.localStorageService.getObjectTagAndDateTime(this.storageObj);

  }

  async ionViewDidEnter(){
    this.offlineMode = await this.storage.get("offlineMode");
    this.actualProcess = localStorage.getItem("actualProcess") || "";

    this.selectedDateAndTag = "";
    this.detailError = [];
    this.detailSuccess = [];
    this.totalScansError = 0;
    this.totalScansSuccess = 0;
    this.filterError = true;
   this. checkSyncStatus();
   this.refreshModel();
  }

  generateSuccessErrorBadges(){

    // Cuento los errores
      this.filteredObjError.forEach((obj: { total: number; detalles: any }) => {
        obj.detalles.forEach((element: any) => {

          // La fecha existe solo para inventario y cambio de camara
          // TODO: ver que dice YACO de devolver la fecha asi no meto condicional en esto
          if(element.detalle.inv_fecha){
            let fecha = element.detalle.inv_fecha.split("T")
            element.detalle.inv_fecha = fecha[0];
          }
          element.detalle.resultado = element.resultado;
          this.detailError.push(element.detalle);
        });
      this.totalScansError +=  obj.total;
    });
    // Cuento los success
    this.filteredObjSuccess.forEach((obj: { total: number; detalles: any }) => {
        obj.detalles.forEach((element: any) => {

          // La fecha existe solo para inventario y cambio de camara
          if(element.detalle.inv_fecha){
            let fecha = element.detalle.inv_fecha.split("T")
            element.detalle.inv_fecha = fecha[0];
          }
          element.detalle.resultado = element.resultado;
          this.detailSuccess.push(element.detalle);
        });
      this.totalScansSuccess +=  obj.total;
    });

    // console.log(this.detailSuccess);

    // console.log(this.detailSuccess);

    if(this.totalScansError == 0){
      this.filterError = false;
    }else{
      this.filterError = true;
    }
  }

    // POPUPS para alertas
  // TODO: analizar si paso TODOS los popups a una componente de angular
  async presentAlertTest() {
    const alert = await this.alertController.create({
      message: 'TEST.',
      cssClass​:'alertSuccess',
      backdropDismiss: false,
      buttons: ['OK'],
    });
    await alert.present();
  }

  async presentGenericAlert(msg: string='') {
    const alert = await this.alertController.create({
      message: msg,
      cssClass​:'alertDanger',
      backdropDismiss: true,
      buttons: [{
        text: 'OK'
      }],
    });
    await alert.present();
    setTimeout(()=>{
      alert.dismiss();
    }, 3000);
  }

  async presentAlertConfirmSync() {
    const alert = await this.alertController.create({
      message: 'Se sincronizarán los escaneos pendientes, continuar?',
      cssClass​:'alertDanger',
      backdropDismiss: true,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            // console.log('Acción cancelada');
          }
        },
        {
          text: 'Aceptar',
          handler: () => {
            this.allScansByTag = this.localStorageService.filterObjectByProcessedByDateTime(this.storageObj,'',this.selectedDateAndTag)
            if(this.actualProcess == 'inventario'){
              this.actualURI = Uris.URI_INVENTARIO_INSERTAR_MASIVO;
              this.syncTags();
            }else if(this.actualProcess == 'cambio-camara') {
              this.actualURI = Uris.URI_MASIVO_CAMARA;

              this.syncTagsPut();
            }else if(this.actualProcess == 'asignacion-marca'){
              this.actualURI = Uris.URI_MASIVO_MARCA;
              this.syncTagsPut();
            }
          }
        }
      ]
    });
  
    await alert.present();
  }

  // FIN POPUPS
  
  viewErrorDetail(){
    //this.presentAlertTest();
  }

  goToOrigin() {
    switch (this.storageObj) {
      case 'marcaObj':
        this.router.navigate(['/asignacion-marca/']);
        break;
      default:
        break;
    }
  }

  confirmSyncTags(){
    this.presentAlertConfirmSync();
  }

  async syncTagsPut(){
    this.httpC.put(this.actualURI, this.allScansByTag[0])
    .pipe(
      finalize(() => {
        this.getScansByDate();
        this.refreshModel();
      })
    )
    .subscribe( res => {
      this.localStorageService.replaceTag(this.storageObj, this.allScansByTag, res);
    },
    (error: HttpErrorResponse) => {

      // TODO: Borro si falla tambien (Ver si queda de esta forma o si se hacec un log de errores)
      // this.removeProdFromNotSync(postData);
      if(error.status !=500){

      }else{
        alert(JSON.stringify("No se pudo procesar la solicitud, verifique la conexion a la red."));
      }
      this.refreshModel();
    });
    this.refreshModel();
  }

  async syncTags(){

    // console.log(JSON.stringify(this.allScansByTag[0])); return;

    this.httpC.post(this.actualURI, this.allScansByTag[0])
    .pipe(
      finalize(() => {
        this.getScansByDate();
        this.refreshModel();
      })
    )
    .subscribe( res => {
      this.localStorageService.replaceTag(this.storageObj, this.allScansByTag, res);
    },
    (error: HttpErrorResponse) => {

      // TODO: Borro si falla tambien (Ver si queda de esta forma o si se hacec un log de errores)
      // this.removeProdFromNotSync(postData);
      if(error.status !=500){

      }else{
        alert(JSON.stringify("No se pudo procesar la solicitud, verifique la conexion a la red."));
      }
      this.refreshModel();
    });
    this.refreshModel();
    
  }
  getScansByDate(){
    
    this.detailError = [];
    this.detailSuccess = [];
    this.totalScansError = 0;
    this.totalScansSuccess = 0;
    this.filteredObjError = [];
    this.filteredObjSuccess = [];
    // this.filteredObjError = this.localStorageService.filterObjectByProcessedByDate(this.storageObj,false, this.selectedDateAndTag);
    // this.filteredObjSuccess = this.localStorageService.filterObjectByProcessedByDate(this.storageObj, true,this.selectedDateAndTag);
    this.filteredObjError = this.localStorageService.filterObjectByProcessedByDateTime(this.storageObj,false, this.selectedDateAndTag);
    this.filteredObjSuccess = this.localStorageService.filterObjectByProcessedByDateTime(this.storageObj, true,this.selectedDateAndTag);
    this.generateSuccessErrorBadges();
    this.checkSyncStatus();


    this.refreshModel();
    
    // alert(this.selectedDateAndTag);
  }

  checkSyncStatus(){
      // Habilito el checbox para filtrar sucess o errores si tengo escaneos para el filtro seleccionado
      // if(this.totalScansError  + this.totalScansSuccess > 0){
        if(this.totalScansError > 0){
        this.syncDisabled = false;
      }else{
        this.syncDisabled = true;
      }

  }

  // removeProdFromNotSync(prod: any){
  //   for (let i = 0; i < this.allScans.length; i++) {
  //     // alert(JSON.stringify(prod));
  //     // alert(JSON.stringify(this.allScans));
  //     if(this.allScans[i].scannedResult == prod.scannedResult && this.allScans[i].scanDate == prod.selectedDate 
  //                                                                                             && this.allScans[i].selectedCId == prod.inv_camara){
  //       this.allScans.splice(i, 1);
  //     }
  //   }
  //   localStorage.setItem("allScans",JSON.stringify(this.allScans));
  //   this.syncDisabled = true;
  //   // this.generateList();
  //   this.refreshModel();
  // }

  filterScans(checkStatus: any){
    this.filterError = checkStatus.detail.checked;
    this.refreshModel();
  }

  // Metodo para actualizar el "scope"
  refreshModel(){
    this.cdRef.detectChanges();
  }


}
