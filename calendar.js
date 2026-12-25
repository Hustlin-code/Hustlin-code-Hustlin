/* calendar.js - "Add to my calendar" for deadline-finder.html and my-plan.html.
   The file is made in the browser. Event titles are plain on purpose: a shared
   phone or family calendar should not announce somebody's problem. */
window.HFYCal = (function () {
  'use strict';
  function p(x) { return (x > 9 ? '' : '0') + x; }
  function ymd(d) { return '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()); }
  function plus(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function esc(s) { return s.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n'); }
  function fold(l) { var o = [], c = ''; Array.from(l).forEach(function (ch) { if (unescape(encodeURIComponent(c + ch)).length > 73) { o.push(c); c = ' ' + ch; } else c += ch; }); o.push(c); return o.join('\r\n'); }
  function ics(events) {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hustlin.org//Reminder//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'], stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
    events.forEach(function (e, i) {
      L.push('BEGIN:VEVENT', 'UID:' + Date.now() + '-' + i + '@hustlin.org', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + ymd(e.date), 'DTEND;VALUE=DATE:' + ymd(plus(e.date, 1)),
        'SUMMARY:' + esc(e.title), 'DESCRIPTION:' + esc(e.text), 'TRANSP:TRANSPARENT');
      (e.alarms || ['PT9H']).forEach(function (t) { L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(e.title), 'TRIGGER:' + t, 'END:VALARM'); });
      L.push('END:VEVENT');
    });
    return L.concat('END:VCALENDAR', '').map(fold).join('\r\n');
  }
  function google(e) {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.title) + '&dates=' + ymd(e.date) + '/' + ymd(plus(e.date, 1)) + '&details=' + encodeURIComponent(e.text);
  }
  function save(events, name) {
    var u = URL.createObjectURL(new Blob([ics(events)], { type: 'text/calendar;charset=utf-8' })), a = document.createElement('a');
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }
  /* One file button for all events, one Google link per event. */
  function buttons(events, name, label) {
    var w = document.createElement('div'); w.className = 'nh-row mc-add nh-noprint';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'nh-btn'; b.textContent = label || 'Add to my calendar'; b.addEventListener('click', function () { save(events, name); }); w.appendChild(b);
    events.forEach(function (e) { var a = document.createElement('a'); a.className = 'nh-btn nh-alt'; a.href = google(e); a.target = '_blank'; a.rel = 'noopener'; a.textContent = e.glabel || 'Google Calendar'; w.appendChild(a); });
    return w;
  }
  return { ics: ics, google: google, buttons: buttons, plus: plus };
})();
