import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { startOfDay, addDays, startOfYear, endOfYear, setDay, getDay } from 'date-fns';
import { Subject } from 'rxjs';
import { CalendarEvent, CalendarView, CalendarModule } from 'angular-calendar';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-calendar-component',
  standalone: true,
  imports: [CommonModule, CalendarModule],
  templateUrl: './calendar.html',
  styles: [`h5 { font-weight: bold; }`]
})
export class CalendarComponent implements OnChanges {
  // Receive the schedule from the parent
  @Input() schedule: any;
  locale: string = 'es'; // Set default locale
  view: CalendarView = CalendarView.Month;
  CalendarView = CalendarView;
  viewDate: Date = new Date();
  refresh = new Subject<void>();
  events: CalendarEvent[] = [];

  ngOnChanges(changes: SimpleChanges) {
    if (changes['schedule'] && this.schedule) {
      this.generateRecurringEvents();
    }
  }

generateRecurringEvents() {
  this.events = [];
  const targetDay = this.schedule.dayOfWeek; 
  
  let current = startOfYear(new Date());
  const end = endOfYear(new Date());

  while (getDay(current) !== targetDay) {
    current = addDays(current, 1);
  }

  while (current <= end) {
    this.events.push({
      start: startOfDay(new Date(current)),
      title: 'Match Day', // Title doesn't matter now as it's hidden
      allDay: true
    });
    current = addDays(current, 7);
  }
  
  this.refresh.next();
}
}