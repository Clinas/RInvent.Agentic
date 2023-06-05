import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { AlertController } from '@ionic/angular';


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

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private storage: Storage,
    private alertController: AlertController,
    private cdRef:ChangeDetectorRef
  ) { }

  ngOnInit() {
    let allScans: any;
    let allScansObj: any;
    allScans = this.activatedRoute.snapshot.paramMap.get('allScans');
    allScansObj = this.activatedRoute.snapshot.paramMap.get('allScansObj');
    this.allScans = JSON.parse(allScans);
    this.allScansObj = JSON.parse(allScansObj);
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

  syncAndClear(){
    // alert(JSON.stringify( this.allScans));
    // alert(JSON.stringify( this.allScansObj)); // FALTA LOGICA PAR LLEVAR TODO A UN OBJETO
    alert("NO IMPLEMENTADO EN DEMO");
    // Comentado para la DEMO
    //this.syncDisabled = true;
   // localStorage.removeItem('allScans');
    //this.allScans = [];
    //this.generateList();
  }

  filterScans(checkStatus: any){
    console.log("Change swich", checkStatus.detail.checked);
    if(checkStatus.detail.checked == false){
      this.generateList();
    }else{
      this.generateList("danger");
    }
    this.cdRef.detectChanges();
  }

}
