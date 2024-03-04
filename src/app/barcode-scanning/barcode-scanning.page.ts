import { Component, NgZone, OnInit } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { DialogService } from '@app/core';
import {
  Barcode,
  BarcodeFormat,
  BarcodeScanner,
  LensFacing,
} from '@capacitor-mlkit/barcode-scanning';
// import { FilePicker } from '@capawesome/capacitor-file-picker';
import { BarcodeScanningModalComponent } from './barcode-scanning-modal.component';
import { ActivatedRoute } from '@angular/router';



@Component({
  selector: 'app-barcode-scanning',
  templateUrl: './barcode-scanning.page.html',
  styleUrls: ['./barcode-scanning.page.scss'],
})
export class BarcodeScanningPage implements OnInit {
  public readonly barcodeFormat = BarcodeFormat;
  public readonly lensFacing = LensFacing;
  selectedCId: any;
  marca: string = "";
  selectedCDenom: any;
  scanDate: any;
  scanDateUnformatted: any;
  offlineMode: any;
  scansList: any;
  scansListObj: any;
  fromHome = false;


  public formGroup = new UntypedFormGroup({
    formats: new UntypedFormControl([]),
    lensFacing: new UntypedFormControl(LensFacing.Back),
    googleBarcodeScannerModuleInstallState: new UntypedFormControl(0),
    googleBarcodeScannerModuleInstallProgress: new UntypedFormControl(0),
  });
  public barcodes: Barcode[] = [];
  public isSupported = false;
  public isPermissionGranted = false;

  // private readonly GH_URL =
  //   'https://github.com/capawesome-team/capacitor-barcode-scanning';

  constructor(
    private readonly dialogService: DialogService,
    private readonly ngZone: NgZone,
    private activatedRoute: ActivatedRoute,
  ) {
  }

  ionViewDidEnter() {
    
    // TODO: cuando entra desde el cerrar del template hay que contemplar que viene vacio el codigo escaneado y en ese
    // caso redireccionar al scanner con los parametros originales tambien
    // alert(this.activatedRoute.snapshot.paramMap.get('scannedCode'));

    // Si viene de la paina del scanner seteo parametros, sino es por que vengo del HOME
    // TODO: definir path de retorno dependiendo de que parametros recibs (si es vacio deberia volver al home y no al scanner)
    if(this.activatedRoute.snapshot.paramMap.get('scanDate')){
      this.scanDate = this.activatedRoute.snapshot.paramMap.get('scanDate') || "";
      this.selectedCId = this.activatedRoute.snapshot.paramMap.get('selectedCId') || "";

      // this.scanDateUnformatted = this.activatedRoute.snapshot.paramMap.get('scanDateUnformatted') || "";
      // this.selectedCDenom = this.activatedRoute.snapshot.paramMap.get('selectedCDenom') || "";
      // this.offlineMode = this.activatedRoute.snapshot.paramMap.get('offlineMode') || false;
      // this.scansList = this.activatedRoute.snapshot.paramMap.get('scansList') || false;
      // this.scansListObj = this.activatedRoute.snapshot.paramMap.get('scansListObj') || false;
    }

    if(this.activatedRoute.snapshot.paramMap.get('marca')){
      this.marca = this.activatedRoute.snapshot.paramMap.get('marca') || "";
    }

    setTimeout(() => {
      this.startScan();
    }, 250);
  }

  public ngOnInit(): void {
    BarcodeScanner.isSupported().then((result) => {
      this.isSupported = result.supported;
    });
    BarcodeScanner.checkPermissions().then((result) => {
      this.isPermissionGranted = result.camera === 'granted';
    });
    BarcodeScanner.removeAllListeners().then(() => {
      BarcodeScanner.addListener(
        'googleBarcodeScannerModuleInstallProgress',
        (event) => {
          this.ngZone.run(() => {
            // console.log('googleBarcodeScannerModuleInstallProgress', event);
            const { state, progress } = event;
            this.formGroup.patchValue({
              googleBarcodeScannerModuleInstallState: state,
              googleBarcodeScannerModuleInstallProgress: progress,
            });
          });
        }
      );
    });

    // this.startScan(); // TEST
  }

  public async startScan(): Promise<void> {
    const formats = this.formGroup.get('formats')?.value || [];
    const lensFacing =
      this.formGroup.get('lensFacing')?.value || LensFacing.Back;
    const element = await this.dialogService.showModal({
      component: BarcodeScanningModalComponent,
      // Set `visibility` to `visible` to show the modal (see `src/theme/variables.scss`)
      cssClass: 'barcode-scanning-modal',
      showBackdrop: false,
      componentProps: {
        formats: formats,
        lensFacing: lensFacing,
        scanDate: this.scanDate,
        scanDateUnformatted: this.scanDateUnformatted,
        marca: this.marca,
        selectedCId: this.selectedCId,
        selectedCDenom: this.selectedCDenom,
        offlineMode: this.offlineMode,
        scansList: this.scansList,
        scansListObj: this.scansListObj,
        fromHome: this.fromHome
      },
    });
    element.onDidDismiss().then((result) => {
      const barcode: Barcode | undefined = result.data?.barcode;
      if (barcode) {
        this.barcodes = [barcode];
      }
    });
  }

  // public async readBarcodeFromImage(): Promise<void> {
  //   const { files } = await FilePicker.pickImages({ multiple: false });
  //   const path = files[0]?.path;
  //   if (!path) {
  //     return;
  //   }
  //   const formats = this.formGroup.get('formats')?.value || [];
  //   const { barcodes } = await BarcodeScanner.readBarcodesFromImage({
  //     path,
  //     formats,
  //   });
  //   this.barcodes = barcodes;
  // }

  // public async scan(): Promise<void> {
  //   const formats = this.formGroup.get('formats')?.value || [];
  //   const { barcodes } = await BarcodeScanner.scan({
  //     formats,
  //   });
  //   this.barcodes = barcodes;
  // }

  // public async openSettings(): Promise<void> {
  //   await BarcodeScanner.openSettings();
  // }

  // public async installGoogleBarcodeScannerModule(): Promise<void> {
  //   await BarcodeScanner.installGoogleBarcodeScannerModule();
  // }

  // public async requestPermissions(): Promise<void> {
  //   await BarcodeScanner.requestPermissions();
  // }

  // public openOnGithub(): void {
  //   window.open(this.GH_URL, '_blank');
  // }
}
