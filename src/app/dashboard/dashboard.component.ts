import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { NgApexchartsModule } from 'ng-apexcharts';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  ApexNonAxisChartSeries,
  ApexChart,
  ApexTitleSubtitle,
  ApexDataLabels,
  ApexPlotOptions,
  ApexFill,
  ApexYAxis,
  ApexXAxis,
  ApexLegend,
  ApexStroke,
  ApexOptions
} from 'ng-apexcharts';
import { DprService } from '../services/dpr.service';
import { Apiendpoint } from '../api/apiendpoint';
import { MirService } from '../services/mir.service';
import { FirComponent } from '../fir/fir.component';
import { FirService } from '../services/fir.service';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { CommonService } from '../services/common.service';
import { SpinnerService } from '../spinner.service';
import { DprDashboardComponent } from '../dpr-dashboard/dpr-dashboard.component';
import { forkJoin } from 'rxjs';
import { FormsModule, NgModel } from '@angular/forms';

export type boqChartOption = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  responsive: ApexResponsive[];
  plotOptions: ApexPlotOptions;
  labels: any;
  legend: ApexLegend;
  colors: string[]
};


export type ChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  title: ApexTitleSubtitle;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  fill: ApexFill;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  legend: ApexLegend;
  stroke: ApexStroke;
};


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgApexchartsModule, RouterModule, NgbTooltipModule, CommonModule, DprDashboardComponent, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  dprCount = 0;
  mirCount = 0;
  firCount = 0;
  employeeCount = 0;
  employeeCountAll = 0;
  projectId: any;
  projectNumber: any;
  activityPosted = 0;
  unassignedActivity = 0;
  unassignedmanpower = 0;
  unassignedrole = 0;
  unassignedworkforce = 0;
  manpowerCount = 0;
  directEmp = 0;
  indirectEmp = 0;
  mirCompleted =0;
  mirCompletedAll = 0;
  mirInprogressAll = 0;
  firInprogress = 0;
  firCompleted =0;
  firInprogressAll = 0;
  firCompletedAll = 0;
  mirInprogress = 0;
  mirTotalCount = 0;

  tableData: any[] = [];
  projectList: any[] = [];
  selectedPjtId!: number;

  boqChartOption!: boqChartOption;
  dashboardCount : any;

  constructor(private dprService: DprService,
    private mirService: MirService,
    private firService: FirService,
    private assetService: CommonService,
    private spinner: SpinnerService,
    private commonService: CommonService,
    private router: Router
  ) {

    this.boqChartOption = {
      series: [0, 0, 0],
      chart: {
        height: 300,
        type: "donut",
        events: {
          dataPointSelection: (event, chartContext, config) => {
            const selectedIndex = config.dataPointIndex;
            this.navigateByBoqType(selectedIndex);
          },
        },
      },
      labels: ["Not Started", "In Progress", "Completed"],
      plotOptions: {
        pie: {
          donut: {
            size: '70%',
            labels: {
              show: true,
              total: {
                show: true,
                label: 'Total BOQ',
                formatter: function (w: { globals: { seriesTotals: number[] } }) {
                  const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
                  return `${total}`;
                }
              }
            }
          }
        }
      },
      colors: ['#FBBF24', '#3B82F6', '#22C55E'],
      legend: {
        position: 'bottom',
        horizontalAlign: 'center',
        fontSize: '14px',
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 200
            },
            legend: {
              position: "bottom"
            }
          }
        }
      ]
    };

  }

  chartSeries: ApexNonAxisChartSeries = []; // Percentages for each category

  chartLabels: string[] = []; // Define labels for each segment

  mirchartSeries: ApexNonAxisChartSeries = []; // Percentages for each category

  mirchartLabels: string[] = [];

  siteengineerchartSeries: ApexNonAxisChartSeries = [0];

  siteengineerchartLabels: string[] = [''];

  firchartSeries: ApexNonAxisChartSeries = []; // Percentages for each category

  firchartLabels: string[] = [];

  barChartOptions: any;
  barchartsiteEngineerName: any;
  barchartsiteEngineerData: any;


  mirbarchartSeries = [{
    name: 'MIR Quantified',
    data: [20, 10]
  }] // Percentages for each category
  firbarchartSeries = [{
    name: 'FIR Quantified',
    data: [50, 10]
  }]

  mirbarchartLabels = ['Eligible For QS', 'MIR Quantified']
  firbarchartLabels = ['Eligible For QS', 'FIR Quantified']
  chartOptionsBar: ApexChart = {
    type: 'bar', // This is required for bar chart

  };
  role: any;


  boqchartSeries: ApexNonAxisChartSeries = []; // Percentages for each category

  boqchartLabels: string[] = [];

  dprpostedCount = 0;
  projectCount = 0;
  projects: any[] = [];

  chartOptions: ApexChart = {
    type: 'donut', // Donut chart
    height: 300,
  };

  title: ApexTitleSubtitle = {
    align: 'left',
  };

  dataLabels: ApexDataLabels = {
    enabled: true
  };

  legend: ApexLegend = {
    position: 'bottom',
    horizontalAlign: 'center',
    fontSize: '12px',
    markers: {
      // radius: 8
    },
    labels: {
      useSeriesColors: true
    }
  };

  plotOptions: ApexPlotOptions = {
    pie: {
      donut: {
        size: '65%',
        labels: {
          show: true,
          total: {
            show: true,
            label: 'Total',
            formatter: (w) => w.globals.seriesTotals.reduce((a: any, b: any) => a + b, 0)
          }
        }
      }
    }
  };
  colors: string[] = ['#00E396', '#FF4560', '#00B8D4', '#72BAA9', '#7E5CAD']; // Custom colors
  colorsRef: string[] = ['#00E396', '#FF4560', '#00B8D4', '#72BAA9', '#7E5CAD']

  fill: ApexFill = {
    type: 'gradient'
  };


  stackedColumnSeries: any = [
    {
      name: 'DPR Count',
      data: [10, 20, 30]  // Data for each category
    },
    {
      name: 'MIR Count',
      data: [15, 25, 35]  // Data for each category
    },
    {
      name: 'FIR Count',
      data: [20, 30, 40]  // Data for each category
    }
  ];

  stackedColumnChartOptions: ChartOptions = {
    chart: {
      type: 'bar',
      height: 350,
      toolbar: {
        show: false
      },
    },
    title: {
      text: 'Overall Overview',
      align: 'left'
    },
    series: this.stackedColumnSeries, // Add series here
    dataLabels: {
      enabled: true
    },
    xaxis: {
      categories: ['Completed', 'Pending', 'Overview']  // Categories for the X axis
    },
    yaxis: {
      title: {
        text: 'Count'
      }
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '50%',
        borderRadius: 5 // Optional: add a border radius for rounded corners
      }
    },
    legend: {
      position: 'top'
    },
    stroke: {
      width: 2
    },
    fill: {
      type: 'gradient'
    }
  };
  personNumber: any;



  ngOnInit() {
    this.spinner.showSpinner();
    this.role = sessionStorage.getItem('roleName');
    this.projectId = sessionStorage.getItem('projectId');
    this.projectNumber = sessionStorage.getItem('projectNumber');
    this.personNumber = sessionStorage.getItem('personNumberTdc');

    this.getAllPjt();
    //console.log('roleswefwe', this.role)
    this.getAllDprList(1);
    this.getEmp();
    this.getCount();
    this.getAllmir();
    this.getAllFir();
    this.firDashboard();
    this.mirDashboard();
    this.dprDashboard();
    this.siteEngineer();
    this.getAllActivites();
    this.getAllProjects();
    this.getUnassigned();
    this.getUnassignedManpower();
    this.boqDashoard();
    this.manpower();
    this.getAllActivites2();
    this.initCharts();
    this.getDashboardCount();
    this.getMirCount();
    // this.animateCounter('dprCount', this.dprCount);
    // this.animateCounter('mirCount', this.mirCount);
    // this.animateCounter('firCount', this.firCount);


    this.animateCounter('employeeCount', this.employeeCount);
    this.spinner.hideSpinner();
  }

  //fetch all project details
  getAllPjt() {
    if (!this.isPDLogin) {
      this.role = sessionStorage.getItem('roleName');
      this.projectId = sessionStorage.getItem('projectId');
      this.projectNumber = sessionStorage.getItem('projectNumber');
      this.personNumber = sessionStorage.getItem('personNumberTdc');
      this.loadPdData()
      this.loadOtherData();
      return;
    }
    this.commonService.getAllProject({}, Apiendpoint.getAllProjects);
    this.commonService.allProject$.subscribe((pjtData: any[]) => {
      this.projectList = pjtData;
    });
    console.log(this.projectList)
  }

  //switch project information
  switchPjt() {
    console.log(this.selectedPjtId)
    this.projectNumber = this.selectedPjtId?.toString();
    this.loadPdData()
  }

  loadPdData() {
    this.siteEngineer();
    this.boqDashoard();
    this.getAllActivites2()
  }

  loadOtherData() {
    this.getAllDprList(1);
    this.getEmp();
    this.getCount();
    this.getAllmir();
    this.getAllFir();
    this.firDashboard();
    this.mirDashboard();
    this.dprDashboard();
    this.getAllActivites();
    this.getAllProjects();
    this.getUnassigned();
    this.getUnassignedManpower();
    this.manpower();
    this.initCharts();
    // this.animateCounter('dprCount', this.dprCount);
    // this.animateCounter('mirCount', this.mirCount);
    // this.animateCounter('firCount', this.firCount);
    this.animateCounter('employeeCount', this.employeeCount);
  }

  getAllDprList(statusCode: number) {

    this.dprService.getAllDprActivityList(statusCode, Apiendpoint.getAssignedActivityList).subscribe(response => {
      this.dprCount = response?.body?.count || 0;
      this.animateCounter('dprCount', this.dprCount);

    })
  }
  getUnassigned() {
    const proNumber = sessionStorage.getItem('projectNumber');
    const cmId = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    this.dprService.getActSA(role == 'Construction Manager' ? cmId : '', 2, proNumber, Apiendpoint.GetBOQActivityList).subscribe((res) => {

      this.unassignedActivity = res.body.count;
    });
  }

  getAllActivites2() {
    if (!this.projectNumber) return
    const Id = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { projectId: this.projectNumber, cmId: role == 'Construction Manager' ? Id : '', statuscode: 1 };
    this.commonService.getAllSiteEngineersdpr(param, Apiendpoint.dprPosted).subscribe(
      (res: { body: { details: any[]; }; }) => {
        this.tableData = res.body?.details ?? [];
      },
      (error: any) => {
        //console.error('Error fetching site engineer details:', error);
      }
    );
  }
  downloadPdf() {
  const element = document.getElementById('dashboard');

  html2canvas(element!, { scale: 2 }).then(canvas => {
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('l', 'mm', 'a4');

    const imgWidth = 297;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    pdf.save('dashboard.pdf');
  });
}

  getAllProjects() {
    this.commonService.getAllmaterial({}, Apiendpoint.getAllProjects).subscribe((res) => {
      //console.log('projects', res.body.details)
      this.projects = res.body.details;
      this.projectCount = res.body.count;
      this.employeeCountAll = res.body.totalprojectemployeescount;
      // if(this.userRole == 'Super Admin'){
      //   this.selectedProject = this.projects[0].id;
      // }
      //console.log('projects', this.projects)
    })
  }
  getAllActivites() {
    const Id = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');
    const param = { projectId: this.projectNumber, cmId: role == 'Construction Manager' ? Id : '' };
    this.commonService.getAllSiteEngineersforcm(param, Apiendpoint.dprPosted).subscribe(
      (res) => {
        // this.dprpostedCount = res.body.count;

        // Check if details array is available and has data
        if (res.body && res.body.details && res.body.details.length > 0) {
          // this.tableData = res.body.details;
          // this.totalAllActivities = res.body.details;
          // this.filterActivities(); // Apply the filter after fetching activities
        } else {
          //console.error('No details found in the response');
          // this.totalAllActivities = []; // Set empty array if no activities are found
          // this.filterActivities();
        }
      },
      (error: any) => {
        //console.error('Error fetching site engineer details:', error);
      }
    );
  }

  getAllmir() {

    // const params = {
    //   status: 'e',  // Use the activeStatusCode directly
    //   mirNoSearchText: ''
    // };
    // this.mirService.getAllMir(params,Apiendpoint.getAllMIR).subscribe((res)=>{
    //   this.mirCount = res.body.count;
    //   this.animateCounter('mirCount', this.mirCount);
    // })
    const param = { projectId: this.projectNumber };
    this.commonService.getAllSiteEngineers(param, Apiendpoint.GetMaterialSubmissionByProject).subscribe((res) => {
      // this.mirCount = res.body.count;
      console.log(this.mirCount, res)

      this.animateCounter('mirCount', this.mirCount);
    })
  }

  getAllFir() {
    this.spinner.showSpinner();
    const role = sessionStorage.getItem('roleName');
    const id = sessionStorage.getItem('personNumberTdc');
    const params = {
      status: 'e',
      firNoSearchText: '',
      constructionManagerId: role == 'Construction Manager' ? id : '',
    };
    this.firService.getAllFir(params, Apiendpoint.getAllFIR).subscribe((res) => {
      console.log(this.firCount, "Arun check fir count")
      this.firCount = res.body.count;
      this.firInprogress = res.body.firInprogress;
      this.firCompleted = res.body.firCompleted;
      this.firInprogressAll = res.body.overAllFirInprogress;
      this.firCompletedAll = res.body.overAllfirCompleted;
      this.animateCounter('firCount', this.firCount);
    })
    this.spinner.hideSpinner();

  }
  getMirCount() {
    const cm = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleId');
    const param = { status: status, projectNo: this.projectNumber, cmId: role == '3' ? cm : '', statuscode: role == '3' ? 1 : 2 };
    this.commonService.getAllmirrecipetStatus(param, Apiendpoint.MaterialReceipt).subscribe(
      (res: any) => {
        if (res?.body?.details) {
          this.mirCount = res.body.totalMir;
          this.mirTotalCount = res.body.count;
          this.mirCompleted = res.body.mirCompleted;
          this.mirInprogress = res.body.mir_Inprogress;
          this.mirCompletedAll = res.body.allProject_MIRCompleted;
          this.mirInprogressAll = res.body.allProject_MIRINProgress;
         
        }
      },
    );
  }

  initCharts() {
    //debugger;

    //console.log('thisa.', this.barchartsiteEngineerName)
    //console.log('thisa.', this.barchartsiteEngineerData)



    this.barChartOptions = {
      series: [
        {
          name: 'Boq Status',
          data: this.barchartsiteEngineerData ? this.barchartsiteEngineerData : [],
        },
      ],
      chart: {
        type: 'bar',
        height: 290,
        stacked: false,
      },
      plotOptions: {
        bar: {
          horizontal: true,
          columnWidth: '100%',
          endingShape: 'rounded',
        },
      },
      xaxis: {
        categories: this.barchartsiteEngineerName ? this.barchartsiteEngineerName : ['Pending', 'In Progress', 'Completed'],  // Categories for the x-axis (site engineers)
      },
      yaxis: {
        title: {
          text: 'BOQ',  // Y-axis label
        },
      },
      title: {
        text: 'BOQ Overview',  // Chart title
        align: 'center',  // Align the title at the center
      },
      colors: ['#ff33b5', '#4f23ff', '#4cc45d'],  // Color for the bars (assigned manpower and man hours)
      legend: {
        position: 'top',  // Position of the legend
        horizontalAlign: 'center',  // Horizontal alignment of the legend
      },
    };
  }
  getEmp() {

    // let param = {}; // Default empty object
    // const user =sessionStorage.getItem('personNumberTdc');
    // const statusCode = 1;
    // //console.log('user',user);
    // if (this.projectId) {
    //   param = { ProjectId: this.projectId ,statusCode:statusCode}; // Assign param only if projectId is not empty
    // }

    //   this.assetService.getEmpCount(param, Apiendpoint.GetEmployeesBasedonProject).subscribe(res => {
    //     this.totalActivities = res.body?.details || []
    //     this.assetDetails = [...this.totalActivities];
    //     //console.log('total',this.totalActivities);
    //     this.count = res.body.count;
    //     this.updateDisplayedAssets(); // Update displayed data for pagination
    //   });

    this.spinner.showSpinner();
    if (this.projectNumber && this.projectNumber > 0) {

      let param = {}; // Default empty object
      const statusCode = 1;
      // if (this.projectNumber) {
      param = { ProjectId: this.projectNumber ? this.projectNumber : 0 }; // Assign param only if projectId is not empty
      // }

      this.assetService.getEmpCount(param, Apiendpoint.GetEmployeesBasedonProject).subscribe(res => {

        this.employeeCount = res.body.projectEmployeesCount;
        //console.log('emppp',this.employeeCount)
      });
    } else {
      this.assetService.getAllmaterial({}, Apiendpoint.GetEmployeesBasedonProject).subscribe((res) => {
        //console.log('empde', res);
        this.employeeCount = res.body.projectEmployeesCount;

      })
    }


    this.spinner.hideSpinner();

  }
  firDashboard() {

    const params = {
      userId: Number(sessionStorage.getItem('loggedInUser')) // Convert to number
    };

    this.firService.getDashboard(params.userId, Apiendpoint.getFirDashboard).subscribe((res) => {
      //console.log('params', res);
      if (res && res.body && res.body.kpiList) {
        const isCountPresent = res.body.kpiList.some((item: { count: number; }) => item.count > 0);
        // Map the status to chartLabels and count to chartSeries
        this.firchartLabels = res.body.kpiList.map((kpi: any) => kpi.status);
        if (isCountPresent) {
          this.firchartSeries = res.body.kpiList.map((kpi: any) => kpi.count);

        } else {
          this.firchartSeries = [3, 3, 3, 1]
        }


        // Example: Logging the updated chart data
        //console.log('Chart Labels:', this.chartLabels);
        //console.log('Chart Series:', this.chartSeries);
      } else {
        //console.error('Invalid response structure:', res);
      }
    });
  }
  boqDashoard() {
    //debugger;
    if (!this.projectNumber) return
    const boq = sessionStorage.getItem('projectNumber');
    const param = { projectId: this.projectNumber }
    this.commonService.getAllSiteEngineers(param, Apiendpoint.GetAll_QS_BOQ_List).subscribe((res) => {
      const pending = res.body.yetToStartCount;
      const completed = res.body.workCompletedCount;
      const inprogress = res.body.inProgressCount;

      this.barchartsiteEngineerName = ['Pending', 'Inprogress', 'Completed'];
      this.barchartsiteEngineerData = [pending, inprogress, completed];
      this.boqChartOption = {
        ...this.boqChartOption,
        series: [pending, inprogress, completed]
      }
      console.log(res.body, 'boq')

      this.boqchartLabels = ['Pending', 'Inprogress', 'Completed'];
      this.boqchartSeries = [pending, inprogress, completed];

      //console.log('thisss charts ', this.barchartsiteEngineerData, this.barchartsiteEngineerName);

      this.initCharts(); // ✅ Now it's in the right place!
    });
  }

  siteEngineer() {
    if (!this.projectNumber) return
    const params = {
      userId: Number(sessionStorage.getItem('loggedInUser')) // Convert to number
    };
    const role = sessionStorage.getItem('roleName');
    const id = sessionStorage.getItem('personNumberTdc');

    const param = { projectId: this.projectNumber, cmId: role == 'Construction Manager' ? id : '' };
    console.log(param)
    this.commonService.getAllSiteEngineersforcm(param, Apiendpoint.getAllSiteEngineers).subscribe(
      (res: any) => {
        const siteEngData = res.body?.details ?? [];
        this.siteengineerchartLabels = siteEngData.length ? siteEngData.map((val: any) => val.name) : [''];
        this.siteengineerchartSeries = siteEngData.length ? siteEngData.map((val: any) => val.activityCount) : [0];
        this.colors = siteEngData.length ? this.colorsRef : ['#FFF'];
      },
      (error: any) => {
        //console.error('Error fetching site engineer details:', error);
      }
    );
  }
  mirDashboard() {
    const params = {
      userId: Number(sessionStorage.getItem('loggedInUser')),
      cmId: this.role == 'Construction Manager' ? sessionStorage.getItem('personNumberTdc') : '',// Convert to number
    };

    this.firService.getMIRDashboard(params.userId, params.cmId, Apiendpoint.getMirDashboard).subscribe((res) => {
      //console.log('mirparams', res);
      if (res && res.body && res.body.details) {
        const details = res.body.details;

        // Bind `kpiList` data
        if (details.kpiList) {
          const isCountPresent = details.kpiList.some((item: { count: number; }) => item.count > 0);
          this.mirchartLabels = details.kpiSub.map((kpi: any) => kpi.status);
          if (isCountPresent) {
            this.mirchartSeries = details.kpiSub.map((kpi: any) => kpi.count);

          } else {
            this.mirchartSeries = [3, 3, 3, 1]
          }
        }

        // Bind `kpiSub` data (if required for a second chart or another visualization)
        // if (details.kpiSub) {
        //   this.subChartLabels = details.kpiSub.map((kpi: any) => kpi.status);
        //   this.subChartSeries = details.kpiSub.map((kpi: any) => kpi.count);
        // }

        // Log the results for debugging
        //console.log('Chart Labels:', this.chartLabels);
        //console.log('Chart Series:', this.chartSeries);
        // //console.log('Sub-Chart Labels:', this.subChartLabels);
        // //console.log('Sub-Chart Series:', this.subChartSeries);
      } else {
        this.mirchartLabels = ['A', 'B', 'C', 'D']
        this.mirchartSeries = [3, 3, 3, 1]
        //console.error('Invalid response structure:', res);
      }
    });
  }
  dprDashboard() {
    const params = {
      userId: Number(sessionStorage.getItem('loggedInUser')),
      cmId: this.role == 'Construction Manager' ? sessionStorage.getItem('personNumberTdc') : '', // Convert to number
    };

    this.firService.getMIRDashboard(params.userId, params.cmId, Apiendpoint.getDprDashboard).subscribe((res) => {
      console.log('dprparams', res);
      if (res && res.body && res.body.details && res.body.details.kpiList) {
        // Extracting status and count from the kpiList
        const kpiList = res.body.details.kpiList;
        this.directEmp = res.body.details.directEmployee;
        this.indirectEmp = res.body.details.inDirectEmployee;
        const isCountPresent = res.body.details.kpiList.some((item: { count: any; }) => item.count > 0);
        this.chartLabels = kpiList.map((kpi: any) => kpi.status);
        if (isCountPresent) {
          this.chartSeries = kpiList.map((kpi: any) => kpi.count);
        } else {
          this.chartSeries = [4, 4, 1, 1]
        }

        // Logging for debugging
        //console.log('Chart Labels:', this.chartLabels);
        //console.log('Chart Series:', this.chartSeries);
      } else {
        //console.error('Invalid response structure:', res);
      }
    });
  }
  manpower() {
    const statusCode = '3';
    const projectNum = sessionStorage.getItem('projectNumber');

    this.dprService.getAllunassignedEmp(statusCode, projectNum, Apiendpoint.ProjectGetWorkforceAssignedEmployees).subscribe(res => {
      this.manpowerCount = res.result.body.count;

    });
  }
  getCount() {
    //console.log('projectttttt', this.projectNumber)
    const cm = sessionStorage.getItem('personNumberTdc');
    const user = sessionStorage.getItem('roleName');
    const param = { projectId: this.projectNumber, cmId: user == 'Construction Manager' ? cm : '' };
    this.commonService.getAllSiteEngineersforcm(param, Apiendpoint.GetAssignedActivityStatusCount).subscribe((res) => {
      this.activityPosted = res.body.activityPostedCount;
      this.dprpostedCount = res.body.dprCount;
    })
  }
  goToEmpList(val: any) {
    const id = val == 1 ? 1 : 2;
    // this.router.navigate(['/emplist'], { state: { empId: id } });
  }
  animateCounter(property: keyof this, target: number) {
    let current = 0;
    const increment = target / 100;

    const interval = setInterval(() => {
      current += increment;
      if (current >= target) {
        (this[property] as number) = target;
        clearInterval(interval);
      } else {
        (this[property] as number) = Math.ceil(current);
      }
    }, 8);
  }


  getUnassignedManpower() {
    const statusCode = '2';
    const projectNum = sessionStorage.getItem('projectNumber');
    const cmId = sessionStorage.getItem('personNumberTdc');
    const role = sessionStorage.getItem('roleName');

    const roleAssigned$ = this.dprService.getAllunassignedEmp(
      statusCode,
      projectNum,
      Apiendpoint.ProjectGetRoleAssignedEmployees
    );

    const workforceAssigned$ = this.dprService.getAllunassignedEmpwithcm(
      role == 'Construction Manager' ? cmId : '',
      statusCode,
      projectNum,
      Apiendpoint.ProjectGetWorkforceAssignedEmployees
    );

    forkJoin([roleAssigned$, workforceAssigned$]).subscribe(([roleRes, workforceRes]) => {
      const count1 = roleRes?.result?.body?.count || 0;
      const count2 = workforceRes?.result?.body?.count || 0;
      this.unassignedrole = count1;
      this.unassignedworkforce = count2;
      this.unassignedmanpower = count1 + count2;
    });
  }

  isBeforeYesterday(date: string | Date): boolean {
    // //debugger;
    const inputDate = new Date(date);
    const today = new Date();

    const yesterday = new Date(today);

    yesterday.setDate(today.getDate() - 1);

    // Normalize time
    inputDate.setHours(0, 0, 0, 0);
    yesterday.setHours(0, 0, 0, 0);

    return inputDate < yesterday;
  }

  //check wheather logged user is pd or not
  get isPDLogin() {
    return sessionStorage.getItem('roleName')?.toString() === 'Project Director'
  }


  navigateActProgress() {
    if (this.isPDLogin) return;
    this.router.navigateByUrl('/activityProgress')
  }

  naviagateBoq() {
    if (this.isPDLogin) return;
    this.router.navigateByUrl('/boq')
  }

  naviageTaskmangement() {
    if (this.isPDLogin) return;
    this.router.navigateByUrl('/taskmanagement');
  }

  naviagateEmpMapping() {
    debugger;
    if (this.isPDLogin) return;
    this.router.navigateByUrl('/emp/mapping');
  }

  navigateByBoqType(index: any) {
    let queryParams: any = {};
    if (index == -1) {
      queryParams = { status: 'all' }
    }
    else {
      switch (index) {
        case 0:
          queryParams = { status: 'yet-to-start' };
          break;
        case 1:
          queryParams = { status: 'in-progress' };
          break;
        case 2:
          queryParams = { status: 'completed' };
          break;
        default:
          queryParams = {};
      }
    }
    this.router.navigate(['/boq'], { queryParams });
  }

  //get all dashboard count for pd
  getDashboardCount() {
    const projectNumber : any = sessionStorage.getItem('projectNumber') ? sessionStorage.getItem('projectNumber') : '';
    this.commonService.getAllPDCount(Apiendpoint.pdDashboardCount, projectNumber).subscribe((res: any) => {
      this.dashboardCount = res.body;
      console.log(this.dashboardCount, 'ddddd')
    })
  }


  get totalMIRCount(): number {
  const notStarted = this.dashboardCount?.material_NotStart || 0;
  const inProgress = this.mirInprogress || 0;
  const completed = this.mirCompleted || 0;

  return notStarted + inProgress + completed;
}

  


}
