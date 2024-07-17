import { formatDate } from '@angular/common';
import { Injectable } from '@angular/core';


@Injectable({
  providedIn: 'root'
})
export class UtilesService {


  constructor() {}

  getFormattedDate(format: string = "dd/MM/yyyy HH:mm:ss", tz: string =  'en-US') {
    let date  = new Date(new Date().setDate(new Date().getDate())).toISOString(); 
    return formatDate(date,format,tz);
  }

  getTimeStamp() {
    const fechaActual = new Date();
    return fechaActual.getTime();
  }

  capitalizeFirstLetter(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }

}
