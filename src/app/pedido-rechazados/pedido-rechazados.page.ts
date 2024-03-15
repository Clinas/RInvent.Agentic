import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ColectadaService } from '@app/services/colectada.service';
import { LocalStorageService } from '@app/services/local-storage.service';
import { AlertController } from '@ionic/angular';
import { Storage } from '@ionic/storage-angular';


@Component({
  selector: 'app-pedido-rechazados',
  templateUrl: './pedido-rechazados.page.html',
  styleUrls: ['./pedido-rechazados.page.scss'],
})
export class PedidoRechazadosPage implements OnInit {

  pedido: string = "";
  pedidoInProcess: any;
  offlineMode: any;
  colectoraMode: any
  lectorMode: any;
  nroPedido: any;
  clienteDenom: any;    
  storageObj: string = "colectadaObj";
  detallePedido: any;
    
    constructor(private router: Router, 
      private activatedRoute: ActivatedRoute, 
      private storage: Storage,
      private localStorageService: LocalStorageService,
      private alertController: AlertController,
      private colectadaService: ColectadaService,
      private cdRef:ChangeDetectorRef,
      ) 
      { }

  async ngOnInit() {
     // Inicializo el storage
     await this.storage.create();
    // this.pedido = this.activatedRoute.snapshot.paramMap.get('pedido') || "";
    // this.pedidoInProcess =this.localStorageService.getPedidoById(this.storageObj, this.pedido);
    // this.detallePedido = this.pedidoInProcess.detalleColectado;
  }

  async ionViewWillEnter() {
    this.pedido = this.activatedRoute.snapshot.paramMap.get('pedido') || "";
    this.pedidoInProcess =this.localStorageService.getPedidoById(this.storageObj, this.pedido);
    this.detallePedido = this.pedidoInProcess.detalleColectado;
  }
    
  async ionViewDidEnter() {
    this.offlineMode = await this.storage.get("offlineMode");
    this.colectoraMode = await this.storage.get('colectoraMode')? true : false;
    this.lectorMode = await this.storage.get('lectorMode')? true : false ;
    if(this.activatedRoute.snapshot.paramMap.get('pedido')){
      this.nroPedido = this.pedidoInProcess.ped_numero;
      this.clienteDenom = this.pedidoInProcess.cue_denom;
    }

    // this.pedidoInProcess =this.localStorageService.getPedidoById(this.storageObj, this.pedido);
    // this.detallePedido = this.pedidoInProcess.detalleColectado;

    // console.log(JSON.stringify(this.pedidoInProcess));

  }

  goToColectada(){
    this.router.navigate(['/colectada/'+this.pedido]);
  }

    // POPUPS para alertas
    async presentAlertDeleteRechazados() {
      const alert = await this.alertController.create({
        message: 'Desea eliminar de forma permanente el listado de rechazados para este pedido?',
        cssClass​:'alertSuccess',
        backdropDismiss: false,
        buttons: [{
            text: 'Borrar',
            cssClass: "alertDanger",
            handler: () => {
              this.colectadaService.clearRechazadosFromPedido(this.pedidoInProcess);
              this.goToColectada()
            }
          },
          {
            text: 'Cancelar',
            cssClass: 'alertSuccess', 
            handler: () => {
              alert.dismiss();
            }
          }
      ],
      });
      await alert.present();
     }

     refreshModel(){
      this.cdRef.detectChanges();
    }


}
