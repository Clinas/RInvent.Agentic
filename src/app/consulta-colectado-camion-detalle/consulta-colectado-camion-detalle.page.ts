import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { formatDate } from '@angular/common';

@Component({
  selector: 'app-consulta-colectado-detalle',
  templateUrl: './consulta-colectado-camion-detalle.page.html',
  styleUrls: ['./consulta-colectado-camion-detalle.page.scss'],
})
export class ConsultaColectadoCamionDetallePage implements OnInit {


  offlineMode: boolean = false;

  // Colectada
  pedido: string = "";
  pedidoInProcess: any;
  nroPedido: string = "";
  clienteDenom: string = "";
  detallePedido: any;
  detalleColectado: any;

  expandedColectados: boolean = true;
  expandedPedidos: boolean = true;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    ) {}

    async ngOnInit() {
      // this.pedido = this.activatedRoute.snapshot.paramMap.get('pedido') || "";

      this.activatedRoute.queryParams.subscribe(queryParams => {
        this.pedidoInProcess = JSON.parse(queryParams['pedido']);
      });

    // TODO: si viene un pedido que no sea cero traer el detalle con el endpoiunt de pedidos
    this.detallePedido = [];
    this.detalleColectado = this.pedidoInProcess.pedidos;

    }

    // Para poner el foco en el campo de busqueda al iniciar la app y termina de iniciallizar, no es lo mismo que el ngOnInit()
  async ionViewDidEnter() {
  }

  goToConsultaColectados() {
    this.router.navigate(['/consulta-colectados']);
  }

  get KilosColectados(){
    let totalKilos: number = 0;
    this.detalleColectado.forEach(((item: any) => {
      totalKilos += item.pro_kilos || 0;
    }))
    return totalKilos;
  }

}

