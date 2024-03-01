import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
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

  constructor(
    private http: HttpClient,
    private router: Router,
    private storage: Storage,

    ) {
      this.reqTimeout = 5000; // Ajustarlo a un tiempo acorde
      this.baseUrl =  "https://" + localStorage.getItem('urlAPI') + "/api";
      // alert(this.baseUrl);
    }

// Informational responses (100 – 199)
// Successful responses (200 – 299)
// Redirection messages (300 – 399)
// Client error responses (400 – 499)
// Server error responses (500 – 599)

  // GET CON JWS
  get(endpoint: string, params: string='', useNgrok = false): Observable<any> {
    // let operator = JSON.parse(localStorage.getItem('operator') || "");
    let headers = new HttpHeaders({});
      // if(useNgrok){
      //   headers = new HttpHeaders({
      //       'accep': '*/*',
      //       'ngrok-skip-browser-warning':'skip-browser-warning',
      //       'Authorization': "Bearer "+operator.token,
      //       'ri-app-version':  Versiones.VERSION_CORTA,
      //       'ri-id-instancia': localStorage.getItem('deviceId') || ""
      //       });
      // }else{
        // 'Authorization': "Bearer "+operator.token,

        headers = new HttpHeaders({
          'accept': '*/*',
          'ri-app-version':  Versiones.VERSION_CORTA,
          'ri-id-instancia': localStorage.getItem('deviceId') || ""
        });
      // }
      
    const url = `${this.baseUrl}/${endpoint}/${params}`;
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

  // POST CON JWS
  post(endpoint: string, data: any, component = "", useNgrok = false): Observable<any> {
    // console.log(JSON.stringify(data));
    
    // let operator = JSON.parse(localStorage.getItem('operator') || "");
    let headers = new HttpHeaders({});
      // if(useNgrok){
      //   headers = new HttpHeaders({
      //       'accep': '*/*',
      //       'ngrok-skip-browser-warning':'skip-browser-warning',
      //       'Authorization': "Bearer "+operator.token,
      //       'ri-app-version':  Versiones.VERSION_CORTA,
      //       'ri-id-instancia': localStorage.getItem('deviceId') || ""
      //       });
      // }else{
        // 'Authorization': "Bearer "+operator.token,

        headers = new HttpHeaders({
          'accept': '*/*',
          'ri-app-version':  Versiones.VERSION_CORTA,
          'ri-id-instancia': localStorage.getItem('deviceId') || ""
        });
      // }
    const url = `${this.baseUrl}/${endpoint}`;
    // console.log("POST: ", url);

    return this.http.post(url, data, {headers}).pipe(timeout(this.reqTimeout),
      tap(response => {
        if(component != ""){
          // this.storage.set('offlineMode',false);
          // alert(JSON.stringify(response));
        }
        // console.log(JSON.stringify(response));
        // console.log('Respuesta:', response);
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

   // POST CON JWS
   put(endpoint: string, data: any, component = "", useNgrok = false): Observable<any> {

    let headers = new HttpHeaders({});
        // 'Authorization': "Bearer "+operator.token,
        headers = new HttpHeaders({
          'accept': '*/*',
          'ri-app-version':  Versiones.VERSION_CORTA,
          'ri-id-instancia': localStorage.getItem('deviceId') || ""
        });
      // }
    const url = `${this.baseUrl}/${endpoint}`;
    return this.http.put(url, data, {headers}).pipe(timeout(this.reqTimeout),
      tap(response => {
        alert(JSON.stringify(response));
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
    if (error.name === 'TimeoutError') {
      this.storage.set('offlineMode',true);
    }
    if (error.status === 401) { // UNAUTHORIZED

      // Sesion expirada
      console.log("Sesion expirada, redirigiendo al login");
      this.router.navigate(['/landing/']);
      // this.router.navigate(['/landing/'+"expired"]);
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
