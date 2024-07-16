import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription, finalize } from 'rxjs';
import { HttpClientService } from '@app/services/htttp-client.service';
import { Storage } from '@ionic/storage-angular';
import { DebugService } from '../services/debug.service';
import { Versiones } from '../utils/versiones';
import { Uris } from '../utils/uris-app';
import { Platform } from '@ionic/angular';
import { AlertService } from '../services/alert.service';
import { LoginService } from '@app/services/login.service';
import { Mensajes } from '../utils/mensajes';
import { AlertController } from '@ionic/angular';



// Servicios para verificar conexiones a internet
// Pegando a la API
// import { VerificarConexionService } from '../services/verificar-conexion.service';
// Usando modulo de capacitor, hace la validacion local, sin pegarle a la API
import { NetworkService } from '../services/network.service';
import { App } from '@capacitor/app';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
  @ViewChild('inputUser') inputUser: any;
  @ViewChild('inputHidden') inputHidden: any; // Lo uso para cambio de foco en las honeywell
  offlineMode = false;
  colectoraMode = false;
  lectorMode = false;
  scannedOperator: string = "";
  operatorData: any;
  errorScans: boolean = false;
  errorMsg: string = "";
  resolvingReq: boolean = false;
  debugMode: boolean = false;
  networkSubscriptionAPI: Subscription | undefined;
  networkSubscriptionLocal: Subscription | undefined;
  // appVersion: string = Version.APP_VERSION;
  appName: string =  "App Name";
  appVersion: string =  "1.0";
  testOperator: string = '';

  constructor(
    private router: Router,
    private cdRef:ChangeDetectorRef,
    private httpClientService: HttpClientService,
    private networkService: NetworkService,
    private storage: Storage,
    private debugService: DebugService,
    private platform: Platform,
    private alertService: AlertService,
    private loginService: LoginService,
    private activatedRoute: ActivatedRoute,
    private alertController: AlertController
  ) { }

  ngOnInit() {
    if(!localStorage.getItem('urlAPI') || localStorage.getItem('urlAPI') == ""){
      this.goToSplashConfig();
    }

    this.storage.create();
    this.platform.ready().then(() => {
      this.getAppName();
    });
  }

  async presentAlertNoConnectionMethod() {
    const alert = await this.alertController.create({
      header: 'Atención',
      message: 'No se ha definido una URL válida para el acceso a datos',
      cssClass​:'alertDanger',
      backdropDismiss: false,
      buttons: [{
        text: 'OK',
        handler: () => {
          this.goToSettings();
        }

      }],
    });
    await alert.present();
  }


  getAppName() {
    if (this.platform.is('android')) {

      // Traigo el nombre de la aplicación de strings.xml
      App.getInfo().then(obj => {
        this.appName = obj.name;
      }).catch(error => {
        console.error('Error al obtener el nombre de la aplicación', error);
      });
    } else {
      // Lógica para otras plataformas
    }
  }

  ngOnDestroy(){

    // Desuscribirse cuando el componente se destruye para evitar fugas de memoria
    if (this.networkSubscriptionAPI) {
      this.networkSubscriptionAPI.unsubscribe();
    }
    if (this.networkSubscriptionLocal) {
      this.networkSubscriptionLocal.unsubscribe();
    }
  }

  async ionViewWillEnter(){
  }

  async ionViewDidEnter() {
    this.errorMsg = "";
    this.errorScans = false;
    this.errorMsg = "";
    this.inputHidden.setFocus(); // HONEYWELL
    this.resetLogin();
    this.debugMode = await this.storage.get('debugMode');
    this.colectoraMode = await this.storage.get('colectoraMode')? true : false;
    this.lectorMode = await this.storage.get('lectorMode')? true : false ;
    this.offlineMode = await this.storage.get('offlineMode')? true : false ;

    localStorage.setItem('actualProcess', "login");
    this.appVersion = Versiones.VERSION_CORTA;

    if(this.activatedRoute.snapshot.paramMap.get('scannedCode')){
      this.scannedOperator = this.activatedRoute.snapshot.paramMap.get('scannedCode') || "";
      this.doLogin();
    }

    this.resolvingReq = false;
    // if(!await this.storage.get('localNet')){
    //   this.verificarConexionLocal();
    // }

    if(!localStorage.getItem('urlAPI') || localStorage.getItem('urlAPI') == ""){
      this.presentAlertNoConnectionMethod();
    }

    this.refreshModel();
  }

  async disableDebug(){
    this.debugMode = await this.storage.set('debugMode' ,false);
  }


  // CELULAR OK - WEB no informa desconexiones
  async verificarConexionLocal(){
    this.networkSubscriptionLocal = this.networkService.checkConnection().subscribe((isConnected) => {
      this.offlineMode = !isConnected;
      if (!this.offlineMode) {
        this.inputUser.setFocus();
      }
    });
  }

  resetLogin(){
    this.inputHidden.setFocus(); // Honeywell
    this.scannedOperator = "";

    // // Perder foco
    // this.inputUser.setFocus();
    // this.inputUser.getInputElement().then((input: HTMLInputElement) => {
    //   input.blur();

    //   // Recuperar foco después de un pequeño retraso
    //   setTimeout(() => {
    //     input.focus();
    //   }, 1000); // Ajusta el tiempo según sea necesario
    // });



    setTimeout(()=>{
    this.inputUser.setFocus();
    },1000);
    this.resetOperator();
    this.refreshModel();
  }

  resetOperator(){
    this.operatorData = {
      fullName: '',
      token: false,
      code: '',
      menuInventario: false,
      menuCambioCamara: false,
      menuMarcas: false,
      menuColectada: false,
      menuColectadaSinPedido: false,
    }
    localStorage.setItem('operator',JSON.stringify(this.operatorData));
  }

  goToSplashConfig() {
    this.router.navigate(['/splash-config']);
  }

  // Metodo para ir a la pantalla de settings usando el router
  goToSettings() {
    // this.menuCtrl.close();
    this.router.navigate(['/settings']);
  }

  goToCameraScanner(){
    this.router.navigate(['/barcode-scanning/']);
}

  // /KaSoQwTcGv5+hVYtkJla3BFwe7Cx3SO+xTa+VQxhLDplPVlVcmg/ZTQDKoZtFIXs
  goToHome() {
    this.doLogin();
  }

  goToLandingFrigorifico(){
    this.router.navigate(['/landing-frigorifico/']);

  }


  // PERMISOS MENUES
  // INSERT INTO procesos(proc_codigo, proc_denom)  VALUES (710700, 'Cambio camara - ReInvent' );
  //   INSERT INTO procesos(proc_codigo, proc_denom)  VALUES (710701, 'Cambio marca - ReInvent' );
  //   INSERT INTO procesos(proc_codigo, proc_denom)  VALUES (710702, 'Nuevo inventario - ReInvent' );
  //   INSERT INTO procesos(proc_codigo, proc_denom)  VALUES (710703, 'Colectada - ReInvent' );

  doLogin(){


    let postData = {
      "mod_codigo": 11,
      "codigo": this.scannedOperator,
    };
    this.errorScans = false;
    this.resolvingReq = true;
    try {
      this.httpClientService.postLogin(Uris.URI_LOGIN, postData)
      .pipe(
        finalize(() => {
          setTimeout(()=>{
            this.resolvingReq = false;
          }, 250);
        })
      )
      .subscribe(res => {
          this.debugService.ifDebugMode(Mensajes.DEBUG_GET_EXITOSO+"login: "+JSON.stringify(res), "INFO");

        this.resetOperator();

        // Habilito todos los procesos
          this.operatorData = {
            fullName: res.opeDenom.toUpperCase(),
            token: res.token,
            code: res.opeCodigo,
            menuInventario: this.loginService.getPropById(710702,res.procesos),
            menuCambioCamara: this.loginService.getPropById(710700,res.procesos),
            menuMarcas: this.loginService.getPropById(710701,res.procesos),
            menuColectada: this.loginService.getPropById(710703,res.procesos),
            menuColectadaSinPedido: true // Se deja en true por que no hay proceso
          }

          // this.operatorData = {
          //   fullName: res.opeDenom.toUpperCase(),
          //   token: res.token,
          //   code: res.opeCodigo,
          //   menuInventario: true,
          //   menuCambioCamara: true,
          //   menuMarcas: true,
          //   menuColectada: true,
          //   menuColectadaSinPedido: true
          // }

          // Filtro los procesos habilitados para decidir si redirigo directamente cuando tiene uno solo habilitado
          const procesosHabilitados = Object.entries(this.operatorData)
            .filter(([key, value]) => value === true)
            .map(([key, value]) => key);

          localStorage.setItem('operator',JSON.stringify(this.operatorData));

          // El delay es para darle tiempo que limpie el modelo, sino si vuelvo al login tengo variables sucias
          // Si tengo un solo proceso habilitado voy directamente a ese proceso
          setTimeout(() => {
           if(procesosHabilitados.length == 0){
              this.errorScans = true;
              this.resetLogin();
              this.errorMsg = "El usuario no tiene procesos habilitados";
            } else {
              // this.router.navigate(['/landing']);
              this.goToLandingFrigorifico();
            }
          }, 50);

        // setTimeout(() => {
        //   this.goToLandingFrigorifico();
        // }, 250);

      },
        (error: HttpErrorResponse) => {
          // alert(JSON.stringify(error));
          if(error.status == 500){
            this.offlineMode = true;
          }else{
            this.offlineMode = false;
          }

          // this.alertService.vibrateError();
          this.resetLogin();
          this.resolvingReq = false;
          this.debugService.ifDebugMode(Mensajes.DEBUG_HTTP_ERROR+"login: "+JSON.stringify(error));
          this.errorScans = true;
          if(error.status != 401){
            this.errorMsg = "Ocurrió un error al intentar conectarse a la API, verifique que la configuración sea correcta.";
          }else{
            this.errorMsg = error.error;
          }
        });
    } catch (error) {
      // this.alertService.vibrateError();
      this.resetLogin();
      // alert(error);
      this.resolvingReq = false;
      this.debugService.ifDebugMode(Mensajes.DEBUG_API_ERROR+"login: "+JSON.stringify(error));
      this.errorScans = true;
      this.errorMsg = "Ha ocurrio un error al procesar la solicitud.";

      // this.errorMsg = Mensajes.MENSAJE_API_ERROR;
    }
  }

  onScannedOperatorChange() {
    setTimeout(() =>{
      this.doLogin();
    },50);
  }

  refreshModel(){
    this.cdRef.detectChanges();
  }

}
