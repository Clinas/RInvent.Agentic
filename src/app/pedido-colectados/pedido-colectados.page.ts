import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStorageService } from '@app/services/local-storage.service';
import { Storage } from '@ionic/storage-angular';

@Component({
  selector: 'app-pedido-colectados',
  templateUrl: './pedido-colectados.page.html',
  styleUrls: ['./pedido-colectados.page.scss'],
})
export class PedidoColectadosPage implements OnInit {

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

        ) 
      { }

  async ngOnInit() {
     // Inicializo el storage
     await this.storage.create();
    // this.pedido = this.activatedRoute.snapshot.paramMap.get('pedido') || "";
    // this.pedidoInProcess =this.localStorageService.getPedidoById(this.storageObj, this.pedido);
    // this.detallePedido = this.pedidoInProcess.detalleColectado;
    // console.log(JSON.stringify(this.detallePedido));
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
  }

  goToColectada(){
    this.router.navigate(['/colectada/'+this.pedido]);
  }

}
