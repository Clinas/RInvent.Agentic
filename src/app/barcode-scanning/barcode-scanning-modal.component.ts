import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  NgZone,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DialogService } from '@app/core';
import {
  Barcode,
  BarcodeFormat,
  BarcodeScanner,
  LensFacing,
  StartScanOptions,
} from '@capacitor-mlkit/barcode-scanning';
import { NavParams } from '@ionic/angular';

@Component({
  selector: 'app-barcode-scanning',
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Escaneando ...</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="closeModal()">
            <ion-icon name="close"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div #square class="square"></div>
      <ion-fab
        *ngIf="isTorchAvailable"
        slot="fixed"
        horizontal="end"
        vertical="bottom"
      >
        <ion-fab-button (click)="toggleTorch()">
          <ion-icon name="flashlight"></ion-icon>
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  `,
  styles: [
    `
      ion-content {
        --background: transparent;
      }

      .square {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        border-radius: 16px;
        width: 70%;
        height: 100px;
        border: 6px solid white;
        box-shadow: 0 0 0 4000px rgba(0, 0, 0, 0.3);
      }
    `,
  ],
})
export class BarcodeScanningModalComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @Input()
  public formats: BarcodeFormat[] = [];
  @Input()
  public lensFacing: LensFacing = LensFacing.Back;

  @ViewChild('square')
  public squareElement: ElementRef<HTMLDivElement> | undefined;

  public isTorchAvailable = false;

  // Seteo codigo escaneado y a que pagina retorna ese codigo
  scannedCode : string = "";
  returnTo: string = "/inventario/";
  selectedCId: any;
  selectedCDenom: any;
  scanDate: any;
  scanDateUnformatted: any;
  offlineMode: boolean = false;
  scansList: any;
  scansListObj: any;
  fromHome: boolean = false;

  constructor(
    private readonly dialogService: DialogService,
    private readonly ngZone: NgZone,
    private router: Router,
    private navParams: NavParams,
    private activatedRoute: ActivatedRoute,


  ) {}

  public ngOnInit(): void {
    BarcodeScanner.isTorchAvailable().then((result) => {
      this.isTorchAvailable = result.available;
    });
  }

  public ngAfterViewInit(): void {

    this.scanDate =this.navParams.get('scanDate');
    this.selectedCId = this.navParams.get('selectedCId');

    this.scanDateUnformatted = this.navParams.get('scanDateUnformatted');
    this.selectedCDenom = this.navParams.get('selectedCDenom');
    this.offlineMode = this.navParams.get('offlineMode');
    this.scansList = this.navParams.get('scansList');
    this.scansListObj = this.navParams.get('scansListObj');
    this.fromHome = this.navParams.get('fromHome');

    if(this.fromHome) this.returnTo = '/inventario/'

    setTimeout(() => {
      this.startScan();
    }, 250);
  }

  public ngOnDestroy(): void {
    this.stopScan();
  }

  public async closeModal(barcode?: Barcode): Promise<void> {
    this.dialogService.dismissModal({
      barcode: barcode,
    });
    // this.router.navigate([this.returnTo , this.scanDate, this.scanDateUnformatted, this.selectedCId, this.selectedCDenom, this.offlineMode, this.scannedCode]);
  }

  public async toggleTorch(): Promise<void> {
    await BarcodeScanner.toggleTorch();
  }

  private async startScan(): Promise<void> {
    // Hide everything behind the modal (see `src/theme/variables.scss`)
    document.querySelector('body')?.classList.add('barcode-scanning-active');

    const options: StartScanOptions = {
      formats: this.formats,
      lensFacing: this.lensFacing,
    };

    const squareElementBoundingClientRect =
      this.squareElement?.nativeElement.getBoundingClientRect();
    const scaledRect = squareElementBoundingClientRect
      ? {
          left: squareElementBoundingClientRect.left * window.devicePixelRatio,
          right:
            squareElementBoundingClientRect.right * window.devicePixelRatio,
          top: squareElementBoundingClientRect.top * window.devicePixelRatio,
          bottom:
            squareElementBoundingClientRect.bottom * window.devicePixelRatio,
          width:
            squareElementBoundingClientRect.width * window.devicePixelRatio,
          height:
            squareElementBoundingClientRect.height * window.devicePixelRatio,
        }
      : undefined;
    const detectionCornerPoints = scaledRect
      ? [
          [scaledRect.left, scaledRect.top],
          [scaledRect.left + scaledRect.width, scaledRect.top],
          [
            scaledRect.left + scaledRect.width,
            scaledRect.top + scaledRect.height,
          ],
          [scaledRect.left, scaledRect.top + scaledRect.height],
        ]
      : undefined;
    const listener = await BarcodeScanner.addListener(
      'barcodeScanned',
      async (event) => {
        this.ngZone.run(() => {
          const cornerPoints = event.barcode.cornerPoints;
          if (detectionCornerPoints && cornerPoints) {
            if (
              detectionCornerPoints[0][0] > cornerPoints[0][0] ||
              detectionCornerPoints[0][1] > cornerPoints[0][1] ||
              detectionCornerPoints[1][0] < cornerPoints[1][0] ||
              detectionCornerPoints[1][1] > cornerPoints[1][1] ||
              detectionCornerPoints[2][0] < cornerPoints[2][0] ||
              detectionCornerPoints[2][1] < cornerPoints[2][1] ||
              detectionCornerPoints[3][0] > cornerPoints[3][0] ||
              detectionCornerPoints[3][1] < cornerPoints[3][1]
            ) {
              return;
            }
          }
          listener.remove();
          this.closeModal(event.barcode);
          
          // Tomo el valor escaneado para poder enviarlo a la pagina destino en el stopScan()
          this.scannedCode = event.barcode.rawValue;

        });
      }
    );
    await BarcodeScanner.startScan(options);
  }

  private async stopScan(): Promise<void> {
    // Show everything behind the modal again
    document.querySelector('body')?.classList.remove('barcode-scanning-active');

    await BarcodeScanner.stopScan();
    // if(!this.fromHome){
      // alert("RETURN FROM BARCODE SCANNER TO "+this.returnTo);
      // alert(JSON.stringify(this.scansList));
      // this.router.navigate([this.returnTo , this.scanDate, this.scanDateUnformatted, this.selectedCId, this.scannedCode]);
      // alert("return to :"+this.returnTo+" - Date: "+this.scanDate+"- Camara: "+this.selectedCId)
      this.router.navigate([this.returnTo ,this.scannedCode, this.scanDate, this.selectedCId]);
      // this.router.navigate([this.returnTo]);
    // }
    // else{
    //   this.router.navigate([this.returnTo , this.scannedCode]);
    //   // this.router.navigate([this.returnTo]);
    // }

  }
}
