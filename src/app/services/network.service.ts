import { Injectable } from '@angular/core';
import { Network } from '@capacitor/network';

@Injectable({
  providedIn: 'root',
})

export class NetworkService {
  constructor() { }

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
  
  
}