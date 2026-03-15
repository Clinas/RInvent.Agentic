import { Directive, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[numericOnly]'
})
export class NumericOnlyDirective {

  constructor(private ngControl: NgControl) {}

  @HostListener('input', ['$event.target.value'])
  onInput(value: string) {
    const numericValue = value.replace(/[^0-9]/g, '');
    this.ngControl.control?.setValue(numericValue);
    // console.log("NUMERIC ONLY");
  }

}
