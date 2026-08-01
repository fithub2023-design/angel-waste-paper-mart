'use client';

import { useState } from 'react';

type Props = {
  value: string;
  onChange: (date: string) => void;
  blockedDates: string[];
  minDate: string;
};

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function DatePicker({ value, onChange, blockedDates, minDate }: Props) {
  const today = new Date(minDate + 'T00:00:00');
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [open, setOpen] = useState(false);

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  function toStr(year: number, month: number, day: number): string {
    return year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
  }

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1); }
    else setViewMonth(viewMonth - 1);
  }

  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1); }
    else setViewMonth(viewMonth + 1);
  }

  function selectDate(day: number) {
    const dateStr = toStr(viewYear, viewMonth, day);
    if (isBlocked(dateStr) || isBefore(dateStr)) return;
    onChange(dateStr);
    setOpen(false);
  }

  function isBlocked(dateStr: string): boolean {
    return blockedDates.includes(dateStr);
  }

  function isBefore(dateStr: string): boolean {
    return dateStr < minDate;
  }

  function isSelected(day: number): boolean {
    return toStr(viewYear, viewMonth, day) === value;
  }

  function isToday(day: number): boolean {
    const now = new Date();
    return viewYear === now.getFullYear() && viewMonth === now.getMonth() && day === now.getDate();
  }

  const displayValue = value
    ? new Date(value + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
    : '';

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={'w-full border rounded-xl p-3 text-base text-left focus:outline-none focus:ring-2 focus:ring-green-500 ' + (value ? 'border-green-500 bg-green-50 text-gray-900' : 'border-gray-300 text-gray-400')}
      >
        {displayValue || 'Select pickup date'}
      </button>

      {open && (
        <div className="absolute z-30 bg-white border border-gray-200 rounded-2xl shadow-xl mt-2 w-full sm:w-80 left-0">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <button type="button" onClick={prevMonth} className="text-gray-500 hover:text-gray-900 p-1 rounded-lg">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" strokeLinecap="round"/></svg>
            </button>
            <p className="font-semibold text-gray-900 text-sm">{MONTH_NAMES[viewMonth]} {viewYear}</p>
            <button type="button" onClick={nextMonth} className="text-gray-500 hover:text-gray-900 p-1 rounded-lg">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" strokeLinecap="round"/></svg>
            </button>
          </div>

          <div className="px-3 py-2">
            <div className="grid grid-cols-7 mb-1">
              {DAY_NAMES.map((d) => (
                <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-0.5">
              {Array.from({ length: firstDay }).map((_, i) => <div key={'empty-' + i} />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dateStr = toStr(viewYear, viewMonth, day);
                const blocked = isBlocked(dateStr);
                const before = isBefore(dateStr);
                const selected = isSelected(day);
                const today_ = isToday(day);
                const disabled = blocked || before;

                let cellClass = 'w-full aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition ';
                if (selected) {
                  cellClass += 'bg-green-600 text-white';
                } else if (blocked) {
                  cellClass += 'bg-red-50 text-red-300 cursor-not-allowed line-through';
                } else if (before) {
                  cellClass += 'text-gray-300 cursor-not-allowed';
                } else if (today_) {
                  cellClass += 'border border-green-500 text-green-700 hover:bg-green-50 cursor-pointer';
                } else {
                  cellClass += 'text-gray-700 hover:bg-gray-100 cursor-pointer';
                }

                return (
                  <button
                    key={day}
                    type="button"
                    disabled={disabled}
                    onClick={() => selectDate(day)}
                    className={cellClass}
                    title={blocked ? 'Not available' : undefined}
                  >
                    {day}
                    {blocked && <span className="sr-only"> (unavailable)</span>}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500">
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-100 rounded inline-block" /> Unavailable</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-green-600 rounded inline-block" /> Selected</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 border border-green-500 rounded inline-block" /> Today</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}