import { ApplicationRef, ChangeDetectorRef, Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DprService } from './../services/dpr.service';
import { ToastrService } from 'ngx-toastr';
import { CommonModule, Location } from '@angular/common';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { environment } from '../environment/environment';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Subject, takeUntil, throttleTime } from 'rxjs';
import { NgxSpinnerModule } from 'ngx-spinner';
import { SpinnerService } from '../spinner.service';

@Component({
  selector: 'app-dpr-report',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgbTooltipModule, RouterLink, NgxSpinnerModule],
  templateUrl: './dpr-report.component.html',
  styleUrls: ['./dpr-report.component.scss']
})
export class DprReportComponent implements OnInit, OnDestroy {
  dprForm!: FormGroup;
  tableData: any[] = [];
  todayDate: string = '';
  defaultFromDate: string = '';
  isInitialLoad: boolean = true;
  isDetailView: boolean = false;
  selectedDprId: number | null = null;
  activityId: any;
  selectedDprDetails: any = null;
  selectedDprDetails1: any = null;
  siteEngName: any;
  selectedDprName: any;
  currentPage: number = 1;
  pageSize: number = 2;
  pageSizes: number[] = [2, 10, 20, 50];
  datas: any[] = [];
  paginatedDetails: any[] = [];
  isPrintMode = false; isPrinting: boolean = false;
  private printClick$: Subject<void> = new Subject();
  private printDestroy$: Subject<void> = new Subject();
  expandedRows: { [key: number]: boolean } = {};
  isExpanded = false;
  truncatedRow: { [key: number]: boolean } = {};
  truncatedItemDesc1Row: { [key: number]: boolean } = {};
  truncatedItemDesc2Row: { [key: number]: boolean } = {};
  truncateLimit: number = 50;
  @ViewChild('printTemplate', { static: true }) printTemplate!: TemplateRef<any>;
  actualBaseURL = environment.baseUrl.replace(/\/api\/$/, '');
  projectName: any = '';
  currentDateTime: Date = new Date();



  constructor(
    private fb: FormBuilder,
    private dprService: DprService,
    private toastr: ToastrService,
    private commonService: CommonService,
    private Location: Location,
    private route: ActivatedRoute,
    private router: Router,
    private spinner: SpinnerService,
    private appRef: ApplicationRef
  ) { }


  ngOnInit(): void {
    this.projectName = sessionStorage.getItem('projectName')?.toString()
    const today = new Date();
    const oneMonthAgo = new Date(today);
    oneMonthAgo.setMonth(today.getMonth() - 1);

    this.todayDate = this.formatDate(today);
    this.defaultFromDate = this.formatDate(today);

    this.dprForm = this.fb.group({
      fromDate: [this.defaultFromDate],
      toDate: [this.todayDate]
    });

    this.fetchDprReport(this.defaultFromDate, this.todayDate);
    this.route.queryParams.subscribe(params => {
      this.selectedDprId = params['id'];
      this.activityId = params['dprId'];


      // Now you can use them to load data or trigger logic
    });
    this.onRowClick();
    this.listenPrintEvent();
  }
  goBack() {

    this.Location.back();
    // this.router.navigate(['/activityProgress'], { state: { show: 'showStatusTable' } });

  }
  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }



  fetchDprReport(fromDate: string, toDate: string, page: number = 1, pageSize: number = 2): void {
    this.dprService.getDprReport(fromDate, toDate).subscribe(
      (res) => {
        //console.log('DPR Report Response:', res);
        this.tableData = res.body.details;
        this.datas = this.tableData;

        // Initialize pagination
        this.currentPage = page;
        this.pageSize = pageSize;
        this.updatePaginatedDetails();

        if (!this.isInitialLoad) {
          const message = this.tableData.length
            ? `Filtered successfully, found ${this.tableData.length} record(s).`
            : 'Filtered successfully, but count is 0.';
          this.toastr.success(message, 'Success', { timeOut: 3000, extendedTimeOut: 1000 });
        }

        this.isInitialLoad = false;
      },
      (error) => {
        //console.error('Error fetching DPR report', error);
        this.toastr.error('Failed to fetch the report. Please try again later.', 'Error', {
          timeOut: 1000,
          extendedTimeOut: 1000,
        });
      }
    );
  }


  onDateChange(): void {
    const { fromDate, toDate } = this.dprForm.value;
    this.currentPage = 1;
    this.fetchDprReport(fromDate, toDate);
  }

  onRowClick(): void {

    this.dprService.reportDrillTable({ DPRID: this.selectedDprId }, Apiendpoint.GetDPRDetailsById).subscribe(
      (res) => {
        if (res.body?.details && Array.isArray(res.body.details)) {
          const detailsArray = Array.isArray(res.body.details) ? res.body.details : [res.body.details];
          this.selectedDprDetails = res.body.details[0];
          this.siteEngName = this.selectedDprDetails.siteengineerName;
          //console.log('selec sit',this.selectedDprDetails,this.siteEngName)
          this.selectedDprDetails1 = res.body.details;
          //console.log('selecte',this.selectedDprDetails1)

          this.selectedDprDetails.activityDetails = this.selectedDprDetails1.activityDetails || [];
          this.selectedDprDetails.assetDetails = detailsArray
            .map((detail: any) => detail.assetDetails || [])
            .flat();
          this.selectedDprDetails.employeeDetails = detailsArray
            .map((detail: any) => detail.employeeDetails || [])
            .flat();
          this.selectedDprDetails.materialDetails = detailsArray
            .map((detail: any) => detail.materialDetails || [])
            .flat();
          this.selectedDprDetails.files = detailsArray
            .map((detail: any) => detail.files || [])
            .flat();
          //console.log('selected dpr',this.selectedDprDetails.activityDetails,this.selectedDprDetails.assetDetails)

          this.isDetailView = true;
        } else {
          this.selectedDprDetails = null;
          this.isDetailView = true;
        }
      },
      (error) => {
        //console.error('Error fetching drill table data', error);
        this.toastr.error('Failed to fetch detailed data. Please try again later.');
      }
    );
  }

  //Set up debounced listener for print button clicks to prevent multiple triggers within a short time frame
  listenPrintEvent() {
    this.printClick$.pipe(
      throttleTime(3000),
      takeUntil(this.printDestroy$)
    ).subscribe(() => {
      this.isPrinting = true;
      this.spinner.showSpinner();
      this.printPdf();
      setTimeout(() => this.isPrinting = false, 3000);
    })
  }

  //Trigger the print event
  printDocument() {
    this.printClick$.next();
  }

  printPdf(): void {
    console.log('invoke')
    const original = document.getElementById('pdfContent');
    if (!original) return;
    const clone = original.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('.no-print').forEach(el => el.remove());
    const allElements = clone.querySelectorAll<HTMLElement>('*');

    allElements.forEach(el => {
      // Expand truncated text for PDF
      if (el.classList.contains('table-responsive')) {
        el.style.height = "auto";
        el.style.maxHeight = "none"
        el.style.overflow = "visible"
      }
      if (el.innerText.includes('Read More') || el.innerText.includes('Show Less')) {
        const fullText = el.getAttribute('data-fulltext');
        if (fullText) el.innerHTML = fullText;
      }
      // if (el.closest('td') && el.tagName === 'TABLE') return;
      // Apply consistent styles
      const applyStyles = (e: HTMLElement) => {
        e.style.color = 'black';
        e.style.backgroundColor = 'white';
        e.style.borderColor = 'black';
        e.style.boxShadow = 'none';
        e.style.textShadow = 'none';
        e.style.filter = 'none';
      };
      if (el.tagName === 'TH') {
        const td = document.createElement('td');
        td.innerHTML = el.innerHTML;
        Array.from(el.attributes).forEach(attr => td.setAttribute(attr.name, attr.value));
        applyStyles(td);
        el.replaceWith(td);
      } else {
        applyStyles(el);
      }
    });


    // Apply same styles to the clone itself
    clone.style.color = 'black';
    clone.style.backgroundColor = 'white';
    clone.style.maxHeight = 'none';
    clone.style.overflow = 'visible';

    // Wrap in an off-screen container
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.top = '-10000px';
    container.style.left = '0';
    container.style.backgroundColor = 'white';
    container.appendChild(clone);
    document.body.appendChild(container);

    // Render and save as PDF
    html2canvas(clone).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');

      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('DPR_Details.pdf');

      // Cleanup
      document.body.removeChild(container);
      this.spinner.hideSpinner();
    });
  }



  onBack(): void {
    //debugger;
    this.Location.back();
    // this.router.navigate(['/activityProgress'], { state: { show: 'showStatusTable' } });

  }

  // onFileClick(filePath: string): void {
  //   const link = document.createElement('a');
  //   link.href = filePath;
  //   link.download = filePath.split('/').pop(); // Optionally extract the file name
  //   link.click();
  // }

  onFileClick(filePath: string): void {
    // const baseUrl = 'http://192.168.2.141:10001/wwwroot/';
    // const baseUrl = environment.baseUrl+'wwwroot/';
    const baseUrl = environment.baseUrl.replace(/\/api\/$/, '/');
    const fullUrl = baseUrl + filePath;
    window.open(fullUrl, '_blank');
    //   sessionStorage.setItem('skipAuth', 'true');
    //   const newWindow = window.open(fullUrl, '_blank',);
    // if (newWindow) {
    //   newWindow.focus();
    // }
  }

  updatePaginatedDetails(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedDetails = this.datas.slice(start, end);
  }

  updatePageSize(size: number): void {
    this.pageSize = size;
    this.currentPage = 1; // Reset to first page
    this.updatePaginatedDetails();
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedDetails();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
      this.updatePaginatedDetails();
    }
  }

  setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage = page;
      this.updatePaginatedDetails();
    }
  }

  totalPages(): number {
    return Math.ceil(this.datas.length / this.pageSize);
  }

  ngOnDestroy(): void {
    this.printDestroy$.next();
    this.printDestroy$.complete();
  }


  printHidden() {
    const view = this.printTemplate.createEmbeddedView(null);
    this.appRef.attachView(view);
    view.detectChanges();
    const html = view.rootNodes
      .map(node => {
        if (node instanceof HTMLElement) return node.outerHTML;
        if (node.textContent && node.textContent.trim()) return node.textContent;
        return '';
      })
      .join('');
    // Open print window
    const printWindow = window.open('', '', 'height=800,width=1200');
    if (!printWindow) return;
    // Inject CSS + content
    printWindow.document.write(`
  <html>
    <head>
      <style>
        @page {
          size: A4  landscape;/*  Can be 'A3', 'A3 portrait', or 'A3 landscape' */
          margin: 4mm;
        }

        body {
          margin: 0;
          padding: 0;
        }
          .wrap-text{
            white-space: normal;
            word-wrap: break-word;
            word-break: break-word;
          }

        /* Base */
        .dpr-report-container {
          font-family: "Segoe UI", Roboto, Arial, sans-serif;
          color: #222;
          background: #fff;
          padding: 20px;
          line-height: 1.5;
        }

        /* Main Title */
        .dpr-report-container .title {
          font-size: 22px;
          font-weight: bold;
          text-align: center;
          margin: 0 0 20px;
          text-transform: uppercase;
          letter-spacing: 1px;
          border-bottom: 2px solid #000;
          padding-bottom: 5px;
        }

        /* Section Titles */
        .dpr-report-container h3 {
          font-size: 16px;
          font-weight: 600;
          text-align: center;
          margin: 15px 0;
          padding-bottom: 5px;
          border-bottom: 1px solid #ccc;
        }

        /* DPR Info */
        .dpr-report-container .dpr-info {
          margin-bottom: 20px;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .dpr-report-container .dpr-info h5 {
          margin: 0;
          font-size: 13px;
          font-weight: 600;
          color: #000;
        }
        .dpr-report-container .dpr-info span {
          font-weight: normal;
          color: #555;
          margin-left: 4px;
        }

        /* Tables - flexible & wrapping */
        .dpr-report-container table {
          table-layout: fixed;
          width: 100%;
          border-collapse: collapse;
          margin: 10px 0 25px;
          font-size: 12px;
          word-wrap: break-word;
          word-break: break-word;
          white-space: normal;
        }

        .dpr-report-container th,
        .dpr-report-container td {
          border: 1px solid #ddd;
          padding: 6px 8px;
          vertical-align: middle;
        }

        .dpr-report-container th {
          background: #f4f4f4;
          font-weight: 600;
          text-align: center;
          border-bottom: 2px solid #aaa;
        }

        .dpr-report-container tbody tr:nth-child(even) {
          background: #fafafa;
        }

        /* Helpers */
        .text-center {
          text-align: center;
          font-style: italic;
          color: #666;
          background: #fafafa;
        }

        a {
          color: #007bff;
          text-decoration: none;
          font-weight: 500;
        }

        a:hover {
          text-decoration: underline;
        }
      </style>
    </head>
    <body>
      ${html}
    </body>
  </html>
`);

    printWindow.document.close();
    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
      if ('onafterprint' in printWindow) {
        printWindow.onafterprint = () => printWindow.close();
      }
      setTimeout(() => {
        if (!printWindow.closed) {
          printWindow.close();
        }
      }, 10);
    };
    // Cleanup Angular view
    this.appRef.detachView(view);
    view.destroy();
  }
}
