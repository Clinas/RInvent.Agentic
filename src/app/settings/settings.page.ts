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

  urlAPI: any;
  useWifi: boolean = false;
  useMobile: boolean = false;
  lectorMode: boolean = false;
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
      buttons: [{
        text: 'OK'
      }],
    });
    await alert.present();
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
      this.urlAPI =  localStorage.getItem('urlAPI'); 
      //this.useWifi =  localStorage.getItem('useWifi'); 
      //this.useMobile =  localStorage.getItem('useMobile'); 

     // USO "STORAGE"
      this.storage.create();
      //this.urlAPI = JSON.parse(await this.storage.get('urlApi')); // No guarda bien el texto?
      this.useWifi = await this.storage.get('useWifi');  
      this.useMobile = await this.storage.get('useMobile');
      this.lectorMode = await this.storage.get('lectorMode');
      this.colectoraMode = await this.storage.get('colectoraMode');
      this.scannerDelay = await this.storage.get('scannerDelay') > 0? await this.storage.get('scannerDelay') : this.scannerDelay * 1000;

      console.log("URL: ", this.urlAPI);
      console.log("WIFI: ", this.useWifi);
      console.log("MOBILE: ", this.useMobile);
      console.log("LECTOR: ", this.lectorMode);
      console.log("COLECTORA: ", this.colectoraMode);
      //this.checkSettings();

    } catch (error) {
      console.log(error);
    }
  }

  async saveSettings(){
    console.log("SAVING SETTINGS");
    try {

      // USO  "PLATFORM"
      localStorage.setItem('urlAPI',this.urlAPI.trim()); 
      //localStorage.setItem('useWifi',this.useWifi); 
      //localStorage.setItem('useMobile',this.useMobile); 


       // USO "STORAGE"
      this.storage.create();
      //this.storage.set('urlAPI', JSON.stringify(this.urlAPI));
      this.storage.set('useWifi',this.useWifi);
      this.storage.set('useMobile',this.useMobile);
      this.storage.set('lectorMode',this.lectorMode);
      this.storage.set('colectoraMode',this.colectoraMode);
      this.storage.set('scannerDelay',this.scannerDelay);

      console.log("URL: ", this.urlAPI);
      console.log("WIFI: ", this.useWifi);
      console.log("MOBILE: ", this.useMobile);
      console.log("LECTOR: ", this.lectorMode);
      console.log("COLECTORA: ", this.colectoraMode);
      this.presentAlertSaveSettingsOk();

      this.checkSettings();
      //this.backButton = document.getElementById('backButton');
      //this.backButton.click();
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
