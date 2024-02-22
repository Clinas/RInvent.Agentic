import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {

  constructor() { }

  // {
  //   "tag": "2024-02-22T11:43:30.394Z",
  //   "detalles": [
  //     {
  //       "procesado": true,
  //       "resultado": "string",
  //       "detalle": {
  //         "inv_fecha": "2024-02-22T11:43:30.394Z",
  //         "pro_numero": 0,
  //         "pro_item": 0,
  //         "inv_camara": 0
  //       }
  //     }
  //   ]
  // }
  addDataToObject(object: string, tag:string, processDate: string, dato: any) {
    const datos = localStorage.getItem(object);
    let obj = datos ? JSON.parse(datos) : [];
  alert(tag);
    let existe = obj.find((elemento: { tag: string; }) => elemento.tag === tag) !== undefined;
    alert(existe);
    // Verificar si el índice ya existe
    if (existe === false) {
      obj.push({ "tag": tag, "process_date":processDate,"detalles": [dato] });
    }else{
      let objetoExistente = obj.find((elemento: { tag: string; }) => elemento.tag === tag);
      objetoExistente.detalles.push(dato);
    }
    localStorage.setItem(object, JSON.stringify(obj));
    console.log(JSON.parse(JSON.stringify(localStorage.getItem(object))));
  }

  getObjectData(object: string){
    return localStorage.getItem(object) || "{}";
  }

  clearObjectData(object: string){
    localStorage.setItem(object,"");
  }

  filterObjectDataByAttr(object: string, key: string, value: string){
    let datos =localStorage.getItem(object) || "[]";
    let obj = datos ? JSON.parse(datos) : [];
    if(obj.length == 0) return [];
    // console.log(JSON.stringify(obj.filter((item: { tag: string; }) => item.tag === filter)));
    return obj.filter((item: { [x: string]: string; }) => item[key] == value);
  }

  filterObjectDataByDetalleValue(object: string, key: string, value: string) {
    let resultados: any = {}; 
    let datos = localStorage.getItem(object) || "[]";
    let obj = datos ? JSON.parse(datos) : [];
    if(obj.length == 0) return [];
  
    // Iterar sobre cada elemento del objeto
    obj.forEach((item: any) => {

      // Filtrar los detalles de cada item
      let detallesFiltrados = item.detalles.filter((detalle: any) => detalle.detalle[key] == value);

      // Si hay detalles coincidentes
      if (detallesFiltrados.length > 0) {

        // Verificar si ya existe un grupo con el mismo 'tag'
        if (resultados[item.tag]) {

          // Agregar los detalles al grupo existente
          resultados[item.tag].detalles.push(detallesFiltrados);
        } else {
          
          // Crear un nuevo grupo con los detalles filtrados
          resultados[item.tag] = { tag: item.tag, detalles: detallesFiltrados };
        }
      }
    });
    return resultados;
  }


}

