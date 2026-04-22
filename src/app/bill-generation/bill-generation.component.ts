import { Component, Input, OnInit } from '@angular/core';
import { GenerateBillComponent } from '../generate-bill/generate-bill.component';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { ToastrService } from 'ngx-toastr';
import { CommonModule, DatePipe, NgFor, NgIf, NgStyle } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-bill-generation',
  standalone: true,
  imports: [GenerateBillComponent, DatePipe, NgIf, NgFor, NgStyle,CommonModule,FormsModule],
  templateUrl: './bill-generation.component.html',
  styleUrl: './bill-generation.component.scss'
})
export class BillGenerationComponent implements OnInit {

  projectNumber: any;
  isShowDrillDown: boolean = false;
  currentState: string = '';
  firDetails: any[] = [];
  mirDetails: any[] = [];
  filteredData: any[] = [];
  isShowBillBtn: boolean = true;
  tableHeaders: string[] = ['Boq No', 'UOM', 'System', "BillQty", "Created On"];
 selectedType:any='';
 currentEventData: any;



  constructor(private commonService: CommonService, private toaster: ToastrService) {


  }


  ngOnInit(): void {
    this.projectNumber = sessionStorage.getItem('projectNumber')?.toString();
  }

  //get all bill drill details
  getDrillBillDetails(event: { type: string, boqNo: string | number }) {
    this.currentState = event.type;
    this.currentEventData  =  event;
    event.type === 'Fir' ? this.getFirDetils(event) : this.getMirDetils(event)
  }

  //get all child mir bill details
  getMirDetils(data: any) {
    const params: any = { boqNo: data.boqNo, projectNumber: this.projectNumber }
    this.commonService.getMirBillDetails(Apiendpoint.ChildMirBillDetils, params).subscribe({
      next: (res: any) => {
        this.mirDetails = Array.isArray(res.body.details) ? res.body.details : [];
        this.filteredData = structuredClone(this.mirDetails);
        this.isShowDrillDown = !this.isShowDrillDown;
      },
      error: (err: any) => {
        this.toaster.error('Unable to fetch the data.')
      }
    })
  }

  //get all child fir bill details
  getFirDetils(data: any) {
    const params: any = { boqNo: data.boqNo, projectNumber: this.projectNumber,type:this.selectedType }
    this.commonService.getFirBillDetails(Apiendpoint.ChildFirBillDetils, params).subscribe({
      next: (res: any) => {
        this.firDetails = Array.isArray(res.body.details) ? res.body.details : [];
        this.filteredData = structuredClone(this.firDetails);
        this.isShowDrillDown = !this.isShowDrillDown;
      },
      error: (err: any) => {
        this.toaster.error('Unable to fetch the data.')
      }
    })
  }
   onTypeChange() {
    if (this.isShowDrillDown && this.selectedType !== '') {
    this.isShowDrillDown = false; // toggle the value
  }

    debugger;
    this.getFirDetils(this.currentEventData);
    
  }
  

  goBack(){
    this.isShowDrillDown = !this.isShowDrillDown;
  }

}
