import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuController } from '@ionic/angular';
import { Versiones } from '@app/utils/versiones';
import { UtilesService } from '@app/services/utiles.service';
import { Storage } from '@ionic/storage-angular';
import { CamarasService } from '@app/services/camaras.service';


declare var navigator: any;

@Component({
  selector: 'app-landing',
  templateUrl: './landing.page.html',
  styleUrls: ['./landing.page.scss'],
})
export class LandingPage implements OnInit {
  versionLarga: string = "";
  operator: any;
  offlineMode: boolean = false;
  selectedFrigorifico: string = "";

  public showConsultas = false;

    constructor
    (private router: Router,
      private menuCtrl: MenuController,
      private utilesService: UtilesService,
      private storage: Storage,
      private camarasService: CamarasService,
      )
    { }

  async ngOnInit() {
    this.operator = JSON.parse(localStorage.getItem('operator') || "");
    if(this.operator.token === false) {
      this.goToLogin();
    }

    // Inicializo el storage
    await this.storage.create();
  }

  async ionViewDidEnter() {

    // Traigo camaras de la api (para inisicalizar la primera vez)
    let listadoCamaras = await this.camarasService.getCamaras();

    this.offlineMode = await this.storage.get("offlineMode");
    this.selectedFrigorifico = await this.storage.get("selectedFrigorificoDenom");

    // Elimino la fecha en busqueda de colectados para que no recuerde cuando salgo del componente y
    // si recuerde mientras estoy dentro de la busqeuda o del detalle y navego entre listado y detalle
    localStorage.removeItem("formattedDateFromBusquedaColectados");

    setTimeout(()=>{
      this.menuCtrl.enable(true, 'start');
    }, 250)
    this.versionLarga = Versiones.VERSION_LARGA;
    if(localStorage.getItem('urlAPI') == ""){
      this.goToSettings();
    }

    // Si vengo del login redirecciono
    let actualProcess = localStorage.getItem("actualProcess") || "";
    if(actualProcess == "login" ){

      // Filtro los procesos habilitados para decidir si redirigo directamente cuando tiene uno solo habilitado
      const procesosHabilitados = Object.entries(this.operator)
      .filter(([key, value]) => value === true)
      .map(([key, value]) => key);

      setTimeout(() => {
        if(procesosHabilitados.length == 1){
          switch (procesosHabilitados[0]) {
            case "menuInventario":
                this.goToInventario();
              break;
              case "menuCambioCamara":
                this.goToCambioCamara();
              break;
              case "menuMarcas":
                this.goToAsignacionMarca();
              break;
              case "menuColectada":
                this.goToLandingColectada();
              break;
              case "menuColectadaSinPedido":
                this.goToColectadaSinPedido();
              break;
              default:
                this.goToLogin();
              break;
          }
        }
      }, 50);
    }
  }

  goToHome() {
    this.router.navigate(['/home']);
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  goToInventario() {
    localStorage.setItem('actualProcess', 'inventario');
    localStorage.setItem('actualProcessTag',this.utilesService.getTimeStamp().toString());
    localStorage.setItem('actualProcessDateTime',this.utilesService.getFormattedDate("dd/MM/yyyyTHH:mm"));
    this.router.navigate(['/inventario']);
  }

  goToCambioCamara() {
    localStorage.setItem('actualProcess', 'cambio-camara');
    localStorage.setItem('actualProcessTag',this.utilesService.getTimeStamp().toString());
    localStorage.setItem('actualProcessDateTime',this.utilesService.getFormattedDate("dd/MM/yyyyTHH:mm"));
    this.router.navigate(['/cambio-camara']);
  }

  goToColectada() {
    localStorage.setItem('actualProcess', 'colectada');
    localStorage.setItem('actualProcessTag',this.utilesService.getTimeStamp().toString());
    localStorage.setItem('actualProcessDateTime',this.utilesService.getFormattedDate("dd/MM/yyyyTHH:mm"));
    this.router.navigate(['/colectada']);
  }

  goToColectadaSinPedido() {
    localStorage.setItem('actualProcess', 'colectada-sin-pedido');
    localStorage.setItem('actualProcessTag',this.utilesService.getTimeStamp().toString());
    localStorage.setItem('actualProcessDateTime',this.utilesService.getFormattedDate("dd/MM/yyyyTHH:mm"));
    this.router.navigate(['/colectada-sin-pedido']);
  }

  goToLandingColectada() {
    localStorage.setItem('actualProcess', 'colectada');
    localStorage.setItem('actualProcessTag',this.utilesService.getTimeStamp().toString());
    localStorage.setItem('actualProcessDateTime',this.utilesService.getFormattedDate("dd/MM/yyyyTHH:mm"));
    this.router.navigate(['/landing-colectada']);
  }

  goToConsultaPedidos() {
    this.menuCtrl.close();
    this.showConsultas = false;
    localStorage.setItem('actualProcess', 'consulta-pedidos');
    localStorage.setItem('actualProcessTag',this.utilesService.getTimeStamp().toString());
    localStorage.setItem('actualProcessDateTime',this.utilesService.getFormattedDate("dd/MM/yyyyTHH:mm"));
    this.router.navigate(['/consulta-pedidos']);
  }

  goToConsultaColectados() {
    this.menuCtrl.close();
    this.showConsultas = false;
    localStorage.setItem('actualProcess', 'consulta-colectados');
    localStorage.setItem('actualProcessTag',this.utilesService.getTimeStamp().toString());
    localStorage.setItem('actualProcessDateTime',this.utilesService.getFormattedDate("dd/MM/yyyyTHH:mm"));
    this.router.navigate(['/consulta-colectados']);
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
    this.showConsultas = false;
    this.router.navigate(['/settings']);
  }

  goToLandingFrigorifico(){
    this.router.navigate(['/landing-frigorifico/']);
  }

  toggleConsultas() {
    this.showConsultas = !this.showConsultas;
  }

  // Metodo para minimizar la app, android no permite cerrar applicaciones a la fuerza
  closeApp() {
    navigator.app.exitApp();
  }

}
