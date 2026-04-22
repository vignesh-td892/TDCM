import { Component, EventEmitter, OnInit, Output } from '@angular/core';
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
  ApexOptions,
  NgApexchartsModule
} from 'ng-apexcharts';
import { Apiendpoint } from '../api/apiendpoint';
import { CommonService } from '../services/common.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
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
export type ApexDonutChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  title: ApexTitleSubtitle;
  tooltip: ApexTooltip;
  legend: ApexLegend;
  plotOptions: ApexPlotOptions;
  dataLabels: ApexDataLabels;
  fill: ApexFill;
  colors?: any;
};

@Component({
  selector: 'app-pd-ipc',
  standalone: true,
  imports: [NgApexchartsModule, FormsModule, CommonModule],
  templateUrl: './pd-ipc.component.html',
  styleUrl: './pd-ipc.component.scss'
})
export class PdIpcComponent implements OnInit {

  /* ================= OUTPUT ================= */
  @Output() projectChange = new EventEmitter<{
    clicked: boolean;
    projectNo: number | string;
    invoiceType: string
  }>();

  /* ================= PROJECT ================= */
  projects: any[] = [];
  selectedProject: any;
  projectNumber!: number;

  /* ================= CHART TYPE ================= */
  selectedChartType: 'bar' | 'donut' = 'bar';

  /* ================= LABELS ================= */
  mirbarchartLabels: string[] = [
    'Contract Value',
    'IPA Value',
    'Certified Value',

  ];

  mirbarchartLabels2: string[] = [
    'Net Payable',
    'Payment Received',
    'Outstanding'
  ]

  /* ================= SERIES ================= */
  mirbarchartSeries: any = [{
    data: [0, 0, 0]
  }];

  mirbarchartSeries2: any = [{
    data: [0, 0, 0]
  }]

  /* ================= CHART OPTIONS ================= */
  chartOptions: ApexChart = {
    type: 'bar',
    toolbar: {
      show: false
    },
  };

  chartOptions2: ApexChart = {
    type: 'bar',
    toolbar: {
      show: false
    },
  };

  /* ================= DATA LABELS ================= */
  dataLabels: ApexDataLabels = {
    enabled: true,
    offsetY: -20,
    style: {
      fontSize: '12px',
      colors: ['#000']
    },
    formatter: (val: number, opts: any) => {
      // 🍩 Donut → percentage
      if (opts?.w?.config?.chart?.type === 'donut') {
        return `${val.toFixed(2)}%`;
      }
      // 🔵 Bar → actual value
      return `${val}M`;
    }
  };

  /* ================= LEGEND ================= */
  legend: ApexLegend = {
    position: 'bottom',
    horizontalAlign: 'center',
    labels: {
      useSeriesColors: true
    }
  };

  colors: string[] = ['#1E90FF', '#00C853', '#FF5252'];

  plotOptions: ApexPlotOptions = {
    bar: {
      columnWidth: '50%',
      distributed: true,
      dataLabels: {
        position: 'top'
      }
    }
  };

  yaxis: ApexYAxis = {
    logarithmic: true, // ✅ Enable logarithmic scale
    title: {
      text: 'Amount (Millions)'
    },
    labels: {
      formatter: (val: number) => `${val}M`
    }
  };

  invoiceType: string = '';

  barXAxis: ApexXAxis = {
    labels: {
      show: true,
      style: {
        fontSize: '11px'
      },
      formatter: (val: string) =>
        val.length > 12 ? val.substring(0, 12) + '...' : val
    },
    axisBorder: { show: false },
    axisTicks: { show: false }
  };

  emptyXAxis: ApexXAxis = {
    labels: { show: false },
    axisBorder: { show: false },
    axisTicks: { show: false }
  };

  logYAxis: ApexYAxis = {
    // logarithmic: true,          // ✅ enable log scale
    title: {
      text: 'Amount (Millions)'
    },
    labels: {
      formatter: (val: number) => `${val}M`
    }
  };

  normalYAxis: ApexYAxis = {
    labels: {
      formatter: (val: number) => `${val}M`
    }
  };





  constructor(private commonService: CommonService, private router: Router, private actRoute: ActivatedRoute) {
    this.actRoute.parent?.queryParams.subscribe((params: any) => {
      this.selectedProject = params['projectno'] || sessionStorage.getItem('projectNumber');
      console.log(this.selectedProject);
      this.onProjectChange(this.selectedProject)
    })
  }

  ngOnInit(): void {
    this.getAllProjects();
    // this.initChart()
    this.updateChartOptions();
  }

  /* ================= GET PROJECTS ================= */
  getAllProjects(): void {
    const param = { projectNo: this.projectNumber || '' };

    this.commonService
      .getAllSiteEngineers2(param, Apiendpoint.getAllProjects)
      .subscribe((res) => {
        this.projects = res.body?.details || [];
      });
  }

  /* ================= PROJECT CHANGE ================= */
  onProjectChange(val: any): void {
    this.projectNumber = val;

    this.projectChange.emit({
      clicked: false,
      projectNo: val,
      invoiceType: this.invoiceType
    });

    this.loadChart();
  }

  /* ================= CHART TYPE CHANGE ================= */
  onChartTypeChange(): void {
    this.updateChartOptions();
    this.loadChart();
  }

  /* ================= UPDATE CHART OPTIONS ================= */
  updateChartOptions(): void {
    if (this.selectedChartType === 'bar') {

      this.chartOptions = {
        type: 'bar',
        toolbar: {
          show: false
        },
        events: {
          dataPointSelection: (event, chartContext, config) => {
            const index = config.dataPointIndex; // index of clicked segment
            const label = this.mirbarchartLabels[index];

            if (label === 'IPA Value') {
              this.invoiceType = 'IPA'
            } else {
              this.invoiceType = 'IPC'
            }

            this.projectChange.emit({
              clicked: true,
              projectNo: this.projectNumber,
              invoiceType: this.invoiceType
            });
          }
        }
      };

       this.chartOptions2 = {
        type: 'bar',
        toolbar: {
          show: false
        },
        events: {
          dataPointSelection: (event, chartContext, config) => {
            const index = config.dataPointIndex; // index of clicked segment
            const label = this.mirbarchartLabels[index];

            // if (label === 'IPA Value') {
            //   this.invoiceType = 'IPA'
            // } else {
              this.invoiceType = 'IPC'
            // }

            this.projectChange.emit({
              clicked: true,
              projectNo: this.projectNumber,
              invoiceType: this.invoiceType
            });
          }
        }
      };
      this.dataLabels.enabled = true;
      this.plotOptions = {
        bar: {
          columnWidth: '50%',
          distributed: true,
          dataLabels: {
            position: 'top'
          }
        }
      };

    } else {
      // 🍩 Donut chart
      this.chartOptions = {
        type: 'donut',
        height: 300,
        events: {
          dataPointSelection: (event, chartContext, config) => {
            const index = config.dataPointIndex;
            const label = this.mirbarchartLabels[index];

            if (label === 'IPA Value') {
              this.invoiceType = 'IPA'

            } else {
              this.invoiceType = 'IPC'
            }

            this.projectChange.emit({
              clicked: true,
              projectNo: this.projectNumber,
              invoiceType: this.invoiceType
            });
          }
        }
      };

         this.chartOptions2 = {
        type: 'donut',
        height: 300,
        events: {
          dataPointSelection: (event, chartContext, config) => {
            const index = config.dataPointIndex;
            const label = this.mirbarchartLabels[index];

            // if (label === 'IPA Value') {
            //   this.invoiceType = 'IPA'

            // } else {
              this.invoiceType = 'IPC'
            // }

            this.projectChange.emit({
              clicked: true,
              projectNo: this.projectNumber,
              invoiceType: this.invoiceType
            });
          }
        }
      };


      this.dataLabels.enabled = true;
      this.plotOptions = {
        pie: {
          donut: {
            size: '75%',
            labels: { show: false }
          }
        }
      };
    }
  }

  /* ================= LOAD CHART DATA ================= */
  // loadChart(): void {
  //   if (!this.projectNumber) return;

  //   const param = {
  //     invoiceType: 'IPC',
  //     projectNo: this.projectNumber
  //   };

  //   this.commonService
  //     .getFirInvoiceGeneration(Apiendpoint.getInvoiceGeneration, param)
  //     .subscribe((res) => {
  //       const contractValue = parseFloat(res.body?.boqContractValue) || 0;
  //       const ipaValue = parseFloat(res.body?.balanceAmountIpa) || 0;
  //       const certified = Number(res.body?.workDoneTillDate_Current) || 0;
  //       const received = Number(res.body?.amountReceived) || 0;
  //       const outstanding = certified - received;

  //       const values: number[] = [
  //         contractValue,
  //         ipaValue,
  //         certified,
  //         received,
  //         outstanding
  //       ];

  //       if (this.selectedChartType === 'bar') {
  //         this.mirbarchartSeries = [{
  //           name: 'Values (Millons)',
  //           data: values
  //         }];
  //       } else {
  //         this.mirbarchartSeries = values;
  //       }
  //     });
  // }

  loadChart() {
    this.commonService.getQsIpcValue(Apiendpoint.pdIpcQsChart, this.projectNumber).subscribe((res: any) => {
      const contractValue = parseFloat(res.body?.boqContractValue) || 0;
      const ipaValue = parseFloat(res.body?.workDoneTillDate_CurrentIpa) || 0;
      const certified = parseFloat(res.body?.workDoneTillDate_CurrentIpc) || 0;
      const received = parseFloat(res.body?.amountReceivedIpc) || 0;
      const netPaylable = parseFloat(res.body?.totalNetpayableIpc) || 0;
      const outstanding = parseFloat(res.body?.balanceAmountIpc) || 0;
      console.log(res)
      const values: number[] = [
        contractValue,
        ipaValue,
        certified
      ];

      const values2: number[] = [
        netPaylable,
        received,
        outstanding
      ]

      if (this.selectedChartType === 'bar') {
        this.mirbarchartSeries = [{
          name: 'Values (Millons)',
          data: values
        }];

        this.mirbarchartSeries2 = [{
          name: 'Values (Millons)',
          data: values2
        }];
      } else {
        this.mirbarchartSeries = values;
      }
    })
  }

  goBack() {
    this.router.navigateByUrl('/pd-qs')
  }
}
