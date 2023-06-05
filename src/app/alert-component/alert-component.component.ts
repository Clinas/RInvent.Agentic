import { Component } from '@angular/core';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-alert-component',
  template: ` `
})
export class AlertComponent {
  constructor(private alertController: AlertController) { }

  async showAlert() {
    const alert = await this.alertController.create({
      header: 'Alerta',
      message: 'Este es un mensaje de alerta',
      buttons: ['OK']
    });

    await alert.present();
  }
}
