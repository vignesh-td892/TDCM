import { Component,OnInit,ViewEncapsulation  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FullCalendarModule } from '@fullcalendar/angular';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction'
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import tippy from 'tippy.js';
import { SpinnerService } from '../spinner.service';

@Component({
  selector: 'app-calender',
  standalone: true,
  imports: [CommonModule,FullCalendarModule],
  templateUrl: './calender.component.html',
  styleUrl: './calender.component.scss',
  encapsulation: ViewEncapsulation.Emulated,
})
export class CalenderComponent {
  calendarPlugins = [dayGridPlugin, timeGridPlugin, interactionPlugin];
   calendarEvents: any[] = [];
  calendarOptions: any;
  information: any;
  loading = true;
  showCalendarView: boolean = true;
notSubmittedList: any[] = [];
  showcalender = false;
  constructor(private commonService:CommonService,private spinner:SpinnerService){}
  ngOnInit() {
    this.calederforcm();
    this.initializeCalendar(); // Setup with default options
    this.addWeekendHolidays(); // Add Friday/Saturday holidays
  }
  initializeCalendar() {
    this.calendarOptions = {
      plugins: this.calendarPlugins,
      initialView: 'dayGridMonth',
      headerToolbar: {
        left: 'prev,next today',
        center: 'title',
        right: 'dayGridMonth,timeGridWeek,timeGridDay'
      },
      slotMinTime: '09:00:00',
      slotMaxTime: '17:00:00',
      slotDuration: '00:30:00',
      editable: true,
      droppable: true,
      selectable: true,
      events: this.calendarEvents, // Initially empty
      // eventMouseEnter: (info: any) => {},
       eventMouseEnter: this.handleEventMouseEnter.bind(this),
      // eventClick: (info: any) => {},
      // dateClick: this.handleDateClick.bind(this)
       eventClick: this.handleEventClick.bind(this),
      dateClick: this.handleDateClick.bind(this)
    };
  }
  calederforcm() {
    const cm = sessionStorage.getItem('personNumberTdc');
    const param = { constructionManagerId: cm };
    this.commonService.getcalender(param, Apiendpoint.DPRCalenderforConstructionManage).subscribe(res => {
    this.information =this.information = res.body.result.filter((item: any) => item.statusText !== 'Pending');
    this.processCalendarData(this.information);
  }, err => {
    //console.error('Calendar fetch failed', err);
    this.loading = false;
  });
  }
  processCalendarData(apiData: any[]) {
    const newEvents = apiData.map(item => {
      const [yy, mm, dd] = item.date.split('-');
      const fullDate = `20${yy}-${mm}-${dd}`;

      let backgroundColor = '';
      if (item.statusText === 'Not Submitted') {
        backgroundColor = 'red';
      } else if (item.statusText === 'Weekend') {
        backgroundColor = '#D3D3D3';
      } else if (item.statusText === 'Present') {
        backgroundColor = 'green';
      } else if (item.statusText === 'Holiday') {
        backgroundColor = 'blue';
      }

      return {
        title: item.statusText,
        date: fullDate,
        backgroundColor:backgroundColor,
        borderColor: backgroundColor,
        extendedProps: {
          siteEngineerName: item.siteEngineer || 'Unknown',
          details: item // any other details you may need
        }
      };
    });

    this.calendarEvents = [...this.calendarEvents, ...newEvents];
    this.calendarOptions.events = [...this.calendarEvents]; // 🔁 Update calendar
    this.loading = false;
  }
  addWeekendHolidays() {
    const year = 2024;
    const holidays = [];

    for (let month = 0; month < 12; month++) {
      const daysInMonth = new Date(year, month + 1, 0).getDate();

      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dayOfWeek = date.getDay();

        if (dayOfWeek === 5 || dayOfWeek === 6) {
          holidays.push({
            title: 'Weekend Holiday',
            date: date.toISOString().split('T')[0],
            backgroundColor: '#D3D3D3',
            borderColor: '#D3D3D3'
          });
        }
      }
    }

    this.calendarEvents = [...this.calendarEvents, ...holidays];
  }
  handleEventMouseEnter(info: any) {
    //console.log('ifo',info);
    const tooltipContent = `
      <strong>Status:</strong> ${info.event.title}<br>
      <strong>Date:</strong> ${info.event.startStr}<br>
      <strong>Submitted By:</strong> ${info.event.extendedProps?.siteEngineerName || 'N/A'}
    `;

    tippy(info.el, {
      content: tooltipContent,
      allowHTML: true,
      placement: 'top',
      theme: 'light-border'
    });
  }

  // calendarOptions = {
  //   plugins:this.calendarPlugins,
  //   initialView: 'dayGridMonth',
  //   headerToolbar: {
  //     left: 'prev,next today',
  //     center: 'title',
  //     right: 'dayGridMonth,timeGridWeek,timeGridDay'
  //   },
  //    slotMinTime: '09:00:00',
  // slotMaxTime: '17:00:00',
  // slotDuration: '00:30:00',
  
  // eventMouseEnter: (info:any) => { /* show tooltip */ },
  // eventClick: (info:any) => { /* open modal with details */ },
  //   editable: true,
  //   droppable: true, 
  //   selectable: true,
  //   events:this.calendarEvents,
  //   dateClick: this.handleDateClick.bind(this)
  // };
  // /calendarOptions = {
  //   plugins: this.calendarPlugins,
  //   initialView: 'dayGridMonth',
  //   headerToolbar: {
  //     left: 'prev,next today',
  //     center: 'title',
  //     right: 'dayGridMonth,timeGridWeek,timeGridDay'
  //   },
  //   slotMinTime: '09:00:00',
  //   slotMaxTime: '17:00:00',
  //   slotDuration: '00:30:00',
  //   editable: true,
  //   droppable: true,
  //   selectable: true,
  //   events: this.calendarEvents,
  //   eventMouseEnter: (info: any) => { /* show tooltip */ },
  //   eventClick: (info: any) => { /* open modal with details */ },
  //   dateClick: this.handleDateClick.bind(this)
  // };
  

  // handleDateClick(arg: any) {
  //    const cm = sessionStorage.getItem('personNumberTdc');
  //   const params = {date:arg.dateStr,constructionManagerId:cm}
  //   this.commonService.getDateInfo(params,Apiendpoint.DPRGetDprStatusByDateAsync).subscribe(res=>{
  //     //console.log('res',res);

  //   })
  //   alert(`Date clicked: ${arg.dateStr}`);
  // }
  handleDateClick(arg: any) {
  const clickedDate = new Date(arg.dateStr);
  const today = new Date();

  // Normalize time
  clickedDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  // Get yesterday
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  // Avoid if clicked date is after yesterday
  if (clickedDate > yesterday) return;

  //  Avoid if weekend (Friday = 5, Saturday = 6)
  const dayOfWeek = clickedDate.getDay();
  if (dayOfWeek === 5 || dayOfWeek === 6) return;

  //  Get event on clicked date
  const clickedDateStr = arg.dateStr;
  const eventForDate = this.calendarEvents.find(e => e.date === clickedDateStr);

  // Avoid if status is not "Not Submitted"
  if (!eventForDate || eventForDate.title !== 'Not Submitted') return;

  //  Proceed with API call
  const cm = sessionStorage.getItem('personNumberTdc');
  const params = { date: clickedDateStr, constructionManagerId: cm };

  this.loading = true;
  this.commonService.getDateInfo(params, Apiendpoint.DPRGetDprStatusByDateAsync).subscribe(
    res => {
      this.loading = false;
      if (res?.body?.notSubmitted) {
        this.notSubmittedList = res.body.notSubmitted;
        this.showCalendarView = false;
      }
    },
    error => {
      this.loading = false;
      //console.error("API Error:", error);
    }
  );
}



goBackToCalendar() {
  this.showCalendarView = true;
  this.notSubmittedList = []; // optional: clear data
}
   handleEventClick(info: any) {

    //console.log('event',info)
    const event = info.event;
    const date = event.startStr;
    const status = event.title;

    if (event.backgroundColor === 'red') {
      const details = event.extendedProps;
      // alert(`Status: ${status}\nDate: ${date}\nDetails: ${JSON.stringify(details)}`);
    }
  }
}
