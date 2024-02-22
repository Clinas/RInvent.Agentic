import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { HttpClient, HttpErrorResponse, } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { MenuController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { formatDate } from '@angular/common';
import { PopoverController } from '@ionic/angular';
import { NetworkService } from '../services/network.service';
import { AlertService } from '../services/alert.service';
import { Vibration } from '@awesome-cordova-plugins/vibration/ngx';
import { Subscription, finalize, max } from 'rxjs';
import { HttpClientService } from '@app/services/htttp-client.service';
import { Uris } from '@app/utils/uris-app';
import { Versiones } from '@app/utils/versiones';
import { version } from 'process';

declare var navigator: any;

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
})
export class HomePage implements OnInit, OnDestroy{
  @ViewChild('scanManualSearch') scanManualSearch: any;

  // TODO: definir tipos de variables
  scannedResult : any ;
  content_visibility = ""; // SACAR?
  codeInfo: any;
  errorMessage: any;
  codeText: any;
  selectedCId: number = -1;
  selectedCDenom: any;
  scanDate: any;
  formattedDate: any;
  maxCalendarDate: any; // Parametrizables desde API?
  minCalendarDate: any; // Parametrizables desde API?
  outOfSyncProducts: number = 0;
  syncedProducts: number = 0;
  outOfSyncBadgeColor: string = "success";
  listadoCamaras: any = [];
  offlineMode: boolean = false; 
  sessionScans: any = [];
  allScans: any;
  allScansObj: any;
  localStorageCamaras: any;
  isMobile: boolean = false;
  uriGetCamaras: string = "";
  uriGETEscaneos: string = "";
  colectoraMode: boolean = false;
  httpsOption: string = "";
  lectorMode: any;
  prodExiste: boolean = true;
  networkSubscriptionLocal: Subscription | undefined;
  debugMode: boolean= false;
  versionLarga: string = "";

  constructor(
    // private httpC: HttpClient,
    private httpC: HttpClientService,
    private storage: Storage,
    private menuCtrl: MenuController,
    private router: Router,
    private popoverController: PopoverController,
    private cdRef:ChangeDetectorRef,
    private networkService: NetworkService,
    private alertService: AlertService,
    private vibration: Vibration,
    private activatedRoute: ActivatedRoute,
    ) {}

    async ngOnInit() {

      // Defino fechas maximas y minimas para el calendario
      // TODO: parametrizar desde la API
      // this.maxCalendarDate =  new Date(new Date().setDate(new Date().getDate())).toISOString();
      // this.minCalendarDate =  new Date(new Date().setMonth(new Date().getMonth()-1)).toISOString();
      
      // Inicializo el storage
      await this.storage.create();
      
      // Obtengo configuraciones desde el local storage 
      // TODO: analizar si lo necesito
      this.getLocalStorageConfig();

      // Habilito menu del home
      // this.menuCtrl.enable(true, 'start'); 

      // Limpio los scans de sesion
      localStorage.removeItem('sessionScans');
      // localStorage.clear(); // TEST

      // Guardo configuraciones locales
      this.setConfigLocalStorage();

      // Verifico la configuracion del uso de internet de la app
      // this.checkNetworkSettings();

      // Traigo las URI para la api
      this.uriGetCamaras = localStorage.getItem('uriGETCamaras') || ""; 
      this.uriGETEscaneos = localStorage.getItem('uriGETEscaneos') || ""; 
    }

       // Acciones a tomar cuando cierro la app
  ngOnDestroy(): void {
    // if (this.networkSubscriptionLocal) {
    //   this.networkSubscriptionLocal.unsubscribe();
    // }
  }

  verificarConexionLocal(){
    this.networkSubscriptionLocal = this.networkService.checkConnection().subscribe((isConnected) => {
      this.offlineMode = !isConnected;
    });
  }


    // Se ejecuta una vez que termino de inicalizar la pagina, sirve para cuando me voy y vuelvo a la pagina
    async ngAfterViewInit() {
      if(this.lectorMode) {
        this.scanManualSearch.setFocus();
      }
      this.refreshModel();
    }
 
    // Para poner el foco en el campo de busqueda al iniciar la app y termina de iniciallizar, no es lo mismo que el ngOnInit()
   ionViewDidEnter() {

    setTimeout(()=>{
      if(this.lectorMode) {
        this.scanManualSearch.setFocus();
      }
      this.maxCalendarDate =  new Date(new Date().setDate(new Date().getDate())).toISOString();
      this.minCalendarDate =  new Date(new Date().setMonth(new Date().getMonth()-1)).toISOString();
      this.menuCtrl.enable(true, 'start'); 

      if(this.activatedRoute.snapshot.paramMap.get('code')){
        this.codeText = this.activatedRoute.snapshot.paramMap.get('code');
  
        // TODO: ver por que deshabilita el combo fecha cuando vulve de escaneo con camara, 
        // Su desde el componente del barcode hago el rueo sin codigo funciona bien, se rompe con ruteo con codigo
        this.getCodeData();
      }
      
      // Seteo la decha al dia de hoy por defecto
      this.scanDate =  new Date(new Date().setDate(new Date().getDate())).toISOString(); 
      this.setScanDate();
      this.refreshModel();
    }, 250)

    // this.verificarConexionLocal();
    this.versionLarga = Versiones.VERSION_LARGA;
  }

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
    async ionViewWillEnter(){
      // this.setHttpsOption();
      this.prodExiste = true;
      this.storage.create();
      this.calcOutOfSync();
      this.scannedResult = '' ;
      this.codeInfo = {};
      this.getLocalStorageConfig();
      this.getAPICamaras();
      // this.lectorMode = await this.storage.get('lectorMode') || false ;
      

      // Verifico estado de la red, tambien tengo que validarlo en el scan para marcar los escaneos a sincronizar
      // TODO: usar el servicio con OBSERVABLE
      // let internetConnection = this.networkService.checkNetworkStatus(); 
      // if((await internetConnection).offline === true){
      //   this.offlineMode = true;
      //   // this.alertService.presentGenericAlert('No se ha detectado una conexión válida a internet, la aplicación trabajará en modo OFFLINE',);
      // }

      this.refreshModel();
    }
    
    // Metodo para actualizar el "scope", similaral $scope.$apply
    refreshModel(){
      this.cdRef.detectChanges();
    }

  // Metodo para ir a la pantalla de settings usando el router
  goToSettings() {
    this.menuCtrl.close();
    this.router.navigate(['/settings']);
  }

  // Metodo para ir a la pantalla del scanner usando el router
  goToScanner() {
    this.router.navigate(['/scanner', this.scanDate, this.formattedDate, this.selectedCId, this.selectedCDenom, this.offlineMode]);
  }

  goToCameraScanner(){
    setTimeout(()=>{
      this.router.navigate(['/barcode-scanning']);
    },250);
  }

    // Metodo para ir a la pantalla de reporte del scanner usando el router
    goToScanReports() {
      this.router.navigate(['/scan-reports',  JSON.stringify(this.allScans)]);
    }

    goToLanding() {
      this.router.navigate(['/landing']);
    }

  // Inicializo configuraciones del local storage
  async setConfigLocalStorage (){
    try {
    // console.log("ALMACENO CONFIGURACIONES EN LOCAL STORAGE")

    // Seteo todo por defecto en true
    // TODO: analizar como impacta el tema de wifi y mobile siempre en true
    // TODO: PASAR TODO A "localStorage"
    // this.storage.set("lectorMode", true);
    this.storage.set("useWifi", true);
    this.storage.set("useMobile", true);


     // Almaceno en el local storage los path de la API
      // TODO: en una proxima version esto deberia venir desde la API
    //   localStorage.setItem("uriGETCamaras", "/api/camaras/");
    //   localStorage.setItem("uriGETEscaneos", "/api/escaneos/");
    //   localStorage.setItem("uriGETFrigorificos", "/api/frigorificos/");
    //   localStorage.setItem("uriPOSTInventariosInsertar", "/api/inventarios/insertar/");
    //   localStorage.setItem("uriPOSTInventariosInsertarMasivo", "/api/inventarios/insertar-masivo/");
    //   localStorage.setItem("uriGETInventariosConsulta", "/api/inventarios/consulta/");
    //   localStorage.setItem("uriGETProductos", "/api/productos/");
    } catch (error) {
    this.alertService.presentGenericAlert('Ha ocurrido un error al almacenar los parametros iniciales de configuración, la aplicación puede dejar de funcionar.');
    }
  }

  // Obtengo configuraciones del local storage
  // TODO: metodos para manejar configuraciones en el local storage
  async getLocalStorageConfig (){
    //this.alertService.presentGenericAlert('Ha ocurrido un error al obtener los parametros iniciales de configuración, la aplicación puede dejar de funcionar.'); // TEST alert
    try {
      this.colectoraMode = await this.storage.get('colectoraMode')? true : false;
      this.lectorMode = await this.storage.get('lectorMode')? true : false ;

    } catch (error) {
    this.alertService.presentGenericAlert('Ha ocurrido un error al obtener los parametros iniciales de configuración, la aplicación puede dejar de funcionar.');
    }
  }

  isNumber(string: string): boolean {
    // Usa una expresión regular para verificar que la cadena contenga solo dígitos
    const regex = /^[0-9]+$/;
    return regex.test(string);
  }

  getCodeData(){
    this.codeInfo.art_denom = "S/D";
    this.prodExiste = false;

    if(this.codeText != ""){
      this.vibration.vibrate([1001]);
      this.scannedResult = this.codeText;
    }
    // var baseGetURL =localStorage.getItem('urlAPI')+this.uriGETEscaneos + this.scannedResult;
    // this.httpC.get<any>(baseGetURL)
    if(!this.isNumber(this.scannedResult)){
      this.codeInfo.art_denom = "Formato inválido";
      this.vibration.vibrate([1001,300,1001,300,1001]);
      this.codeText = "";
      if(this.lectorMode) {
        this.scanManualSearch.setFocus();
      }
      this.refreshModel();
      return;
    }
    this.httpC.get(Uris.URI_ESCANEOS, this.scannedResult)
    .pipe(
      finalize(() => {
        this.codeText = "";
        if(this.lectorMode) {
          this.scanManualSearch.setFocus();
        }
        this.refreshModel();
      })
    )
    .subscribe( res => {
      if(res.length == 1){
        this.codeInfo = res[0];
        this.prodExiste = true;
        // alert(res[0]);
      }else if(res.length > 1){

        // TODO: definir como muesro (si es que muestro) cuando es un correlativo
        this.codeInfo = res[0];
        this.prodExiste = true;
      } 
      

    },
    (error: HttpErrorResponse) => {
      // console.log("Producto escaneado no existe");
    });
  }

  // Metodo para minimizar la app, android no permite cerrar applicaciones a la fuerza
  closeApp() {
    navigator.app.exitApp();
  }

  // Metodo para calcular los escaneos hechos fuera de linea
  calcOutOfSync(){
    
    // Obtengo los escaneos del local storage para la sesion activa
    this.sessionScans =  JSON.parse(localStorage.getItem("sessionScansObj") || '[]');
    this.sessionScans.forEach((code: any) => {
      // console.log(code);
    });

    // Almaceno los scans de la sesion con los scan generales
    this.allScans =  JSON.parse(localStorage.getItem("allScans") || '[]');
    this.sessionScans.forEach((code: any) => {
      this.allScans.push(code);
    });
    localStorage.setItem("allScans",JSON.stringify(this.allScans));
    localStorage.removeItem("sessionScansObj");

    // Valido cantidad de escaneos pendientes para el color del badge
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
    this.allScans.forEach((element: any) => {
      if(element.status == "danger"){
        qtty ++;
      }
    });
    return qtty;
  }

  getSyncedScansQtty(){
    let qtty = 0;
    this.allScans.forEach((element: any) => {
      if(element.status == "success"){
        qtty ++;
      }
    });
    return qtty;
  }

  getAPICamaras(){
    this.httpsOption = "";
    try {
    this.listadoCamaras = [];
    // let baseGetURL = localStorage.getItem('urlAPI')+ this.uriGetCamaras;
    // this.httpC.get<any>(baseGetURL)
    this.httpC.get(Uris.URI_CAMARAS)
      .subscribe( res => {
        // alert(JSON.stringify(res));

        // Guardo las camaras para poder trabajar sin conexion con el scanner
        localStorage.setItem('localStorageCamaras', JSON.stringify(res));
        res.forEach((element: any) => {
          this.listadoCamaras.push(element)
      });
     }
      ,(error) => {
        // En caso de no tener respuesta levanto del local storage
        this.getCamarasLocalStorage();
      });
    } catch (error: any) {
      alert('Error al obtener el listado de cámaras, por favor contacte a soporte. ERROR:  '+JSON.stringify(error));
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

  async setHttpsOption(){
    if(await this.storage.get('useHTTPS') === true){
      this.httpsOption = "https://";
    }else{
      this.httpsOption = "";
    }
    this.refreshModel();
  }


  ////////////////////////////////////////////////////
  // REVISAR SI SE SACAN DEFINITIVAMENTE//
  ////////////////////////////////////////////////////

    // Verifico conexiones a internet a nivel configuracion de app - Esto tambien define el modo offline
    // async checkNetworkSettings(){
    //   if( await this.storage.get('useWifi') === false && await this.storage.get('useMobile') === false ){
    //     this.offlineMode = true;
    //     //this.alertService.presentGenericAlert( 'No ha seleccionado un método de conexión a internet. La aplicación trabajará en modo OFFLINE hasta que ingrese a los ajustes de la aplicación y defina un método válido. ');
    //     this.refreshModel();
    //   }else{
    //     this.offlineMode = false;
    //   }
    // }
}


