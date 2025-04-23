import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { AlertController } from '@ionic/angular';
import { OperatorService } from '@app/services/operator.services';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
})
export class SettingsPage implements OnInit {

  urlAPI: string = "";
  useWifi: boolean = true;
  useMobile: boolean = true;
  lectorMode: boolean = true;
  loginWithUsrPass: boolean = false;
  showUltimoColectado: boolean = false;
  offlineMode: boolean = false;
  debugMode: boolean = false;
  colectoraMode: boolean = false;
  buttonAlertSave: any;
  backButton: any;
  scannerDelay: number = 2;
  operator: any;

  constructor(
    private router: Router,
    private storage: Storage,
    private alertController: AlertController,
    private operatorService: OperatorService,
    ) {
  }

  ngOnInit() {
    // this.operator = JSON.parse(localStorage.getItem('operator') || "");
    this.operator = this.operatorService.getOperator();
  }

  ionViewDidEnter(){
    this.getSettings();
  }

  // POPUPS para alertas
  async presentAlertSaveSettingsOk() {
    const alert = await this.alertController.create({
      message: 'Ajustes guardados correctamente',
      cssClass​:'alertSuccess',
      backdropDismiss: false,
    });
    await alert.present();

    setTimeout(() => {
      alert.dismiss();
      if(this.operator.token === false){
        this.goToLogin();
      }else{
        this.goToLanding();
      }
    }, 1000);
  }

  async presentAlertSaveSettingsFail() {
    const alert = await this.alertController.create({
      header: 'Atención',
      message: 'Error al guardar los ajustes',
      cssClass​:'alertDanger',
      backdropDismiss: false,
      buttons: ['OK'],
    });
    await alert.present();
  }

  async presentAlertNoConnectionMethod() {
    const alert = await this.alertController.create({
      header: 'Atención',
      message: 'No se ha seleccionado un metodo de conexión a la red, la aplicación funcionará pero los datos no serán sincronizados con el servidor hasta que un método sea seleccionado.',
      cssClass​:'alertDanger',
      backdropDismiss: false,
      buttons: ['OK'],
    });
    await alert.present();
  }

  async presentAlertNoApiUrl() {
    const alert = await this.alertController.create({
      header: 'Atención',
      message: 'No se ha definido una URL válida para el acceso a datos, la aplicacion puede dejar de funcionar.',
      cssClass​:'alertDanger',
      backdropDismiss: false,
      buttons: ['OK'],
    });
    await alert.present();
  }
// FIN POPUPS

  goToLanding() {
    this.router.navigate(['/landing']);
  }

  goToLogin(){
    this.router.navigate(['/login']);
  }



  async getSettings(){
    try {

      // USO  "PLATFORM"
      this.urlAPI =  localStorage.getItem('urlAPI') || "";

     // USO "STORAGE"
      this.storage.create();
      // this.useWifi = await this.storage.get('useWifi');
      // this.useMobile = await this.storage.get('useMobile');
      this.lectorMode = await this.storage.get('lectorMode');
      this.loginWithUsrPass =  await this.storage.get('loginWithUsrPass');
      this.showUltimoColectado =  await this.storage.get('showUltimoColectado');
      this.offlineMode = await this.storage.get('offlineMode');
      this.debugMode = await this.storage.get('debugMode');

      this.colectoraMode = await this.storage.get('colectoraMode');
      this.scannerDelay = await this.storage.get('scannerDelay') > 0? await this.storage.get('scannerDelay') : this.scannerDelay * 1000;
    } catch (error) {
      // console.log(error);
    }
  }

  async saveSettings(){
    try {

      // USO  "PLATFORM"
      localStorage.setItem('urlAPI',this.urlAPI.trim());

       // USO "STORAGE"
      this.storage.create();
      this.storage.set('useWifi',this.useWifi);
      this.storage.set('useMobile',this.useMobile);
      this.storage.set('lectorMode',this.lectorMode);
      this.storage.set('loginWithUsrPass', this.loginWithUsrPass);
      this.storage.set('showUltimoColectado', this.showUltimoColectado);
      this.storage.set('offlineMode',this.offlineMode);
      this.storage.set('debugMode',this.debugMode);
      this.storage.set('colectoraMode',this.colectoraMode);
      this.storage.set('scannerDelay',this.scannerDelay);
      this.presentAlertSaveSettingsOk();

      this.checkSettings();
    } catch (error) {
      // console.log(error);
      this.presentAlertSaveSettingsFail();

    }

  }

  checkSettings(){
    if(this.useMobile === false && this.useWifi === false){
      this.presentAlertNoConnectionMethod();
    }

    if(!this.urlAPI){
      this.presentAlertNoApiUrl();
    }
  }

}
