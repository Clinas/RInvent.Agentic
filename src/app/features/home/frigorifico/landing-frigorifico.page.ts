import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { FrigorificosService } from '@app/services/frigorificos.service';

@Component({
  selector: 'app-landing-frigorifico',
  templateUrl: './landing-frigorifico.page.html',
  styleUrls: ['./landing-frigorifico.page.scss'],
})
export class LandingFrigorificoPage implements OnInit {
  resolvingReq: boolean = false;
  listadoFrigorificos: any;
  selectedFId: number = -1;
  selectedFDenom: any;
  offlineMode: boolean = false;

  constructor(
    private router: Router,
    private storage: Storage,
    private frigorificosService: FrigorificosService,
  ) {}

  async ngOnInit() {
    await this.storage.create();
  }

  async ionViewDidEnter() {
    this.selectedFId = -1;
    this.selectedFDenom = '';
    this.offlineMode = await this.storage.get('offlineMode');
    this.listadoFrigorificos = await this.frigorificosService.getFrigorificos();
  }

  goToHome() {
    this.router.navigate(['/home']);
  }

  // Obtengo denominacion de la camara para enviarlo a la pantalla de escaneo como parametro
  setFrigorificoSelected(event: any) {
    this.selectedFId = parseInt(event.target.value);
    this.selectedFDenom = this.listadoFrigorificos.find(
      (camara: { fri_codigo: any }) => camara.fri_codigo === this.selectedFId,
    );
    this.selectedFDenom = this.selectedFDenom.fri_denom;
    this.storage.set('selectedFrigorificoDenom', this.selectedFDenom);
    this.storage.set('selectedFrigorificoId', this.selectedFId);
  }
}
