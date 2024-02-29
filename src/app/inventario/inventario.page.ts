import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { HttpErrorResponse, } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { MenuController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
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
  scannedArtResult : string = "";
  scannedProNumber: number = 0;
  scannedProItem: number = 0;
  scannedProKilos: number = 0;
  resolvingScan: boolean = false;
  storageObj: string = "inventarioObj";
  errorsToday: number = 0;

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
    private utilesService: UtilesService,
    private activatedRoute: ActivatedRoute,

    ) {}

    async ngOnInit() {

      // Inicializo el storage
      await this.storage.create();
      
      // Obtengo configuraciones desde el local storage 
      // TODO: analizar si lo necesito
      // this.getLocalStorageConfig();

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
      // if(this.lectorMode) {
      //   this.scanManualSearch.setFocus();
      // }
      // this.refreshModel();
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
      if(!this.activatedRoute.snapshot.paramMap.get('scanDate')){
        this.scanDate =  new Date(new Date().setDate(new Date().getDate())).toISOString(); 
        this.setScanDate();
      }
     
      this.refreshModel();
    }, 250);

    if(this.activatedRoute.snapshot.paramMap.get('scannedCode')){
      this.codeText = this.activatedRoute.snapshot.paramMap.get('scannedCode');
      this.scanDate = this.activatedRoute.snapshot.paramMap.get('scanDate')
      this.selectedCId = parseInt(this.activatedRoute.snapshot.paramMap.get('selectedCId')||'');
      setTimeout(()=>{
        this.refreshModel();
      }, 250)
      this.getCodeData();
    }

    // TEST-SACAR
    // this.localStorageService.clearObjectData(this.storageObj);
    ////

    this.actualProcess = localStorage.getItem("actualProcess") || "";
    this.actualProcessTag = localStorage.getItem("actualProcessTag") || "";
    this.actualProcessDateTime = localStorage.getItem("actualProcessDateTime") || "";
    this.offlineMode = await this.storage.get("offlineMode");
    this.colectoraMode = await this.storage.get('colectoraMode')? true : false;
    this.lectorMode = await this.storage.get('lectorMode')? true : false ;
    this.errorsToday =  this.localStorageService.getScansQttyByObjStatusDate(this.storageObj);
    // alert(this.errorsToday);
    this.listadoCamaras = await this.camarasService.getCamaras();
    // alert(JSON.stringify(this.listadoCamaras));
    // this.listadoCamaras = JSON.parse('[{"cam_codigo":3,"cam_denom":"Cámara  3"},{"cam_codigo":0,"cam_denom":"Camara 0 Consumo"},{"cam_codigo":11,"cam_denom":"Cámara 11"},{"cam_codigo":12,"cam_denom":"Cámara 12"},{"cam_codigo":13,"cam_denom":"Cámara 13"},{"cam_codigo":14,"cam_denom":"Cámara 14"},{"cam_codigo":15,"cam_denom":"Cámara 15"},{"cam_codigo":16,"cam_denom":"Cámara 16"},{"cam_codigo":17,"cam_denom":"Cámara 17"},{"cam_codigo":18,"cam_denom":"Cámara 18"},{"cam_codigo":19,"cam_denom":"Cámara 19"},{"cam_codigo":20,"cam_denom":"Cámara 20"},{"cam_codigo":21,"cam_denom":"Cámara 21"},{"cam_codigo":22,"cam_denom":"Cámara 22"},{"cam_codigo":4,"cam_denom":"Cámara 4"},{"cam_codigo":5,"cam_denom":"Cámara 5"},{"cam_codigo":6,"cam_denom":"Cámara 6"},{"cam_codigo":7,"cam_denom":"Cámara 7 "},{"cam_codigo":9,"cam_denom":"Cámara 9"}]');

  }

    ionViewWillEnter(){
      this.prodExiste = true;
      this.storage.create();
      // this.calcOutOfSync();
      this.scannedResult = '' ;
      this.codeInfo = {};
      // this.getLocalStorageConfig();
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
  // goToScanner() {
  //   this.router.navigate(['/scanner', this.scanDate, this.formattedDate, this.selectedCId, this.selectedCDenom, this.offlineMode]);
  // }

  goToCameraScanner(){
      this.router.navigate(['/barcode-scanning/',this.scanDate,this.selectedCId]);
  }

  // Metodo para ir a la pantalla de reporte del scanner usando el router
  goToScanReports() {
    this.router.navigate(['/scan-reports',  this.storageObj]);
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
  // async getLocalStorageConfig (){
  //   try {
  //     this.colectoraMode = await this.storage.get('colectoraMode')? true : false;
  //     this.lectorMode = await this.storage.get('lectorMode')? true : false ;
  //     this.offlineMode = await this.storage.get('offlineMode')? true : false;

  //   } catch (error) {
  //   this.alertService.presentGenericAlert('Ha ocurrido un error al obtener los parametros iniciales de configuración, la aplicación puede dejar de funcionar.');
  //   }
  // }

  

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
          "numeroScanner": this.scannedResult,
          "inv_camara": this.selectedCId,
          "art_denom": "",
          "pro_kilos": 0,
          "pro_numero": 0,
          "pro_item": 0
        }
      };

      // this.inventarioService.addDetailToTag(this.actualProcessDateTime,inventarioData);
      this.inventarioService.addStorageData(this.actualProcessTag,this.actualProcessDateTime,inventarioData);
      this.codeText = '';

      // Recalculo los errores para refrescar el front
      this.errorsToday =  this.localStorageService.getScansQttyByObjStatusDate(this.storageObj);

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
        setTimeout(()=>{
          if(this.lectorMode) {
            this.scanManualSearch.setFocus();
          }
          this.errorsToday =  this.localStorageService.getScansQttyByObjStatusDate(this.storageObj);
          this.refreshModel();  
        },250);

      })
    )
    .subscribe( res => {
    this.resolvingScan = false;
    if(res.pro_numero != ""){

      // alert(JSON.stringify(res));

        this.codeInfo = res;
        this.prodExiste = true;


        // Genero datos para el post a inventario
        this.scannedArtDenom = res.art_denom;
        this.scannedArtCodigo = this.scannedResult; // Para mostrarlo en la tarjeta de resultado
        // this.scannedArtResult = this.scannedResult; // Para mostrarlo en la tarjeta de resultado
        this.scannedProKilos= res.pro_kilos;
        this.scannedProNumber = res.pro_numero;
        this.scannedProItem = res.pro_item;


        let inventarioData = {
          "procesado": true,
          "resultado": "",
          "detalle": {
            "inv_fecha": this.scanDate,
            "numeroScanner": this.scannedResult,
            "inv_camara": this.selectedCId,
            "art_denom": this.scannedArtDenom,
            "pro_kilos": this.scannedProKilos,
            "pro_numero": this.scannedProNumber,
            "pro_item": this.scannedProItem
          }
        };
        this.inventarioService.addStorageData(this.actualProcessTag,this.actualProcessDateTime,inventarioData);
        this.insertarInventario();
      }
      else{
        setTimeout(()=>{
          this.scanManualSearch.setFocus();
        },250);
      }


    },
    (error: HttpErrorResponse) => {

    this.resolvingScan = false;
    // alert("ERROR GET");
    // alert(JSON.stringify(error));
    this.scannedResult = this.codeText;
    this.codeInfo.art_denom = "El producto no fue encontrado";
    this.scannedArtResult = "";

      // Este caso solamente aplica para un error 404, el resto de los errores el servicio HTTP pone el 
      // offlineMode en true y lo resuelve antes de hacer el get
      // let inventarioData = {
      //   "procesado": false,
      //   "resultado": "",
      //   "detalle": {
      //     "inv_fecha": this.scanDate,
      //     "numeroScanner": this.scannedResult,
      //     "inv_camara": this.selectedCId,
      //     "art_denom": "" ,
      //     "pro_kilos": 0,
      //     "pro_numero": 0,
      //     "pro_item": 0
      //   }
      // };

      setTimeout(()=>{
        this.scanManualSearch.setFocus();
      },250);

      // this.inventarioService.addStorageData(this.actualProcessTag,this.actualProcessDateTime,inventarioData);
    });
  }

  insertarInventario(){

    let postData = {
      "procesado": false,
      "resultado": "",
      "detalle": {
        "inv_fecha": this.scanDate,
        "numeroScanner": this.scannedResult,
        "inv_camara": this.selectedCId,
        "art_denom": this.scannedArtDenom,
        "pro_kilos": this.scannedProKilos
      }
    };

    // console.log(JSON.stringify(postData));
    this.httpC.post(Uris.URI_INVENTARIO, postData)
    .pipe(
      finalize(() => {

      })
    )
    .subscribe( res => {
      this.scannedArtResult = "";
      if(res.ok === false){
        // console.log(res.alertas[0]);
      // this.codeInfo.art_denom += "( "+ res.alertas[0] +" )";
      this.scannedArtResult = res.alertas[0];
      }
      this.scannedArtResult = res.resultado;

        this.resolvingScan = false;

      // TODO:manejo de respuestas (ok, error), en producto duplicados en postman veo bien la respuesta, aca el post no devuelve nada
    },
    (error: HttpErrorResponse) => {

      this.resolvingScan = false;
      this.scannedResult = this.codeText;
      this.codeInfo.art_denom = "Error al insertar el producto";
      this.refreshModel();
    });

    // Foco sobre el input para pode volver a escanear con el lector
    if(this.lectorMode) this.scanManualSearch.setFocus();
    this.refreshModel();
}



  // Metodo para calcular los escaneos hechos fuera de linea
  // calcOutOfSync(){
    
  //   // Obtengo los escaneos del local storage para la sesion activa
  //   this.sessionScans =  JSON.parse(localStorage.getItem("sessionScansObj") || '[]');
  //   this.sessionScans.forEach((code: any) => {
  //   });

  //   // Almaceno los scans de la sesion con los scan generales
  //   this.allScans =  JSON.parse(localStorage.getItem("allScans") || '[]');
  //   this.sessionScans.forEach((code: any) => {
  //     this.allScans.push(code);
  //   });
  //   localStorage.setItem("allScans",JSON.stringify(this.allScans));
  //   localStorage.removeItem("sessionScansObj");

  //   // Valido cantidad de escaneos pendientes para el color del badge
  //   this.outOfSyncProducts = this.getErrorScansQtty();
  //   this.syncedProducts = this.getSyncedScansQtty();
  //   if(this.outOfSyncProducts >0){
  //     this.outOfSyncBadgeColor = "danger";
  //   }else{
  //     this.outOfSyncBadgeColor = "success";
  //   }
  // }


  // // REHACER ESTOS METODOS EN BASE AL OBJETO NUEVO "inventarioObj" que maneja bandera "processed"
  // getErrorScansQtty(){
  //   let qtty = 0;
  //   this.allScans.forEach((element: any) => {
  //     if(element.status == "danger"){
  //       qtty ++;
  //     }
  //   });
  //   return qtty;
  // }

  // getSyncedScansQtty(){
  //   let qtty = 0;
  //   this.allScans.forEach((element: any) => {
  //     if(element.status == "success"){
  //       qtty ++;
  //     }
  //   });
  //   return qtty;
  // }

  // Obtengo denominacion de la camara para enviarlo a la pantalla de escaneo como parametro
  setCamaraSelected(event: any) {
    this.selectedCId = parseInt(event.target.value);
    this.selectedCDenom = this.listadoCamaras.find((camara: { cam_codigo: any; }) => camara.cam_codigo === this.selectedCId);
    this.selectedCDenom =this.selectedCDenom.cam_denom;
    if(this.lectorMode){
      setTimeout(()=>{
        this.scanManualSearch.setFocus();
      }, 500);
    }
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


