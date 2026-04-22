import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { FormsModule } from '@angular/forms';
import { CommonModule, DatePipe } from '@angular/common';
// declare const JSGantt: any;
import 'dhtmlx-gantt';
import { NgApexchartsModule } from 'ng-apexcharts';
declare const gantt: any;

export type sCurveChartOption = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  stroke: ApexStroke;
  tooltip: ApexTooltip;
  dataLabels: ApexDataLabels;
};

@Component({
  selector: 'app-boq-gantt-chart',
  standalone: true,
  imports: [CommonModule, FormsModule, NgApexchartsModule],
  templateUrl: './boq-gantt-chart.component.html',
  styleUrl: './boq-gantt-chart.component.scss'
})
export class BoqGanttChartComponent implements OnInit, AfterViewInit {
  selectedProject: any;
  projectList: any[] = [];
  @ViewChild('ganttContainer', { static: true }) ganttContainer!: ElementRef;
  boqList: any = [];
  projectNo: any;
  currentZoom = 'month';
  isToggleGnatt: boolean = true;
  sGraphChart!: any;
  currentPlannedValue!: number;
  curretActualValue!: number | any;
  // 

  constructor(private commonService: CommonService, private datePipe: DatePipe) {
    this.projectNo = sessionStorage.getItem('projectNumber');
    if (this.projectNo) {
      this.selectedProject = this.projectNo;
    }
  }

  ngOnInit(): void {
    this.getAllPjt();
    this.loadChart()
    this.getAllBoqDetails();

  }

  //fetch all project details
  getAllPjt() {
    this.commonService.getAllProject({}, Apiendpoint.getAllProjects);
    this.commonService.allProject$.subscribe((pjtData: any[]) => {
      this.projectList = pjtData;
    });
  }

  //on project change
  onProjectChange(projectNo: any) {
    this.selectedProject = projectNo;
    this.getAllBoqDetails();
  }

  //get all boq and it's activity details
  getAllBoqDetails() {
    const projectNo: any = this.projectNo || this.selectedProject
    this.commonService.getAllBoqActivity(Apiendpoint.boqActivityList, projectNo).subscribe((res: any) => {
      this.boqList = res.body.details;
      console.log(res);
      gantt.clearAll()
      this.getSGraphData();
      this.loadGanttChart();
    })
  }


  ngAfterViewInit() {
    this.loadGanttChart();
  }

  loadGanttChart() {
    gantt.plugins({
      tooltip: true
    });
    /* ---------------- DATE FORMAT ---------------- */
    gantt.config.date_format = '%Y-%m-%d';

    /* ---------------- VIEW-ONLY MODE ---------------- */
    gantt.config.readonly = true;
    gantt.config.drag_move = false;
    gantt.config.drag_resize = false;
    gantt.config.drag_progress = false;
    gantt.config.drag_links = false;
    gantt.config.details_on_dblclick = false;
    gantt.config.select_task = false;
    gantt.config.show_task_cells = false;

    gantt.attachEvent('onContextMenu', () => false);
    gantt.attachEvent('onKeyPress', () => false);

    /* ---------------- HIDE TEXT ON BAR ---------------- */
    gantt.templates.task_text = () => '';

    /* ---------------- TOOLTIP CONFIG ---------------- */
    gantt.config.tooltip_timeout = 30;
    gantt.config.tooltip_hide_timeout = 200;

    gantt.templates.tooltip_text = (start: any, end: any, task: any) => {
      const startDate = gantt.templates.date_grid(start);
      const endDate = gantt.templates.date_grid(end);
      const duration = gantt.calculateDuration(start, end);

      return `
    <div class="gantt-tooltip">
      <div class="tt-title">${!task.parent ? 'BOQ' : 'Activity'}</div>
      <div class="tt-row">
        <span class="tt-label">Name:</span>
        <span class="tt-value">${task.text}</span>
      </div>
      <div class="tt-row"><b>Start:</b> ${startDate}</div>
      <div class="tt-row"><b>End:</b> ${endDate}</div>
      <div class="tt-row"><b>Duration:</b> ${duration} days</div>
    </div>
  `;
    };

    /* ---------------- COLUMNS ---------------- */
    gantt.config.columns = [
      { name: 'text', label: 'BOQ / Activity', tree: true, width: 260 },
      { name: 'start_date', label: 'Start', align: 'center', width: 100 },
      {
        name: 'end_date',
        label: 'End',
        align: 'center',
        width: 100,
        template: (task: any) => gantt.templates.date_grid(task.end_date)
      },
      {
        name: 'duration',
        label: 'Duration (Days)',
        align: 'center',
        width: 100,
        template: (task: any) => {
          if (!task.start_date || !task.end_date) return '';
          return gantt.calculateDuration(task.start_date, task.end_date);
        }
      }
    ];

    /* ---------------- COLOR BY LEVEL ---------------- */
    gantt.templates.task_class = (_s: any, _e: any, task: any) =>
      !task.parent ? 'boq-task' : 'activity-task';

    gantt.templates.grid_row_class = (task: any) =>
      !task.parent ? 'grid-boq' : 'grid-activity';

    /* ---------------- ZOOM ---------------- */
    gantt.ext.zoom.init({
      levels: [
        {
          name: 'day',
          scale_height: 60,
          min_column_width: 80,
          scales: [
            { unit: 'month', step: 1, format: '%F %Y' },
            { unit: 'day', step: 1, format: '%d' }
          ]
        },
        {
          name: 'week',
          scale_height: 60,
          min_column_width: 60,
          scales: [
            { unit: 'month', step: 1, format: '%F %Y' },
            { unit: 'week', step: 1, format: 'Week %W' }
          ]
        },
        {
          name: 'month',
          scale_height: 60,
          min_column_width: 80,
          scales: [
            { unit: 'year', step: 1, format: '%Y' },
            { unit: 'month', step: 1, format: '%M' }
          ]
        },
        {
          name: 'year',
          scale_height: 50,
          min_column_width: 120,
          scales: [{ unit: 'year', step: 1, format: '%Y' }]
        }
      ]
    });

    gantt.ext.zoom.setLevel('month');

    /* ---------------- INIT ---------------- */
    gantt.clearAll();
    gantt.init(this.ganttContainer.nativeElement);

    /* ---------------- DATA ---------------- */
    let uniqueId = 1;
    const gnattCollection: any[] = [];

    this.boqList.forEach((item: any) => {

      const boqId = uniqueId++;

      gnattCollection.push({
        id: boqId,
        text: `${item.boqNo} - ${item.boqDescription}`,
        start_date: item.startDate ? this.convertToDate(item.startDate) : null,
        end_date: item.endDate ? this.convertToDate(item.endDate) : null,
        open: this.isToggleGnatt
      });

      item.activities?.forEach((act: any) => {
        gnattCollection.push({
          id: uniqueId++,
          text: `${act.activityId} - ${act.activityName}`,
          start_date: act.startDate ? this.convertToDate(act.startDate) : null,
          end_date: act.endDate ? this.convertToDate(act.endDate) : null,
          parent: boqId
        });
      });
    });

    gantt.parse({ data: gnattCollection });
  }



  convertToDate(dateStr: string): string {
    const d = new Date(dateStr);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  setZoom(level: string) {
    this.currentZoom = level;
    gantt.ext.zoom.setLevel(level);
  }

  get isPdLogin() {
    // return sessionStorage.getItem('roleName') === 'Project Director'
    return (
  sessionStorage.getItem('roleName') === 'Project Director' ||
  sessionStorage.getItem('roleName') === 'Operational Director'
);
  }

  toggleGnatt(toggleState: boolean) {
    this.isToggleGnatt = toggleState;
    gantt.clearAll()
    this.loadGanttChart();
  }

  //get all data for s graph
  getSGraphData() {
    const projectNumber = sessionStorage.getItem('');

    this.commonService
      .getSGraphData(Apiendpoint.sGraph, 'monthly', this.selectedProject)
      .subscribe((res: any) => {

        let plannedPercentage: number[] = [];
        let actualPercentage: any[] = [];
        let label: string[] = [];

        console.log(res);
        let currentMonth: any = this.datePipe.transform(new Date(), 'yyyy-MM');
        let currentMonthIndex: number = res.body.items.findIndex((val: any) => val.period == currentMonth);
        console.log(currentMonthIndex)
        res.body.items.forEach((val: any, index: number) => {
          label.push(val.period);
          plannedPercentage.push(val.plannedPercent);
          index <= currentMonthIndex ? actualPercentage.push(val.actualPercent) : actualPercentage.push(null);
        });

        console.log(actualPercentage)

        this.currentPlannedValue = plannedPercentage[currentMonthIndex];
        this.curretActualValue = actualPercentage[currentMonthIndex];

        this.loadChart(plannedPercentage, actualPercentage, label);
      });
  }

  //init chat into view
  loadChart(planned?: any, actual?: any, categories?: any) {
    this.sGraphChart = {
      series: [
        { name: 'Planned', data: planned || [] },
        { name: 'Actual', data: actual || [] }
      ],

      chart: {
        height: 400,
        type: 'line',
        toolbar: { show: false },
        zoom: { enabled: false },
        selection: { enabled: false }
      },

      stroke: {
        curve: 'smooth',
        width: 3,
        dashArray: [0, 6]
      },

      markers: {
        size: 5,
        strokeWidth: 2,
        hover: { size: 7 }
      },

      colors: ['#008FFB', '#00E396'],

      fill: {
        type: 'gradient',
        gradient: {
          shade: 'light',
          type: 'vertical',
          shadeIntensity: 0.4,
          opacityFrom: 0.3,
          opacityTo: 0,
          stops: [0, 100]
        }
      },

      dataLabels: { enabled: false },

      yaxis: {
        min: 0,
        max: 100,
        tickAmount: 5,
        labels: {
          formatter: (val: number) => `${val.toFixed(0)}%`
        },
        title: { text: 'Completion (%)' }
      },

      xaxis: {
        type: 'category',
        categories,
        labels: {
          rotate: -45,
          hideOverlappingLabels: false
        }
      },

      tooltip: {
        y: {
          formatter: (val: number) => val !== null ? `${val}%` : 'No data'
        },
        theme: 'dark'
      },

      legend: {
        position: 'top',
        horizontalAlign: 'center'
      },

      grid: {
        borderColor: '#e7e7e7',
        row: {
          colors: ['#f3f3f3', 'transparent'],
          opacity: 0.5
        }
      }
    };
  }
}
