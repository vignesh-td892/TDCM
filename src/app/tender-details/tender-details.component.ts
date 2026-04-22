import { Component } from '@angular/core';
import { TenderBoqComponent } from '../tender-boq/tender-boq.component';

@Component({
  selector: 'app-tender-details',
  standalone: true,
  imports: [TenderBoqComponent],
  templateUrl: './tender-details.component.html',
  styleUrl: './tender-details.component.scss'
})
export class TenderDetailsComponent {

}
