import { useRef, useState } from 'react';
import { CALENDAR_TAPS, CALENDAR_TAP_WINDOW_MS } from '../../config';
import { useStore } from '../../store';
import { DisguiseFrame } from '../DisguiseFrame';
import { SosButton } from '../SosButton';
import { useUnlock } from '../useDisguise';

const TXT = {
  en: {
    title: 'Calendar',
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    nothing: 'Nothing planned.',
    events: { 3: 'Maths exam', 8: 'Church with family', 12: 'Pay school fees', 19: 'Aunt Tigist visits', 27: 'Clinic check-up' } as Record<number, string>,
  },
  am: {
    title: 'የቀን መቁጠሪያ',
    days: ['እሑ', 'ሰኞ', 'ማክ', 'ረቡ', 'ሐሙ', 'ዓር', 'ቅዳ'],
    months: ['ጃንዋሪ', 'ፌብሩዋሪ', 'ማርች', 'ኤፕሪል', 'ሜይ', 'ጁን', 'ጁላይ', 'ኦገስት', 'ሴፕቴምበር', 'ኦክቶበር', 'ኖቬምበር', 'ዲሴምበር'],
    nothing: 'ምንም እቅድ የለም።',
    events: { 3: 'የሂሳብ ፈተና', 8: 'ከቤተሰብ ጋር ቤተ ክርስቲያን', 12: 'የትምህርት ቤት ክፍያ', 19: 'አክስቴ ትግስት ትመጣለች', 27: 'የክሊኒክ ምርመራ' } as Record<number, string>,
  },
};

export function CalendarHome() {
  const { lang } = useStore();
  const x = TXT[lang];
  const tryUnlock = useUnlock();
  const today = new Date();
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(today.getDate());
  const taps = useRef({ day: 0, count: 0, at: 0 });

  const year = month.getFullYear();
  const firstWeekday = month.getDay();
  const daysInMonth = new Date(year, month.getMonth() + 1, 0).getDate();
  const cells = [...Array(firstWeekday).fill(0), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const isThisMonth = year === today.getFullYear() && month.getMonth() === today.getMonth();

  const tap = (day: number) => {
    setSelected(day);
    const now = Date.now();
    const t = taps.current;
    const fresh = t.day === day && now - t.at < CALENDAR_TAP_WINDOW_MS;
    taps.current = { day, count: fresh ? t.count + 1 : 1, at: now };
    if (taps.current.count >= CALENDAR_TAPS && tryUnlock(String(day))) taps.current = { day: 0, count: 0, at: 0 };
  };

  const shift = (by: number) => setMonth(new Date(year, month.getMonth() + by, 1));

  return (
    <DisguiseFrame title={x.title}>
      <section className="card">
        <div className="spread">
          <button type="button" className="btn ghost small" onClick={() => shift(-1)} aria-label="Previous month">
            ‹
          </button>
          <strong>
            {x.months[month.getMonth()]} {year}
          </strong>
          <button type="button" className="btn ghost small" onClick={() => shift(1)} aria-label="Next month">
            ›
          </button>
        </div>
        <div className="cal">
          {x.days.map((d) => (
            <span key={d} className="cal-head">
              {d}
            </span>
          ))}
          {cells.map((day, i) =>
            day ? (
              <button
                key={i}
                type="button"
                className={[
                  'cal-day',
                  day === selected ? 'selected' : '',
                  isThisMonth && day === today.getDate() ? 'today' : '',
                  x.events[day] ? 'has-event' : '',
                ].join(' ')}
                onClick={() => tap(day)}
              >
                {day}
              </button>
            ) : (
              <span key={i} />
            ),
          )}
        </div>
      </section>

      <section className="card">
        <h3 className="list-title">
          {x.months[month.getMonth()]} {selected}
        </h3>
        <p className={x.events[selected] ? '' : 'muted'}>{x.events[selected] ?? x.nothing}</p>
      </section>

      <SosButton icon="↗" />
    </DisguiseFrame>
  );
}
