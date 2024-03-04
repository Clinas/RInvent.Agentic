import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuController } from '@ionic/angular';
import { Versiones } from '@app/utils/versiones';
import { UtilesService } from '@app/services/utiles.service';


declare var navigator: any;


@Component({
  selector: 'app-landing',
  templateUrl: './landing.page.html',
  styleUrls: ['./landing.page.scss'],
})
export class LandingPage implements OnInit {
  versionLarga: string = "";

    constructor
    (private router: Router, 
      private menuCtrl: MenuController,
      private utilesService: UtilesService,
      ) 
    { }

  ngOnInit() {
  }

  async ionViewDidEnter() {
    setTimeout(()=>{
      this.menuCtrl.enable(true, 'start'); 
    }, 250)
    this.versionLarga = Versiones.VERSION_LARGA;
    if(localStorage.getItem('urlAPI') == ""){
      this.goToSettings();
    }

  }

  goToHome() {
    this.router.navigate(['/home']);
  }

  goToInventario() {
    localStorage.setItem('actualProcess', 'inventario'); 
    localStorage.setItem('actualProcessTag',this.utilesService.getTimeStamp().toString());
    localStorage.setItem('actualProcessDateTime',this.utilesService.getFormattedDate("dd/MM/yyyyTHH:mm")); 
    this.router.navigate(['/inventario']);
  }

  goToAsignacionMarca() {
    localStorage.setItem('actualProcess', 'asignacion-marca'); 
    localStorage.setItem('actualProcessTag',this.utilesService.getTimeStamp().toString());
    localStorage.setItem('actualProcessDateTime',this.utilesService.getFormattedDate("dd/MM/yyyyTHH:mm")); 
    this.router.navigate(['/asignacion-marca']);
  }

    // Metodo para ir a la pantalla de settings usando el router
    goToSettings() {
      this.menuCtrl.close();
      this.router.navigate(['/settings']);
    }

      // Metodo para minimizar la app, android no permite cerrar applicaciones a la fuerza
  closeApp() {
    navigator.app.exitApp();
  }

}
