// import { Injectable } from '@angular/core';
// import { Network } from '@capacitor/network';

// @Injectable({
//   providedIn: 'root',
// })

// export class NetworkService {
//   constructor() { }

//   async checkNetworkStatus() {
//     let connection = {
//         offline: false, 
//         type:''
//       };
//     const status = await Network.getStatus();
//     console.log(JSON.stringify(status));
//     if (status.connected && status.connectionType == 'wifi') {
//       connection.offline =false;
//       connection.type = 'wifi';
//     } else if (status.connected && status.connectionType == 'cellular') {
//       connection.offline =false;
//       connection.type = 'cellular';
//     } else {
//       connection.offline =true;
//       connection.type = 'none';
//     }

//     return connection;
//   }
  
  
// }

import { Injectable } from '@angular/core';
import { Network, NetworkStatus } from '@capacitor/network';
import { Observable, from, interval } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class NetworkService {
  private networkStatus!: NetworkStatus;

  constructor() {
    // this.initNetworkStatus();
  }

  private async initNetworkStatus() {
    this.networkStatus = await Network.getStatus();
    // console.log(JSON.stringify(this.networkStatus));
    // alert("INIT: "+ this.networkStatus.connected);
  }


  async checkNetworkStatus() {
    let connection = {
        offline: false, 
        type:''
      };
    const status = await Network.getStatus();
    console.log(JSON.stringify(status));
    if (status.connected && status.connectionType == 'wifi') {
      connection.offline =false;
      connection.type = 'wifi';
    } else if (status.connected && status.connectionType == 'cellular') {
      connection.offline =false;
      connection.type = 'cellular';
    } else {
      connection.offline =true;
      connection.type = 'none';
    }

    return connection;
  }

  // Método para verificar el estado de la conexión a Internet
  checkConnection(): Observable<boolean> {
    return interval(2000).pipe(
      map(() => {
        this.initNetworkStatus();
        // alert(this.networkStatus.connectionType);
        // console.log("Conectado a: ",this.networkStatus.connectionType);
        return this.networkStatus.connected;
      })
    );
  }
}
