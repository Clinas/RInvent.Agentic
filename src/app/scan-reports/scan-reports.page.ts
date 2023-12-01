import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { AlertController } from '@ionic/angular';
import { Network } from '@capacitor/network';
import { HttpClient, HttpErrorResponse, HttpHeaders, } from '@angular/common/http';
import { finalize } from 'rxjs';
import { HttpClientService } from '@app/services/htttp-client.service';
import { Uris } from '@app/utils/uris-app';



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
  totalScans: number = 0;
  colorBadgeFilter: string = "";

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private storage: Storage,
    private alertController: AlertController,
    private cdRef:ChangeDetectorRef,
    // private httpC: HttpClient,
    private httpC: HttpClientService,
  ) { }

  ngOnInit() {
    this.totalScans = 0;
    this.colorBadgeFilter = "primary";


    // Traigo las URI para la api
    this.uriGETEscaneos = localStorage.getItem('uriGETEscaneos') || ""; 
    this.uriPOSTInventariosInsertar = localStorage.getItem('uriPOSTInventariosInsertar') || ""; 
  }

  ionViewWillEnter(){
    let allScans: any;
    let allScansObj: any;
    allScans = this.activatedRoute.snapshot.paramMap.get('allScans');
    allScansObj = this.activatedRoute.snapshot.paramMap.get('allScansObj');
    this.allScans = JSON.parse(allScans);
    this.allScansObj = JSON.parse(allScansObj);
    if(this.allScans.length >0 ){
      this.syncDisabled = false;
    }
    this.generateList("danger");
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
            console.log('Acción cancelada');
          }
        },
        {
          text: 'Aceptar',
          handler: () => {
            this.syncAndClear();
          }
        }
      ]
    });
  
    await alert.present();
  }

  // FIN POPUPS
  
  generateList(filter: string = "all"){
    this.totalScans = 0;
    this.colorBadgeFilter = (filter == 'all')?  'primary' : 'danger';
    let listadoScans: any;
// alert("GENERATE LIST");
    // En caso de generar un log
    // var iconView = "<ion-icon slot='end'  name='eye'  (click)='viewErrorDetail()'></ion-icon>"; 
    var iconView = "";
    listadoScans = document.getElementById("listScans");
    listadoScans.innerHTML = "";
  
    this.allScans.forEach((element: any) => {
      let scannedCode = element.scannedResult;
      let color = element.status;
      let artDenom = element.scannedArtDenom;
      let artCodigo = element.scannedArtCodigo;
      let scanDate = element.scanDate;
      let camaraDenom = element.selectedCDenom;
      let camaraId = element.selectedCId;
      let proNumber = element.scannedProNumber;
      let proItem = element.scannedProItem;
      let scannedProKilos = element.scannedProKilos;

      if(scannedCode){
        if(filter == "all"){
          if(color == "danger"){
            listadoScans.innerHTML += "<ion-item color='"+color+"' class='fontListadoHistorial'>"+scannedCode+"-"+artDenom+"-"+scanDate+"-"+camaraDenom+iconView+"</ion-item>";
          }else{
          listadoScans.innerHTML += "<ion-item color='"+color+"' class='fontListadoHistorial'>"+scannedCode+"-"+artDenom+"-"+scanDate+"-"+camaraDenom+"</ion-item>";
          }
          this.totalScans ++;
        }else{

          // Filtro listado
          if(color == filter){
            listadoScans.innerHTML += "<ion-item color='"+color+"' class='fontListadoHistorial'>"+scannedCode+"-"+artDenom+"-"+scanDate+"-"+camaraDenom+iconView+"</ion-item>";
           this.totalScans ++;
          }
        }
      }
    });
    this.refreshModel();
  }

  viewErrorDetail(){
    //this.presentAlertTest();
  }

  goToHome() {
    this.router.navigate(['/home']);
  }

  confirmSyncAndClear(){
    this.presentAlertConfirmSync();
  }

  async syncAndClear(){
    // const status = await Network.getStatus();
    const status = { 'connected' :true};
      if (status.connected){

        // Limpio los ya sincronizados
        this.clearSuccess();

        // Inicio sync usando foreach de los datos de escaneo que son DANGER
        this.prepareArrayToSync();
        this.arrayToSync.forEach((element: any) => this.getCodeData(element));
        
      } else {
        this.presentGenericAlert("No se puede sincronizar sin una conexión válida a internet.");
      }
    
  }

  prepareArrayToSync(){
    this.arrayToSync = [];
    const scans =JSON.parse(localStorage.getItem("allScans") || '[]');
    for (let i = 0; i < scans.length; i++) {

      // Si definitivamente dejamos que se borre todo, esta validacion no deberia ir, ya que antes de esto llamo para limpiar los "success"
      if(scans[i].status == "danger"){
        const data = {
         'prod_number':scans[i].scannedResult,
          'selectedDate': scans[i].scanDate,
          'selectedCamara': parseInt(scans[i].selectedCId)
        };
        this.arrayToSync.push(data);
      }
    }
    this.refreshModel();
  }

clearSuccess(){
  // for (let i = 0; i < this.allScans.length; i++) {
  //   if(this.allScans[i].status == "success"){
  //     this.allScans.splice(i, 1); 
  //   }
  // }
  this.allScans = this.allScans.filter(function(item: any) {
    return item.status !== 'success'
  })
  localStorage.setItem("allScans",JSON.stringify(this.allScans));
  this.generateList();
  this.refreshModel();
}

// METODOS PARA SINCRONIZAR
  getCodeData(prod: any){

    // Guardo el producto por si falla el GET poder borrarlo del listado si es un error diferente de 500
    let getData = {
      "selectedDate": prod.selectedDate,
      "scannedResult": prod.prod_number, 
      "inv_camara": prod.selectedCamara,
    };
    
    const code = prod.prod_number;
    // var baseGetURL =localStorage.getItem('urlAPI')+this.uriGETEscaneos + code;
    // this.httpC.get<any>(baseGetURL)
    this.httpC.get(Uris.URI_ESCANEOS, code)
    .subscribe( res => {
      const data: any ={
        'data' : res[0],
        'selectedDate': prod.selectedDate,
        'selectedCamara': prod.selectedCamara,
        'scannedResult': code
      };
      this.sendCodeData(data);
    },
    (error: HttpErrorResponse) => {
      // if(error.status != 500){
      //   const splitDate =  prod.selectedDate.split("/");
      //   const formattedDate = splitDate[2]+"-"+splitDate[1]+"-"+splitDate[0]+"T00:00:00Z";
      //   let data = {
      //     "inv_fecha": formattedDate,
      //     "pro_numero": prod.pro_numero, 
      //     "pro_item": prod.pro_item ,
      //     "inv_camara": prod.selectedCamara,
      //     'scannedResult': prod.scannedResult,
      //     'selectedDate': prod.selectedDate
      //   };
      //  this.removeProdFromNotSync(data);

      // }else{
      //   this.presentGenericAlert("Conexión inválida.");
      // }
       if(error.status && error.status != 500){
        this.removeProdFromNotSync(getData);
       }else{
        this.presentGenericAlert("No se pudo procesar la solicitud, verifique la conexion a la red.");
       }
    });
  }

  sendCodeData(prod: any){

    // Valido si tengo internet mientras corro el proceso, sino, no sincronizo // NO FUNCIONA
    // const status = await Network.getStatus();
    // if (status.connected){
    //   return;
    // }


    // TODO: la fecha ya deberia guardarse con el formato de la BD, con guiones (año-mes-dia) y el agregando de la hora
    const splitDate =  prod.selectedDate.split("/");
    const formattedDate = splitDate[2]+"-"+splitDate[1]+"-"+splitDate[0]+"T00:00:00Z";
    let postData = {
      "inv_fecha": formattedDate,
      "pro_numero": prod.data.pro_numero, 
      "pro_item": prod.data.pro_item ,
      "inv_camara": prod.selectedCamara,
      'scannedResult': prod.scannedResult,
      'selectedDate': prod.selectedDate
    };

    // let baseGetURL =localStorage.getItem('urlAPI')+ this.uriPOSTInventariosInsertar;
    // this.httpC.post<any>(baseGetURL, postData)
    this.httpC.post(Uris.URI_INVENTARIO_INSERTAR, postData)
    .pipe(
      finalize(() => {

        // Código a ejecutar después de que se complete la solicitud HTTP
        if(this.allScans.length == 0){
          this.syncDisabled = true; 
          localStorage.removeItem('allScans');
        } 
         this.generateList();
         this.refreshModel();
      })
    )
    .subscribe( res => {
      
      // Borro el sincronizado
      this.removeProdFromNotSync(postData);
    },
    (error: HttpErrorResponse) => {

      // TODO: Borro si falla tambien (Ver si queda de esta forma o si se hacec un log de errores)
      // this.removeProdFromNotSync(postData);
      if(error.status !=500){
        this.removeProdFromNotSync(postData);
      }else{
        alert(JSON.stringify("No se pudo procesar la solicitud, verifique la conexion a la red."));
      }
      this.refreshModel();
    });
    this.refreshModel();
  }

  removeProdFromNotSync(prod: any){
    for (let i = 0; i < this.allScans.length; i++) {
      // alert(JSON.stringify(prod));
      // alert(JSON.stringify(this.allScans));
      if(this.allScans[i].scannedResult == prod.scannedResult && this.allScans[i].scanDate == prod.selectedDate 
                                                                                              && this.allScans[i].selectedCId == prod.inv_camara){
        this.allScans.splice(i, 1);
      }
    }
    localStorage.setItem("allScans",JSON.stringify(this.allScans));
    this.syncDisabled = true;
    this.generateList();
    this.refreshModel();
  }

  filterScans(checkStatus: any){
    if(checkStatus.detail.checked == false){
      this.generateList();
    }else{
      this.generateList("danger");
    }
    this.refreshModel();
  }

  // Metodo para actualizar el "scope"
  refreshModel(){
    this.cdRef.detectChanges();
  }


}
