export default function MonthCalendar({ markedDates }) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const marked = new Set(markedDates);

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="calendar-grid">
      {days.map((day) => {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return (
          <div key={day} className={`calendar-cell ${marked.has(dateStr) ? 'marked' : ''}`}>
            {day}
          </div>
        );
      })}
    </div>
  );
}
