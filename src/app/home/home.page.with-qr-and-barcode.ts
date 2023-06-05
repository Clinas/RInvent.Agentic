import { Component, OnDestroy, OnInit } from '@angular/core';
import { BarcodeScanner } from '@capacitor-community/barcode-scanner';
import * as JsBarcode from 'jsbarcode';
import { HttpClient, } from '@angular/common/http';
import {formatDate} from '@angular/common';


declare var navigator: any;

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
})
export class HomePage implements OnInit, OnDestroy{

  qrCodeString = "Prueba QR";
  barCodeString = "001122";
  scannedResult : any ;
  content_visibility = "";
  handlerMessage = '';
  roleMessage = '';
  codeInfo: any;
  errorMessage: any;
  showButtons: boolean = true;
  codeText: string = "";
  selectedC: any;
  scanDate: any;
  disabledManualSearch: boolean = false;
  maxCalendarDate: any;
  minCalendarDate: any;
  todayCalendarDate: any;
  

  // TODO: la declaracion mete un "empty" en el primer valor (se soluciona con un shift pero no la veo como la mejor solucion)
apiC: any[] = []; 

  constructor(
    private httpC: HttpClient
    ) {}

  //npmjs.com/package/jsbarcode
  ngOnInit(): void {
    this.getCamaras();
    console.log(this.apiC);
    this.maxCalendarDate =  new Date(new Date().setDate(new Date().getDate())).toISOString();
    this.minCalendarDate =  new Date(new Date().setMonth(new Date().getMonth()-1)).toISOString();
    console.log(this.maxCalendarDate);
    console.log(this.minCalendarDate);
   // this.scanDate = formatDate(new Date(), 'yyyy/MM/dd', 'en');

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
// QR
 /* async startScan(){
    try{
        const permission = await this.checkPermission();
        if(!permission){
          return;
        }
        
        await BarcodeScanner.hideBackground();
        document.querySelector('body')?.classList.add('scanner-active');
        const result = BarcodeScanner.startScan();
        console.log(result);
        BarcodeScanner.showBackground();
        if((await result).hasContent){
          this.scannedResult = (await result).content;
          console.log(this.scannedResult);
          document.querySelector('body')?.classList.remove('scanner-active');
        }
    }catch(e){
      console.log(e);
      this.stopScan();
    }
  }

  stopScan(){
    BarcodeScanner.showBackground();
    BarcodeScanner.stopScan();
    document.querySelector('body')?.classList.remove('scanner-active');
  }*/

  // BARCODE
  async startScan() {

  // TODO: validar usuario con los daos de camara y frigorifico?

    // Si tengo codigo manual lo busco directamente
if(this.codeText!=''){
  this.getCodeData();
}else{

  // No tngo codigo manual, leo el codigo de la camara y lo busco

      // TEST
      //this.scannedResult = "112233";

      // Obtengo datos del codigo para mostrarlo en pantalla
      this.getCodeData();

      // Hago el POST a la api
      this.sendCodeData();

      this.showButtons = false;


      //// FIN TEST

  console.log("CODE TEXT: ",this.codeText);

      try {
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
          console.log(this.scannedResult);
          this.stopScan();

          // Obtengo datos del codigo para mostrarlo en pantalla
          this.getCodeData();

          // Hago el POST a la api
          this.sendCodeData();

        }
      } catch(e) {
        console.log(e);
        this.errorMessage = e;
        alert(this.errorMessage);
        this.stopScan();
      }
    }
    
  }

/*
  public alertButtons = [
    {
      text: 'Cancelar',
      role: 'cancel',
      handler: () => {
        this.handlerMessage = 'Alert canceled';
      },
    },
    {
      text: 'OK',
      role: 'confirm',
      handler: () => {
        this.handlerMessage = 'Alert confirmed';
      },
    },
  ];*/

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
    var baseGetURL = "https://579f588c-9fb8-4c77-938d-0398ffd0514f.mock.pstmn.io/get?id="+this.scannedResult;
    this.httpC.get<any>(baseGetURL)
    .subscribe( res => {
      console.log("HTTP GET URL RESPONSE PARA ", this.scannedResult);

// TODO: Validar producto antes de mostrar?

      console.log(res.args.name);
      this.codeInfo = res;

      // TODO: Insertar inventario
      // TODO: Actualizar camara producto

    });
    this.codeText = "";
  }

cancelCode(){
    this.scannedResult = false;
    this.codeText = "";
    this.stopScan();
  }


  // TODO: traer datos de la api
  getCamaras(){
    for(let i=1; i<=3; i++){
      this.apiC[i]={id: i, name: "Camara "+i};
    }
    this.apiC.shift();
  }

  closeApp() {
    navigator.app.exitApp();
  }

  ngOnDestroy(): void {
    this.stopScan();
  }

}
