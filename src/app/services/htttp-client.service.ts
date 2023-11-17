import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class HttpClientService {

  // var baseGetURL =localStorage.getItem('urlAPI')+this.uriGETEscaneos + this.scannedResult;
  baseUrl = "https://" + localStorage.getItem('urlAPI') + "/api"

  constructor(private http: HttpClient) {}


  // TODO: los parametros deberian venir en un array
  get(endpoint: string, params: string='', useNgrok = true): Observable<any> {
    let headers = new HttpHeaders({});
    if(useNgrok){
        headers = new HttpHeaders({
            'accep': '*/*',
            'ngrok-skip-browser-warning':'skip-browser-warning'
            });
    }
    const url = `${this.baseUrl}/${endpoint}/${params}`;
    return this.http.get(url, {headers}).pipe(timeout(4000));
  }

  post(endpoint: string, data: any, useNgrok = true): Observable<any> {
    let headers = new HttpHeaders({});
    if(useNgrok){
        headers = new HttpHeaders({
            'accep': '*/*',
            'ngrok-skip-browser-warning':'skip-browser-warning'
            });
    }
    const url = `${this.baseUrl}/${endpoint}`;
    return this.http.post(url, data, {headers}).pipe(timeout(4000));
  }

  // Agrega más métodos según tus necesidades (PUT, DELETE, etc.)
}
