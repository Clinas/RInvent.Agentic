import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { MarkingPageRoutingModule } from './marking-routing.module';

import { MarkingPage } from './marking.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MarkingPageRoutingModule
  ],
  declarations: [MarkingPage]
})
export class MarkingPageModule {}
