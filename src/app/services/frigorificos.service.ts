import { Injectable } from '@angular/core';
import { HttpClientService } from './http-client.service';
import { Uris } from '@app/utils/uris-app';
import { Storage } from '@ionic/storage-angular';
import { UtilesService } from './utiles.service';

@Injectable({
  providedIn: 'root',
})
export class FrigorificosService {
  listadoFrigorificos: any;
  localStorageFrigorificos: any;

  constructor(
    private httpC: HttpClientService,
    private storage: Storage,
    private utilesService: UtilesService,
  ) {}

  async getFrigorificos(): Promise<any> {
    if ((await this.storage.get('offlineMode')) == true) {
      console.log('Modo offline, devuelvo Frigorificos del local storage');
      // alert("Modo offline, devuelvo Frigorificos del local storage");
      this.localStorageFrigorificos = localStorage.getItem(
        'localStorageFrigorificos',
      );
      let localStorageFrigorificos = JSON.parse(this.localStorageFrigorificos);
      return this.generateFrigorificosList(localStorageFrigorificos);
    }
    try {
      const res: any = await this.httpC.get(Uris.URI_FRIGORIFICOS).toPromise();
      console.log('Obtengo Frigorificos desde API');
      // alert('Obtengo Frigorificos desde API');
      localStorage.setItem('localStorageFrigorificos', JSON.stringify(res));
      return this.generateFrigorificosList(res);
    } catch (error: any) {
      alert(
        'Error al Intentando obtener Frigorificos, por favor asegurese de conectarse al menos una vez a internet para almacenar datos localmente.',
      );
    }
  }

  generateFrigorificosList(arr: any) {
    this.listadoFrigorificos = [];
    arr['obj'].forEach((element: any) => {
      element.fri_denom = this.utilesService.capitalizeFirstLetter(
        element.fri_denom,
      );
      this.listadoFrigorificos.push(element);
    });
    return this.listadoFrigorificos;
  }
}
