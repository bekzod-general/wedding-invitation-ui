import uz from '../i18n/locales/uz.json';
import ru from '../i18n/locales/ru.json';
import en from '../i18n/locales/en.json';

export type Language = 'uz' | 'ru' | 'en';

export interface Wish {
  id: string;
  name: string;
  initials: string;
  relationship?: string;
  relationshipKey?: string;
  message: string;
  date?: string;
  dateType?: 'today' | 'yesterday' | 'justNow';
  time?: string;
  hearts: number;
  status?: 'pending' | 'approved' | 'rejected';
  createdAt?: number | string | any;
}

const lat = 39.737332;
const lng = 64.427646;
const coordinates = `${lat}, ${lng}`;
const mapBounds = [lng - 0.01, lat - 0.01, lng + 0.01, lat + 0.01].join(',');
const start = new Date('2027-01-23T18:00:00+05:00');
const end = new Date('2027-01-23T23:00:00+05:00');
const calendarTimestamp = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

export const WEDDING_CONFIG = {
  groom: 'Bekzod',
  bride: 'Parvina',
  groomFullName: 'Bekzod Murotboyev',
  brideFullName: 'Parvina Qosimova',
  coupleTitle: 'Bekzod & Parvina',
  families: 'Saidovlar va Xidirovlar',
  city: 'Buxoro',
  targetDate: start,
  venue: {
    lat,
    lng,
    gpsText: `GPS: ${coordinates}`,
    embedUrl: `https://www.openstreetmap.org/export/embed.html?bbox=${mapBounds}&layer=mapnik&marker=${lat},${lng}`,
    yandexGoUrl: `https://3.redirect.app.link/yandexgo?end-lat=${lat}&end-lon=${lng}`,
    yandexMapsUrl: 'https://yandex.uz/maps/-/CXHqU0IH',
    googleMapsUrl: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
    organizerPhone: '+998 (93) 687-08-50',
    organizerTelegram: 'https://t.me/bekzodmurotboyev',
  },
  audioUrl: '/audio/dunyadan-uzak.mp3',
};

const translations = { uz, ru, en };

function calendarInfo(lang: Language) {
  const { calendar, venue } = translations[lang] || uz;
  const location = `${venue.name}, ${venue.address}`;
  return {
    title: calendar.eventTitle,
    details: `${calendar.eventDetails}\n${location}\nGPS: ${coordinates}`,
    location,
  };
}

export const INITIAL_WISHES: Wish[] = [];

// Localized Google Calendar URL generator helper
export const getGoogleCalendarUrl = (lang: Language = 'uz'): string => {
  const info = calendarInfo(lang);
  const startTime = calendarTimestamp(start);
  const endTime = calendarTimestamp(end);
  const title = encodeURIComponent(info.title);
  const details = encodeURIComponent(info.details);
  const location = encodeURIComponent(info.location);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startTime}/${endTime}&details=${details}&location=${location}`;
};

// Localized .ics file download helper
export const downloadIcsFile = (lang: Language = 'uz'): void => {
  const info = calendarInfo(lang);
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bekzod & Parvina Wedding//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:wedding-bekzod-parvina-20270110@wedding.uz',
    `DTSTAMP:${calendarTimestamp(new Date())}`,
    'SEQUENCE:1',
    `DTSTART:${calendarTimestamp(start)}`,
    `DTEND:${calendarTimestamp(end)}`,
    `SUMMARY:${info.title}`,
    `DESCRIPTION:${info.details.replace(/,/g, '\\,').replace(/\n/g, '\\n')}`,
    `LOCATION:${info.location.replace(/,/g, '\\,')}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bekzod-parvina-wedding-${lang}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};
