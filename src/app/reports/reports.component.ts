import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { CommonModule } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import * as XLSX from 'xlsx';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss'
})
export class ReportsComponent {
  data = {
    title: 'TDCM Sample Report',
    description: 'This is a sample report generated as a PDF.',
    items: [
      { name: 'project 1', value: 'TDHQ' },
      { name: 'project 2', value: 'AL-Qasim Airport Project warehouse - New_TD' },
      { name: 'project 3', value: 'RAK' },
    ],
  };
  selectedExportOption: string = 'pdf';
  openExportModal(content: any) {
    this.modalService.open(content, { centered: true });
  }
  @ViewChild('pdfContent', { static: false }) pdfContent!: ElementRef;
  constructor(private http: HttpClient,private modalService: NgbModal){}
  ngOnInit(): void {
    // this.fetchData();
    //console.log('loded fata',this.data);
  }
  fetchData(): void {
    this.http.get('https://api.example.com/data').subscribe((response: any) => {
      // this.data = response;
    });
  }
  downloadExport() {
    if (this.selectedExportOption === 'pdf') {
      this.downloadPDF();
    } else if (this.selectedExportOption === 'excel') {
      this.downloadExcel();
    }
  }
  downloadExcel() {
    const ws = XLSX.utils.json_to_sheet(this.data.items);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, "exported-file.xlsx");
  }
  downloadPDF(): void {
    const element = this.pdfContent.nativeElement;

    html2canvas(element).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 190; // PDF width
      const pageHeight = 297; // PDF height
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
      pdf.save('template.pdf');
    });
  }

}
