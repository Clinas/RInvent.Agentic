import { Injectable } from '@angular/core';
import { LocalStorageService } from './local-storage.service';
import { HttpClientService } from './http-client.service';
import { Uris } from '@app/utils/uris-app';
import { finalize, forkJoin } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class ColectadaService {
  inventarioObj: any = [{}];
  dataObj: string = '';

  constructor(
    private localStorageService: LocalStorageService,
    private httpC: HttpClientService,
  ) {
    this.dataObj = 'colectadaObj';
  }

  ngOnInit() {}

  addStorageData(tag: string, processDate: string, data: any) {
    this.localStorageService.addDataToObjectColectada(
      this.dataObj,
      tag,
      processDate,
      data,
    );
  }

  getStorageObject() {
    return this.localStorageService.getObjectData(this.dataObj);
  }

  clearStorageObject() {
    this.localStorageService.clearObjectData(this.dataObj);
  }

  getPedidosSyncByStatus(status: boolean = false) {
    // alert("GET NOT SYNC FROM "+this.dataObj);
    const datos = localStorage.getItem(this.dataObj);
    let obj = datos ? JSON.parse(datos) : [];
    // console.log(JSON.stringify(obj));

    let pedidosFiltrados = obj.filter(
      (pedido: { sincronizado: boolean }) => pedido.sincronizado == status,
    );
    // console.log(JSON.stringify(pedidosFiltrados[0]));
    return pedidosFiltrados;
  }

  // TODO: hace falta que vaya aca o puedo usar el insertarPedido desde el componente?
  syncPedidos(pedidos: any) {
    let procesados = 0;
    let procesadosError = 0;

    pedidos.forEach((pedido: any) => {
      // console.log(pedido);
      this.httpC
        .post(Uris.URI_COLECTADA_CON_PEDIDO, pedido)
        .pipe(finalize(() => {}))
        .subscribe(
          (res) => {
            // console.log(res);
            procesados++;
            this.localStorageService.setPedidoById(this.dataObj, res);
          },
          (error: HttpErrorResponse) => {
            procesadosError++;
          },
        );
    });
  }

  syncPedidosFork(pedidos: any) {
    const observables = pedidos.map((pedido: any) =>
      this.httpC.post(Uris.URI_COLECTADA_CON_PEDIDO, pedido),
    );

    // Usa forkJoin para combinar estos observables en uno solo
    forkJoin(observables).subscribe(
      (res: any) => {
        // Tomo cada respuesta y reemplazo por lo que devuelve para cada pedido/post
        res.forEach((pedido: any) => {
          this.localStorageService.setPedidoById(this.dataObj, pedido);
        });
        // Todas las solicitudes se han completado con éxito
        console.log('Todas las solicitudes POST han sido completadas');
      },
      (error) => {
        // Manejar errores aquí
        console.error('Error al hacer las solicitudes POST:', error);
      },
    );
  }

  clearRechazadosFromPedido(pedido: any) {
    this.localStorageService.clearRechazadosFromPedido(this.dataObj, pedido);
  }
}
