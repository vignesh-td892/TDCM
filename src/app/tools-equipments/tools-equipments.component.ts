import { Component } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-tools-equipments',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './tools-equipments.component.html',
  styleUrl: './tools-equipments.component.scss'
})
export class ToolsEquipmentsComponent {
  assetHeaders: string[] = ['Asset No', 'Description ', 'Model No'];
  assetDetails:any[]=[];
  currentPage:number=1;
  pageSize: number = 5; // Default entries per page
  pageSizes: number[] = [5, 10, 20, 50];
  constructor(private assetService:CommonService){}

  ngOnInit(): void {
   this.getAsset();

  }

  getAsset(){

    this.assetService.getAll({},Apiendpoint.getAllAssets).subscribe((res)=>{
      this.assetDetails = res.body.details;

    })
  }
  updatePageSize(): void {
    this.currentPage = 1; // Reset to first page
  }
  prevPage(): void {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) this.currentPage++;
  }

  setPage(page: number): void {
    this.currentPage = page;
  }

  totalPages(): number {
    return Math.ceil(this.assetDetails.length / this.pageSize);
  }
}
