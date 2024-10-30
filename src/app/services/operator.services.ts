import { Injectable } from '@angular/core';
import { Operator } from '@app/interfaces/operator.interface';

@Injectable({
  providedIn: 'root'
})
export class OperatorService {

  operator!: Operator;

  constructor() {}

  setOperator(operator: Operator){
    this.operator = operator;
  }

  getOperator(): Operator{
    return this.operator;
  }

}
