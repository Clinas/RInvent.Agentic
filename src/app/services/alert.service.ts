import { Injectable } from '@angular/core';
import { AlertController } from '@ionic/angular';

@Injectable({
  providedIn: 'root',
})

export class AlertService {
  constructor(
    private alertController: AlertController,
  ) { }

  async presentGenericAlertDanger(msg: string='') {
    const alert = await this.alertController.create({
      message: msg,
      cssClass​:'alertDanger',
      backdropDismiss: false,
      buttons: [{
        text: 'OK'
      }],
    });
    await alert.present();
  }

  async presentGenericAlertSuccess(msg: string='') {
    const alert = await this.alertController.create({
      message: msg,
      cssClass​:'alertSuccess',
      backdropDismiss: false,
      buttons: ['OK'],
    });
    await alert.present();
  }

  async presentGenericAlert(msg: string="", type: string = "danger", dismiss: boolean = false, buttons: any = ['OK']) {
    const alert = await this.alertController.create({
      message: msg,
      cssClass​:type=="danger"?'alertDanger':'alertSuccess',
      backdropDismiss: dismiss,
      buttons: buttons,
    });
    await alert.present();
  }
  
}
