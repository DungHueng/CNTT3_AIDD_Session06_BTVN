import {useEffect, useState} from 'react';
import {formatDate, parseDate} from './dates.js';

// Ô nhập ngày dạng ngày/tháng/năm. Ô date của trình duyệt hiển thị theo ngôn ngữ máy
// (có thể ra 12/14/2026), nên tự làm để luôn đúng 14/12/2026.
export function DateInput({value, onChange, ...props}) {
  const [text, setText] = useState(value ? formatDate(value) : '');
  useEffect(() => {
    if (value && parseDate(text) !== value) setText(formatDate(value));
  }, [value]);
  return (
    <input
      {...props}
      inputMode="numeric"
      placeholder="ngày/tháng/năm"
      value={text}
      onChange={(event) => {
        setText(event.target.value);
        onChange(parseDate(event.target.value));
      }}
    />
  );
}

const TIMES = [];
for (let minutes = 6 * 60; minutes <= 22 * 60; minutes += 15) {
  TIMES.push(`${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`);
}

// Chọn giờ dạng 24 giờ, tránh ô time của trình duyệt hiện "AM/PM".
export function TimeSelect(props) {
  return (
    <select {...props}>
      {TIMES.map((time) => <option key={time} value={time}>{time}</option>)}
    </select>
  );
}
