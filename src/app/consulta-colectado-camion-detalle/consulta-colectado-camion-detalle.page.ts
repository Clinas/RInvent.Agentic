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

  groupedArticulos: any = {};
  expandedArticulos: { [art_codigo: number]: boolean } = {};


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
    console.log(JSON.stringify(this.detalleColectado));

         this.groupByArticulo(this.detalleColectado);
    console.log(JSON.stringify(this.groupedArticulos));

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

  /** Devuelve un array con la información agrupada por art_codigo */
  groupByArticulo(data: any[]): {
    art_codigo  : number;
    art_denom   : string;
    cantidad    : number;   // cuántos ítems hay en el grupo
    totalKilos  : number;   // suma de pro_kilos
    items       : any[];    // ítems originales (opcional para detalle)
  }[] {

    const map: {
      [codigo: number]: {
        art_codigo : number;
        art_denom  : string;
        cantidad   : number;
        totalKilos : number;
        items      : any[];
      };
    } = {};

    data.forEach(it => {
      const codigo = it.art_codigo;
      const kilos  = it.pro_kilos || 0;

      if (!map[codigo]) {
        map[codigo] = {
          art_codigo : codigo,
          art_denom  : it.art_denom,
          cantidad   : 0,
          totalKilos : 0,
          items      : []
        };
      }

      map[codigo].cantidad   += 1;
      map[codigo].totalKilos += kilos;
      map[codigo].items.push(it);
    });

    /* Convertimos a array para usar con *ngFor */
    this.groupedArticulos =Object.values(map);

    return Object.values(map);
  }

toggleGroup(articulo: any) {
  const codigo = articulo.art_codigo;
  this.expandedArticulos[codigo] = !this.expandedArticulos[codigo];
}

}

