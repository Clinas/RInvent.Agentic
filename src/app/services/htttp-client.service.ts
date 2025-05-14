import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap, timeout } from 'rxjs/operators';
import { Versiones } from '@app/utils/versiones';
import { Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root',
})
export class HttpClientService {
  reqTimeout: number = 0;
  baseUrl: string = "";
  operator: any;

  constructor(
    private http: HttpClient,
    private router: Router,
    private storage: Storage,

    ) {
      this.reqTimeout = 10000; // Ajustarlo a un tiempo acorde
    }

    ngOnInit() {
      // this.operator = JSON.parse(localStorage.getItem('operator') || "");
    }

// Informational responses (100 – 199)
// Successful responses (200 – 299)
// Redirection messages (300 – 399)
// Client error responses (400 – 499)
// Server error responses (500 – 599)

  // GET CON JWS
  get(endpoint: string, params: any = ""): Observable<any> {
    // this.baseUrl =  "https://" + localStorage.getItem('urlAPI') + "/api";
    this.baseUrl =  "http://" + localStorage.getItem('urlAPI') + "/api";
    this.operator = JSON.parse(localStorage.getItem('operator') || "");
    let headers = new HttpHeaders({});
        headers = new HttpHeaders({
          'accept': '*/*',
          'Authorization': "Bearer "+this.operator.token,
          'ri-app-version':  Versiones.VERSION_CORTA,
          'ri-id-instancia': localStorage.getItem('deviceId') || ""
        });

        let url = `${this.baseUrl}/${endpoint}`;

        // Verifica si los parámetros son un objeto
        if (typeof params === 'object' && params !== null) {
          // Construye los parámetros de la URL si son un objeto
          let queryParams = new HttpParams();
          for (let key in params) {
            if (params.hasOwnProperty(key)) {
              queryParams = queryParams.set(key, params[key]);
            }
          }

          // Agrega los parámetros a la URL
          url += '?' + queryParams.toString();
        } else {
          // Si los parámetros son un string, los agregamos directamente a la URL
          url += `/${params}`;
        }

        return this.http.get(url, { headers }).pipe(timeout(this.reqTimeout),
        tap(response => {
          // this.storage.set('offlineMode',false);
        }),
        catchError(error => {

          this.manageError(error);
          // Retornar un observable de error para que el flujo continúe
          return throwError(error);
        })
      );
  }

  postLogin(endpoint: string, data: any): Observable<any> {
    // this.baseUrl =  "https://" + localStorage.getItem('urlAPI') + "/api";
    this.baseUrl =  "http://" + localStorage.getItem('urlAPI') + "/api";
    const headers = new HttpHeaders({
      'accept': '*/*',
      'ri-app-version':  Versiones.VERSION_CORTA,
      'ri-id-instancia': localStorage.getItem('deviceId') || ""
    });
    const url = `${this.baseUrl}/${endpoint}`;
    return this.http.post(url, data, {headers});
  }

  // POST CON JWS
  // post(endpoint: string, data: any, component = ""): Observable<any> {
    post(endpoint: string, data: any): Observable<any> {
    // this.baseUrl =  "https://" + localStorage.getItem('urlAPI') + "/api";
    this.baseUrl =  "http://" + localStorage.getItem('urlAPI') + "/api";
    this.operator = JSON.parse(localStorage.getItem('operator') || "");
    let headers = new HttpHeaders({});
        headers = new HttpHeaders({
          'accept': '*/*',
          'Authorization': "Bearer "+this.operator.token,
          'ri-app-version':  Versiones.VERSION_CORTA,
          'ri-id-instancia': localStorage.getItem('deviceId') || ""
        });
    const url = `${this.baseUrl}/${endpoint}`;
    // console.log(url);
    // console.log(JSON.stringify(data));
    return this.http.post(url, data, {headers}).pipe(timeout(this.reqTimeout),
      tap(response => {
        }),
      catchError(error => {
        this.manageError(error);

        // Retornar un observable de error para que el flujo continúe
        return throwError(error);
      })
    );
  }

   // PUT CON JWS
  put(endpoint: string, data: any, component = "", useNgrok = false): Observable<any> {
    // this.baseUrl =  "https://" + localStorage.getItem('urlAPI') + "/api";
    this.baseUrl =  "http://" + localStorage.getItem('urlAPI') + "/api";
    this.operator = JSON.parse(localStorage.getItem('operator') || "");
    let headers = new HttpHeaders({});
        // 'Authorization': "Bearer "+operator.token,
        headers = new HttpHeaders({
          'accept': '*/*',
        'Authorization': "Bearer "+this.operator.token,
          'ri-app-version':  Versiones.VERSION_CORTA,
          'ri-id-instancia': localStorage.getItem('deviceId') || ""
        });
      // }
    const url = `${this.baseUrl}/${endpoint}`;
    return this.http.put(url, data, {headers}).pipe(timeout(this.reqTimeout),
      tap(response => {
        // alert(JSON.stringify(response));
      }),
      catchError(error => {
        if(component != ""){
          alert(JSON.stringify(error));
        }
        this.manageError(error);
        // Retornar un observable de error para que el flujo continúe
        return throwError(error);
      })
    );
  }

  manageError(error: any){

    // alert(error.status);

    if (error.name === 'TimeoutError') {
      this.storage.set('offlineMode',true);
    }

    if(error.status === 0){ // ERR_ADDRESS_UNREACHABLE
      this.storage.set('offlineMode',true);
    }
    else if (error.status === 401) { // UNAUTHORIZED / SESION EXPIRADA
      alert("Sesion expirada");
      this.router.navigate(['/login/']);
    }
    else if(error.status === 426) {
      alert(error.error);
      this.router.navigate(['/login/']);
    }
    else if(error.status === 400){ // BAD REQUEST
    }
    else if(error.status === 404){ // NOT FOUND
      // Aca podemos manejar el tema offline
      // Ver en que casos mando el codigo al listado
      console.log("NOT FOUND: mandar el codigo a listado para sincronizar????????");
    }
    else if(error.status >= 500 && error.status <=599){ // SERVER ERROR

      // Aca podemos manejar el tema offline
      // Ver en que casos mando el codigo al listado
      console.log("SERVER ERROR: mandar a listado para sincronizar");
      this.storage.set('offlineMode',true);
    }else{
      console.log("HTTP ERROR: "+error.status);
    }
  }

}
