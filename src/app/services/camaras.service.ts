import { Injectable } from '@angular/core';
import { HttpClientService } from './htttp-client.service';
import { Uris } from '@app/utils/uris-app';
import { Storage } from '@ionic/storage-angular';


@Injectable({
  providedIn: 'root'
})
export class CamarasService {
  listadoCamaras: any;
  localStorageCamaras: any;

  constructor(
    private httpC: HttpClientService,
    private storage: Storage
  ) { }

  async getCamaras(): Promise<any> {
    if(await this.storage.get("offlineMode") == true){
      console.log("Modo offline, devuelvo camaras del local storage");
      // alert("Modo offline, devuelvo camaras del local storage");
      this.localStorageCamaras = localStorage.getItem('localStorageCamaras');
      let localStorageCamaras = JSON.parse(this.localStorageCamaras);
      return this.generateCamarasList(localStorageCamaras);
    }
    try {
      const res: any = await this.httpC.get(Uris.URI_CAMARAS).toPromise();
      console.log('Obtengo camaras desde API');
      // alert('Obtengo camaras desde API');
      localStorage.setItem('localStorageCamaras', JSON.stringify(res));
      return this.generateCamarasList(res);
    } catch (error: any) {
      // alert('Error al obtener el listado de cámaras desde API, obtengo camaras de local storage');
      alert(JSON.stringify(error));
      console.error('Error al obtener el listado de cámaras desde API, obtengo camaras de local storage');
      this.localStorageCamaras = localStorage.getItem('localStorageCamaras');
      let localStorageCamaras = JSON.parse(this.localStorageCamaras);
      return this.generateCamarasList(localStorageCamaras);
    } 
  }

  generateCamarasList(arr: any){
    this.listadoCamaras = [];
    arr['obj'].forEach((element: any) => {
      this.listadoCamaras.push(element);
    });
    // console.log(JSON.stringify(this.listadoCamaras));
    return this.listadoCamaras;
  }

}
