import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
  HttpParams,
} from '@angular/common/http';
import { Observable, of, throwError, TimeoutError } from 'rxjs';
import { catchError, tap, timeout } from 'rxjs/operators';
import { Versiones } from '@app/utils/versiones';
import { Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root',
})
export class HttpClientService {
  reqTimeout: number = 0;
  baseUrl: string = '';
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
  get(endpoint: string, params: any = ''): Observable<any> {
    this.baseUrl = 'https://' + localStorage.getItem('urlAPI') + '/api';
    // this.baseUrl =  "http://" + localStorage.getItem('urlAPI') + "/api";
    this.operator = JSON.parse(localStorage.getItem('operator') || '');
    let headers = new HttpHeaders({});
    headers = new HttpHeaders({
      accept: '*/*',
      Authorization: 'Bearer ' + this.operator.token,
      'ri-app-version': Versiones.VERSION_CORTA,
      'ri-id-instancia': localStorage.getItem('deviceId') || '',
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

    return this.http.get(url, { headers }).pipe(
      timeout(this.reqTimeout),
      tap((response) => {
        // this.storage.set('offlineMode',false);
      }),
      catchError((error) => {
        this.manageError(error);
        // Retornar un observable de error para que el flujo continúe
        return throwError(error);
      }),
    );
  }

  postLogin(endpoint: string, data: any): Observable<any> {
    this.baseUrl = 'https://' + localStorage.getItem('urlAPI') + '/api';
    // this.baseUrl =  "http://" + localStorage.getItem('urlAPI') + "/api";
    const headers = new HttpHeaders({
      accept: '*/*',
      'ri-app-version': Versiones.VERSION_CORTA,
      'ri-id-instancia': localStorage.getItem('deviceId') || '',
    });
    const url = `${this.baseUrl}/${endpoint}`;
    return this.http.post(url, data, { headers });
  }

  // POST CON JWS
  // post(endpoint: string, data: any, component = ""): Observable<any> {
  post(endpoint: string, data: any): Observable<any> {
    this.baseUrl = 'https://' + localStorage.getItem('urlAPI') + '/api';
    // this.baseUrl =  "http://" + localStorage.getItem('urlAPI') + "/api";
    this.operator = JSON.parse(localStorage.getItem('operator') || '');
    let headers = new HttpHeaders({});
    headers = new HttpHeaders({
      accept: '*/*',
      Authorization: 'Bearer ' + this.operator.token,
      'ri-app-version': Versiones.VERSION_CORTA,
      'ri-id-instancia': localStorage.getItem('deviceId') || '',
    });
    const url = `${this.baseUrl}/${endpoint}`;
    // console.log(url);
    // console.log(JSON.stringify(data));
    return this.http.post(url, data, { headers }).pipe(
      timeout(this.reqTimeout),
      tap((response) => {}),
      catchError((error) => {
        this.manageError(error);

        // Retornar un observable de error para que el flujo continúe
        return throwError(error);
      }),
    );
  }

  put(endpoint: string, data: any, component = ''): Observable<any> {
    this.baseUrl = 'https://' + localStorage.getItem('urlAPI') + '/api';
    this.operator = JSON.parse(localStorage.getItem('operator') || '');
    let headers = new HttpHeaders({});
    headers = new HttpHeaders({
      accept: '*/*',
      Authorization: 'Bearer ' + this.operator.token,
      'ri-app-version': Versiones.VERSION_CORTA,
      'ri-id-instancia': localStorage.getItem('deviceId') || '',
    });
    // }
    const url = `${this.baseUrl}/${endpoint}`;
    return this.http.put(url, data, { headers }).pipe(
      timeout(this.reqTimeout),
      tap((response) => {}),
      catchError((error) => {
        if (component != '') {
          alert(JSON.stringify(error));
        }
        this.manageError(error);
        return throwError(error);
      }),
    );
  }

  manageError(error: any) {
    if (error.name === 'TimeoutError') {
      this.storage.set('offlineMode', true);
    }

    if (error.status === 0) {
      // ERR_ADDRESS_UNREACHABLE
      this.storage.set('offlineMode', true);
    } else if (error.status === 401) {
      // UNAUTHORIZED / SESION EXPIRADA
      alert('Sesión expirada');
      this.router.navigate(['/login/']);
    } else if (error.status === 426) {
      alert(error.error);
      this.router.navigate(['/login/']);
    } else if (error.status === 400) {
      // BAD REQUEST
    } else if (error.status === 404) {
      // NOT FOUND
    } else if (error.status >= 500 && error.status <= 599) {
      // SERVER ERROR
    } else {
      console.log('HTTP ERROR: ' + error.status);
    }
  }

  public handleHttpError(error: any) {
    if (error instanceof TimeoutError) {
      return 'Se agotó el tiempo de espera';
    } else if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 0:
          return 'No se pudo conectar al servidor. Revise su configuración.';
        case 401:
          return 'Credenciales inválidas';
        case 404:
          return 'No se encontraron resultados';
        case 400:
          if (
            error.error &&
            typeof error.error === 'object' &&
            error.error.errors
          ) {
            // Extraer los mensajes de error de validación
            const mensajesValidacion = Object.values(
              error.error.errors as Array<any>,
            ).join(', '); // Unir los mensajes en un solo string

            return `Ocurrieron errores de validación: ${mensajesValidacion}`;
          } else {
            return error.error || 'Error de solicitud inválida';
          }
        case 500:
          return 'Error del servidor, contacte al administrador';
        default:
          return `Error desconocido: ${error.error}`;
      }
    } else {
      return `Error desconocido: ${error.message}`;
    }
  }
}
