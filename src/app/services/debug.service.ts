import { Injectable, OnInit } from '@angular/core';
import { Storage } from '@ionic/storage-angular';


@Injectable({
  providedIn: 'root'
})

export class DebugService implements OnInit {
  storageMode: boolean = false;

  constructor(private storage: Storage) { }

  ngOnInit(): void {
  }

  async ifDebugMode(msg= "", type= "ERROR", setLog = false){
    this.storage.create();
    this.storageMode = await this.storage.get("debugMode");
    if(this.storageMode === true){
      alert("-- DEBUG ("+type+") -->  "+msg);
    }

    if(setLog){
      // TODO: Analizar si conviene hacer logs cuando estoy en modo debug o si el log deberia ser siempre
    }
  }
}
