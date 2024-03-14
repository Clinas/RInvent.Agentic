import { Injectable } from '@angular/core';
import { LocalStorageService } from './local-storage.service';
import { HttpClientService } from './htttp-client.service';
import { Uris } from '@app/utils/uris-app';
import { finalize } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ColectadaService {

  inventarioObj: any = [{}]
  dataObj: string = "";

  constructor(
    private localStorageService: LocalStorageService,
    private httpC: HttpClientService,

  ) { 
    this.dataObj = "colectadaObj";
  }

  ngOnInit(){
  }

  addStorageData(tag: string, processDate: string, data: any) {
    this.localStorageService.addDataToObjectColectada(this.dataObj,tag, processDate, data)
  }

  getStorageObject(){
    return this.localStorageService.getObjectData(this.dataObj);
  }

  clearStorageObject(){
    this.localStorageService.clearObjectData(this.dataObj);
  }

  getPedidosSyncByStatus(status: boolean = false ){
    // alert("GET NOT SYNC FROM "+this.dataObj);
    const datos = localStorage.getItem(this.dataObj);
    let obj = datos ? JSON.parse(datos) : [];
    // console.log(JSON.stringify(obj));

    let pedidosFiltrados = obj.filter((pedido: { sincronizado: boolean; }) => pedido.sincronizado == status);
    // console.log(JSON.stringify(pedidosFiltrados[0]));
    return pedidosFiltrados;
  }

  // TODO: hace falta que vaya aca o puedo usar el insertarPedido desde el componente?
  syncPedidos(pedidos: any){
    let procesados = 0;
    let procesadosError = 0;
    
    pedidos.forEach((pedido: any) => {
    // console.log(pedido);
    this.httpC.post(Uris.URI_PEDIDO, pedido)
      .pipe(
        finalize(() => {

        })
      )
      .subscribe( res => {
        // console.log(res);
        procesados ++;
        this.localStorageService.setPedidoById(this.dataObj, res)
      },
      (error: HttpErrorResponse) => {
        procesadosError ++;
      });

    // alert("Procesados "+procesados);

    });
  //   const promise3 = new Promise((resolve, reject) => {
  //     // this.httpC.post(Uris.URI_PEDIDO, this.pedidoInProcess)
  //     // .pipe(
  //     //   finalize(() => {
    
  //     //   })
  //     // )
  //     // .subscribe( res => {
  //     //   this.scannedArtResult = res.detalleColectado.pop().mensaje;
  //     //   this.localStorageService.setPedidoById("pedidosObj", res);
  //     //   this.resolvingScan = false;
    
  //     //   // Actualizo el pedido para refrescar datos
  //     //   this.pedidoInProcess =this.localStorageService.getPedidoById("pedidosObj", this.pedido);
  //     // },
  //     // (error: HttpErrorResponse) => {
  //     //   this.resolvingScan = false;
  //     //   this.scannedResult = this.codeText;
  //     //   this.codeInfo.art_denom = "Error al agregar el producto al pedido";
  //     //   this.refreshModel();
  //     // });
  //   });
  }

  clearRechazadosFromPedido(pedido: any){
    this.localStorageService.clearRechazadosFromPedido(this.dataObj, pedido);
  }

}
