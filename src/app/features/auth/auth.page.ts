import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription, finalize } from 'rxjs';
import { HttpClientService } from '@app/services/http-client.service';
import { Storage } from '@ionic/storage-angular';
import { DebugService } from '../../services/debug.service';
import { Versiones } from '../../utils/versiones';
import { Uris } from '../../utils/uris-app';
import { Platform } from '@ionic/angular';
import { Mensajes } from '../../utils/mensajes';
import { AlertController } from '@ionic/angular';

// COMPONENTE BARCODE SCANNER
import { BarcodeScanningModalComponent } from '@app/features/barcode-scanning/barcode-scanning-modal.component';
import { LensFacing } from '@capacitor-mlkit/barcode-scanning';
import { DialogService } from '@app/features/barcode-scanning/dialog/dialog.service';

import { Operator } from '../../interfaces/operator.interface';
import { OperatorService } from '@app/services/operator.service';

// PERMISOS MENUES
// INSERT INTO procesos(proc_codigo, proc_denom)  VALUES (710700, 'Cambio camara - RInvent' );
//   INSERT INTO procesos(proc_codigo, proc_denom)  VALUES (710701, 'Cambio marca - RInvent' );
//   INSERT INTO procesos(proc_codigo, proc_denom)  VALUES (710702, 'Nuevo inventario - RInvent' );
//   INSERT INTO procesos(proc_codigo, proc_denom)  VALUES (710703, 'Colectada - RInvent' );

@Component({
  selector: 'app-login',
  templateUrl: './auth.page.html',
  styleUrls: ['./auth.page.scss'],
})
export class AuthPage implements OnInit {
  @ViewChild('inputUser') inputUser: any;

  offlineMode = false;
  lectorMode = false;
  loginWithUsrPass: boolean = false;
  scannedOperator: string = '';
  loginUser: string = '';
  loginPassword: string = '';
  operatorData!: Operator;
  errorScans: boolean = false;
  errorMsg: string = '';
  resolvingReq: boolean = false;
  debugMode: boolean = false;
  networkSubscriptionLocal: Subscription | undefined;

  appName: string = 'App Name';
  appVersion: string = '1.0';

  constructor(
    private router: Router,
    private cdRef: ChangeDetectorRef,
    private httpClientService: HttpClientService,
    private storage: Storage,
    private debugService: DebugService,
    private platform: Platform,
    private activatedRoute: ActivatedRoute,
    private alertController: AlertController,
    private readonly dialogService: DialogService,
    private operatorService: OperatorService,
  ) {}

  ngOnInit() {
    this.storage.create();
    this.platform.ready().then(() => {
      this.getAppName();
    });
  }

  async presentAlertNoConnectionMethod() {
    const alert = await this.alertController.create({
      header: 'Atención',
      message: 'No se ha definido una URL válida para el acceso a datos',
      cssClass: 'alertDanger',
      backdropDismiss: false,
      buttons: [
        {
          text: 'OK',
          handler: () => {
            this.goToSettings();
          },
        },
      ],
    });
    await alert.present();
  }

  getAppName() {
    this.appName = 'RInvent';
  }

  ngOnDestroy() {
    if (this.networkSubscriptionLocal) {
      this.networkSubscriptionLocal.unsubscribe();
    }
  }

  async ionViewDidEnter() {
    this.errorMsg = '';
    this.errorScans = false;
    this.resolvingReq = false;

    this.resetLogin();

    this.debugMode = await this.storage.get('debugMode');
    this.lectorMode = (await this.storage.get('lectorMode')) ? true : false;
    this.loginWithUsrPass = (await this.storage.get('loginWithUsrPass'))
      ? true
      : false;
    this.offlineMode = (await this.storage.get('offlineMode')) ? true : false;

    localStorage.setItem('actualProcess', 'login');
    this.appVersion = Versiones.VERSION_CORTA;

    //Negrada para irse al escaneo con camara?
    if (this.activatedRoute.snapshot.paramMap.get('scannedCode')) {
      this.scannedOperator =
        this.activatedRoute.snapshot.paramMap.get('scannedCode') || '';
      this.doLogin();
    }

    if (
      !localStorage.getItem('urlAPI') ||
      localStorage.getItem('urlAPI') == ''
    ) {
      this.presentAlertNoConnectionMethod();
    }
  }

  async disableDebug() {
    this.debugMode = await this.storage.set('debugMode', false);
  }

  resetLogin() {
    this.scannedOperator = '';
    this.loginUser = '';
    this.loginPassword = '';

    this.resetOperator();

    setTimeout(() => {
      this.inputUser.setFocus();
    }, 50);
  }

  resetOperator() {
    this.operatorData = {
      fullName: '',
      token: false,
      code: '',
      menuInventario: false,
      menuCambioCamara: false,
      menuMarcas: false,
      menuColectada: false,
      menuColectadaSinPedido: false,
      menuConsultaPedidos: false,
    };
    localStorage.setItem('operator', JSON.stringify(this.operatorData));
    this.operatorService.setOperator(this.operatorData);
  }

  // Metodo para ir a la pantalla de settings usando el router
  goToSettings() {
    this.router.navigate(['/settings']);
  }

  goToLandingFrigorifico() {
    this.router.navigate(['/frigorifico/']);
  }

  // CAMERA SCANNER nuevo
  async leerCodigo(): Promise<void> {
    const lensFacing = LensFacing.Back;
    const element = await this.dialogService.showModal({
      component: BarcodeScanningModalComponent,
      cssClass: 'barcode-scanning-modal',
      showBackdrop: false,
      componentProps: {
        lensFacing: lensFacing,
      },
    });

    const result = await element.onDidDismiss();

    this.scannedOperator = result.data.barcode.rawValue;
    this.doLogin();
  }

  doLogin() {
    // TODO: llamar al codificar del login
    if (this.loginWithUsrPass) {
      this.scannedOperator = '';
    }

    let postData = {
      mod_codigo: 11,
      codigo: this.scannedOperator.trim(),
      username: this.loginUser.trim(),
      password: this.loginPassword.trim(),
    };
    this.errorScans = false;
    this.resolvingReq = true;

    try {
      this.httpClientService
        .postLogin(Uris.URI_LOGIN, postData)
        .pipe(finalize(() => (this.resolvingReq = false)))
        .subscribe({
          next: (res) => {
            this.debugService.ifDebugMode(
              Mensajes.DEBUG_GET_EXITOSO + 'login: ' + JSON.stringify(res),
              'INFO',
            );

            this.operatorData = {
              fullName: res.opeDenom.toUpperCase(),
              token: res.token,
              code: res.opeCodigo,
              menuInventario: true,
              menuCambioCamara: true,
              menuMarcas: true,
              menuColectada: true,
              menuColectadaSinPedido: true,
              menuConsultaPedidos: true,
            };

            // Filtro los procesos habilitados para decidir si redirigo directamente cuando tiene uno solo habilitado
            const procesosHabilitados = Object.entries(this.operatorData)
              .filter(([key, value]) => value === true)
              .map(([key, value]) => key);

            if (procesosHabilitados.length == 0) {
              this.errorScans = true;
              this.errorMsg = 'El usuario no tiene procesos habilitados';
              this.resetLogin();
            } else {
              localStorage.setItem(
                'operator',
                JSON.stringify(this.operatorData),
              );
              this.operatorService.setOperator(this.operatorData);
              this.goToLandingFrigorifico();
            }
          },
          error: (error: HttpErrorResponse) => {
            this.debugService.ifDebugMode(
              Mensajes.DEBUG_HTTP_ERROR + 'login: ' + JSON.stringify(error),
            );

            this.errorMsg = this.httpClientService.handleHttpError(error);

            this.resetLogin();
            this.errorScans = true;
          },
        });
    } catch (error) {
      alert(error);
      this.resetLogin();

      this.errorScans = true;
      this.resolvingReq = false;
      this.debugService.ifDebugMode(
        Mensajes.DEBUG_API_ERROR + 'login: ' + JSON.stringify(error),
      );
      this.errorMsg = 'Ha ocurrio un error inesperado al procesar la acción.';
    }
  }

  onScanKey(event: KeyboardEvent) {
    event.preventDefault();

    if (event.key === 'Enter') {
      if (this.scannedOperator.length > 0) {
        this.doLogin();
      }
      return;
    }

    if (event.key.length === 1) {
      if (event.key != 'Unidentified' && event.key != undefined)
        this.scannedOperator += event.key;
    }
  }
}
