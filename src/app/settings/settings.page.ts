import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { AlertController } from '@ionic/angular';
import { Platform } from '@ionic/angular';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
})
export class SettingsPage implements OnInit {

  urlAPI: string = "";
  useHTTPS: boolean = false
  useWifi: boolean = true; // Por defecto por ahora
  useMobile: boolean = true; // Por defecto por ahora
  lectorMode: boolean = true; // Por defecto por ahora
  colectoraMode: boolean = false;
  buttonAlertSave: any;
  backButton: any;
  scannerDelay: number = 2;

  constructor(
    private router: Router,
    private storage: Storage,
    private alertController: AlertController,
    private platform: Platform
    ) {
  }

  ngOnInit() {
    this.getSettings();
  }
  
  // POPUPS para alertas
  async presentAlertSaveSettingsOk() {
    const alert = await this.alertController.create({
      message: 'Ajustes guardados correctamente',
      cssClass​:'alertSuccess',
      backdropDismiss: false,
      // buttons: [{
      //   text: 'OK'
      // }],
    });
    await alert.present();

    setTimeout(() => {
      alert.dismiss();
      this.goToHome();
    }, 2000);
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

  goToHome() {
    this.router.navigate(['/home']);
  }

  

  async getSettings(){
    console.log("GET SETTINGS");
    try {

      // USO  "PLATFORM"
      this.urlAPI =  localStorage.getItem('urlAPI') || ""; 

     // USO "STORAGE"
      this.storage.create();
      this.useHTTPS = await this.storage.get('useHTTPS');  
      this.useWifi = await this.storage.get('useWifi');  
      this.useMobile = await this.storage.get('useMobile');
      this.lectorMode = await this.storage.get('lectorMode');
      this.colectoraMode = await this.storage.get('colectoraMode');
      this.scannerDelay = await this.storage.get('scannerDelay') > 0? await this.storage.get('scannerDelay') : this.scannerDelay * 1000;
    } catch (error) {
      console.log(error);
    }
  }

  async saveSettings(){
    console.log("SAVING SETTINGS");
    try {

      // USO  "PLATFORM"
      localStorage.setItem('urlAPI',this.urlAPI.trim()); 

       // USO "STORAGE"
      this.storage.create();
      this.storage.set('useHTTPS',this.useHTTPS);
      this.storage.set('useWifi',this.useWifi);
      this.storage.set('useMobile',this.useMobile);
      this.storage.set('lectorMode',this.lectorMode);
      this.storage.set('colectoraMode',this.colectoraMode);
      this.storage.set('scannerDelay',this.scannerDelay);
      this.presentAlertSaveSettingsOk();

      this.checkSettings();
    } catch (error) {
      console.log(error);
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
