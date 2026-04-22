import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import * as XLSX from 'xlsx'
import { ApiService } from '../services/api.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-sub-contract',
  standalone: true,
  imports: [FormsModule,ReactiveFormsModule,CommonModule],
  templateUrl: './sub-contract.component.html',
  styleUrl: './sub-contract.component.scss'
})
export class SubContractComponent {
  vendorTypes: any[] = []; // Example types
  selectedVendorType: string | undefined;
  vendorData:any[]=[];
  projectNo:any;
  selectedType: string = '';
   selectAll: boolean = false;
  constructor(private commonService:CommonService,private apiService:ApiService,
     private toastr: ToastrService,
  ){
    
  }
  ngOnInit(){
    this.projectNo = sessionStorage.getItem('projectNumber')
    this.getVendor(); 
  }


  onVendorTypeChange(): void {
    console.log('eee',this.selectedVendorType);
    if (this.selectedVendorType) {
      this.getVendordetails();
  
    }
  }
  getVendordetails(){
    const params = {vendorId:this.selectedVendorType}
    this.commonService.getAllVendorsDetails(params,Apiendpoint.GetSubContractQuantifications).subscribe(res=>{
      this.vendorData = res.body;

    })

  }
  getVendor(){
    const id = sessionStorage.getItem('projectNumber');
    const params = {projectId:id}
    this.commonService.getAllSiteEngineers(params,Apiendpoint.GetSubContractVendorsDropDown).subscribe(res=>{
      this.vendorTypes = res.body;
    })

  }
//   generateBill() {
//     const selectedItems = this.vendorData.filter(v => v.selected);
//     return selectedItems;
// }
  generateBill(): void {
    const selectedItems = this.vendorData.filter(v => v.selected);
    console.log('select',selectedItems)

    if (selectedItems.length === 0) {
      alert('Please select at least one item to generate the bill.');
      return;
    }
    console.log('selected ' ,selectedItems);
    const types = selectedItems.map(item => item.type);
    const uniqueTypes = [...new Set(types)];
    // const payload = {
    //   projectNo: this.projectNo,
    //   type:uniqueTypes.length === 1 ? uniqueTypes[0] : uniqueTypes ,
    //   firItemDtos:selectedItems
      
    // };
    const firItemDtos = selectedItems.map(item => ({
  firid: item.firid.toString(),         // convert to string if needed
  boqno: item.boqno,
  itemDescription: item.description,    // map your description to itemDescription
  contractQty: 0,                        // default value
  unit: item.unit,
  system: item.system,
  previousQty: 0,                        // default value
  currentQty: 0,                         // default value
  cummulativeQty: 0                      // default value
}));

// Prepare final payload
const payload = {
  projectNo: this.projectNo,
  type: selectedItems.length === 1 
        ? selectedItems[0].type 
        : Array.from(new Set(selectedItems.map(i => i.type))),
  firItemDtos: firItemDtos
};

    // ✅ Format data for Excel
    const formattedData = selectedItems.map(item => ({
      "BOQ No": item.boqno,
      "FIR Number": item.firNumber,
      "Contract Quantity": item.contractQty,
      "Activity Id": item.activityId,
      "Vendor Id": item.vendorId,
      "Vendor Name": item.vendorName,
      "Current Quantity": item.currentQty,
      "Cumulative Quantity": item.cummulativeQty
    }));
    console.log('payload',payload)
    // ✅ Create Excel worksheet & workbook
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(formattedData);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Bill');

    // ✅ Download Excel file
    XLSX.writeFile(wb, `Bill_${this.projectNo}.xlsx`);
    const endpoint = Apiendpoint.FIRUpdateBOQQuantitiesForFIR;
    

    this.apiService.postApi(payload, endpoint).subscribe((res: { statusText: any }) => {
      this.toastr.success(res.statusText);


      // Optionally navigate or refresh
      // this.router.navigate(['/taskmircalc']);
    });

  }

  toggleSelectAll(): void {
    this.vendorData.forEach((v: { selected: boolean; }) => (v.selected = this.selectAll));
  }
  onCheckboxChange(): void {
    // If all individual checkboxes are checked, mark selectAll true; else false
    this.selectAll = this.vendorData.every((v: { selected: any; }) => v.selected);
  }
  


}
