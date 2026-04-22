import { CommonModule, DatePipe, NgFor, NgIf, NgStyle } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-project-summary-overview',
  standalone: true,
  imports: [NgStyle, DatePipe, NgFor, NgbTooltip, NgIf, CommonModule],
  templateUrl: './project-summary-overview.component.html',
  styleUrl: './project-summary-overview.component.scss'
})
export class ProjectSummaryOverviewComponent implements OnInit {

  projectOverview: any[] = [];

  constructor(private commonService: CommonService, private toaster: ToastrService, private router: Router) { }

  ngOnInit(): void {

    // this.projectOverview = [
    //   {
    //     "projectnumber": "4734",
    //     "projectName": "TDHQ",
    //     "startDate": null,
    //     "endDate": null,
    //     "workCompletedCount": 0,
    //     "inProgressCount": 0,
    //     "yetToStartCount": 0,
    //     "totalWorkDone": 0,
    //     "totalContractQty": 0
    //   },
    //   {
    //     "projectnumber": "5156",
    //     "projectName": "AL-Qasim Airport Project warehouse - New_TD",
    //     "startDate": null,
    //     "endDate": null,
    //     "workCompletedCount": 0,
    //     "inProgressCount": 0,
    //     "yetToStartCount": 141,
    //     "totalWorkDone": 0,
    //     "totalContractQty": 508495
    //   },
    //   {
    //     "projectnumber": "5706",
    //     "projectName": "RAK",
    //     "startDate": "2024-10-09T00:00:00",
    //     "endDate": "2026-10-07T00:00:00",
    //     "workCompletedCount": 0,
    //     "inProgressCount": 38,
    //     "yetToStartCount": 228,
    //     "totalWorkDone": 425933.46,
    //     "totalContractQty": 3064949
    //   },
    //   {
    //     "projectnumber": "5718",
    //     "projectName": "MODON 1",
    //     "startDate": "2024-06-03T00:00:00",
    //     "endDate": "2025-12-01T00:00:00",
    //     "workCompletedCount": 0,
    //     "inProgressCount": 1,
    //     "yetToStartCount": 205,
    //     "totalWorkDone": 0.6,
    //     "totalContractQty": 370963
    //   },
    //   {
    //     "projectnumber": "5718---",
    //     "projectName": "Implementation Of the Infrastructure of the food pool in the third industrial city in Jeddah---",
    //     "startDate": null,
    //     "endDate": null,
    //     "workCompletedCount": 0,
    //     "inProgressCount": 0,
    //     "yetToStartCount": 0,
    //     "totalWorkDone": 0,
    //     "totalContractQty": 0
    //   },
    //   {
    //     "projectnumber": "5718-01-0",
    //     "projectName": "MOD-I",
    //     "startDate": null,
    //     "endDate": null,
    //     "workCompletedCount": 0,
    //     "inProgressCount": 0,
    //     "yetToStartCount": 212,
    //     "totalWorkDone": 0,
    //     "totalContractQty": 363634
    //   },
    //   {
    //     "projectnumber": "5759",
    //     "projectName": "KAFD 1",
    //     "startDate": "2024-07-28T00:00:00",
    //     "endDate": "2025-05-06T00:00:00",
    //     "workCompletedCount": 0,
    //     "inProgressCount": 0,
    //     "yetToStartCount": 748,
    //     "totalWorkDone": 0,
    //     "totalContractQty": 44100.96
    //   },
    //   {
    //     "projectnumber": "5760",
    //     "projectName": "KAFD 2",
    //     "startDate": "2024-07-28T00:00:00",
    //     "endDate": "2025-05-27T00:00:00",
    //     "workCompletedCount": 0,
    //     "inProgressCount": 0,
    //     "yetToStartCount": 1156,
    //     "totalWorkDone": 0,
    //     "totalContractQty": 61414.95
    //   },
    //   {
    //     "projectnumber": "5764",
    //     "projectName": "MODON 2",
    //     "startDate": null,
    //     "endDate": null,
    //     "workCompletedCount": 0,
    //     "inProgressCount": 0,
    //     "yetToStartCount": 1101,
    //     "totalWorkDone": 0,
    //     "totalContractQty": 746841.67
    //   },
    //   {
    //     "projectnumber": "5780",
    //     "projectName": "ALULA",
    //     "startDate": "2024-10-13T00:00:00",
    //     "endDate": "2025-04-12T00:00:00",
    //     "workCompletedCount": 0,
    //     "inProgressCount": 0,
    //     "yetToStartCount": 542,
    //     "totalWorkDone": 0,
    //     "totalContractQty": 249084.39
    //   },
    //   {
    //     "projectnumber": "5812",
    //     "projectName": "BATHA",
    //     "startDate": null,
    //     "endDate": null,
    //     "workCompletedCount": 0,
    //     "inProgressCount": 0,
    //     "yetToStartCount": 14,
    //     "totalWorkDone": 0,
    //     "totalContractQty": 474034
    //   },
    //   {
    //     "projectnumber": "5813",
    //     "projectName": "SALWA",
    //     "startDate": "2024-12-11T00:00:00",
    //     "endDate": "2026-06-11T00:00:00",
    //     "workCompletedCount": 0,
    //     "inProgressCount": 5,
    //     "yetToStartCount": 15,
    //     "totalWorkDone": 13251.4,
    //     "totalContractQty": 37945
    //   },
    //   {
    //     "projectnumber": "5821",
    //     "projectName": "RAK 2",
    //     "startDate": null,
    //     "endDate": null,
    //     "workCompletedCount": 0,
    //     "inProgressCount": 0,
    //     "yetToStartCount": 0,
    //     "totalWorkDone": 0,
    //     "totalContractQty": 0
    //   },
    //   {
    //     "projectnumber": "5864",
    //     "projectName": "Ready mix concrete production",
    //     "startDate": null,
    //     "endDate": null,
    //     "workCompletedCount": 0,
    //     "inProgressCount": 0,
    //     "yetToStartCount": 0,
    //     "totalWorkDone": 0,
    //     "totalContractQty": 0
    //   },
    //   {
    //     "projectnumber": "TDC",
    //     "projectName": "TDC",
    //     "startDate": null,
    //     "endDate": null,
    //     "workCompletedCount": 0,
    //     "inProgressCount": 0,
    //     "yetToStartCount": 0,
    //     "totalWorkDone": 0,
    //     "totalContractQty": 0
    //   },
    //   {
    //     "projectnumber": "5907",
    //     "projectName": "BAHA",
    //     "startDate": "2025-07-10T00:00:00",
    //     "endDate": "2027-05-01T00:00:00",
    //     "workCompletedCount": 0,
    //     "inProgressCount": 0,
    //     "yetToStartCount": 2722,
    //     "totalWorkDone": 0,
    //     "totalContractQty": 1505181.5
    //   },
    //   {
    //     "projectnumber": "0001",
    //     "projectName": "PROJECT TEST",
    //     "startDate": null,
    //     "endDate": null,
    //     "workCompletedCount": 0,
    //     "inProgressCount": 0,
    //     "yetToStartCount": 0,
    //     "totalWorkDone": 0,
    //     "totalContractQty": 0
    //   }
    // ].map((projectData: any) => {
    //   return {
    //     ...projectData,
    //     totalBoq: (projectData.inProgressCount || 0) + (projectData.yetToStartCount || 0) + (projectData.workCompletedCount || 0),
    //     workDonePercent: (projectData.totalContractQty && projectData.totalWorkDone) ? parseFloat(((parseFloat(projectData.totalWorkDone) / parseFloat(projectData.totalContractQty)) * 100).toFixed(1)) : 0
    //   }
    // })
    this.getAllProjectInfo()
  }

  //get all project summary overview
  getAllProjectInfo() {
    this.commonService.getAllProjectOverview(Apiendpoint.getAllProjectOverview).subscribe((res: any) => {
      if (res.isSuccess) {
        this.projectOverview = res.body ? res.body.map((projectData: any) => {
          // Parse counts once
          const inProgressCount = parseFloat(projectData.inProgressCount) || 0;
          const yetToStartCount = parseFloat(projectData.yetToStartCount) || 0;
          const workCompletedCount = parseFloat(projectData.workCompletedCount) || 0;
          const totalContractQty = parseFloat(projectData.totalContractQty) || 0;
          const totalWorkDone = parseFloat(projectData.totalWorkDone) || 0;

          // Calculate totals
          const totalBoq = inProgressCount + yetToStartCount + workCompletedCount;

          // Calculate percentages safely
          const workDonePercent = totalContractQty
            ? parseFloat(((totalWorkDone / totalContractQty) * 100).toFixed(1))
            : 0;

          const notStartedPercent = totalBoq ? Math.round((yetToStartCount / totalBoq) * 100) : 0;
          const inProgressPercent = totalBoq ? Math.round((inProgressCount / totalBoq) * 100) : 0;
          const completedPercent = totalBoq ? Math.round((workCompletedCount / totalBoq) * 100) : 0;
          const duration = this.getDurationDays(projectData.startDate, projectData.endDate)

          return {
            ...projectData,
            totalBoq,
            workDonePercent,
            notStartedPercent,
            inProgressPercent,
            completedPercent,
            duration
          };
        }) : [];

        console.log(this.projectOverview)
      }
      else {
        this.toaster.error(res.statusText)
      }
    })
  }

  viewProjectBoqInfo(projectId: number, projectData: any) {
    sessionStorage.setItem('projectNumber',projectId.toString());
    this.router.navigate(['/pd-dashboard'], {
      state: { id: projectId, planned: projectData.plannedProgressPercent, actual: projectData.actualProgressPercent }
    });
  }
   downloadPdf(): void {

    const element = document.getElementById('dashboardPdf');
    if (!element) return;

    // 👉 Enable PDF mode styling
    element.classList.add('pdf-mode');

    // 👉 Remove body scroll while capturing
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    html2canvas(element, {
      scale: 2,                 // quality
      useCORS: true,
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight
    }).then(canvas => {

      document.body.style.overflow = originalOverflow;
      element.classList.remove('pdf-mode');

      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      // ✅ First page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;

      // ✅ Additional pages
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      pdf.save('dashboard.pdf');
    });
  }


  viewBoqInfo(projectId: number) {
    this.router.navigate(['/boq'], {
      queryParams: { id: projectId }
    });
  }

  viewProjectInfo(projectId: number) {
    this.router.navigate(['/projectDetails'], {
      queryParams: { id: projectId }
    });
  }

  setBoqStatusColor(type : string) {
    let color = '';
    if(type === 'planned') color = 'linear-gradient(135deg, #74c0fc, #228be6) !important';
    if(type === 'actual') color = 'linear-gradient(135deg, #69db7c, #37b24d) !important';
    if(type === 'fir') color = 'linear-gradient(135deg, #ffa94d, #f76707) !important';
    if(type === 'ipc') color = 'linear-gradient(135deg, #b197fc, #6741d9) !important';
    return color
  }

  getBoqStyle(value: number, project: any, color: string) {
    const total =
      (project.yetToStartCount || 0) +
      (project.inProgressCount || 0) +
      (project.workCompletedCount || 0);

    if (!total) {
      return { background: '#f8f8f8' };
    }

    const percent = (value / total) * 100;

    return {
      background: `linear-gradient(to right, ${color} ${percent}%, #f8f8f8 ${percent}%)`,
    };
  }

  getDurationDays(start: string | Date, end: string | Date): number {
    const startDate = new Date(start);
    const endDate = new Date(end);

    const oneDay = 1000 * 60 * 60 * 24;
    const diff = endDate.getTime() - startDate.getTime();

    return Math.ceil(diff / oneDay); // exclusive
  }



}
