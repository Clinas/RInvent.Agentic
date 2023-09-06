import { AfterViewChecked, ChangeDetectorRef,Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
// import { BarcodeScanner } from '@capacitor-community/barcode-scanner';
import { HttpClient, HttpErrorResponse, HttpHeaders, } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { IonInput, MenuController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';
import { Platform } from '@ionic/angular';
import { HostListener } from '@angular/core';
import { Network } from '@capacitor/network';
import { Vibration } from '@awesome-cordova-plugins/vibration/ngx';
import { finalize } from 'rxjs';
import { Plugins } from '@capacitor/core';
import { formatDate } from '@angular/common';

// Puede ser util parsa la version que no es modo lector
const { Keyboard } = Plugins;

@Component({
  selector: 'app-scanner',
  templateUrl: './scanner.page.html',
  styleUrls: ['./scanner.page.scss'],
})
export class ScannerPage implements OnInit, OnDestroy, AfterViewChecked  {
  @ViewChild('scanResultInput') scanResultInput: any;

   scannedResult : any ;
   scannedArtDenom : string = "S/D" ;
   scannedArtCodigo : string = "";
  content_visibility:string = "";
  codeInfo: any;
  errorMessage: any;
  showButtons: boolean = true;
  codeText: string = "";
  selectedCId: any;
  selectedCDenom: any;
  scanDate: any;
  scanDateUnformatted: any;
  maxCalendarDate: any;
  minCalendarDate: any;
  fromSettingsUrlAPI: any;
  scansList: string [] = [];
  scansListObj: any = [];
  offlineMode: any;
  lectorMode: boolean = false; 
  scannerDelay: number = 2;
  scannedProNumber: number = 0;
  scannedProItem: number = 0;
  scannedProKilos: number = 0;
  repeatedScan: boolean = false;
  productInvalid: boolean = false;
  selectedProductToSend: any;
  detalleProductoAPI: any = [];
  uriApi: string = '';
  uriGETEscaneos: string ="";
  uriPOSTInventariosInsertar: string ="";
  isContentLoaded: boolean = false;
  formattedDate: any;
  resolvingScan: boolean = false;

  constructor(
    private httpC: HttpClient,
    private storage: Storage,
    private menuCtrl: MenuController,
    private router: Router,
    private alertController: AlertController,
    private activatedRoute: ActivatedRoute,
    private platform: Platform,
    private vibration: Vibration,
    private cdRef:ChangeDetectorRef
    ) { }

  async ngOnInit() {

    if(this.activatedRoute.snapshot.paramMap.get('code')){
      setTimeout(()=>{ console.log("Returning from camera scan")},250);
    }

    // alert("INIT");
    await this.storage.create();

    // Si no es modo lector inicio el escaneo
    // TODO: crear metodo para que detecte el click del gatillo en el "modo lector"
    this.lectorMode = await this.storage.get('lectorMode') || false;
    if(!this.lectorMode){
      // this.startScan();
    }

    // alert("LEO PARAMS");

    this.selectedCId = this.activatedRoute.snapshot.paramMap.get('selectedCId') || "";
    this.selectedCDenom = this.activatedRoute.snapshot.paramMap.get('selectedCDenom') || "";
    this.scanDate = this.activatedRoute.snapshot.paramMap.get('scanDate') || "";
    this.scanDateUnformatted = this.activatedRoute.snapshot.paramMap.get('scanDateUnformatted') || "";
    this.offlineMode = this.activatedRoute.snapshot.paramMap.get('offlineMode') || false;
    if(this.activatedRoute.snapshot.paramMap.get('code')){
      this.scannedResult = this.activatedRoute.snapshot.paramMap.get('code') || "";
      // this.processManualScan();
    }

    this.scannerDelay = await this.storage.get('scannerDelay') > 0? await this.storage.get('scannerDelay') : this.scannerDelay * 1000;

      // Traigo las URI para la api
      this.uriGETEscaneos = localStorage.getItem('uriGETEscaneos') || ""; 
      this.uriPOSTInventariosInsertar = localStorage.getItem('uriPOSTInventariosInsertar') || ""; 
      if(this.lectorMode) this.scanResultInput.setFocus();

  }

  public ngAfterViewChecked(): void {
    if (this.isContentLoaded) {
      if(this.lectorMode) this.scanResultInput.setFocus();
        this.refreshModel();
    }
  }

  ionViewDidEnter() {
    // alert("ENTRO");

    this.isContentLoaded = true;

    // Cuando vuelve del escaner de camara deberia recibir estos datos (y mandarlos cuando ruteo de aca a la camara)
    this.selectedCId = this.activatedRoute.snapshot.paramMap.get('selectedCId') || "";
    this.selectedCDenom = this.activatedRoute.snapshot.paramMap.get('selectedCDenom') || "";
    this.scanDate = this.activatedRoute.snapshot.paramMap.get('scanDate') || "";
    this.scanDateUnformatted = this.activatedRoute.snapshot.paramMap.get('scanDateUnformatted') || "";
    this.offlineMode = this.activatedRoute.snapshot.paramMap.get('offlineMode') || false;

    if(this.activatedRoute.snapshot.paramMap.get('code')){
      this.scannedResult = this.activatedRoute.snapshot.paramMap.get('code') || "";
      this.processManualScan();
      }
  }
  
  // ngAfterViewInit() {
  //   alert(this.scanDate +' - ' + this.scanDateUnformatted +' - ' + this.selectedCId +' - ' + this.selectedCDenom +' - ' + this.offlineMode);
  // }

  async ngOnDestroy() {
    // this.stopScan();
  }

  goToHome() {
    this.scannedResult = false;
    this.codeText = "";
    // this.stopScan();
    this.router.navigate(['/home']);
  }

  // async checkPermission(){
  //   try{
  //       const status = await BarcodeScanner.checkPermission({ force : true});
  //       if(status.granted){
  //         return true;
  //       }
  //       return false;
  //   }catch(e){
  //       console.log(e);
  //       return false;
  //   }
  // }

    // Obtengo fecha del calendario para enviarlo a la pantalla de escaneo como parametro y llamo funcion custom de formateo
    setScanDate() {
      this.formattedDate = this.formatCustomDate(this.scanDate, "dd/MM/yyyy", 'en-US');
    }
  
    formatCustomDate(date: string, format: string = "dd/MM/yyyy", tz: 'en-US'): string {
      const formatted = formatDate(date, format, tz);
      return formatted;
    }

  goToCameraScanner(){
    setTimeout(()=>{
    //  alert(this.scanDate +' - ' + this.scanDateUnformatted +' - ' + this.selectedCId +' - ' + this.selectedCDenom +' - ' + this.offlineMode);
      this.router.navigate(['/barcode-scanning', this.scanDate, this.scanDateUnformatted, this.selectedCId, this.selectedCDenom, this.offlineMode]);
    },250);
  }

    // POPUPS para alertas
    async presentGenericAlert(msg: string='') {
      const alert = await this.alertController.create({
        message: msg,
        cssClass​:'alertDanger',
        backdropDismiss: true,
        buttons: [{
          text: 'OK'
        }],
      });
      await alert.present();
      setTimeout(()=>{
        alert.dismiss();
      }, 3000);
    }

    async presentGenericSuccess(msg: string='') {
      const alert = await this.alertController.create({
        message: msg,
        cssClass​:'alertSuccess',
        backdropDismiss: true,
        buttons: [{
          text: 'OK'
        }],
      });
      await alert.present();
      setTimeout(()=>{
        alert.dismiss();
      }, 3000);
    }

    async presentAlertNoURI() {
      const alert = await this.alertController.create({
        message: 'Error al leer la URI en la configuración para la API, por favor configure una URI válida e intente nuevamente',
        cssClass​:'alertDanger',
        backdropDismiss: true,
        buttons: [{
          text: 'OK'
        }],
      });
      await alert.present();
    }

    async mostrarPopupSeleccionProducto() {

      // TODO: esto tine que venir de lo que devuelve la api con el escaneo
      // this.detalleProductoAPI = [
      //   { id: 1, art_denom: 'Opción 1', seleccionado: false },
      //   { id: 2, art_denom: 'Opción 2', seleccionado: false },
      //   { id: 3, art_denom: 'Opción 3', seleccionado: false },
      //   // Agrega más opciones según tu necesidad
      // ];
      // this.detalleProductoAPI.push({pro_numero: res[index].pro_numero, pro_item: res[index].pro_item, art_denom: res[index].art_denom, seleccionado: false});

      const alert = await this.alertController.create({
        header: 'Seleccione producto',
        cssClass: 'custom-popup-seleccion-productos',
        // cssClass: 'ion-color-white',
        backdropDismiss: false,
        id: "alert-select-product",
        inputs: this.detalleProductoAPI.map((opcion: { pro_numero: number; pro_item: number; art_denom: string; pro_kilos: number }) => ({
          name: 'opcion',
          type: 'radio',
          label: opcion.art_denom + " - "+ opcion.pro_kilos + "Kg",
          value:{ pro_numero: opcion.pro_numero, pro_item: opcion.pro_item, art_denom: opcion.art_denom, pro_kilos: opcion.pro_kilos },
          checked: false
        })),
        buttons: [
          {
            text: 'Cancelar',
            handler: () => {
              // TODO: aca deberia llamar a reScan() ya que se cancela la seleccion del producto, analizar
              this.reScan('',true);
            },
            role: 'cancel',
            cssClass: 'secondary'
          },
          {

            // TODO: el boton deberia estar deshabilitado si no se selecciona ningun producto (por defecto deberia venir sin producto seleccionado)
            text: 'Aceptar', 
            handler: (selectedOption: any) => {
              if(!selectedOption){
                this.presentAlertEmptyProduct();
                return;
              } 
              this.selectedProductToSend = selectedOption;
              this.sendProductSelected();
            }
          }
        ]
      });

      await alert.present();
    }

    async presentAlertEmptyProduct() {
      const alert = await this.alertController.create({
        message: 'Por favor seleccione un producto',
        cssClass​:'alertDanger',
        backdropDismiss: true,
        buttons: [{
          text: 'OK',
          handler: () => {
            this.mostrarPopupSeleccionProducto();
          }
        }],
      });
      await alert.present();
    }

   

  sendProductSelected() {
    // alert(JSON.stringify(this.selectedProductToSend));
    this.scannedArtDenom = this.selectedProductToSend.art_denom;
    this.scannedProKilos= this.selectedProductToSend.pro_kilos;
    this.scannedProNumber = this.selectedProductToSend.pro_numero;
    this.scannedProItem = this.selectedProductToSend.pro_item;
    this.sendCodeData();
  }
  

  // BARCODE
//   async startScan() {


//       // Valido que tenga una URI para la API
//       if(!localStorage.getItem('urlAPI')){
//         this.stopScan();
//         this.presentGenericAlert("'Error al leer la URI en la configuración para la API, por favor configure una URI válida e intente nuevamente'");
//         //this.presentAlertNoURI();
//         this.goToHome();
//       }

//       try {
// /*
//         this.scannedResult=90600191600; // Producto
//         this.scannedResult = 554103; // Correlativo

//         alert("SCANNED: "+this.scannedResult);

//         // TEST -- COMENTAR CUANDO ESTE EN LA RED DE RINFORMATICOS CON EL CELU (NO LANZA EL SCANNER CON ESTO)
//         var baseGetEscaneosURL =localStorage.getItem('urlAPI')+ this.uriGETEscaneos + this.scannedResult;
//           this.httpC.get<any>(baseGetEscaneosURL)
//           .subscribe( res => {

//             if(res.length == 1){

//               // ES PRODUCTO
//               alert("Es producto: "+ JSON.stringify(res));
//               this.scannedArtDenom = res[0].art_denom;
//               this.scannedProKilos= res[0].pro_kilos;
//               this.scannedProNumber = res[0].pro_numero;
//               this.scannedProItem = res[0].pro_item;
//               this.sendCodeData();

//             }else{

//               // ES CORRELATIVO, tengo que elegir del popup el producto
//               this.detalleProductoAPI = [];
//               for(let index = 0; index < res.length; index++){
//                 console.log(res[index].pro_numero);
//                 this.detalleProductoAPI.push({
//                   pro_numero: res[index].pro_numero, 
//                   pro_item: res[index].pro_item, 
//                   pro_identif: res[index].pro_identif,
//                   art_codigo: res[index].art_codigo, 
//                   art_denom: res[index].art_denom, 
//                   pro_kilos: res[index].pro_kilos,
//                   pro_fecha: res[index].pro_fecha, 
//                   seleccionado: false
//                 });
//               }
              
//               // alert(this.detalleProductoAPI);
//               this.mostrarPopupSeleccionProducto();
//               }

//             }
//             ,(error) => {
//                 alert(JSON.stringify("ERROR API escaneos): "+error.message));
//               });

//               return;
// */
//               // ----------------------->>> FIN TEST


//             //throw new Error("ERROR EN CONEXION DE LA API");
//             const permission = await this.checkPermission();
//             if(!permission) {
//               return;
//             } 


//             this.showButtons = false;
//             await BarcodeScanner.hideBackground();
//             document.querySelector('body')?.classList.add('scanner-active');
//             this.content_visibility = 'hidden';

//             const result = await BarcodeScanner.startScan();
//             BarcodeScanner.showBackground();
//             // BarcodeScanner.enableTorch(); // Prendo linterna
//             // BarcodeScanner.disableTorch(); // Apgo linterna
//             //BarcodeScanner.toggleTorch(); // Toggle de linterna
//             document.querySelector('body')?.classList.remove('scanner-active');
//             if(result?.hasContent) {

//               // Vibracion cuando hace el escaneo 
//               // TODO: No funciona conmenos de 1001 milisegundos en mi celular, analizar
//               this.vibration.vibrate([1001]);
//               this.content_visibility = 'visible';

//               this.scannedResult = result.content;

//             // --> TEST
//             //this.scannedResult=90600191600; // Producto
//             //  this.scannedResult = 554103; // Correlativo
//              // <-- TEST

//                     // Envio el codigo al /escaneo para saber si es el producto o un correlativo
//              // La URI devuelve uno (producto) o mas (correlativos) items
//             var baseGetEscaneosURL =localStorage.getItem('urlAPI')+this.uriGETEscaneos + this.scannedResult;
//             this.httpC.get<any>(baseGetEscaneosURL)
//             .subscribe( res => {
             
//               if(res.length == 1){

//                 // ES PRODUCTO
//                 // alert("PRODUCTO: "+ JSON.stringify(res));
//                 this.scannedArtDenom = res[0].art_denom;
//                 this.scannedProKilos= res[0].pro_kilos;
//                 this.scannedProNumber = res[0].pro_numero;
//                 this.scannedProItem = res[0].pro_item;
//                 this.sendCodeData();
  
//               }else if(res.length > 1){
  
//                 // ES CORRELATIVO, tengo que elegir del popup el producto
//                 // alert("CORRELATIVO: "+ JSON.stringify(res));
//                 this.detalleProductoAPI = [];
//                 for(let index = 0; index < res.length; index++){
//                   console.log(res[index].pro_numero);
//                   this.detalleProductoAPI.push({
//                     pro_numero: res[index].pro_numero, 
//                     pro_item: res[index].pro_item, 
//                     pro_identif: res[index].pro_identif,
//                     art_codigo: res[index].art_codigo, 
//                     art_denom: res[index].art_denom, 
//                     pro_kilos: res[index].pro_kilos,
//                     pro_fecha: res[index].pro_fecha, 
//                     seleccionado: false
//                   });
//                 }                
//                 // alert(this.detalleProductoAPI);
//                 this.mostrarPopupSeleccionProducto();
//                 } else{

//                   // Producto NO ENCONTRADO
//                   this.presentGenericAlert("El código de producto no ha sido encontrado");
//                   this.reScan('', true);
//                }
        
//             }
//             ,(error) => {
//                 alert("ERROR GET ESCANEO: "+JSON.stringify(error.message));

//                 // TODO: esto me parece que no deberia ir al listado, ya que si no tengo datos del producto no se que sincronizar, a no ser que separe 
//                 // la sincronizacion de productos con datos y sin datos (los sin datos deberia ir y buscarlos nuevamente en escaneos)
//                 // UNA COSA SON LAS BUSQUEDAS OFFLINE Y OTRA QUE NO EXISTA EL PRODUCTO
//                 this.offlineMode = true;
//                 if(!this.lectorMode){
//                   setTimeout( () => {
//                     this.reScan("danger", true);
//                   }, this.scannerDelay);
//                 }
//               });


//               // Obtengo datos del codigo para mostrarlo en pantalla
//              // this.getCodeData(this.scannedResult);
    
//               // Hago el POST a la api SOLO si estoy online
//               //this.sendCodeData();
    
//             }
//           } catch(e) {
//             console.log(e);
//             this.errorMessage = e;
//             alert(this.errorMessage);
//             this.stopScan();
//           }
//         }

  // BARCODE
  
  async processManualScan() {

    this.resolvingScan = true;

    // Valido que tenga una URI para la API
    if(!localStorage.getItem('urlAPI')){
      // this.stopScan();
      this.presentGenericAlert("'Error al leer la URI en la configuración para la API, por favor configure una URI válida e intente nuevamente'");
      //this.presentAlertNoURI();
      this.goToHome();
    }
    try {
          this.showButtons = false;
         
                // Vibracion cuando hace el escaneo 
            // TODO: No funciona conmenos de 1001 milisegundos en mi celular, analizar
            this.vibration.vibrate([1001]);
            this.content_visibility = 'visible';

            // Envio el codigo al /escaneo para saber si es el producto o un correlativo
           // La URI devuelve uno (producto) o mas (correlativos) items
          var baseGetEscaneosURL =localStorage.getItem('urlAPI')+this.uriGETEscaneos + this.scannedResult;
          this.httpC.get<any>(baseGetEscaneosURL)
          .pipe(
            finalize(() => {

            })
          )
          .subscribe( res => {
          //  alert(JSON.stringify(res));
            if(res.length == 1){
              // ES PRODUCTO
              // alert("PRODUCTO: "+ JSON.stringify(res));
              this.scannedArtDenom = res[0].art_denom;
              this.scannedArtCodigo = this.scannedResult; // Para mostrarlo en la tarjeta de resultado
              this.scannedProKilos= res[0].pro_kilos;
              this.scannedProNumber = res[0].pro_numero;
              this.scannedProItem = res[0].pro_item;
              this.sendCodeData();

            }else if(res.length > 1){

              // ES CORRELATIVO, tengo que elegir del popup el producto
              // alert("CORRELATIVO: "+ JSON.stringify(res));
              this.detalleProductoAPI = [];
              for(let index = 0; index < res.length; index++){
                console.log(res[index].pro_numero);
                this.detalleProductoAPI.push({
                  pro_numero: res[index].pro_numero, 
                  pro_item: res[index].pro_item, 
                  pro_identif: res[index].pro_identif,
                  art_codigo: res[index].art_codigo, 
                  art_denom: res[index].art_denom, 
                  pro_kilos: res[index].pro_kilos,
                  pro_fecha: res[index].pro_fecha, 
                  seleccionado: false
                });
              }                
              // alert(this.detalleProductoAPI);
              this.mostrarPopupSeleccionProducto();
              } else{

                // Producto NO ENCONTRADO
                this.presentGenericAlert("El código de producto no ha sido encontrado");
                this.reScan('', true);
             }
      
          }
          ,(error) => {
              // alert("ERROR ESCANEO BARCODE: "+JSON.stringify(error.message));
            this.resetProduct();
            this.repeatedScan = false;
              // TODO: esto me parece que no deberia ir al listado, ya que si no tengo datos del producto no se que sincronizar, a no ser que separe 
              // la sincronizacion de productos con datos y sin datos (los sin datos deberia ir y buscarlos nuevamente en escaneos)
              // UNA COSA SON LAS BUSQUEDAS OFFLINE Y OTRA QUE NO EXISTA EL PRODUCTO
              // this.offlineMode = true;
              setTimeout( () => {
                // alert("RESCAN PROD NO EXISTE");
                this.reScan("danger", false);
              }, this.scannerDelay);

            });
       
        } catch(e) {
          console.log(e);
          this.errorMessage = e;
          alert("ERROR: "+this.errorMessage);
        }
        // this.scannedResult = '';
    
      }
        
        // TODO: analizar el stop cuando falla desde esta pagina (scanner), deberia volver al home
        stopScan() {
          // BarcodeScanner.showBackground();
          // BarcodeScanner.stopScan();
          document.querySelector('body')?.classList.remove('scanner-active');
          this.content_visibility = 'visible';
          this.showButtons = true;
        }

        reScan(colorScan: string ="success", ignore: boolean = false){

        // Validar el estado de red para marcar el producto en el listado en base a la conexion (para saber si hay que sincronizarlo)
        this.checkNetworkStatus();

        this.content_visibility = 'hidden';
          
          // TODO: obtener estado de la red para marcar como succes o danger el estado de la sincronizacion del escaneo en la lista
          let statusColor = colorScan;
          if(this.offlineMode == "true"){
            statusColor = "danger";
          }

          if(!this.repeatedScan && ignore === false){
            this.addScanToList(statusColor);
          }

          // BarcodeScanner.stopScan();
          // setTimeout(()=>{
            this.scannedResult = "";
            this.resolvingScan = false;
            this.refreshModel();
            if(this.lectorMode) this.scanResultInput.setFocus();

          // },500);


          // Lanzo el scanner solo si NO estoy en "modo lector"
          // if(!this.lectorMode){
          // // this.startScan();
          // }
        }
      
        sendCodeData(){

            this.productInvalid = false;
            this.repeatedScan = false;
            let color = "success";

            let postData = {
              "inv_fecha": this.scanDateUnformatted,
              "pro_numero": this.scannedProNumber,
              "pro_item": this.scannedProItem ,
              "inv_camara": parseInt(this.selectedCId)
            };

            //alert("INVENTARIAR: "+JSON.stringify(postData));
            let baseGetURL =localStorage.getItem('urlAPI')+ this.uriPOSTInventariosInsertar;
            //alert("DATA: "+JSON.stringify(postData));

            this.httpC.post<any>(baseGetURL, postData)
            .pipe(
              finalize(() => {
                // Código a ejecutar después de que se complete la solicitud HTTP
                if(!this.lectorMode){
                  setTimeout( () => {
                    this.reScan(color, false);
                  }, this.scannerDelay);
                }else{
                  if(!this.repeatedScan){
                    this.addScanToList(color);
                  }
                }     
              })
            )
            .subscribe( res => {
              // alert(JSON.stringify(res));
              // alert("SEND CODE TO API");

              // TODO:manejo de respuestas (ok, error), en producto duplicados en postman veo bien la respuesta, aca el post no devuelve nada
            },
            (error: HttpErrorResponse) => {
              // TODO: ver por que marca el subscribe como deprecated cuando uso la opcion de errores
              if (error.status === 400) {
                //const msgError = "El producto ya ha sido actualizado o no existe"
               // this.presentGenericAlert(error.error.mensaje);
              if(this.lectorMode) this.scanResultInput.setFocus();
                this.repeatedScan = true;
                
              } else if (error.status === 404) {

                // TODO: Joaquin va a generar un 404 cuando el producto no exista
                this.repeatedScan = false;

                
              } else {
                alert("Error al enviar el producto al inventario");
                //this.offlineMode = true;
              }
              this.productInvalid = true;
              this.offlineMode = true;
              color = "danger";

              this.scannedResult = "";
              this.refreshModel();
            });
            
            // Foco sobre el input para pode volver a escanear con el lector
            if(this.lectorMode) this.scanResultInput.setFocus();
            this.refreshModel();

            // Oculto teclado que se abre con el focus del campo de texto
            // Keyboard['hide']();

          // }
        }

        // getCodeData(data: any = []){
        //   //console.log("GET CODE INFO")

        //       // TODO: acomodar esto cuando Joaquin arme el nuevo endpoint en la API
        //     // Si es un array muestro pantalla para elegir el producto, sino desgloso los datos y los mando al GET
        //   if(data.length == 1){
        //     alert("ES PRODUCTO");
        //      // Desgloso los datos que vienen de la API (un solo producto)
        //     // this.scannedProNumber = 36882;
        //     // this.scannedProItem = 1;

        //   }else{

        //     // TODO: popup para seleccionar con que producto voy a trabajar
        //     alert("ES CORRELATIVO");

           
        //   }

        //   // El GET solo se lanza si hay conexion a internet
        //   if(this.offlineMode == "false"){
        //     this.scannedProNumber = 36882;
        //     this.scannedProItem = 1;

        //     var baseGetURL =localStorage.getItem('urlAPI')+"/productos/"+ this.scannedProNumber+"/"+this.scannedProItem;
        //     // {"pro_identif":999999,"art_codigo":38,"art_denom":"MEDIA RES TERNERO HEMBRA","pro_kilos":63,"pro_fecha":"2001-10-22T00:00:00"}
        //     this.httpC.get<any>(baseGetURL)
        //     .subscribe( res => {
        //       this.scannedArtDenom = res.art_denom;
        //       this.scannedArtCodigo = res.art_codigo;
              
        //       // Hago el POST a la api SOLO si estoy online
        //       this.sendCodeData();

        //         setTimeout( () => {
        //         this.reScan();
        //       }, this.scannerDelay);
        
        //       // TODO: Insertar inventario (try/catch) -> hacer rescan en el try
        //       // TODO: Actualizar camara producto
        
        //     }
        //     ,(error) => {
        
        //       // En caso de no tener respuesta levanto del local storage
        //       // TODO: ver por que demora tanto cuando no tengo respuesta, servidor de API lento?
        //         alert(JSON.stringify(error.message));
        //       });
        //   }else{
        //     this.scannedArtDenom = "Sin Datos";
        //     this.scannedArtCodigo ='';
        //     setTimeout( () => {
        //       this.reScan();
        //     }, this.scannerDelay);
        //   }
        //   this.codeText = "";
        // }

        resetProduct(){
          this.scannedArtDenom = "S/D",
          this.scannedArtCodigo = this.scannedResult;
          this.scannedProNumber = 0;
          this.scannedProItem = 0;
          this.scannedProKilos = 0;
        }

        // TODO: revisar que no este tomando solamente los que no vienen del popup de seleccion del producto
        addScanToList(status: string = "success"){
          // alert("ADD SCAN TO LIST");
          // const scanList = document.getElementById("scannerScanList");
          // if(scanList){
          //   scanList.style.opacity = "1";
          // }

          let listadoScans: any;
          let scanItem: any;
          // let infoCard: any;

          if( status != "success" ){
            this.resetProduct();
            // this.scannedArtDenom = "S/D",
            // this.scannedArtCodigo = "";
            // this.scannedProNumber = 0;
            // this.scannedProItem = 0;
            // this.scannedProKilos = 0;

            // TODO:  Validar que el escaneo no este en la lista? Esto lo resuelve el insert de la api en teoria una vez que mando a sincronizar
          }

          if(this.scannedResult!='') {
            this.scansListObj.push({
              scannedResult: this.scannedResult,
              status: status,
              scannedArtDenom: this.scannedArtDenom,
              scannedArtCodigo: this.scannedArtCodigo,
              scanDate: this.scanDate,
              selectedCDenom: this.selectedCDenom,
              selectedCId: this.selectedCId,
              scannedProNumber: this.scannedProNumber,
              scannedProItem: this.scannedProItem,
              scannedProKilos: this.scannedProKilos
            });
            this.scansList.push(this.scannedResult+"#"+status+"#"+this.scannedArtDenom+"#"+this.scannedArtCodigo+"#"+this.scanDate+"#"+this.selectedCDenom+"#"+this.selectedCId+"#"+this.scannedProNumber+"#"+this.scannedProItem+"#"+this.scannedProKilos);

          // infoCard = document.getElementById("infoCard");
          // infoCard.innerHTML = '<ion-text>';
          // infoCard.innerHTML +=  '<h1 class="">'+ this.scannedResult +'</h1>';
          // infoCard.innerHTML +=  '<h1 class="">'+ this.scannedArtDenom +'</h1>';
          // infoCard.innerHTML +=  '<h1 class="">'+ this.scannedProKilos +' Kg</h1>';
          // infoCard.innerHTML += '</ion-text>';

          }else{
            this.scansList = [];
          }
          // listadoScans = document.getElementById("barcodeList");
          // for (let index = this.scansListObj.length - 1; index >= 0; index--) {
          //   listadoScans.innerHTML+='<ion-item><ion-label color="'+this.scansListObj[index].status+
          //                                               '" class="fontListadoScanner">'+this.scansListObj[index].scannedResult+
          //                                               "-"+
          //                                               this.scansListObj[index].scannedArtDenom+
          //                                               "-"+
          //                                               this.scansListObj[index].scannedProKilos+' Kg</ion-label></ion-item>';
          //                                               alert("Agrego fila");
          // }

          // Agrego el scan al local storage
          // TODO: separar los que vienen OK con los que fallan ya sea por offline o por devolucion de la API
          localStorage.setItem("sessionScans",JSON.stringify(this.scansList));
          localStorage.setItem("sessionScansObj",JSON.stringify(this.scansListObj));

          // Limpio el resultado - En este momento solo queda la info de los escaneos en el listado de scans
          // setTimeout(()=>{
            this.scannedResult = "";
            this.resolvingScan = false;
            this.refreshModel();
            if(this.lectorMode) this.scanResultInput.setFocus();
            // },500);
        }

        // Si no tengo conexion o no tengo la URI de la API marco el escaneo como "danger", para sincronizar
        // TODO: analizar cuando falla la API por algun motivo
        async checkNetworkStatus() {
          const status = await Network.getStatus();
          if (status.connected){
            // alert('Escaneo disonible');
            this.offlineMode = false;
          } else {
            // alert('Desconectado');
            this.offlineMode = true;
          }
          
          this.refreshModel();
        }

        showScannedText(){
          alert("ENVIAR A LA API EL PRODUCTO");
        }

      // Metodo para actualizar el "scope"
      refreshModel(){

         // Esto es similaral $scope.$apply de Angular JS
        this.cdRef.detectChanges();
      }

       // Linterna
      // toggleTorch(){
      //  BarcodeScanner.toggleTorch();
      // }


        // Listener para el gatillo de la lectora
        // @HostListener('document:keydown', ['$event'])
        // handleKeyboardEvent(event: KeyboardEvent) { 
        //   if(event.key == 'Unidentified' && (this.lectorMode)){
        //     this.content_visibility = 'hidden';
        //     this.refreshModel();
        //     this.alertController.dismiss();
        //     this.startScan();
        //   }
        // }
}
