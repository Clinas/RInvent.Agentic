import { AfterViewChecked, ChangeDetectorRef,Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders, } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';
import { Platform } from '@ionic/angular';
import { Network } from '@capacitor/network';
import { Vibration } from '@awesome-cordova-plugins/vibration/ngx';
import { finalize } from 'rxjs';
import { formatDate } from '@angular/common';
import { HttpClientService } from '@app/services/htttp-client.service';
import { Uris } from '@app/utils/uris-app';


@Component({
  selector: 'app-scanner',
  templateUrl: './scanner.page.html',
  styleUrls: ['./scanner.page.scss'],
})
export class ScannerPage implements OnInit, AfterViewChecked  {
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
  scansList: any;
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
  processedCode: boolean = false;


  constructor(
    // private httpC: HttpClient,
    private httpC: HttpClientService,
    private storage: Storage,
    private router: Router,
    private alertController: AlertController,
    private activatedRoute: ActivatedRoute,
    private vibration: Vibration,
    private cdRef:ChangeDetectorRef
    ) { }

  async ngOnInit() {

    // if(this.activatedRoute.snapshot.paramMap.get('code')){
    //   setTimeout(()=>{ console.log("Returning from camera scan")},250);
    // }

    this.storage.create();

    // Si no es modo lector inicio el escaneo
    // TODO: crear metodo para que detecte el click del gatillo en el "modo lector"
    this.lectorMode = await this.storage.get('lectorMode') || false;
    this.selectedCId = this.activatedRoute.snapshot.paramMap.get('selectedCId') || "";
    this.selectedCDenom = this.activatedRoute.snapshot.paramMap.get('selectedCDenom') || "";
    this.scanDate = this.activatedRoute.snapshot.paramMap.get('scanDate') || "";
    this.scanDateUnformatted = this.activatedRoute.snapshot.paramMap.get('scanDateUnformatted') || "";
    this.offlineMode = this.activatedRoute.snapshot.paramMap.get('offlineMode') || false;
    if(this.activatedRoute.snapshot.paramMap.get('code')){
      this.scannedResult = this.activatedRoute.snapshot.paramMap.get('code') || "";
    }

    if(this.activatedRoute.snapshot.paramMap.get('scansList')){
      let scansList: any;
      scansList = this.activatedRoute.snapshot.paramMap.get('scansList');
      this.scansList = JSON.parse(scansList);
    }else{
     this.scansList = [];
    }

    if(this.activatedRoute.snapshot.paramMap.get('scansListObj')){
      let scansListObj: any = [];
      scansListObj = this.activatedRoute.snapshot.paramMap.get('scansListObj');
      this.scansListObj = JSON.parse(scansListObj);
    }else{
     this.scansListObj = [];
    }

    this.scannerDelay = await this.storage.get('scannerDelay') > 0? await this.storage.get('scannerDelay') : this.scannerDelay * 1000;

      // Traigo las URI para la api
      this.uriGETEscaneos = localStorage.getItem('uriGETEscaneos') || ""; 
      this.uriPOSTInventariosInsertar = localStorage.getItem('uriPOSTInventariosInsertar') || ""; 
  }

  public ngAfterViewChecked(): void {
    if (this.isContentLoaded) {
      if(this.lectorMode) this.scanResultInput.setFocus();
      this.refreshModel();
    }
  }

  ionViewDidEnter() {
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
  
  goToHome() {
    this.scannedResult = false;
    this.codeText = "";
    // this.stopScan();
    this.router.navigate(['/home']);
  }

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
      // alert("GOTO CAMERA");
    //  alert(this.scanDate +' - ' + this.scanDateUnformatted +' - ' + this.selectedCId +' - ' + this.selectedCDenom +' - ' + this.offlineMode);
      this.router.navigate(['/barcode-scanning', this.scanDate, this.scanDateUnformatted, this.selectedCId, this.selectedCDenom, this.offlineMode, JSON.stringify(this.scansList), JSON.stringify(this.scansListObj)]);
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
    this.scannedArtDenom = this.selectedProductToSend.art_denom;
    this.scannedProKilos= this.selectedProductToSend.pro_kilos;
    this.scannedProNumber = this.selectedProductToSend.pro_numero;
    this.scannedProItem = this.selectedProductToSend.pro_item;
    this.sendCodeData();
  }

  isNumber(string: string): boolean {
    // Usa una expresión regular para verificar que la cadena contenga solo dígitos
    const regex = /^[0-9]+$/;
    return regex.test(string);
  }

  async processManualScan() {
    this.resolvingScan = true;
    this.processedCode = false;

    // Valido que tenga una URI para la API
    if(!localStorage.getItem('urlAPI')){
      // this.stopScan();
      this.presentGenericAlert("'Error al leer la URI en la configuración para la API, por favor configure una URI válida e intente nuevamente'");
      //this.presentAlertNoURI();
      this.goToHome();
    }
    if(!this.isNumber(this.scannedResult)){

      // Tengo que regenerar los listados para no perderlos cuando el codigo es invalido
      this.scansListObj = JSON.parse(this.scansListObj); 
      this.scansList = JSON.parse(this.scansList); 

      this.vibration.vibrate([1001,300,1001,300,1001]);
      this.resetProduct();
      this.scannedArtDenom = "Formato inválido";
      this.resolvingScan = false;
      this.repeatedScan = false;
      this.refreshModel();
      if(this.lectorMode) this.scanResultInput.setFocus();
      return;
    }
    try {
          this.showButtons = false;
          this.processedCode = true;
         
                // Vibracion cuando hace el escaneo 
            // TODO: No funciona conmenos de 1001 milisegundos en mi celular, analizar
            this.vibration.vibrate([1001]);
            this.content_visibility = 'visible';

            // Envio el codigo al /escaneo para saber si es el producto o un correlativo
           // La URI devuelve uno (producto) o mas (correlativos) items
          // var baseGetEscaneosURL =localStorage.getItem('urlAPI')+this.uriGETEscaneos + this.scannedResult;
          // this.httpC.get<any>(baseGetEscaneosURL)
          this.httpC.get(Uris.URI_ESCANEOS,this.scannedResult)
          .pipe(
            finalize(() => {

            })
          )
          .subscribe( res => {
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
                // console.log(res[index].pro_numero);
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
            // alert("HTTP");
              // alert("ERROR ESCANEO BARCODE: "+JSON.stringify(error.message));
            this.repeatedScan = false;
              // TODO: esto me parece que no deberia ir al listado, ya que si no tengo datos del producto no se que sincronizar, a no ser que separe 
              // la sincronizacion de productos con datos y sin datos (los sin datos deberia ir y buscarlos nuevamente en escaneos)
              // UNA COSA SON LAS BUSQUEDAS OFFLINE Y OTRA QUE NO EXISTA EL PRODUCTO
              // this.offlineMode = true;
              this.resetProduct();
              setTimeout( () => {
                // alert("RESCAN PROD NO EXISTE");
                this.reScan("danger", false);
              }, this.scannerDelay);

            });
       
        } catch(e) {
          this.errorMessage = e;
          alert("ERROR: "+this.errorMessage);
        }
      }
        
        // TODO: analizar el stop cuando falla desde esta pagina (scanner), deberia volver al home
        stopScan() {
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

          // alert("OFFLINE MODE: "+this.offlineMode+" - IGNORE: "+ignore);
          if(!this.repeatedScan && ignore === false){
            // alert("ADD TO LIST");
            setTimeout(()=>{
              this.addScanToList(statusColor);
              this.scannedResult = "";
              this.resolvingScan = false;
              this.refreshModel();
              if(this.lectorMode) this.scanResultInput.setFocus();
            },250);
          }
        }
      
        sendCodeData(){
            this.resolvingScan = true;
            this.productInvalid = false;
            this.repeatedScan = false;
            let color = "success";
            let postData = {
              "inv_fecha": this.scanDateUnformatted,
              "pro_numero": this.scannedProNumber,
              "pro_item": this.scannedProItem ,
              "inv_camara": parseInt(this.selectedCId)
            };
            // let baseGetURL =localStorage.getItem('urlAPI')+ this.uriPOSTInventariosInsertar;
            // this.httpC.post<any>('baseGetURL', postData)
            this.httpC.post(Uris.URI_INVENTARIO_INSERTAR, postData)
            .pipe(
              finalize(() => {

                // Código a ejecutar después de que se complete la solicitud HTTP
                if(!this.lectorMode){
                  setTimeout( () => {
                    this.reScan(color, false);
                  }, 250);
                }else{
                  if(!this.repeatedScan){
                    setTimeout(()=>{
                      this.addScanToList(color);
                    },250);
                  }
                }     
              })
            )
            .subscribe( res => {
                this.resolvingScan = false;

              // TODO:manejo de respuestas (ok, error), en producto duplicados en postman veo bien la respuesta, aca el post no devuelve nada
            },
            (error: HttpErrorResponse) => {
              this.resolvingScan = false;
              // TODO: ver por que marca el subscribe como deprecated cuando uso la opcion de errores
              if (error.status === 400) {
              if(this.lectorMode) this.scanResultInput.setFocus();
                this.repeatedScan = true;
              } else if (error.status === 404) {

                // TODO: Joaquin va a generar un 404 cuando el producto no exista
                this.repeatedScan = false;

                
              } else {
                alert("Error al enviar el producto al inventario");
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
        }

        resetProduct(){
          this.scannedArtDenom = "S/D",
          this.scannedArtCodigo = this.scannedResult;
          this.scannedProNumber = 0;
          this.scannedProItem = 0;
          this.scannedProKilos = 0;
        }

        // TODO: revisar que no este tomando solamente los que no vienen del popup de seleccion del producto
       async addScanToList(status: string = "success"){
        this.resolvingScan = true;
        // alert("ADD SCAN TO LIST");
          if( status != "success" ){
            this.resetProduct();
          }
          // alert("SCANNED: "+this.scannedResult);
          if(this.scannedResult!='') {
            let obj = {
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
            };
            // alert(JSON.stringify(this.scansListObj));

            // TODO: analizar por que si dejo los parse aca no agrega ecaneos al listado la primera vez
            this.scansListObj = JSON.parse(this.scansListObj); 
            this.scansListObj.push(obj); 

            this.scansList = JSON.parse(this.scansList); 
            this.scansList.push(this.scannedResult+"#"+status+"#"+this.scannedArtDenom+"#"+this.scannedArtCodigo+"#"+this.scanDate+"#"+this.selectedCDenom+"#"+this.selectedCId+"#"+this.scannedProNumber+"#"+this.scannedProItem+"#"+this.scannedProKilos);
          }else{
            // alert("LIMPIO LISTA");
            this.scansList = [];
          }

          // Agrego el scan al local storage
          // TODO: separar los que vienen OK con los que fallan ya sea por offline o por devolucion de la API
            // setTimeout(()=>{
            // alert("ADD TO SESSION OBJ");
              localStorage.setItem("sessionScans",JSON.stringify(this.scansList));
              localStorage.setItem("sessionScansObj",JSON.stringify(this.scansListObj));
              // alert(JSON.stringify(this.scansListObj));
            // },250);
            
          
          // Limpio el resultado - En este momento solo queda la info de los escaneos en el listado de scans
            this.scannedResult = "";
            this.resolvingScan = false;
            this.refreshModel();
            if(this.lectorMode) this.scanResultInput.setFocus();
        }

        // Si no tengo conexion o no tengo la URI de la API marco el escaneo como "danger", para sincronizar
        // TODO: analizar cuando falla la API por algun motivo
        async checkNetworkStatus() {
          // const status = await Network.getStatus();
          const status = { 'connected' :true};
          if (status.connected){
            // alert('Escaneo disonible');
            this.offlineMode = false;
          } else {
            this.offlineMode = true;
          }
          this.refreshModel();
        }

        showScannedText(){
          // alert("ENVIAR A LA API EL PRODUCTO");
        }

      // Metodo para actualizar el "scope", Esto es similaral $scope.$apply de Angular JS
      refreshModel(){
        this.cdRef.detectChanges();
      }
}
