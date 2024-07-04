import { Injectable } from '@angular/core';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class ColectadaSinPedidoService {

  inventarioObj: any = [{}]
  dataObj: string;

  constructor(
    private localStorageService: LocalStorageService
  ) {
    this.dataObj = "colectadaSinPedidoObj";
  }

  addStorageData(tag: string, processDate: string, data: any) {
    this.localStorageService.addDataToObject(this.dataObj,tag, processDate, data)
  }

  getStorageObject(){
    return this.localStorageService.getObjectData(this.dataObj);
  }

  clearStorageObject(){
    this.localStorageService.clearObjectData(this.dataObj);
  }




}
