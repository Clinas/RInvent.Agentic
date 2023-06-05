import { Component, OnDestroy, OnInit } from '@angular/core';
import { BarcodeScanner } from '@capacitor-community/barcode-scanner';
import { HttpClient, HttpErrorResponse, HttpHeaders, } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { MenuController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';
import { Platform } from '@ionic/angular';
import { HostListener } from '@angular/core';



@Component({
  selector: 'app-scanner',
  templateUrl: './scanner.page.html',
  styleUrls: ['./scanner.page.scss'],
})
export class ScannerPage implements OnInit, OnDestroy {
   scannedResult : any ;
   scannedArtDenom : string = "" ;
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
  scansListObj: any = [{}];
  offlineMode: any;
  lectorMode: boolean = false;
  scannerDelay: number = 2;
  scannedProNumber: number = 0;
  scannedProItem: number = 0;
  repeatedScan: boolean = false;
  productInvalid: boolean = false;
  selectedProductToSend: any;

  detalleProductoAPI = [
    { id: 1, nombre: 'Opción 1', seleccionado: false },
    { id: 2, nombre: 'Opción 2', seleccionado: false },
    { id: 3, nombre: 'Opción 3', seleccionado: false },
    // Agrega más opciones según tu necesidad
  ];

  constructor(
    private httpC: HttpClient,
    private storage: Storage,
    private menuCtrl: MenuController,
    private router: Router,
    private alertController: AlertController,
    private activatedRoute: ActivatedRoute,
    private platform: Platform
  ) { }

  async ngOnInit() {
    await this.storage.create();

    // Si no es modo lector inicio el escaneo
    // TODO: crear metodo para que detecte el click del gatillo en el "modo lector"
    this.lectorMode = await this.storage.get('lectorMode');
    if(!this.lectorMode){
      this.startScan();
    }

    this.selectedCId = this.activatedRoute.snapshot.paramMap.get('selectedCId');
    this.selectedCDenom = this.activatedRoute.snapshot.paramMap.get('selectedCDenom');
    this.scanDate = this.activatedRoute.snapshot.paramMap.get('scanDate');
    this.scanDateUnformatted = this.activatedRoute.snapshot.paramMap.get('scanDateUnformatted');
    this.offlineMode = this.activatedRoute.snapshot.paramMap.get('offlineMode');

    // alert("DATE SIN FORMATO: "+this.scanDateUnformatted);
    // alert("OFFLINE: "+this.offlineMode);

    this.scannerDelay = await this.storage.get('scannerDelay') > 0? await this.storage.get('scannerDelay') : this.scannerDelay * 1000;

  }

  async ngOnDestroy() {
    this.stopScan();
  }

  goToHome() {
    this.scannedResult = false;
    this.codeText = "";
    this.stopScan();
    this.router.navigate(['/home']);
  }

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

    // POPUPS para alertas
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
      const alert = await this.alertController.create({
        header: 'Seleccione Producto',
        inputs: this.detalleProductoAPI.map(opcion => ({
          name: 'opcion',
          type: 'radio',
          label: opcion.nombre,
          value:{ id: opcion.id, nombre: opcion.nombre },
          checked: false
        })),
        cssClass: 'custom-popup-seleccion-productos',
        buttons: [
          {
            text: 'Cancelar',
            handler: () => {
              // TODO: aca deberia llamar a reScan() ya que se cancela la seleccion del producto, analizar
            },
            role: 'cancel',
            cssClass: 'secondary'
          },
          {

            // TODO: el boton deberia estar deshabilitado si no se selecciona ningun producto (por defecto deberia venir sin producto seleccionado)
            text: 'Aceptar', 
            handler: (selectedOption: any) => {
              if(!selectedOption) this.alertEmptyProduct();
              this.selectedProductToSend = selectedOption;
               this.showProductSelected();
            }
          }
        ]
      });

      await alert.present();
    }

    alertEmptyProduct(){
      alert("Prodcuto no seleccionado");
    }

  showProductSelected() {
    alert(JSON.stringify(this.selectedProductToSend));
  }
  

  // BARCODE
  async startScan() {

    // Valido que tenga una URI para la API
    if(!localStorage.getItem('urlAPI')){
      //console.log("NO URI");
      this.stopScan();
      this.presentAlertNoURI();
      this.goToHome();
    }

 
      // TODO: validar usuario con los datos de camara y frigorifico?

        try {

          //console.log("START SCAN");

            //throw new Error("ERROR EN CONEXION DE LA API");
            const permission = await this.checkPermission();
            if(!permission) {
              return;
            } 
            this.showButtons = false;
            await BarcodeScanner.hideBackground();
            document.querySelector('body')?.classList.add('scanner-active');
            this.content_visibility = 'hidden';
            const result = await BarcodeScanner.startScan();
            console.log(result);
            BarcodeScanner.showBackground();
            document.querySelector('body')?.classList.remove('scanner-active');
            this.content_visibility = '';
            if(result?.hasContent) {
              this.scannedResult = result.content;

              // Si el numero empieza con "9" es por que trae numero de producto e item, sino es un "correaltivo"
              // TODO: Analizar la logica, si esto lo soluciono desde el front o si envio el numero a la API y que resuelva el back que hace
             // alert("NUMERO: "+this.scannedResult);

              // Obtengo datos del codigo para mostrarlo en pantalla
              this.getCodeData(this.scannedResult);
    
              // Hago el POST a la api SOLO si estoy online
              //this.sendCodeData();
    
            }
          } catch(e) {
            console.log(e);
            this.errorMessage = e;
            alert(this.errorMessage);
            this.stopScan();
          }
        }
        
        // TODO: analizar el stop cuando falla desde esta pagina (scanner), deberia volver al home
        stopScan() {
          BarcodeScanner.showBackground();
          BarcodeScanner.stopScan();
          document.querySelector('body')?.classList.remove('scanner-active');
          this.content_visibility = '';
          this.showButtons = true;
        }

        reScan(){

          // TODO: obtener estado de la red para marcar como succes o danger el estado de la sincronizacion del escaneo en la lista
          let statusColor = "success";
          if(this.offlineMode == "true"){
            statusColor = "danger";
          }

          if(this.repeatedScan === false){
            this.addScanToList(statusColor);
          }
          BarcodeScanner.stopScan();

          // Lanzo el scanner solo si no estoy en "modo lector"
          if(!this.lectorMode){
          this.startScan();
          }
        }
      
        sendCodeData(){

            this.productInvalid = false;
            this.repeatedScan = false;
  
            const headers = new HttpHeaders()
            .set('accept', '*/*')
            .set('Content-Type', 'application/json');

            let postData = {
              "inv_fecha": this.scanDateUnformatted,
              "pro_numero": this.scannedProNumber,
              "pro_item": this.scannedProItem ,
              "inv_camara": parseInt(this.selectedCId)
            };

            let baseGetURL =localStorage.getItem('urlAPI')+"/inventarios/insertar";
            //alert("DATA: "+JSON.stringify(postData));

            this.httpC.post<any>(baseGetURL, postData, { headers })
            .subscribe( res => {
              // alert(JSON.stringify(res));
              // alert("SEND CODE TO API");

              // TODO:manejo de respuestas (ok, error), en producto duplicados en postman veo bien la respuesta, aca el post no devuelve nada
            },
            (error: HttpErrorResponse) => {
              // TODO: ver por que marca el subscribe como deprecated cuando uso la opcion de errores
              
              if (error.status === 400) {
                const msgError = "El producto ya ha sido actualizado o no existe"
                // alert(error.error.mensaje);
                alert(msgError);
                this.repeatedScan = true;
              } else if (error.status === 404) {

                // TODO: Joaquin va a gnerear un 404 cuando el producto no exista
                this.productInvalid = true;
              } else {
                alert("Error al enviar el producto al inventario");
              }
            });

            
          // }
        }

        getCodeData(data: any = []){
          //console.log("GET CODE INFO")

              // TODO: acomodar esto cuando Joaquin arme el nuevo endpoint en la API
            // Si es un array muestro pantalla para elegir el producto, sino desgloso los datos y los mando al GET
          if(data.length == 1){

             // Desgloso los datos que vienen de la API (un solo producto)
            // this.scannedProNumber = 36882;
            // this.scannedProItem = 1;

          }else{

            // TODO: popup para seleccionar con que producto voy a trabajar
           
          }

          // El GET solo se lanza si hay conexion a internet
          if(this.offlineMode == "false"){
            this.scannedProNumber = 36882;
            this.scannedProItem = 1;

            var baseGetURL =localStorage.getItem('urlAPI')+"/productos/"+ this.scannedProNumber+"/"+this.scannedProItem;
            // {"pro_identif":999999,"art_codigo":38,"art_denom":"MEDIA RES TERNERO HEMBRA","pro_kilos":63,"pro_fecha":"2001-10-22T00:00:00"}
            this.httpC.get<any>(baseGetURL)
            .subscribe( res => {
              // alert(res.art_denom + " - " + res.art_codigo);
              this.scannedArtDenom = res.art_denom;
              this.scannedArtCodigo = res.art_codigo;
              
              // Hago el POST a la api SOLO si estoy online
              this.sendCodeData();

                setTimeout( () => {
                this.reScan();
              }, this.scannerDelay);
        
              // TODO: Insertar inventario (try/catch) -> hacer rescan en el try
              // TODO: Actualizar camara producto
        
            });
          }else{
            this.scannedArtDenom = "Sin Datos";
            this.scannedArtCodigo ='';
            setTimeout( () => {
              this.reScan();
            }, this.scannerDelay);
          }
          this.codeText = "";
        }


        addScanToList(status: string = "success"){
          let listadoScans: any;
          let scanNumber: any;
          if(this.scannedResult!='') {

            // TODO: llevarlo a JSON
            this.scansListObj.push({
              scannedResult: this.scannedResult,
              status: status,
              scannedArtDenom: this.scannedArtDenom,
              scannedArtCodigo: this.scannedArtCodigo,
              scanDate: this.scanDate,
              selectedCDenom: this.selectedCDenom,
              selectedCId: this.selectedCId,
              scannedProNumber: this.scannedProNumber,
              scannedProItem: this.scannedProItem
            });

            this.scansList.push(this.scannedResult+"#"+status+"#"+this.scannedArtDenom+"#"+this.scannedArtCodigo+"#"+this.scanDate+"#"+this.selectedCDenom+"#"+this.selectedCId+"#"+this.scannedProNumber+"#"+this.scannedProItem);
          }else{
            this.scansList = [];
          }
          listadoScans = document.getElementById("barcodeList");
          listadoScans.innerHTML = "";
          for (let index = this.scansList.length - 1; index >= 0; index--) {
            scanNumber = this.scansList[index].split("#");
            listadoScans.innerHTML+='<ion-item><ion-label color=/"'+status+'/" class="fontListadoScanner">'+scanNumber[0]+"-"+this.scannedArtDenom+'</ion-label></ion-item>';
          }

          // Agrego el scan al local storage
          // TODO: separar los que vienen OK con los que fallan ya sea por offline o por devolucion de la API
          localStorage.setItem("sessionScans",JSON.stringify(this.scansList));
          localStorage.setItem("sessionScansObj",JSON.stringify(this.scansListObj));
        }

        @HostListener('document:keydown', ['$event'])
        handleKeyboardEvent(event: KeyboardEvent) { 
          if(event.key == 'Unidentified'){
            this.startScan();
          }
        }
}
