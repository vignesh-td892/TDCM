import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';

type TimeSheetHistoryRow = {
  index: number;
  month: number | string;
  year: number | string;
  projectCode: string;
  projectName: string;
  status: string;
  projectManagerStatus: string;
  projectDirectorStatus: string;
  raw: any;
};

@Component({
  selector: 'app-timesheet-history',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './timesheet-history.component.html',
  styleUrl: './timesheet-history.component.scss'
})
export class TimesheetHistoryComponent implements OnInit {
  yearOptions: number[] = [];
  monthOptions: { label: string; value: number }[] = [];
  typeOptions = [
    { label: 'All', value: 0 },
    { label: 'Regular', value: 1 },
    { label: 'OT', value: 2 }
  ];

  selectedYear: number = new Date().getFullYear();
  selectedMonth: number = 3;
  selectedTypeNo: number = 1;
  selectedTab: 'regular' | 'ot' | 'all' = 'regular';

  historyData: TimeSheetHistoryRow[] = [];
  isLoading = false;

  constructor(private commonService: CommonService) {}

  ngOnInit(): void {
    this.initFilters();
    this.loadHistory();
  }

  initFilters() {
    const currentYear = new Date().getFullYear();
    this.yearOptions = [currentYear];

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    this.monthOptions = monthNames.map((label, index) => ({
      label,
      value: index + 1
    }));

    this.selectedYear = currentYear;
    this.selectedMonth = 3;
  }

  onTypeChange() {
    if (this.selectedTypeNo === 1) {
      this.selectedTab = 'regular';
    } else if (this.selectedTypeNo === 2) {
      this.selectedTab = 'ot';
    } else {
      this.selectedTab = 'all';
    }
  }

  onTabChange(tab: 'regular' | 'ot') {
    this.selectedTab = tab;
    this.selectedTypeNo = tab === 'regular' ? 1 : 2;
    this.loadHistory();
  }

  onSubmit() {
    this.loadHistory();
  }

  loadHistory() {
    if (!(this.selectedMonth && this.selectedYear)) return;

    const params = {
      month: this.selectedMonth,
      year: this.selectedYear,
      typeno: this.selectedTypeNo
    };

    this.isLoading = true;
    this.commonService
      .getTimeSheetHistory(Apiendpoint.Td_HrmsGetTimeSheetHistory, params)
      .subscribe({
        next: (res: any) => {
          const rows = res?.body ?? res ?? [];
          this.historyData = (rows || []).map((item: any, index: number) => {
            const overTimesheet = Array.isArray(item?.overTimesheet) ? item.overTimesheet : [];
            const getRoleStatus = (roleName: string) => {
              const match = overTimesheet.find((entry: any) =>
                String(entry?.roleName || '').trim().toLowerCase() === roleName
              );
              return match?.individualStatus ?? '';
            };

            return {
              index: index + 1,
              month: item.month ?? item.payrollMonth ?? item.monthCode ?? item.monthNo ?? '',
              year: item.paryollYear ?? item.payorlYear ?? item.payrollYear ?? item.year ?? '',
              projectCode: String(
                item.worklocationCodeNo ??
                item.projectCode ??
                item.projectNo ??
                item.projectNumber ??
                item.worklocationCode ??
                item.workLocationCode ??
                ''
              ),
              projectName: String(
                item.work_Location ??
                item.projectName ??
                item.workLocation ??
                item.project ??
                item.project_name ??
                ''
              ),
              status: String(
                item.overAllStatus ??
                item.status ??
                item.approvalStatus ??
                item.approvalstatus ??
                item.approvalRemark ??
                item.statusName ??
                item.projectDirectorStatus ??
                ''
              ),
              projectManagerStatus: String(getRoleStatus('project manager')),
              projectDirectorStatus: String(getRoleStatus('projects director')),
              raw: item
            };
          });
          this.isLoading = false;
        },
        error: () => {
          this.historyData = [];
          this.isLoading = false;
        }
      });
  }

  getMonthLabel(value: number | string) {
    const month = Number(value);
    if (!month || month < 1 || month > 12) return value || '';
    return this.monthOptions[month - 1]?.label || value;
  }
getStatusClass(status: string) {
  if (!status) return '';

  status = status.toLowerCase();

  if (status.includes('pending') || status.includes('yet')) {
    return 'status-red';
  }

  if (status.includes('approved') || status.includes('received')) {
    return 'status-green';
  }

  return '';
}
}
