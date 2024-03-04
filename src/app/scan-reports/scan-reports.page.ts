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
    this.actualProcess = localStorage.getItem('actualProcess') || ""; 


    // alert(localStorage.getItem("allScans"));
  }

  ionViewWillEnter(){
    this.storageObj = this.activatedRoute.snapshot.paramMap.get('storageObj') || "";
    // this.datesAndTags = this.localStorageService.getObjectTagAndDates(this.storageObj);
    this.datesAndTags = this.localStorageService.getObjectTagAndDateTime(this.storageObj);

  }

  async ionViewDidEnter(){
    this.offlineMode = await this.storage.get("offlineMode");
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
          let fecha = element.detalle.inv_fecha.split("T")
          element.detalle.inv_fecha = fecha[0];
          element.detalle.resultado = element.resultado;
          this.detailError.push(element.detalle);
        });
      this.totalScansError +=  obj.total;
    });

    // Cuento los success
    this.filteredObjSuccess.forEach((obj: { total: number; detalles: any }) => {
        obj.detalles.forEach((element: any) => {
        let fecha = element.detalle.inv_fecha.split("T")
          element.detalle.inv_fecha = fecha[0];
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
            }
          }
        }
      ]
    });
  
    await alert.present();
  }

  // FIN POPUPS
  
//   generateList(filter: string = "all"){
//     this.totalScans = 0;
//     this.colorBadgeFilter = (filter == 'all')?  'primary' : 'danger';
//     let listadoScans: any;
// // alert("GENERATE LIST");
//     // En caso de generar un log
//     // var iconView = "<ion-icon slot='end'  name='eye'  (click)='viewErrorDetail()'></ion-icon>"; 
//     var iconView = "";
//     listadoScans = document.getElementById("listScans");
//     listadoScans.innerHTML = "";
  
//     this.allScans.forEach((element: any) => {
//       let scannedCode = element.scannedResult;
//       let color = element.status;
//       let artDenom = element.scannedArtDenom;
//       let artCodigo = element.scannedArtCodigo;
//       let scanDate = element.scanDate;
//       let camaraDenom = element.selectedCDenom;
//       let camaraId = element.selectedCId;
//       let proNumber = element.scannedProNumber;
//       let proItem = element.scannedProItem;
//       let scannedProKilos = element.scannedProKilos;

//       if(scannedCode){
//         if(filter == "all"){
//           if(color == "danger"){
//             listadoScans.innerHTML += "<ion-item color='"+color+"' class='fontListadoHistorial'>"+scannedCode+"-"+artDenom+"-"+scanDate+"-"+camaraDenom+iconView+"</ion-item>";
//           }else{
//           listadoScans.innerHTML += "<ion-item color='"+color+"' class='fontListadoHistorial'>"+scannedCode+"-"+artDenom+"-"+scanDate+"-"+camaraDenom+"</ion-item>";
//           }
//           this.totalScans ++;
//         }else{

//           // Filtro listado
//           if(color == filter){
//             listadoScans.innerHTML += "<ion-item color='"+color+"' class='fontListadoHistorial'>"+scannedCode+"-"+artDenom+"-"+scanDate+"-"+camaraDenom+iconView+"</ion-item>";
//            this.totalScans ++;
//           }
//         }
//       }
//     });
//     this.refreshModel();
//   }

  viewErrorDetail(){
    //this.presentAlertTest();
  }

  goToOrigin() {
    switch (this.storageObj) {
      case 'inventarioObj':
        this.router.navigate(['/inventario/']);
        break;
      default:
        break;
    }
  }

  confirmSyncTags(){
    this.presentAlertConfirmSync();
  }

  async syncTags(){

    // console.log(this.allScansByTag[0]); 

    this.httpC.post(this.actualURI, this.allScansByTag[0])
    .pipe(
      finalize(() => {
        this.getScansByDate();
        this.refreshModel();
      })
    )
    .subscribe( res => {
      // console.log(res);
      //TODO: modificar a lo que manda Yaco nuevo, en realidad esto puede ir al metodo
      // console.log(JSON.stringify(res.obj));
      // this.allScansByTag[0].detalles = [];
      // this.allScansByTag[0].detalles = (res.obj[0].detalles);
      // this.allScansByTag[0].procesado = res.obj[0].procesado;
      // console.log(JSON.stringify(this.allScansByTag)); 

      // TODO: reemplazar el OBJ con este tag modificado, mejorar esto para 
      // que solucione los reemplazos en allScansByTag el metodo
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

//   prepareArrayToSync(){
//     this.arrayToSync = [];
//     const scans =JSON.parse(localStorage.getItem("allScans") || '[]');
//     for (let i = 0; i < scans.length; i++) {

//       // Si definitivamente dejamos que se borre todo, esta validacion no deberia ir, ya que antes de esto llamo para limpiar los "success"
//       if(scans[i].status == "danger"){
//         const data = {
//          'prod_number':scans[i].scannedResult,
//           'selectedDate': scans[i].scanDate,
//           'selectedCamara': parseInt(scans[i].selectedCId)
//         };
//         this.arrayToSync.push(data);
//       }
//     }
//     this.refreshModel();
//   }

// clearSuccess(){
//   this.allScans = this.allScans.filter(function(item: any) {
//     return item.status !== 'success'
//   })
//   localStorage.setItem("allScans",JSON.stringify(this.allScans));
//   // this.generateList();
//   this.refreshModel();
// }

// METODOS PARA SINCRONIZAR
  // getCodeData(prod: any){

  //   // Guardo el producto por si falla el GET poder borrarlo del listado si es un error diferente de 500
  //   let getData = {
  //     "selectedDate": prod.selectedDate,
  //     "scannedResult": prod.prod_number, 
  //     "inv_camara": prod.selectedCamara,
  //   };
    
  //   const code = prod.prod_number;
  //   this.httpC.get(Uris.URI_ESCANEOS, code)
  //   .subscribe( res => {
  //     const data: any ={
  //       'data' : res[0],
  //       'selectedDate': prod.selectedDate,
  //       'selectedCamara': prod.selectedCamara,
  //       'scannedResult': code
  //     };
  //     this.sendCodeData(data);
  //   },
  //   (error: HttpErrorResponse) => {
  //      if(error.status && error.status != 500){
  //       this.removeProdFromNotSync(getData);
  //      }else{
  //       this.presentGenericAlert("No se pudo procesar la solicitud, verifique la conexion a la red.");
  //      }
  //   });
  // }

  // sendCodeData(prod: any){

  //   // TODO: la fecha ya deberia guardarse con el formato de la BD, con guiones (año-mes-dia) y el agregando de la hora
  //   const splitDate =  prod.selectedDate.split("/");
  //   const formattedDate = splitDate[2]+"-"+splitDate[1]+"-"+splitDate[0]+"T00:00:00Z";
  //   let postData = {
  //     "inv_fecha": formattedDate,
  //     "pro_numero": prod.data.pro_numero, 
  //     "pro_item": prod.data.pro_item ,
  //     "inv_camara": prod.selectedCamara,
  //     'scannedResult': prod.scannedResult,
  //     'selectedDate': prod.selectedDate
  //   };

  //   this.httpC.post(Uris.URI_INVENTARIO_INSERTAR, postData)
  //   .pipe(
  //     finalize(() => {

  //       // Código a ejecutar después de que se complete la solicitud HTTP
  //       if(this.allScans.length == 0){
  //         this.syncDisabled = true; 
  //         localStorage.removeItem('allScans');
  //       } 
  //       //  this.generateList();
  //        this.refreshModel();
  //     })
  //   )
  //   .subscribe( res => {
      
  //     // Borro el sincronizado
  //     this.removeProdFromNotSync(postData);
  //   },
  //   (error: HttpErrorResponse) => {

  //     // TODO: Borro si falla tambien (Ver si queda de esta forma o si se hacec un log de errores)
  //     // this.removeProdFromNotSync(postData);
  //     if(error.status !=500){
  //       this.removeProdFromNotSync(postData);
  //     }else{
  //       alert(JSON.stringify("No se pudo procesar la solicitud, verifique la conexion a la red."));
  //     }
  //     this.refreshModel();
  //   });
  //   this.refreshModel();
  // }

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
