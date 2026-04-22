import { Component, OnInit } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import autoTable from 'jspdf-autotable';
import * as ExcelJS from 'exceljs';

// import * as XLSX from 'xlsx';
// ✅ use this
import * as XLSX from 'xlsx-js-style';
import { saveAs } from 'file-saver';

import * as FileSaver from 'file-saver';
@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss']
})
export class ProjectDetailsComponent implements OnInit {
  tableHeaders: string[] = [
    'Project Name', 'Project Number', 'NTP Reference NO', 'NTP Reference Date', 'Project Contract No',
    'Client', 'Consultant', 'Location', 'Project Scope', 'Project Manager',
    'PM Contact Number', 'Project Duration', 'Start Date', 'End Date', 'Project Type'
  ];

  mirHeaders: string[] = ['Project Name', 'Project Code', 'Contractor Name', 'Contract No.', 'Client', 'PMC', 'WIR Reference No.']

  projectDataForGrid: any[] = [];
selectedProject: string | null = null;  loginUser: any;
  projectNo: any;
  projects: any[] = [];
  roleName: any;
  mirFieldForm!: FormGroup;

  headerToKeyMap: { [key: string]: string } = {
    'Project Name': 'projectName',
    'Project Number': 'projectNumber',
    'NTP Reference NO': 'ntpRefNo',
    'NTP Reference Date': 'ntpRefDate',
    'Project Contract No': 'projectContractNo',
    'Client': 'client',
    'Consultant': 'consultant',
    'Location': 'location',
    'Project Scope': 'projectScope',
    'Project Manager': 'projectManager',
    'PM Contact Number': 'pmContactNo',
    'Project Duration': 'projectDuration',
    'Start Date': 'startDate',
    'End Date': 'endDate',
    'Project Type': 'projectType'
  };

  isMirFieldEdit: boolean = false;
  isShowBtn : boolean = false;

  constructor(
    private commonService: CommonService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    public location : Location
  ) {
    if (history.state.projectId) {
      this.selectedProject = history.state.projectId;
      this.isShowBtn = history.state.showBtn;
    }
  }

  ngOnInit(): void {
    this.loginUser = sessionStorage.getItem('loggedInUser');
    this.projectNo = history.state.projectId ? history.state.projectId : sessionStorage.getItem('projectNumber');
    this.roleName = sessionStorage.getItem('roleName');
    //console.log('this.roleName',this.roleName)

    if (this.roleName === 'Super Admin' || this.roleName === 'QAQC Admin' || this.roleName == 'Project Director'||this.roleName =='Operational Director') {
      this.getAllProjects();
    }

    if (this.projectNo) {
      this.getAllProjectsData(this.projectNo);
    }

    if (history.state.projectNo) {
      setTimeout(() => {
        this.selectedProject = history.state.projectNo;
        this.isShowBtn = history.state.showBtn
        this.onProjectChange(this.selectedProject)
      }, 500)
    }

    this.activatedRoute.queryParams.subscribe((params: any) => {
      if (params['id']) {
        setTimeout(() => {
          this.selectedProject = params['id'];
          this.onProjectChange(this.selectedProject)
        }, 500)
      }
    });

    if (this.isQAQCAdmin) {
      this.syncForm();

    }
  }

  getAllProjectsData(projectNo: any): void {
    const param = { projectNo: projectNo };

    this.commonService.getAllSiteEngineers2(param, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details);
      this.projectDataForGrid = res.body?.details || [];
    });
  }

  onProjectChange(selectedProject: any) {
    this.selectedProject = selectedProject;
    this.getAllProjectsData(this.selectedProject);
    if (this.isQAQCAdmin) {
      this.getMirFields();
      this.getMirNoFormat()
    }
  }

  getAllProjects(): void {
    const param = { projectNo: this.projectNo || sessionStorage.getItem('projectNumber') };

    this.commonService.getAllSiteEngineers2(param, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details);
      this.projects = res.body.details || [];
    });
  }


  //#region QA/QC Admin new requirement



  //sync form into the html
  syncForm() {
    this.mirFieldForm = new FormGroup({
      'projectName': new FormControl(''),
      'projectCode': new FormControl(''),
      'contractorName': new FormControl(''),
      'contractNo': new FormControl(''),
      'client': new FormControl(''),
      'pmc': new FormControl(''),
      'wirReferenceNoPrefix': new FormControl(''),
      'wirReferenceNoSuffix': new FormControl(''),
    })

  }

  mirFieldMapping: any = {
    'Project Name': 'projectName',
    'Project Code': 'projectCode',
    'Contractor Name': 'contractorName',
    'Contract No.': 'contractNo',
    'Client': 'client',
    'PMC': 'pmc',
    'WIR Reference No.': 'wirReferenceNo'
  };

  get isQAQCAdmin() {
    return sessionStorage.getItem('roleName')?.toString() === 'QAQC Admin'
  }

  //get mir fields by project id
  getMirFields() {
    this.commonService.getMirFieldsByPjtId(Apiendpoint.getMirFieldsByProjectId, this.selectedProject).subscribe((res: any) => {
      if (res.body != null) {
        this.mirFieldForm.patchValue({
          'projectName': res.body?.projectName,
          'projectCode': res.body?.projectCode,
          'contractorName': res.body?.contractorName,
          'contractNo': res.body?.contractNo,
          'client': res.body?.client,
          'pmc': res.body?.pmc,
        })
      }
    })
  }

  //get mir no format by project id
  getMirNoFormat() {
    this.commonService.getMirNoFormat(Apiendpoint.getMirNoFormat, this.selectedProject, 'MIR').subscribe((res: any) => {
      // if (res.body != null) {
      //   this.mirFieldForm.patchValue({
      //     'projectName': res.body?.projectName,
      //     'projectCode': res.body?.projectCode,
      //     'contractorName': res.body?.contractorName,
      //     'contractNo': res.body?.contractNo,
      //     'client': res.body?.client,
      //     'pmc': res.body?.pmc,
      //   })
      // }
      console.log(res)

      if (res.body.format.length) {
        const [, prefix, suffix] = res.body.format.match(/^(.*)--XXX--(.*)-XXX$/);
        console.log(prefix, suffix)
        this.mirFieldForm.patchValue({
          'wirReferenceNoPrefix': prefix,
          'wirReferenceNoSuffix': suffix,
        })
      }
    })
  }

  //update mir fields by project id
  updateMirFiedls() {
    const mirFormat = `${this.mirFieldForm.value.wirReferenceNoPrefix}--XXX--${this.mirFieldForm.value.wirReferenceNoSuffix}-XXX`;
    const mirPayload = {
      "userId": sessionStorage.getItem('personNumberTdc')?.toString(),
      "projectName": this.mirFieldForm.value.projectName,
      "projectCode": this.mirFieldForm.value.projectCode,
      "contractorName": this.mirFieldForm.value.contractorName,
      "contractNo": this.mirFieldForm.value.contractNo,
      "client": this.mirFieldForm.value.client,
      "pmc": this.mirFieldForm.value.pmc,
      "supervisionConsultant": '',
      "projectNo": this.selectedProject,
      "type": "mir",
      "text1": this.mirFieldForm.value.wirReferenceNoPrefix,
      "text2": this.mirFieldForm.value.wirReferenceNoSuffix,
      "mIRNumberFormat": mirFormat,
    };

    this.commonService.postMirFields(Apiendpoint.updateMirFields, mirPayload).subscribe((res: any) => {
      if (res) {
        console.log(res);
        // this.updateMirNoFormat()
        this.isMirFieldEdit = !this.isMirFieldEdit;
        this.getMirFields();
        this.getMirNoFormat();
      }
    })
  }

  //update mir no format by project id
  updateMirNoFormat() {
    const mirFormat = `${this.mirFieldForm.value.wirReferenceNoPrefix}--XXX--${this.mirFieldForm.value.wirReferenceNoSuffix}-XXX`;
    this.commonService.updateMirNoFormat(Apiendpoint.updateMirFormatByProjectId, mirFormat, 'MIR', this.selectedProject).subscribe((res: any) => {
      if (res) {
        this.isMirFieldEdit = !this.isMirFieldEdit;
        this.getMirFields();
        this.getMirNoFormat();
      }
    })
  }

  get mirNoFormat() {
    return `${this.mirFieldForm.value.wirReferenceNoPrefix}--XXX--${this.mirFieldForm.value.wirReferenceNoSuffix}-XXX`
  }


downloadPDF() {
  const pdf = new jsPDF('p', 'mm', 'a4');

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const now = new Date();
  const dateTime = now.toLocaleString('en-GB');

  // ✅ LOGO (left side)
  try {
    pdf.addImage('assets/images/TDC logo.png', 'PNG', 10, 5, 50, 20);
  } catch (e) {
    console.log('Logo not loaded, skipping...');
  }

  // ✅ DATE & TIME (right aligned)
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.text(`Date & Time: ${dateTime}`, pageWidth - 10, 15, {
    align: 'right'
  });

  // ✅ TITLE (center)
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(14);
  pdf.text('PROJECT DETAILS REPORT', pageWidth / 2, 30, {
    align: 'center'
  });

  // ✅ UNDERLINE (HR line)
  pdf.setDrawColor(150);
  pdf.setLineWidth(0.5);
  pdf.line(10, 35, pageWidth - 10, 35);

  // ✅ TABLE HEADER
  const head = [['S.No', 'FIELD', 'PROJECT INFORMATION']];

  // ✅ TABLE BODY
  const body = this.tableHeaders.map((header: string, index: number) => {

    let value = this.projectDataForGrid[0][this.headerToKeyMap[header]] || '-';

    if (
      header === 'Start Date' ||
      header === 'End Date' ||
      header === 'NTP Reference Date'
    ) {
      value = value
        ? new Date(value).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          })
        : '-';
    }

    return [index + 1, header, value];
  });

  // ✅ TABLE + PAGE NUMBER
  autoTable(pdf, {
    head,
    body,
    startY: 40,
    styles: {
      fontSize: 10,
      lineWidth: 0.2
    },
    theme: 'grid',

    didDrawPage: function (data) {
      const pageCount = pdf.getNumberOfPages();

      pdf.setFontSize(10);
      pdf.text(
        `Page ${data.pageNumber} of ${pageCount}`,
        pageWidth - 10,
        pageHeight - 10,
        { align: 'right' }
      );
    }
  });

  // ✅ DOWNLOAD
  pdf.save('Project-Details.pdf');
}

  //#endregion
async downloadExcel() {

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Project Details');

  // =========================
  // ✅ LOGO (SMALL SIZE - Row 1–3)
  // =========================
  const logoUrl = 'assets/images/TDC logo.png';
  const base64Logo = await this.convertImageUrlToBase64(logoUrl);

  const imageId = workbook.addImage({
    base64: base64Logo,
    extension: 'png'
  });

  worksheet.addImage(imageId, {
    tl: { col: 0, row: 0 },
    ext: { width: 120, height: 40 } // 👈 SMALL SIZE
  });

  // Row height adjust
  worksheet.getRow(1).height = 15;
  worksheet.getRow(2).height = 15;
  worksheet.getRow(3).height = 15;

  // =========================
  // ✅ Row 4 → EMPTY SPACE
  // =========================
  worksheet.getRow(4).height = 10;

  // =========================
  // ✅ Row 5 → DATE & TIME (2 CELLS)
  // =========================
  const now = new Date();

  const date = now.toLocaleDateString('en-GB').replace(/\//g, '-');
  const time = now.toLocaleTimeString('en-GB');

  worksheet.getCell('A5').value = `Date: ${date}`;
  worksheet.getCell('B5').value = `Time: ${time}`;

  worksheet.getCell('A5').font = { bold: true };
  worksheet.getCell('B5').font = { bold: true };

  // =========================
  // ✅ Row 6 → HEADER (BLUE)
  // =========================
  const headerRow = worksheet.getRow(6);
  headerRow.values = ['S.No', 'FIELD', 'PROJECT INFORMATION'];

  headerRow.eachCell(cell => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '2F5597' } // Blue
    };
    cell.font = {
      bold: true,
      color: { argb: 'FFFFFF' }
    };
    cell.alignment = {
      horizontal: 'center',
      vertical: 'middle'
    };
    cell.border = {
      top: { style: 'thin' },
      bottom: { style: 'thin' },
      left: { style: 'thin' },
      right: { style: 'thin' }
    };
  });

  // =========================
  // ✅ Row 7+ → DATA (UNCHANGED)
  // =========================
  let rowIndex = 7;

  this.tableHeaders.forEach((header: string, index: number) => {

    let value = this.projectDataForGrid[0][this.headerToKeyMap[header]] || '-';

    if (
      header === 'Start Date' ||
      header === 'End Date' ||
      header === 'NTP Reference Date'
    ) {
      value = value
        ? new Date(value).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          })
        : '-';
    }

    const row = worksheet.getRow(rowIndex++);
    row.values = [index + 1, header, value];

    row.eachCell(cell => {
      cell.alignment = { horizontal: 'left', vertical: 'middle' };
      cell.border = {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
  });

  // =========================
  // ✅ COLUMN WIDTH
  // =========================
  worksheet.columns = [
    { width: 10 },
    { width: 30 },
    { width: 50 }
  ];

  // =========================
  // ✅ DOWNLOAD
  // =========================
  const buffer = await workbook.xlsx.writeBuffer();

  saveAs(
    new Blob([buffer]),
    'Project-Details.xlsx'
  );
}
async convertImageUrlToBase64(imageUrl: string): Promise<string> {
  const response = await fetch(imageUrl);
  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
}
