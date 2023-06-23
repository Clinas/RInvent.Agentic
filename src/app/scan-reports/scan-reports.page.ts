import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { AlertController } from '@ionic/angular';
import { Network } from '@capacitor/network';
import { HttpClient, HttpErrorResponse, HttpHeaders, } from '@angular/common/http';
import { finalize } from 'rxjs';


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

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private storage: Storage,
    private alertController: AlertController,
    private cdRef:ChangeDetectorRef,
    private httpC: HttpClient,
  ) { }

  ngOnInit() {
    let allScans: any;
    let allScansObj: any;
    allScans = this.activatedRoute.snapshot.paramMap.get('allScans');
    allScansObj = this.activatedRoute.snapshot.paramMap.get('allScansObj');
    this.allScans = JSON.parse(allScans);
    this.allScansObj = JSON.parse(allScansObj);

    // Traigo las URI para la api
    this.uriGETEscaneos = localStorage.getItem('uriGETEscaneos') || ""; 
    this.uriPOSTInventariosInsertar = localStorage.getItem('uriPOSTInventariosInsertar') || ""; 
  }

  ionViewWillEnter(){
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
      message: 'Se sincronizarán los escaneos pendientes, continuar?.',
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
  

  /*async presentAlertConfirmSync() {
    const alert = await this.alertController.create({
      message: 'Se sincronizarán los escaneos pendientes, continuar?.',
      cssClass​:'alertDanger',
      backdropDismiss: true,
      buttons: ['Ok', 'Cancelar'],
    });
    await alert.present();
  }*/

  generateList(filter: string = "all"){
    let listadoScans: any;
    var iconView = "<ion-icon slot='end'  name='eye'  (click)='viewErrorDetail()'></ion-icon>";
    listadoScans = document.getElementById("listScans");
    listadoScans.innerHTML = "";
  
    this.allScans.forEach((element: any) => {
      let code = element.split("#");
      // this.scansList.push(this.scannedResult+"#"+status+"#"+this.scannedArtDenom+"#"+this.scannedArtCodigo+"#"+this.scanDate+"#"+this.selectedCDenom+"#"+this.selectedCId+"#"+this.scannedProNumber+"#"+this.scannedProItem);
    let scannedCode = code[0];
    let color = code[1];
    let artDenom = code[2];
    let artCodigo = code[3];
    let scanDate = code[4];
    let camaraDenom = code[5];
    let camaraId = code[6];
    let proNumber = code[7];
    let proItem = code[8];

    if(filter == "all"){
        if(color == "danger"){
          listadoScans.innerHTML += "<ion-item color='"+color+"' class='fontListadoHistorial'>"+scannedCode+"-"+artDenom+"-"+scanDate+"-"+camaraDenom+iconView+"</ion-item>";
        }else{
        listadoScans.innerHTML += "<ion-item color='"+color+"' class='fontListadoHistorial'>"+scannedCode+"-"+artDenom+"-"+scanDate+"-"+camaraDenom+"</ion-item>";
        }
      }else{

        // Filtro listado
        if(color == filter){
          listadoScans.innerHTML += "<ion-item color='"+color+"' class='fontListadoHistorial'>"+scannedCode+"-"+artDenom+"-"+scanDate+"-"+camaraDenom+iconView+"</ion-item>";
          //let testButton = '<ion-button (click)="viewErrorDetail()" expand="block" class="ion-margin" color="'+color+'> <ion-icon slot="start" name="sync-circle"> </ion-icon>Sincronizar y Limpiar</ion-button>';
          //listadoScans.innerHTML += testButton;
        }
      }
    });
  }

  viewErrorDetail(){
    alert("DETAIL");
    //this.presentAlertTest();
  }

  goToHome() {
    this.router.navigate(['/home']);
  }

  confirmSyncAndClear(){
    this.presentAlertConfirmSync();
  }

  async syncAndClear(){
    const status = await Network.getStatus();

    // TEST - ESTO VA ADENTRO DEL IF
    // this.prepareArrayToSync();
    // // alert(this.arrayToSync);
    // this.getCodeData(this.arrayToSync[0]);
    // FIN TEST

      if (status.connected){

        // Inicio sync usando foreach de los datos de escaneo que son DANGER
        this.prepareArrayToSync();
        this.arrayToSync.forEach((element: any) => this.getCodeData(element));

        // Clear local storage and list
        // this.syncDisabled = true;
        // localStorage.removeItem('allScans');
        // this.allScans = [];
        // this.generateList();

      } else {
        this.presentGenericAlert("No se puede sincronizar sin una conexión válida a internet.");
      }
    
  }

  prepareArrayToSync(){
    this.arrayToSync = [];
    alert(this.allScansObj);
    // TODO: seriia bueno que los datos se puedan manipular desde un JSON, sacando el "#"
    // QUE PASA CON EL sessionScansObj? Lo puedo usar para trabajar con el objeto?
    const scans =JSON.parse(localStorage.getItem("allScans") || '[]');
    for (let i = 0; i < scans.length; i++) {
      const item = scans[i].split("#");
      if(item[1] == "danger"){
        const data = {
         'prod_number': item[0],
          'selectedDate': item[4],
          'selectedCamara': parseInt(item[6])
        };
        this.arrayToSync.push(data);
      }
    }
  }

// METODOS PARA SINCRONIZAR
  getCodeData(prod: any){
    const code = prod.prod_number;
    var baseGetURL =localStorage.getItem('urlAPI')+this.uriGETEscaneos + code;
    alert(baseGetURL);
    this.httpC.get<any>(baseGetURL)
    .subscribe( res => {
      const data: any ={
        'data' : res[0],
        'selectedDate': prod.selectedDate,
        'selectedCamara': prod.selectedCamara,
      };
      this.sendCodeData(data);
    },
    (error: HttpErrorResponse) => {
      // Capturo error 
    });
  }

  sendCodeData(prod: any){

    // TODO: la fecha ya deberia guardarse con el formato de la BD, con guiones (año-mes-dia) y el agregando de la hora
    prod.selectedDate = prod.selectedDate.split("/");
    const formattedDate = prod.selectedDate[2]+"-"+prod.selectedDate[1]+"-"+prod.selectedDate[0]+"T00:00:00Z";
    let postData = {
      "inv_fecha": formattedDate,
      "pro_numero": prod.data.pro_numero, 
      "pro_item": prod.data.pro_item ,
      "inv_camara": prod.selectedCamara
    };
    alert(JSON.stringify(postData));
    let baseGetURL =localStorage.getItem('urlAPI')+ this.uriPOSTInventariosInsertar;
    this.httpC.post<any>(baseGetURL, postData)
    .pipe(
      finalize(() => {
        // Código a ejecutar después de que se complete la solicitud HTTP
        
      })
    )
    .subscribe( res => {
      // ACA TENGO QUE SACAR EL CODIGO DEL LISTADO DE SCANS
    },
    (error: HttpErrorResponse) => {
      // this.presentGenericAlert(error.error.mensaje);
      // ACA LOS ERRORES DEBERIAN GUARDARSE PARA OSTRARLOS EN EL REPORTE DE LA SINCRONIZACION

      this.refreshModel();
    });
    
    // Foco sobre el input para pode volver a escanear con el lector
    this.refreshModel();
  }

  filterScans(checkStatus: any){
    if(checkStatus.detail.checked == false){
      this.generateList();
    }else{
      this.generateList("danger");
    }
    this.cdRef.detectChanges();
  }

  // Metodo para actualizar el "scope"
  refreshModel(){
    this.cdRef.detectChanges();
  }


}
