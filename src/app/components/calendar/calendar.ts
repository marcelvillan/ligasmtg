import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { startOfDay, addDays, startOfYear, endOfYear, getDay } from 'date-fns';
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
  @Input() schedule: any;
  
  locale: string = 'es';
  view: CalendarView = CalendarView.Month;
  CalendarView = CalendarView;
  viewDate: Date = new Date();
  refresh = new Subject<void>();
  events: CalendarEvent[] = [];

  ngOnChanges(changes: SimpleChanges) {
    if (changes['schedule']) {
      this.generateRecurringEvents();
    }
  }

  generateRecurringEvents() {
    this.events = [];
    if (!this.schedule) return;

    const targetDay = (this.schedule.dayOfWeek !== null && this.schedule.dayOfWeek !== undefined) 
                      ? Number(this.schedule.dayOfWeek) 
                      : null;
    
    const startLimit = this.schedule.startDate ? new Date(this.schedule.startDate) : startOfYear(this.viewDate);
    const endLimit = this.schedule.endDate ? new Date(this.schedule.endDate) : endOfYear(this.viewDate);

    const excludedTimestamps = (this.schedule.excludedDates || []).map((dateStr: string) => 
      startOfDay(new Date(dateStr)).getTime()
    );

    // 1. Generar recurrentes (Días normales - VERDE)
    if (targetDay !== null) {
      let current = new Date(startLimit);
      
      // Buscar el primer día de la semana que encaje
      let safety = 0;
      while (getDay(current) !== targetDay && safety < 7) {
        current = addDays(current, 1);
        safety++;
      }

      while (current <= endLimit) {
        if (!excludedTimestamps.includes(startOfDay(current).getTime())) {
          this.addEvent(current, this.schedule.time, 'normal'); 
        }
        current = addDays(current, 7);
      }
    }

    // 2. Añadir días adicionales (Días extra - AZUL)
    if (this.schedule.additionalDates && Array.isArray(this.schedule.additionalDates)) {
      this.schedule.additionalDates.forEach((item: any) => {
        const extraDate = new Date(item.date);
        const specificTime = item.time || this.schedule.time;
        this.addEvent(extraDate, specificTime, 'extra');
      });
    }

    this.refresh.next();
  }

  private addEvent(date: Date, time: string | null, type: 'normal' | 'extra' = 'normal') {
    this.events.push({
      start: startOfDay(new Date(date)),
      title: 'Match Day',
      allDay: true,
      color: {
        primary: type === 'normal' ? '#2ecc71' : '#3498db',
        secondary: type === 'normal' ? '#e8f5e9' : '#e1f5fe'
      },
      meta: { time, type }
    });
  }
}