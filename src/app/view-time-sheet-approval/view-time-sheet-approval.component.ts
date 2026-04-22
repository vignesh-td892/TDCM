import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-view-time-sheet-approval',
  standalone: true,
  imports: [CommonModule,NgbTooltipModule],
  templateUrl: './view-time-sheet-approval.component.html',
  styleUrl: './view-time-sheet-approval.component.scss'
})
export class ViewTimeSheetApprovalComponent implements OnInit {

  currentTab: string = 'regular';
  currentPage : number = 1;
  filteredSourceData: any[] = [];
  isFinalizeRegAttandance: boolean = false;
  isFinalizeAttandance: boolean = false;

  ngOnInit(): void {
    
  }


  tabChange(tabName: string) {
    this.currentTab = tabName;
    this.currentPage = 1;
    // this.isFiltering = false;
    // this.isShowFilter = false;
    // this.filters = {}
    // this.renderPagination();
    // this.getOverallAmount()
  }

}
