import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { HttpErrorResponse, } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { MenuController } from '@ionic/angular';
import { Router } from '@angular/router';
import { formatDate } from '@angular/common';
import { PopoverController } from '@ionic/angular';
import { AlertService } from '../services/alert.service';
import { Vibration } from '@awesome-cordova-plugins/vibration/ngx';
import { finalize } from 'rxjs';
import { HttpClientService } from '@app/services/htttp-client.service';
import { Uris } from '@app/utils/uris-app';
import { CamarasService } from '@app/services/camaras.service';
import { InventarioService } from '@app/services/inventario.service';
import { LocalStorageService } from '@app/services/local-storage.service';
import { UtilesService } from '@app/services/utiles.service';

declare var navigator: any;

@Component({
  selector: 'app-inventario',
  templateUrl: './inventario.page.html',
  styleUrls: ['./inventario.page.scss'],
})
export class InventarioPage implements OnInit {
  @ViewChild('scanManualSearch') scanManualSearch: any;

  // TODO: definir tipos de variables
  scannedResult : any ;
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
  colectoraMode: boolean = false;
  lectorMode: any;
  prodExiste: boolean = true;

  // NUEVO PROCESO
  actualProcess: string = '';
  actualProcessDateTime: string = '';
  actualProcessTag: string = "";
  scannedArtDenom : string = "S/D" ;
  scannedArtCodigo : string = "";
  scannedProNumber: number = 0;
  scannedProItem: number = 0;
  scannedProKilos: number = 0;
  resolvingScan: boolean = false;
  storageObj: string = "inventarioObj";

  constructor(
    private httpC: HttpClientService,
    private camarasService: CamarasService,
    private storage: Storage,
    private menuCtrl: MenuController,
    private router: Router,
    private popoverController: PopoverController,
    private cdRef:ChangeDetectorRef,
    private alertService: AlertService,
    private vibration: Vibration,
    private inventarioService: InventarioService,
    private localStorageService: LocalStorageService,
    private utilesService: UtilesService
    ) {}

    async ngOnInit() {

      // Inicializo el storage
      await this.storage.create();
      
      // Obtengo configuraciones desde el local storage 
      // TODO: analizar si lo necesito
      this.getLocalStorageConfig();

      // Limpio los scans de sesion
      localStorage.removeItem('sessionScans');

      // Guardo configuraciones locales
      // this.setConfigLocalStorage();
    }

       // Acciones a tomar cuando cierro la app
  ngOnDestroy(): void {
  }




    // Se ejecuta una vez que termino de inicalizar la pagina, sirve para cuando me voy y vuelvo a la pagina
    async ngAfterViewInit() {
      if(this.lectorMode) {
        this.scanManualSearch.setFocus();
      }
      this.refreshModel();
    }
 
    // Para poner el foco en el campo de busqueda al iniciar la app y termina de iniciallizar, no es lo mismo que el ngOnInit()
   async ionViewDidEnter() {

    setTimeout(()=>{
      if(this.lectorMode) {
        this.scanManualSearch.setFocus();
      }
      this.maxCalendarDate =  new Date(new Date().setDate(new Date().getDate())).toISOString();
      this.minCalendarDate =  new Date(new Date().setMonth(new Date().getMonth()-1)).toISOString();
      this.menuCtrl.enable(true, 'start'); 
      
      // Seteo la fecha al dia de hoy por defecto
      this.scanDate =  new Date(new Date().setDate(new Date().getDate())).toISOString(); 
      this.setScanDate();
      this.refreshModel();
    }, 250)


    this.listadoCamaras = await this.camarasService.getCamaras();


    this.actualProcess = localStorage.getItem("actualProcess") || "";
    this.actualProcessTag = localStorage.getItem("actualProcessTag") || "";
    this.actualProcessDateTime = localStorage.getItem("actualProcessDateTime") || "";
    this.offlineMode = await this.storage.get("offlineMode")

    ///////////////////////////////////// TEST - SACAR///////////////////////////////////
    this.inventarioService.clearStorageObject();
    // 21-02-2024T16:35
    // console.log(this.localStorageService.getObjectData(this.storageObj));
    // console.log(this.localStorageService.filterObjectDataByAttr(this.storageObj,'processDate','22-02-2024T09:34'));
    // console.log(this.localStorageService.filterObjectDataByDetalleValue(this.storageObj,'inv_camara','18'));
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
    ionViewWillEnter(){
      this.prodExiste = true;
      this.storage.create();
      this.calcOutOfSync();
      this.scannedResult = '' ;
      this.codeInfo = {};
      this.getLocalStorageConfig();
    //  await  this.inventarioService.createTag(this.actualProcessDateTime);f

      // this.getAPICamaras();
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

  // Metodo para ir a la pantalla de reporte del scanner usando el router
  goToScanReports() {
    this.router.navigate(['/scan-reports',  JSON.stringify(this.allScans)]);
  }

  goToLanding() {
    this.router.navigate(['/landing']);
  }

    // Metodo para minimizar la app, android no permite cerrar applicaciones a la fuerza
    closeApp() {
      navigator.app.exitApp();
    }

  // Inicializo configuraciones del local storage
  // async setConfigLocalStorage (){
  //   try {
  //   this.storage.set("useWifi", true);
  //   this.storage.set("useMobile", true);
  //   } catch (error) {
  //   this.alertService.presentGenericAlert('Ha ocurrido un error al almacenar los parametros iniciales de configuración, la aplicación puede dejar de funcionar.');
  //   }
  // }

  // Obtengo configuraciones del local storage
  // TODO: metodos para manejar configuraciones en el local storage
  async getLocalStorageConfig (){
    try {
      this.colectoraMode = await this.storage.get('colectoraMode')? true : false;
      this.lectorMode = await this.storage.get('lectorMode')? true : false ;
      this.offlineMode = await this.storage.get('offlineMode')? true : false;

    } catch (error) {
    this.alertService.presentGenericAlert('Ha ocurrido un error al obtener los parametros iniciales de configuración, la aplicación puede dejar de funcionar.');
    }
  }

  isNumber(string: string): boolean {
    // Usa una expresión regular para verificar que la cadena contenga solo dígitos
    const regex = /^[0-9]+$/;
    return regex.test(string);
  }

  // 90602628000
  async getCodeData(){
    // alert(await this.storage.get("offlineMode"));

   

    this.codeInfo.art_denom = "S/D";
    this.prodExiste = false;
    this.resolvingScan = true;


    if(this.codeText != ""){
      this.vibration.vibrate([1001]);
      this.scannedResult = this.codeText;
    }
    if(!this.isNumber(this.scannedResult)){
      this.resolvingScan = false;
      this.codeInfo.art_denom = "Formato inválido";
      this.vibration.vibrate([1001,300,1001,300,1001]);
      if(this.lectorMode) {
        this.scanManualSearch.setFocus();
      }
      // this.scanManualSearch.setFocus();
      this.codeText = "";
      this.refreshModel();
      return;
    }

     // Si estoy en modo offline agrego al listado sin pegarle a la API
     if(await this.storage.get("offlineMode") === true){
      this.scannedResult = this.codeText;
      this.codeInfo.art_denom = "Producto agregado al listado a sincronizar";
      this.prodExiste = true;
    this.resolvingScan = false;

      let inventarioData = {
        "procesado": false,
        "resultado": "",
        "detalle": {
          "inv_fecha": this.scanDate,
          "pro_numero": this.scannedResult,
          "pro_item": "",
          "inv_camara": this.selectedCId
        }
      };

      // this.inventarioService.addDetailToTag(this.actualProcessDateTime,inventarioData);
      this.inventarioService.addStorageData(this.actualProcessTag,this.actualProcessDateTime,inventarioData);
      this.codeText = '';
      setTimeout(()=>{
        this.scanManualSearch.setFocus();
      },250);

      // TODO: mostrar info del codigo que agregue offline (en amarillo?)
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
    this.resolvingScan = false;
      // if(res['obj'] !=null && res['obj'].length == 1){
        if(res['obj'] !=null){

        this.codeInfo = res['obj'];
        this.prodExiste = true;


        // Genero datos para el post a inventario
        this.scannedArtDenom = res['obj']['art_denom'];
        this.scannedArtCodigo = this.scannedResult; // Para mostrarlo en la tarjeta de resultado
        this.scannedProKilos= res['obj']['pro_kilos'];
        this.scannedProNumber = res['obj']['pro_numero'];
        this.scannedProItem = res['obj']['pro_item'];

        let inventarioData = {
          "procesado": true,
          "resultado": "",
          "detalle": {
            "inv_fecha": this.scanDate,
            "pro_numero": this.scannedResult,
            "pro_item": "",
            "inv_camara": this.selectedCId
          }
        };
        this.inventarioService.addStorageData(this.actualProcessTag,this.actualProcessDateTime,inventarioData);
        this.insertarInventario();
      }else{
        setTimeout(()=>{
          this.scanManualSearch.setFocus();
        },250);
      }
      // else if(res.length > 1){

      //   // TODO: definir como muesro (si es que muestro) cuando es un correlativo
      //   this.codeInfo = res[0];
      //   this.prodExiste = true;
      // } 
      

    },
    (error: HttpErrorResponse) => {
    this.resolvingScan = false;
    // alert("ERROR GET");
    // alert(JSON.stringify(error));
    this.scannedResult = this.codeText;
    this.codeInfo.art_denom = error.error;

      // Este caso solamente aplica para un error 404, el resto de los errores el servicio HTTP pone el 
      // offlineMode en true y lo resuelve antes de hacer el get
      let inventarioData = {
        "procesado": false,
        "resultado": "",
        "detalle": {
          "inv_fecha": this.scanDate,
          "pro_numero": this.scannedResult,
          "pro_item": "",
          "inv_camara": this.selectedCId
        }
      };

      this.inventarioService.addStorageData(this.actualProcessTag,this.actualProcessDateTime,inventarioData);
    });
  }

  insertarInventario(){
    let postData = {
      "inv_fecha": this.scanDate,
      "pro_numero": this.scannedProNumber,
      "pro_item": this.scannedProItem ,
      "inv_camara": this.selectedCId
    };
    alert(JSON.stringify(postData));
    this.httpC.post(Uris.URI_INVENTARIO_INSERTAR, postData)
    .pipe(
      finalize(() => {

      })
    )
    .subscribe( res => {
      if(res.ok === false){
      this.codeInfo.art_denom += "( "+ res.alertas[0] +" )";
      }
        this.resolvingScan = false;

      // TODO:manejo de respuestas (ok, error), en producto duplicados en postman veo bien la respuesta, aca el post no devuelve nada
    },
    (error: HttpErrorResponse) => {

      this.resolvingScan = false;
      this.scannedResult = this.codeText;
      this.codeInfo.art_denom = error.error;
      this.refreshModel();
    });

    // Foco sobre el input para pode volver a escanear con el lector
    if(this.lectorMode) this.scanManualSearch.setFocus();
    this.refreshModel();
}



  // Metodo para calcular los escaneos hechos fuera de linea
  calcOutOfSync(){
    
    // Obtengo los escaneos del local storage para la sesion activa
    this.sessionScans =  JSON.parse(localStorage.getItem("sessionScansObj") || '[]');
    this.sessionScans.forEach((code: any) => {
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


  // REHACER ESTOS METODOS EN BASE AL OBJETO NUEVO "inventarioObj" que maneja bandera "processed"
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

  // Obtengo denominacion de la camara para enviarlo a la pantalla de escaneo como parametro
  setCamaraSelected(event: any) {
    this.selectedCId = parseInt(event.target.value);
    this.selectedCDenom = this.listadoCamaras.find((camara: { cam_codigo: any; }) => camara.cam_codigo === this.selectedCId);
    this.selectedCDenom =this.selectedCDenom.cam_denom;
    setTimeout(()=>{
      this.scanManualSearch.setFocus();
    }, 500);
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

  resetProduct(){
    this.scannedArtDenom = "S/D",
    this.scannedArtCodigo = this.scannedResult;
    this.scannedProNumber = 0;
    this.scannedProItem = 0;
    this.scannedProKilos = 0;
  }

}


