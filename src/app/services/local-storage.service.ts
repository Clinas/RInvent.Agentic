import { withJsonpSupport } from '@angular/common/http';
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

  // Agrego detalles al objeto (por TAG)
  addDataToObject(object: string, tag:string, processDate: string, dato: any) {
    const datos = localStorage.getItem(object);
    let obj = datos ? JSON.parse(datos) : [];
    let existe = obj.find((elemento: { tag: string; }) => elemento.tag === tag) !== undefined;

    // Verificar si el índice ya existe
    if (existe === false) {
      obj.push({ "tag": tag, "process_date":processDate,"detalles": [dato] });
    }else{
      let objetoExistente = obj.find((elemento: { tag: string; }) => elemento.tag === tag);
      objetoExistente.detalles.push(dato);
    }
    localStorage.setItem(object, JSON.stringify(obj));
    // console.log(JSON.parse(JSON.stringify(localStorage.getItem(object))));
    // alert(JSON.parse(JSON.stringify(localStorage.getItem(object))));
  }

  // Traigo los datos del objeto
  getObjectData(object: string){
    return localStorage.getItem(object) || "{}";
  }

  // Limpio el objeto
  clearObjectData(object: string){
    localStorage.setItem(object,"");
  }

  // Fltro el objeto por atributo del objeto, no del detalle
  filterObjectDataByAttr(object: string, key: string, value: any){
    let datos =localStorage.getItem(object) || "[]";
    let obj = datos ? JSON.parse(datos) : [];
    console.log(obj);
    if(obj.length == 0) return [];
    return obj.filter((item: { [x: string]: string; }) => item[key] == value);
  }

  // Filtro el objeto por una key y valor de los detalles
  filterObjectDataByDetalleValue(object: string, key: string, value: any) {
    let result: any = {};
    let datos = localStorage.getItem(object) || "[]";
    let obj = datos ? JSON.parse(datos) : [];
    if(obj.length == 0) return [];

    obj.forEach((item: any) => {

     // Filtrar los detalles de cada item
      let detallesFiltrados = item.detalles.filter((detalle: any) => detalle.detalle[key] == value);

      // Si hay detalles coincidentes
      if (detallesFiltrados.length > 0) {

        // Verificar si ya existe un grupo con el mismo 'tag'
        if (result[item.tag]) {

          // Agregar los detalles al grupo existente
          result[item.tag].detalles.push(detallesFiltrados);
        } else {

          // Crear un nuevo grupo con los detalles filtrados
          result[item.tag] = { tag: item.tag, detalles: detallesFiltrados };
        }
      }
    });
    return result;
  }

  // Filtro el objeto por fecha (si dateP es vacia devuelve los de hoy), el parametro tiene que se timestamp
  // Si envio el valor booleano significa que estoy pidiendo los procesados
  // (true: procesados, false: errores), si no envio un booleando no discrimino procesados y errores
  filterObjectByProcessedByDate(object: any, value: any, dateP: any = ""): any[] {
    let result: any[] = [];
    let datos = localStorage.getItem(object) || "[]";
    let obj = datos ? JSON.parse(datos) : [];
    let today: any;
    let todayTimestamp: any;

    if(obj.length == 0) return [];
    if(dateP != ""){
      today = new Date(parseInt(dateP));
      today.setHours(0, 0, 0, 0);
      todayTimestamp = today.getTime();
    }else{
      today = new Date();
      today.setHours(0, 0, 0, 0);
      todayTimestamp = today.getTime();
    }

    // Iterar sobre cada elemento del objeto principal
    for (let item of obj) {
      let tagDate = new Date(parseInt(item.tag));
      tagDate.setHours(0, 0, 0, 0);
      let tagTimestamp = tagDate.getTime();
      if( todayTimestamp == tagTimestamp){

        // Obtener el tag y la fecha de proceso del elemento actual
        let tag = item.tag;
        let processDate = item.process_date;

        // Filtrar los detalles por el atributo "procesado"
        let detallesFiltrados: any;
        if(typeof value === "boolean"){
          detallesFiltrados = item.detalles.filter((detalle: any) => detalle.procesado === value);
        }else{
          detallesFiltrados = item.detalles;
        }

        // Si hay detalles filtrados, agregarlos al resultado
        if (detallesFiltrados.length > 0) {
          result.push({ tag: tag, process_date: processDate, total: detallesFiltrados.length, detalles: detallesFiltrados });
        }
      }
    }
    return result;
  }

   // Filtro el objeto por fecha (si dateP es vacia devuelve los de hoy), el parametro tiene que se timestamp
  // Si envio el valor booleano significa que estoy pidiendo los procesados
  // (true: procesados, false: errores), si no envio un booleando no discrimino procesados y errores
  filterObjectByProcessedByDateTime(object: any, value: any = '', dateP: any = ""): any[] {
    let result: any[] = [];
    let datos = localStorage.getItem(object) || "[]";
    let obj = datos ? JSON.parse(datos) : [];
    let today: any;
    let todayTimestamp: any;
    if(obj.length == 0) return [];

    // TODO: setear hora y miinutos para que traiga bien (asi filtra k, pero cuando sincroniza si es de un offline lo sigue marcando rojo
    // si es un producto que no deberia sicnronizarse, esta bien?)

    // console.log(dateP);
    if(dateP != ""){
      today = new Date(parseInt(dateP));
      // today.setHours(0, 0, 0, 0);
      today.setSeconds(0);
      today.setMilliseconds(0);
      todayTimestamp = today.getTime();
    }else{
      today = new Date();
      today.setSeconds(0);
      today.setMilliseconds(0);
      // today.setHours(0, 0, 0, 0);
      todayTimestamp = today.getTime();
    }

    // Iterar sobre cada elemento del objeto principal
    for (let item of obj) {
      // console.log(item.tag);
      let tagDate = new Date(parseInt(item.tag));
      // tagDate.setHours(0, 0, 0, 0);
      tagDate.setSeconds(0);
      tagDate.setMilliseconds(0);
      let tagTimestamp = tagDate.getTime();
      if( todayTimestamp == tagTimestamp){

        // Obtener el tag y la fecha de proceso del elemento actual
        let tag = item.tag;
        let processDate = item.process_date;

        // Filtrar los detalles por el atributo "procesado"
        let detallesFiltrados: any;
        if(typeof value === "boolean"){
          detallesFiltrados = item.detalles.filter((detalle: any) => detalle.procesado === value);
        }else{
          detallesFiltrados = item.detalles;
        }
// console.log(detallesFiltrados);

        // Si hay detalles filtrados, agregarlos al resultado
        if (detallesFiltrados.length > 0) {
          result.push({ tag: tag, process_date: processDate, total: detallesFiltrados.length, detalles: detallesFiltrados });
        }
      }
    }
    return result;
  }

  // Devuelvo por estado del detalle (procesado o no), si "errros" es true devuelvo errores, sino devuelvo los success
  // El parametro dateP (fecha) tiene que ser timestamp
  getScansQttyByObjStatusDate(object: any, errors: boolean = true, dateP: any = ""){
    let datos = localStorage.getItem(object) || "[]";
    let obj = datos ? JSON.parse(datos) : [];
    errors = !errors;
    let today: any;
    let todayTimestamp: any
    if(dateP != ""){
      today = new Date(parseInt(dateP));
      today.setHours(0, 0, 0, 0);
      todayTimestamp = today.getTime();
    }else{
      today = new Date();
      today.setHours(0, 0, 0, 0);
      todayTimestamp = today.getTime();
    }
    let qtty = 0;
    for (let item of obj) {
      // console.log(item);
      let tagDate = new Date(parseInt(item.tag));
      tagDate.setHours(0, 0, 0, 0);
      let tagTimestamp = tagDate.getTime();
      if( todayTimestamp == tagTimestamp){
      for(let detalle of item.detalles){
        if(detalle.procesado === errors) qtty ++;
        }
      }
    }
    return qtty;
  }

  // Devuelve los tags y la fecha (sin hora) para poder armar el combo de fechas
  getObjectTagAndDates(object: any){
    let datos = localStorage.getItem(object) || "[]";
    let obj = datos ? JSON.parse(datos) : [];
    let dates = obj.map((elemento: any) => {
    let fechaDividida = elemento.process_date.split('T');
    return {
      tag: elemento.tag,
      process_date: fechaDividida[0]
      }
    });

    // Saco duplicados
    dates = dates.filter((item: { tag: any; process_date: any; }, index: any, self: any[]) =>
      index === self.findIndex((t: {process_date: any; }) => (
        t.process_date === item.process_date
      ))
    );
    return dates;
  }

  getObjectTagAndDateTime(object: any){
    let datos = localStorage.getItem(object) || "[]";
    let obj = datos ? JSON.parse(datos) : [];
    let dates = obj.map((elemento: any) => {
    // let fechaDividida = elemento.process_date.split('T');
    let fechaDividida = elemento.process_date.replace("T", " ")
    return {
      tag: elemento.tag,
      process_date: fechaDividida
      }
    });

    // Saco duplicados
    dates = dates.filter((item: { tag: any; process_date: any; }, index: any, self: any[]) =>
      index === self.findIndex((t: {process_date: any; }) => (
        t.process_date === item.process_date
      ))
    );
    return dates.slice().reverse();
  }

  clearObjectByProcessStatus(object: any, status: boolean){
    let datos = localStorage.getItem(object) || "[]";
    let obj = datos ? JSON.parse(datos) : [];
    let cleanObject = obj.filter((objeto: { detalles: any[]; }) => objeto.detalles.some(detalle => detalle.procesado === !status));
    localStorage.setItem(object, JSON.stringify(cleanObject));
  }

  getObjectTagAndDateTimeByDetalleProcesado(object: any, status: boolean){
    let datos = localStorage.getItem(object) || "[]";
    let obj = datos ? JSON.parse(datos) : [];
    const pendant = obj.filter((objeto: { detalles: any[]; }) => objeto.detalles.some(detalle => detalle.procesado === status));
    let dates = pendant.map((elemento: any) => {
      // let fechaDividida = elemento.process_date.split('T');
      let fechaDividida = elemento.process_date.replace("T", " ")
      return {
        tag: elemento.tag,
        process_date: fechaDividida
      }
    });

    // Saco duplicados
    dates = dates.filter((item: { tag: any; process_date: any; }, index: any, self: any[]) =>
      index === self.findIndex((t: {process_date: any; }) => (
        t.process_date === item.process_date
      ))
    );
    return dates.slice().reverse();
  }

  // Función para agrupar los detalles del objeto por process_date NO ANDA BIEN
  groupByProcessDate(detailObj: any): any[] {
    return detailObj.reduce((groups: { [x: string]: any[]; }, item: { process_date: any; }) => {
      const processDate = item.process_date;
      if (!groups[processDate]) {
        groups[processDate] = [];
      }
      groups[processDate].push(item);
      return groups;
    }, {});
  }

  replaceTag(object: any, allScansByTag: any, resObj: any){
    let datos = localStorage.getItem(object) || "[]";
    let obj = datos ? JSON.parse(datos) : [];

    // console.log(allScansByTag[0].tag);
    // console.log(JSON.stringify(obj));

    const objetoEncontrado = obj.find((item: { tag: any; }) => item.tag === allScansByTag[0].tag);
    if (objetoEncontrado) {
      objetoEncontrado.detalles = resObj.detalles;
      objetoEncontrado.procesado = resObj.procesado;
    // console.log(JSON.stringify(objetoEncontrado));
      localStorage.setItem(object, JSON.stringify(obj));
    }
    // console.log(JSON.stringify(obj));
  }


  // COLECTADA

  // Agrego detalles - TODO: por id de pedidos ( NO ESTA EN USO)
  addDataToObjectColectada(object: string, tag:string, processDate: string, dato: any) {
    const datos = localStorage.getItem(object);
    let obj = datos ? JSON.parse(datos) : [];
    let existe = obj.find((elemento: { tag: string; }) => elemento.tag === tag) !== undefined;

    // Verificar si el índice ya existe
    if (existe === false) {
      obj.push({ "tag": tag, "process_date":processDate,"detalles": [dato] });
    }else{
      let objetoExistente = obj.find((elemento: { tag: string; }) => elemento.tag === tag);
      objetoExistente.detalles.push(dato);
    }
    localStorage.setItem(object, JSON.stringify(obj));
    // console.log(JSON.parse(JSON.stringify(localStorage.getItem(object))));
    // alert(JSON.parse(JSON.stringify(localStorage.getItem(object))));
  }

  getPedidoById(object: string, pedido: any){
    const datos = localStorage.getItem(object);
    let obj = datos ? JSON.parse(datos) : [];
    let pedidoFiltrado = obj.find((elemento: { ped_numero: any; }) => elemento.ped_numero == pedido);

    // console.log("GET PEDIDO BY ID:");
    // console.log(JSON.stringify(pedidoFiltrado));
    return pedidoFiltrado;
  }

  // getProductoByScannedCode(object: string, code: any){
  //   const datos = localStorage.getItem(object);
  //   let obj = datos ? JSON.parse(datos) :[];
  //   console.log(JSON.stringify(obj)); return;
  //   let prodFiltrado = obj.detalleColectado.find((detalle: { numeroScanner: any; }) => detalle.numeroScanner === code);
  //   return prodFiltrado;
  // }

  setPedidoById(object: string, pedido: any){
    // console.log("PEDIDO RECIBIDO:");
    // console.log(JSON.stringify(pedido));

    const datos = localStorage.getItem(object);
    let obj = datos ? JSON.parse(datos) : [];
    const indexFiltrado = obj.findIndex((elemento: { ped_numero: any; }) => elemento.ped_numero === pedido.ped_numero);
    obj[indexFiltrado] = pedido;
    localStorage.setItem(object, JSON.stringify(obj));
    this.savePedidos("colectadaObj",obj);

    // console.log("PEDIDO GUARDADO:");
    // console.log(obj.filter((elemento: { ped_numero: any; }) => elemento.ped_numero === pedido.ped_numero));
  }

  setColectadoByPedidoId(object: string, pedido: any, colectado: any, offlineMode: boolean = false){
    const datos = localStorage.getItem(object);
    let obj = datos ? JSON.parse(datos) : [];
    let pedidoFiltrado = obj.find((elemento: { ped_numero: any; }) => elemento.ped_numero == pedido);
    if(!pedidoFiltrado.detalleColectado){
     pedidoFiltrado.detalleColectado = [];
    }
    pedidoFiltrado.detalleColectado.push(colectado);

    // Si estoy en modo offline marco el pedido como no sincronizado
    if(offlineMode){
      pedidoFiltrado.sincronizado = false;
      pedidoFiltrado.cantidadItemsColectado ++;
    }
    localStorage.setItem(object, JSON.stringify(obj));
  }

  savePedidos(object: any, data: any){
    localStorage.setItem(object, JSON.stringify(data));
  }

  getPedidosFromLocalStorage(object: any, dateFrom: any, dateTo: any){
    const datos = localStorage.getItem(object);
    let obj = datos ? JSON.parse(datos) : [];
    // console.log(JSON.stringify(obj));
    dateFrom = new Date(dateFrom);
    dateTo = new Date(dateTo);

    // console.log(dateFrom+" - "+dateTo);

    let objetosFiltrados = obj.filter((objeto: { ped_fecha: string | number | Date; }) => {
      let fechaObjeto = new Date(objeto.ped_fecha);
      return fechaObjeto >= dateFrom && fechaObjeto <= dateTo;
    });
   return objetosFiltrados;
  }

  // TODO. restar los rechazados de los colectados,
  clearRechazadosFromPedido(object: any, pedido: any){
    const datos = localStorage.getItem(object);
    let obj = datos ? JSON.parse(datos) : [];
    const indexFiltrado = obj.findIndex((elemento: { ped_numero: any; }) => elemento.ped_numero === pedido.ped_numero);
    // console.log(JSON.stringify(indexFiltrado)); return;
    obj[indexFiltrado].detalleColectado = obj[indexFiltrado].detalleColectado.filter((item: any) => item.resultado  === "" && item.procesado === true);
    // obj[indexFiltrado].detalleColectado = {};
    // console.log(JSON.stringify(obj[indexFiltrado])); return;
    obj[indexFiltrado].cantidadItemsColectado = obj[indexFiltrado].cantidadItemsColectado - obj[indexFiltrado].itemRechazados;
    obj[indexFiltrado].itemRechazados = 0;
    // localStorage.setItem(object, JSON.stringify(obj));
    this.savePedidos("colectadaObj",obj);
  }

deleteNotSync(object: string, elements: any[]) {
  let datos = localStorage.getItem(object) || "[]";
  let obj = JSON.parse(datos);

    const isSameDetalle = (a: any, b: any) =>
    a.inv_fecha.split('T')[0] === b.inv_fecha &&
    a.numeroScanner === b.numeroScanner &&
    a.inv_camara === b.inv_camara &&
    a.pro_numero === b.pro_numero &&
    a.pro_item === b.pro_item;

  // Eliminamos los detalles que estén en elements
  let cleanObject = obj.map((objeto: any) => {
    const detallesFiltrados = objeto.detalles.filter((detalle: any) =>
      !elements.some((e: any) => isSameDetalle(detalle.detalle, e))
    );
    return { ...objeto, detalles: detallesFiltrados };
  })
  // Quitamos objetos vacíos (sin detalles)
  .filter((objeto: any) => objeto.detalles.length > 0);

  // Guardamos
  localStorage.setItem(object, JSON.stringify(cleanObject));
}

deleteNotSyncColectado(object: string, elements: any[]) {
  let datos = localStorage.getItem(object) || "[]";
  let obj = JSON.parse(datos);

  console.log(JSON.stringify(elements));

     const  isSameDetalle = (a: any, b: any) =>
      a.ped_fecha === b.ped_fecha &&
      a.producto.numeroScanner === b.producto.numeroScanner &&
      a.cole_camion === b.cole_camion &&
      a.csuc_numero === b.csuc_numero &&
      a.cue_codigo === b.cue_codigo;


  // Eliminamos los detalles que estén en elements
  let cleanObject = obj.map((objeto: any) => {
    const detallesFiltrados = objeto.detalles.filter((detalle: any) =>
      !elements.some((e: any) => isSameDetalle(detalle.detalle, e))
    );
    return { ...objeto, detalles: detallesFiltrados };
  })
  // Quitamos objetos vacíos (sin detalles)
  .filter((objeto: any) => objeto.detalles.length > 0);

  // Guardamos
  localStorage.setItem(object, JSON.stringify(cleanObject));
}



updateMasivoCamaras(object: string, elements: any[], newCamara: number) {
  let datos = localStorage.getItem(object) || "[]";
  let obj = JSON.parse(datos);

  console.log("Elementos para actualizar:", JSON.stringify(elements));
  console.log("Nueva cámara:", newCamara);

  const isSameDetalle = (a: any, b: any) =>
    a.inv_fecha.split('T')[0] === b.inv_fecha &&
    a.numeroScanner === b.numeroScanner &&
    a.pro_numero === b.pro_numero &&
    a.pro_item === b.pro_item;

  const updatedObject = obj.map((objeto: any) => {
    const detallesActualizados = objeto.detalles.map((detalle: any) => {
      const match = elements.find((e: any) => isSameDetalle(detalle.detalle, e));
      if (match) {
        return {
          ...detalle,
          detalle: {
            ...detalle.detalle,
            inv_camara: newCamara // asignar la nueva cámara
          }
        };
      }
      return detalle;
    });

    return { ...objeto, detalles: detallesActualizados };
  });

  localStorage.setItem(object, JSON.stringify(updatedObject));
}


}




