import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  constructor() { }


  getPropById(id: number, props: any){
    const prop = (props.find((proceso: { proc_codigo: number; }) => proceso.proc_codigo === id))? true : false;
    return prop;
  }
}
