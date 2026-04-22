import { Component, OnInit } from '@angular/core';
import { BimViewerComponent } from '../bim-viewer/bim-viewer.component';

@Component({
  selector: 'app-bim-tab-viewer',
  standalone: true,
  imports: [BimViewerComponent],
  templateUrl: './bim-tab-viewer.component.html',
  styleUrl: './bim-tab-viewer.component.scss'
})
export class BimTabViewerComponent implements OnInit {
  bimViewMode: string = 'tab';
  
  ngOnInit(): void {

  }

}
