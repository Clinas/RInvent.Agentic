import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { BarcodeScanner } from '@capacitor-community/barcode-scanner';
import { HttpClient, HttpErrorResponse, } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { MenuController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { Network } from '@capacitor/network';
import { NetworkService } from '../services/network.service';
import { parse } from 'date-fns';
import { formatDate } from '@angular/common';
import { PopoverController } from '@ionic/angular';
import {  delay } from 'rxjs/operators';

import { HostListener } from '@angular/core';
import { DeviceDetectorService } from 'ngx-device-detector';


// TEST HTTP
// import { HttpErrorResponse, HttpHeaders } from '@angular/common/http';
// import { Observable, throwError } from 'rxjs';
// import { catchError, delay } from 'rxjs/operators';



declare var navigator: any;

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
})
export class HomePage implements OnInit, OnDestroy{

  // TODO: definir tipos de variables
  scannedResult : any ;
  content_visibility = "";
  codeInfo: any;
  errorMessage: any;
  showButtons: boolean = true;
  codeText: string = "";
  selectedCId: any;
  selectedCDenom: any;
  scanDate: any;
  formattedDate: any;
  maxCalendarDate: any;
  minCalendarDate: any;
  outOfSyncProducts: number = 0;
  syncedProducts: number = 0;
  outOfSyncBadgeColor: string = "success";
  listadoCamaras: any = [];
  offlineMode: boolean = false; 
  sessionScans: any = [];
  allScans: any;
  localStorageCamaras: any;
  isMobile: boolean = false;
  uriGetCamaras: string = "";
  uriGETEscaneos: string = "";

  constructor(
    private httpC: HttpClient,
    private storage: Storage,
    private menuCtrl: MenuController,
    private router: Router,
    private alertController: AlertController,
    private popoverController: PopoverController,
    private cdRef:ChangeDetectorRef,
    private deviceService: DeviceDetectorService,
    private networkService: NetworkService
    ) {}

    async ngOnInit() {

      // Defino fechas maximas y minimas para el calendario
      // TODO: parametrizar desde la API
      this.maxCalendarDate =  new Date(new Date().setDate(new Date().getDate())).toISOString();
      this.minCalendarDate =  new Date(new Date().setMonth(new Date().getMonth()-1)).toISOString();
      
      // Inicializo el storage
      await this.storage.create();

    
      
      // Obtengo configuraciones desde el local storage 
      // TODO: analizar si lo necesito
      //this.getConfig();

      // Habilito menu del home
      this.menuCtrl.enable(true, 'start'); 

      // Limpio los scans de sesion
      localStorage.removeItem('sessionScans');

      // Verifico estado de la red, tambien tengo que validarlo en el scan para marcar los escaneos a sincronizar
      this.checkNetworkStatus();
      let internetConnection = this.networkService.checkNetworkStatus();
      if((await internetConnection).offline === true){
        this.offlineMode = true;
        this.refreshModel();
        this.presentAlertNoInternet();
      }

      // Guardo configuraciones locales
      this.setConfigLocalStorage();

      // Verifico la configracion del uso de internet de la app
      this.checkNetworkSettings();

      // TODO: Analizar si sirve de algo, para mi despues de definir que no hay modo offline no tiene sentido una vez que tenga la validacion en el scan
      // Defino listener para deteccion del estado de la conexion del telefono - Sirve para activar el modo offline
      // Params -> status.connected: true/false - status.connectionType: wifi/cellular
  
      Network.addListener('networkStatusChange', status => {
        Network.getStatus(); 
        if(!status.connected){
          //this.presentAlertNoInternet();
          this.offlineMode = true;
        }else{

          // TODO: analizar que pasa si tengo internet en el telefono pero no selecciono nada en los ajustes (wifi y red mobil false)
          // this.presentAlertInternetConnected(); // Habilitar cuando este estable
          this.offlineMode = false;
        }
   
      });

      // Traigo las URI para la api
      this.uriGetCamaras = localStorage.getItem('uriGETCamaras') || ""; 
      this.uriGETEscaneos = localStorage.getItem('uriGETEscaneos') || ""; 

     
    }

    // Se ejecuta una vez que termino de inicalizar la pagina
    ngAfterViewInit() {

      //this.cdRef.detectChanges();
      this.refreshModel();
    }

    // Aca va unicamente lo que necesito que se ejecute una vez al inicio
    // ionViewDidLoad(){

    //   // Guardo configuraciones locales
    //   this.setConfigLocalStorage();
    // }
  
    // Detecta cuando entro a la pagina, no es lo mismo que el INIT que lo hace unicamente una vez, 
    // esto se ejecuta todas las veces que ingreso a la pagina
  /*
    ionViewDidLoad: Este evento se lanza cuando la página ha terminado de cargar, hemos de tener en cuenta que si la página es cacheada no se lanzará la segunda vez ni posteriores.
    ionViewWillEnter: Se ejecuta cuando entras en una página, pero antes de ser cargada. De este modo podemos realizar acciones como llamar a una base de datos para actualizar los datos de la vista y posteriormente pintarlos en la propia vista.
    ionViewDidEnter: Se ejecuta cuando entras en una página, pero siempre después de que haya sido cargada y esté como página activa.
    ionViewWillLeave: Se llama justo antes de dejar una página. Podemos utilizar este evento para desactivar listeners, etc.
    ionViewDidLeave: Este evento se lanza justo cuando la página en la que estábamos ya no está activa.
    ionViewWillUnload: Se ejecuta cuando la página y todos sus eventos están a punto de ser destruidos (pop).
    */
    ionViewWillEnter(){
      this.calcOutOfSync();
      this.scannedResult = '' ;
      this.codeInfo = '';
      // if(this.offlineMode){
      //   this.getCamarasLocalStorage();
      // }else{
      //   this.getAPICamaras();
      // }


      this.getAPICamaras();

      //this.checkNetworkSettings(); // ESTO DEBERIA IR EN LA PAGINA DE SETTINGS (cuando guarda los settings)
      // TODO: esto no deberia ir cuando este la validacion en el scan
      //this.checkNetworkStatus
    }
    
    // Metodo para actualizar el "scope"
    refreshModel(){

    // Esto es similaral $scope.$apply de Angular JS
      this.cdRef.detectChanges();
    }

    // Verifico conexiones en el inicio de la app
    // TODO: ver por que el icono de descsonexion solo actauliza en el inicio de la app y 
    // no cuando cambia el estado de offlineMode
    async checkNetworkStatus() {
      const status = await Network.getStatus();
      console.log(JSON.stringify(status));
      if (status.connected && status.connectionType == 'wifi') {
        console.log('Conectado a Wi-Fi');
      } else if (status.connected && status.connectionType == 'cellular') {
        console.log('Conectado a la red móvil');
      } else {
        // alert('Desconectado');
        this.offlineMode = true;
        this.refreshModel();
        this.presentAlertNoInternet();
      }
    }



  // POPUPS para alertas

  async presentGenericAlert(msg: string='') {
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

  // TODO: analizar si paso TODOS los popups a una componente de angular
  async presentAlertGetSettingsFail() {
    const alert = await this.alertController.create({
      message: 'Ha ocurrido un error al obtener los parametros iniciales de configuración, la aplicación puede dejar de funcionar.',
      cssClass​:'alertDanger',
      backdropDismiss: false,
      buttons: ['OK'],
    });
    await alert.present();
  }

  async presentAlertSetSettingsFail() {
    const alert = await this.alertController.create({
      message: 'Ha ocurrido un error al almacenar los parametros iniciales de configuración, la aplicación puede dejar de funcionar.',
      cssClass​:'alertDanger',
      backdropDismiss: false,
      buttons: ['OK'],
    });
    await alert.present();
  }

  async presentAlertHttpFaill(error: any) {
    const alert = await this.alertController.create({
      message: 'Error al obtener el listado de cámaras, por favor contacte a soporte. ERROR: ' + error,
      cssClass​:'alertDanger',
      backdropDismiss: false,
      buttons: ['OK'],
    });
    await alert.present();
  }

  async presentAlertNoInternet() {
    const alert = await this.alertController.create({
      message: 'No se ha detectado una conexión válida a internet, la aplicación trabajará en modo OFFLINE',
      cssClass​:'alertDanger',
      backdropDismiss: false,
      buttons: ['OK'],
    });
    await alert.present();
  }

  async presentAlertInternetConnected() {
    const alert = await this.alertController.create({
      message: 'Se ha recuperado la conexión a internet',
      cssClass​:'alertSuccess',
      backdropDismiss: false,
      buttons: ['OK'],
    });
    await alert.present();
  }
    // FIN POPUS

  // Metodo para ir a la pantalla de settings usando el router
  goToSettings() {
    this.menuCtrl.close();
    this.router.navigate(['/settings']);
  }

  // Metodo para ir a la pantalla del scanner usando el router
  goToScanner() {
    // alert(this.scanDate +"-"+ this.formattedDate+"-"+ this.selectedCId+"-"+this.selectedCDenom+"-"+ this.offlineMode);
    this.router.navigate(['/scanner', this.scanDate, this.formattedDate, this.selectedCId, this.selectedCDenom, this.offlineMode]);
  }

    // Metodo para ir a la pantalla de reporte del scanner usando el router
    goToScanReports() {
      //this.allScans = ["ssss","dddddd"];
      this.router.navigate(['/scan-reports',  JSON.stringify(this.allScans)]);
    }

  // Veo permisos del scanner (cámara)
  async checkPermission(){
    try{
        const status = await BarcodeScanner.checkPermission({ force : true});
        if(status.granted){
          return true;
        }
        return false;
    }catch(e){
        console.log(e);
        return false;
    }
  }

    // Inicializo configuraciones del local storage
  async setConfigLocalStorage (){
    try {
    console.log("ALMACENO CONFIGURACIONES EN LOCAL STORAGE")

     // Almaceno en el local storage los path de la API
      // TODO: en una proxima version esto deberia venir desde la API
      localStorage.setItem("uriGETCamaras", "/api/camaras/");
      localStorage.setItem("uriGETEscaneos", "/api/escaneos/");
      localStorage.setItem("uriGETFrigorificos", "/api/frigorificos/");
      localStorage.setItem("uriPOSTInventariosInsertar", "/api/inventarios/insertar/");
      localStorage.setItem("uriPOSTInventariosInsertarMasivo", "/api/inventarios/insertar-masivo/");
      localStorage.setItem("uriGETInventariosConsulta", "/api/inventarios/consulta/");
      localStorage.setItem("uriGETProductos", "/api/productos/");
      
    } catch (error) {
    this.presentAlertSetSettingsFail();
    }
  }



  // Obtengo configuraciones del local storage
  // TODO: metodos para manejar configuraciones en el local storage
  // async getConfig (){
  //   //this.presentAlertGetSettingsFail(); // TEST alert
  //   try {
  //   console.log("TRAIGO CONFIGURACION DEL LOCAL STORAGE")
      
  //   } catch (error) {
  //   this.presentAlertGetSettingsFail();
  //   }
  // }


  // BARCODE
  // TODO: analizar si antes de escanear deberia ir un popup de confirmacion con fecha y camara
  async startScan() {
    

  // TODO: validar usuario con los datos de camara y frigorifico?

// Si tengo codigo manual lo busco directamente y obtengo el codigo para mostrarlo en pantalla
if(this.codeText!=''){
  this.getCodeData();
}else{
    try {
       // Esto esta en la clase del scanner
       // TODO: sacar el try/catch, ahora falla si lo elimino, ver por que
      } catch(e) {
        console.log(e);
        this.errorMessage = e;
        alert(this.errorMessage);
        this.stopScan();
      }
    } 
  // FIN ELSE
  }

  stopScan() {
    BarcodeScanner.showBackground();
    BarcodeScanner.stopScan();
    document.querySelector('body')?.classList.remove('scanner-active');
    this.content_visibility = '';
    this.showButtons = true;
  }

  sendCodeData(){
    console.log("SEND CODE TO API")
  }

  getCodeData(){
    console.log("GET CODE INFO")
    // ACA USAR URL DE LA API CON  this.scannedResult COMO PARAMETRO
    if(this.codeText != ""){
      this.scannedResult = this.codeText;
    }
    //var baseGetURL = "https://579f588c-9fb8-4c77-938d-0398ffd0514f.mock.pstmn.io/get?id="+this.scannedResult;
    // TODO: analizar esto por que necesito el codigo de producto pero tambien  el numero de item
    var baseGetURL =localStorage.getItem('urlAPI')+this.uriGETEscaneos + this.scannedResult;

    this.httpC.get<any>(baseGetURL)
    .subscribe( res => {
      console.log("HTTP GET URL RESPONSE PARA ", this.scannedResult);

      // TODO: Validar producto antes de mostrar?

      if(res.length == 1){
        this.codeInfo = res[0];
      }else{
        this.presentGenericAlert("El producto es un correlativo")
      }
    },
    (error: HttpErrorResponse) => {
      this.presentGenericAlert("El producto no existe")
    });
    this.codeText = "";
  }

  // Metodo para minimizar la app, android no permite cerrar applicaciones a la fuerza
  closeApp() {
    navigator.app.exitApp();
  }

  // Metodo para calcular los escaneos hechos fuera de linea
  // TODO: analizar la logica con la API
  calcOutOfSync(){
    
    // Obtengo los escaneos del local storage para la sesion activa
    this.sessionScans =  JSON.parse(localStorage.getItem("sessionScans") || '[]');
    this.sessionScans.forEach((code: any) => {
      console.log(code);
    });

    // Almaceno los scans de la sesion con los scan generales
    this.allScans =  JSON.parse(localStorage.getItem("allScans") || '[]');
    this.sessionScans.forEach((code: any) => {
      this.allScans.push(code);
    });
    localStorage.setItem("allScans",JSON.stringify(this.allScans));
    localStorage.removeItem("sessionScans");

    // Valido cantidad de escaneos pendientes para el color del badge
    //this.outOfSyncProducts = this.allScans.length;    
    this.outOfSyncProducts = this.getErrorScansQtty();
    this.syncedProducts = this.getSyncedScansQtty();
    if(this.outOfSyncProducts >0){
      this.outOfSyncBadgeColor = "danger";
    }else{
      this.outOfSyncBadgeColor = "success";
    }
  }

  getErrorScansQtty(){
    let qtty = 0;
    this.allScans.forEach((element: string) => {
      let code = element.split("#");
      if(code[1] == "danger"){
        qtty ++;
      }
    });
    return qtty;
  }

  getSyncedScansQtty(){
    let qtty = 0;
    this.allScans.forEach((element: string) => {
      let code = element.split("#");
      if(code[1] == "success"){
        qtty ++;
      }
    });
    return qtty;
  }

  getSuccessScansQtty(){
    let qtty = 0;
    this.allScans.forEach((element: string) => {
      let code = element.split("#");
      if(code[1] == "success"){
        qtty ++;
      }
    });
    return qtty;
  }

  getAPICamaras(){

    

    let baseGetURL =localStorage.getItem('urlAPI')+ this.uriGetCamaras;
    // let baseGetURL =localStorage.getItem('urlAPI')+"/api/camaras/";

   try {
    this.listadoCamaras = [];

    this.httpC.get<any>(baseGetURL)
      .subscribe( res => {

        // Guardo las camaras para poder trabajar sin conexion con el scanner
        localStorage.setItem('localStorageCamaras', JSON.stringify(res));
        res.forEach((element: any) => {
          this.listadoCamaras.push(element)
        });
        // alert("Camaras desde API: "+this.listadoCamaras.length);
      }
      ,(error) => {
        
        // En caso de no tener respuesta levanto del local storage
        // TODO: ver por que demora tanto cuando no tengo respuesta, servidor de API lento?
        // alert(JSON.stringify(error.message));
        // this.presentAlertHttpFaill(JSON.stringify(error.message));
        this.getCamarasLocalStorage();
        // this.localStorageCamaras = localStorage.getItem('localStorageCamaras');
        // let localStorageCamaras = JSON.parse(this.localStorageCamaras);
        // localStorageCamaras.forEach((element: any) => {
        //   this.listadoCamaras.push(element)
        // });
        });
    } catch (error: any) {
      this.presentAlertHttpFaill(JSON.stringify(error));
    } 
  }

  getCamarasLocalStorage(){
    this.listadoCamaras = [];
    this.localStorageCamaras = localStorage.getItem('localStorageCamaras');
    let localStorageCamaras = JSON.parse(this.localStorageCamaras);
    localStorageCamaras.forEach((element: any) => {
      this.listadoCamaras.push(element)
    });
  }

  // Obtengo denominacion de la camara para enviarlo a la pantalla de escaneo como parametro
  setCamaraSelected(event: any) {
    this.selectedCId = parseInt(event.target.value);
    this.selectedCDenom = this.listadoCamaras.find((camara: { cam_codigo: any; }) => camara.cam_codigo === this.selectedCId);
    this.selectedCDenom =this.selectedCDenom.cam_denom;
  }

  // Obtengo fecha del calendario para enviarlo a la pantalla de escaneo como parametro y llamo funcion custom de formateo
  setScanDate() {
    this.formattedDate = this.formatCustomDate(this.scanDate, "dd/MM/yyyy", 'en-US');
  }

  formatCustomDate(date: string, format: string = "dd/MM/yyyy", tz: 'en-US'): string {
    const formatted = formatDate(date, format, tz);
    return formatted;
  }

  // Ejecuta el dismiss de los popover
  async closeDateTimePicker(){
    await this.popoverController.dismiss();
  }

   // Mato el escaner en la finalizacion de la app
  ngOnDestroy(): void {
    this.stopScan();
  }

  ////////////////////////////////////////////////////
  // REVISAR SI SE SACAN DEFINITIVAMENTE//
  ////////////////////////////////////////////////////

  async presentAlertNoInternetSettings() {
    const alert = await this.alertController.create({
      message: 'No ha seleccionado un método de conexión a internet. La aplicación trabajará en modo OFFLINE hasta que ingrese a los ajustes de la aplicación y defina un método válido. ',
      cssClass​:'alertDanger',
      backdropDismiss: false,
      buttons: ['OK'],
    });
    await alert.present();
  }


    // Verifico conexiones a internet a nivel configuracion de app - Esto tambien define el modo offline
    async checkNetworkSettings(){
      if( await this.storage.get('useWifi') === false && await this.storage.get('useMobile') === false ){
        this.offlineMode = true;
        //this.presentAlertNoInternetSettings();
        this.refreshModel();
      }else{
        this.offlineMode = false;
      }
    }

  // Event handler para el click de los botones (para el manejo del scanner de mano)
  /*@HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) { 
    if(event.key == 'Unidentified'){
      //alert(event.key);
    }
  }*/

}


