import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';
import autoTable from 'jspdf-autotable';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-project-roadmap',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './project-roadmap.component.html',
  styleUrl: './project-roadmap.component.scss'
})
export class ProjectRoadmapComponent implements OnInit {
  selectedProject: any;
  projectList: any[] = [];
  isExpanded: boolean = true;
  project: any = {};
  boqList: any = [];
  projectNo: any;

  constructor(private commonService: CommonService, private datePipe: DatePipe) {
    this.projectNo = sessionStorage.getItem('projectNumber');
    if (this.projectNo) {
      this.selectedProject = this.projectNo;
    }
  }

  ngOnInit(): void {
    this.getAllPjt();
    if (!this.isPdLogin) {
      this.getRoadmapDetails();
    }
  }

  //fetch all project details
  getAllPjt() {
    this.commonService.getAllProject({}, Apiendpoint.getAllProjects);
    this.commonService.allProject$.subscribe((pjtData: any[]) => {
      this.projectList = pjtData;
      if (!this.isPdLogin) {
        const projectNo = sessionStorage.getItem('projectNumber');
        const projectDetails = this.projectList.find((val: any) => val.projectNumber === projectNo);
        console.log(projectDetails)
        this.project.name = projectDetails?.projectName;
        this.project.startDate = projectDetails?.startDate
        this.project.endDate = projectDetails?.endDate;
        this.project.duration = projectDetails?.projectDuration
      }
    });
  }
  toggleActivities(boq: any): void {
    boq.expanded = !boq.expanded;
  }

  toggleReadMore(boq: any): void {
    boq.showMore = !boq.showMore;
  }

  getBoqDescription(boq: any): string {
    if (!boq?.boqDescription) {
      return '';
    }

    return boq.showMore
      ? boq.boqDescription
      : boq.boqDescription.slice(0, 50);
  }


  //on project change
 onProjectChange(projectNo: any) {

  // force empty string for "All Projects"
  this.selectedProject = projectNo || '';

  // ✅ ALL PROJECTS CASE
  if (this.selectedProject === '') {
    this.project = {
      name: 'All Projects',
      startDate: null,
      endDate: null,
      duration: null
    };

    this.getRoadmapDetails();
    return;
  }

  // ✅ SINGLE PROJECT CASE
  const projectData: any = this.projectList.find(
    (val: any) => val.projectNumber === projectNo
  );

  if (!projectData) {
    this.getRoadmapDetails();
    return;
  }

  this.project.name = projectData.projectName;
  this.project.startDate = projectData.startDate;
  this.project.endDate = projectData.endDate;
  this.project.duration = projectData.projectDuration;

  this.getRoadmapDetails();
}


  //get project roadmap details
  getRoadmapDetails() {
  debugger;

  // ALWAYS send '' for All Projects
  const projectNo: any = this.selectedProject || '';

  this.commonService
    .getAllBoqActivity(Apiendpoint.boqActivityList, projectNo)
    .subscribe((res: any) => {
      this.boqList = res.body.details.map((val: any) => {
        val.expanded = true;
        return val;
      });
    });
}


  //get all boq and it's activity details
  getAllBoqDetails() {
    this.commonService.getAllBoqActivity(Apiendpoint.boqActivityList, this.selectedProject).subscribe((res: any) => {
      this.boqList = res.body.details;
      console.log(res)
    })
  }

  //export project road map data
  //export project road map data
  exportRoapmap() {
    const doc: any = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a3',
      compress: true   // important
    });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // ✅ LOGO PATH
    const logoPath = 'assets/images/TDC logo.png';

    const borderX = 8;
    const borderY = 8;
    const borderW = pageWidth - 16;
    const borderH = pageHeight - 16;

    /* -------------------------
          DRAW BORDER
    ------------------------- */
    const drawBorder = () => {
      doc.setLineWidth(0.4);
      doc.rect(borderX, borderY, borderW, borderH);
    };

    /* -------------------------
          PROJECT DETAILS BLOCK
    ------------------------- */
    const drawProjectDetails = () => {
      let y = borderY + 14;

      const labelStyle = () => {
        doc.setFont("helvetica", "bold");
        doc.setTextColor(120, 120, 120);
        doc.setFontSize(10);
      };

      const valueStyle = () => {
        doc.setFont("helvetica", "normal");
        doc.setTextColor(40, 40, 40);
        doc.setFontSize(10.5);
      };

      labelStyle();
      doc.text(`Project Name`, borderX + 4, y);
      valueStyle();
      doc.text(this.project.name, borderX + 35, y);

      y += 6;

      labelStyle();
      doc.text(`Start Date`, borderX + 4, y);
      valueStyle();
      doc.text(
        this.datePipe.transform(this.project.startDate, "dd-MM-yyyy"),
        borderX + 35,
        y
      );

      y += 6;

      labelStyle();
      doc.text(`End Date`, borderX + 4, y);
      valueStyle();
      doc.text(
        this.datePipe.transform(this.project.endDate, "dd-MM-yyyy"),
        borderX + 35,
        y
      );

      y += 6;

      labelStyle();
      doc.text(`Duration`, borderX + 4, y);
      valueStyle();
      doc.text(this.project.duration, borderX + 35, y);
    };

    /* -------------------------
          HEADER (TITLE + LOGO)
    ------------------------- */
    const drawHeader = () => {

      const logoWidth = 30;   // mm
      const logoHeight = 15;  // mm

      const logoRightMargin = 6; // 🔹 right margin
      const logoTopMargin = 12;   // 🔹 top margin

      doc.addImage(
        logoPath,
        'PNG',
        pageWidth - borderX - logoWidth - logoRightMargin,
        borderY + logoTopMargin,
        logoWidth,
        logoHeight
      );
      // TITLE
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 90, 150);

      doc.text(
        this.project.name + " Roadmap",
        pageWidth / 2,
        18,
        { align: "center" }
      );
    };

    /* -------------------------
          FOOTER
    ------------------------- */
    const drawFooter = (pageNumber: number, totalPages: number) => {
      const footerY = pageHeight - 8;

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(80, 80, 80);

      doc.text(
        `Generated On: ${new Date().toLocaleDateString("en-GB")}`,
        borderX + 4,
        footerY - 2
      );

      doc.text(
        `Page ${pageNumber} of ${totalPages}`,
        pageWidth - borderX - 4,
        footerY - 2,
        { align: "right" }
      );
    };

    /* -------------------------
          TABLE DATA
    ------------------------- */
    const tableBody: any[] = [];
    const rowStyles: any[] = [];

    this.boqList.forEach((boq: any) => {
      tableBody.push([
        boq.boqNo,
        boq.boqDescription,
        boq.duration,
        this.datePipe.transform(boq.startDate, "dd-MM-yyyy"),
        this.datePipe.transform(boq.endDate, "dd-MM-yyyy")
      ]);

      rowStyles.push({
        fillColor: [235, 240, 245],
        fontStyle: "bold"
      });

      boq.activities.forEach((act: any) => {
        tableBody.push([
          act.activityId,
          "     " + act.activityName,
          act.duration,
          this.datePipe.transform(act.startDate, "dd-MM-yyyy"),
          this.datePipe.transform(act.endDate, "dd-MM-yyyy")
        ]);

        rowStyles.push({
          fillColor: false,
          fontStyle: "normal"
        });
      });
    });

    /* -------------------------
          AUTOTABLE
    ------------------------- */
    autoTable(doc, {
      startY: 50,
      head: [["ID", "Description", "Duration (days)", "Planned Start", "Planned Finish"]],
      body: tableBody,
      theme: "grid",

      styles: {
        font: "helvetica",
        fontSize: 9,
        cellPadding: 2,
        textColor: 40
      },

      headStyles: {
        fillColor: [30, 90, 150],
        textColor: 255,
        halign: "center"
      },

      columnStyles: {
        0: { halign: "center" },
        2: { halign: "center" },
        3: { halign: "center" },
        4: { halign: "center" }
      },

      didParseCell: (data: any) => {
        const style = rowStyles[data.row.index];
        if (data.section === "body" && style) {
          if (style.fillColor) data.cell.styles.fillColor = style.fillColor;
          if (style.fontStyle) data.cell.styles.fontStyle = style.fontStyle;
        }
      },

      didDrawPage: (data: any) => {
        drawBorder();
        if (data.pageNumber === 1) {
          drawHeader();
          drawProjectDetails();
        }
      }
    });

    /* -------------------------
          FIX PAGINATION
    ------------------------- */
    const totalPages = doc.internal.getNumberOfPages();

    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      drawFooter(i, totalPages);
    }

    doc.save(this.project.name + "-Roadmap.pdf");
  }


  /* -----------------------------------------------------
     HELPER: CALCULATE DURATION
  ----------------------------------------------------- */
  calculateDuration(start: string, end: string): number {
    const s = new Date(start);
    const e = new Date(end);
    const diff = e.getTime() - s.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }



  //Expand table node
  toggle(boq: any) {
    boq.expanded = !boq.expanded;
  }

  //expand all items in the table
  expandAll() {
    this.isExpanded = !this.isExpanded;
    this.boqList.forEach((boq: any) => boq.expanded = true);
  }

  //collapse all items in the table
  collapseAll() {
    this.isExpanded = !this.isExpanded;
    this.boqList.forEach((boq: any) => boq.expanded = false);
  }

  get isPdLogin() {
    // return sessionStorage.getItem('roleName') === 'Project Director'
    return (
  sessionStorage.getItem('roleName') === 'Project Director' ||
  sessionStorage.getItem('roleName') === 'Operational Director'
);
  }

}

