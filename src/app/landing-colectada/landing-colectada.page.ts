import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { HttpErrorResponse, } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { MenuController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { formatDate } from '@angular/common';
import { PopoverController } from '@ionic/angular';
import { AlertService } from '../services/alert.service';
// import { Vibration } from '@awesome-cordova-plugins/vibration/ngx';
import { finalize } from 'rxjs';
import { HttpClientService } from '@app/services/htttp-client.service';
import { Uris } from '@app/utils/uris-app';
import { CamarasService } from '@app/services/camaras.service';
import { InventarioService } from '@app/services/inventario.service';
import { LocalStorageService } from '@app/services/local-storage.service';
import { UtilesService } from '@app/services/utiles.service';

@Component({
  selector: 'app-landing-colectada',
  templateUrl: './landing-colectada.page.html',
  styleUrls: ['./landing-colectada.page.scss'],
})
export class LandingColectadaPage implements OnInit {
  @ViewChild('scanManualSearch') scanManualSearch: any;

  // TODO: definir tipos de variables
  scannedResult : any ;
  codeInfo: any;
  errorMessage: any;
  codeText: any;
  selectedCId: number = -1;
  selectedCDenom: any;
  scanDateFrom: any;
  scanDateTo: any;
  formattedDateFrom: any;
  formattedDateTo: any;
  maxCalendarDateFrom: any; // Parametrizables desde API?
  minCalendarDateFrom: any; // Parametrizables desde API?
  maxCalendarDateTo: any; // Parametrizables desde API?
  minCalendarDateTo: any; // Parametrizables desde API?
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

  listPedidos: any = [];
  selectedPedido: any = "";
  dateToDisabled: boolean = true;
  qttyPedidos: number = 0;

  constructor(
    private httpC: HttpClientService,
    private camarasService: CamarasService,
    private storage: Storage,
    private menuCtrl: MenuController,
    private router: Router,
    private popoverController: PopoverController,
    private cdRef:ChangeDetectorRef,
    private alertService: AlertService,
    // private vibration: Vibration,
    private inventarioService: InventarioService,
    private localStorageService: LocalStorageService,
    private utilesService: UtilesService,
    private activatedRoute: ActivatedRoute,

    ) {}

    async ngOnInit() {

      // Inicializo el storage
      await this.storage.create();
    }

       // Acciones a tomar cuando cierro la app
  ngOnDestroy(): void {
  }

    // Se ejecuta una vez que termino de inicalizar la pagina, sirve para cuando me voy y vuelvo a la pagina
    async ngAfterViewInit() {
    }
 
    // Para poner el foco en el campo de busqueda al iniciar la app y termina de iniciallizar, no es lo mismo que el ngOnInit()
   async ionViewDidEnter() {

    this.listPedidos = [];
    this.selectedPedido = ""; 
    this.dateToDisabled = true;
    this.qttyPedidos = 0;

    this.actualProcess = localStorage.getItem("actualProcess") || "";
    this.actualProcessTag = localStorage.getItem("actualProcessTag") || "";
    this.actualProcessDateTime = localStorage.getItem("actualProcessDateTime") || "";
    this.offlineMode = await this.storage.get("offlineMode");

    // Seteo fechas
    this.maxCalendarDateFrom =  new Date(new Date().setDate(new Date().getDate())).toISOString();
    this.minCalendarDateFrom =  new Date(new Date().setMonth(new Date().getMonth()-1)).toISOString();

    this.maxCalendarDateTo =  new Date(new Date().setDate(new Date().getDate())).toISOString();
    this.minCalendarDateTo =  new Date(new Date().setMonth(new Date().getMonth()-1)).toISOString();
    
    this.scanDateFrom =  new Date(new Date().setDate(new Date().getDate()-7)).toISOString(); 
    this.scanDateTo =  new Date(new Date().setDate(new Date().getDate())).toISOString(); 

    this.setScanDateFrom();
    this.setScanDateTo();

    if(this.offlineMode == true){

      // Cargo pedidos del local storage
      // TODO: agregar filtros de fecha en la busqeuda del local storage
      console.log(this.scanDateFrom," - ", this.scanDateTo);
      this.listPedidos = this.localStorageService.getPedidosFromLocalStorage("pedidosObj", this.scanDateFrom, this.scanDateTo);
      // return;
    }else{
      this.getPedidos();
    }
    this.refreshModel();

  }

    ionViewWillEnter(){
    }
    
    // Metodo para actualizar el "scope", similaral $scope.$apply
    refreshModel(){
      this.cdRef.detectChanges();
    }

  goToLanding() {
    this.router.navigate(['/landing']);
  }

  goToColectada(){
    this.router.navigate(['/colectada/'+this.selectedPedido.ped_numero]);
  }

  async getPedidos(){
    this.selectedPedido = "";
    // console.log(this.scanDateFrom+" - "+this.scanDateTo);

    if(this.offlineMode == true){
      this.listPedidos = this.localStorageService.getPedidosFromLocalStorage("pedidosObj", this.scanDateFrom, this.scanDateTo)
      return;
    }

    this.httpC.get(Uris.URI_GET_PEDIDOS_BY_DATE, {'fechaDesde': this.scanDateFrom, 'fechaHasta': this.scanDateTo, 'colectada': true})
    .pipe(
      finalize(() => {
      })
    )
    .subscribe( res => {
      this.listPedidos = res;
      this.qttyPedidos = res.length;

      // Guardo los pedidos obtenidos de la API para trabajar offline
      this.localStorageService.savePedidosFromApi("pedidosObj",res);
      // console.log(JSON.stringify(this.listPedidos));
    
    },
    (error: HttpErrorResponse) => {

    });
  }

  setPedido(pedido: any){
    this.selectedPedido = pedido;
    // alert(JSON.stringify(this.selectedPedido));
  }

  // Obtengo fecha del calendario para enviarlo a la pantalla de escaneo como parametro y llamo funcion custom de formateo
  setScanDateFrom() {
    this.formattedDateFrom = this.formatCustomDate(this.scanDateFrom, "dd/MM/yyyy", 'en-US');
    this.dateToDisabled = false;
  }

  setScanDateTo() {
    this.formattedDateTo = this.formatCustomDate(this.scanDateTo, "dd/MM/yyyy", 'en-US');
  }

  // TODO: revisar por que se pincha despues de seleccionar un par de veces
  recalcDates(){

    // La nueva fecha minima del "hasta" deberia ser la fecha seleccionada y el maximo 30 dias mas
    this.maxCalendarDateTo =  new Date(new Date(this.formattedDateFrom).setMonth(new Date(this.scanDateFrom).getMonth()+1)).toISOString();
    this.minCalendarDateTo =  new Date(this.formattedDateFrom).toISOString();

    this.scanDateTo= this.maxCalendarDateTo;
    this.setScanDateTo();
    // alert(this.minCalendarDateTo+" - "+this.maxCalendarDateTo);
  }


  formatCustomDate(date: string, format: string = "dd/MM/yyyy", tz: 'en-US'): string {
    const formatted = formatDate(date, format, tz);
    return formatted;
  }

  // Ejecuta el dismiss de los popover
  async closeDateTimePicker(){
    await this.popoverController.dismiss();
  }

}