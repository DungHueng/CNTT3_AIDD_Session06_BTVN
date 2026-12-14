import {useEffect, useState} from 'react';
import {formatDate, parseDate} from './currentUser.js';

// Ô nhập ngày dạng ngày/tháng/năm (ô date của trình duyệt hiện theo ngôn ngữ máy, có thể ra 12/14/2026).
export default function DateField({value, onChange}) {
  const [text, setText] = useState(formatDate(value));
  useEffect(() => setText(formatDate(value)), [value]);
  const valid = parseDate(text) !== null;
  return (
    <input
      inputMode="numeric"
      placeholder="ngày/tháng/năm"
      value={text}
      aria-invalid={!valid}
      title={valid ? '' : 'Nhập ngày dạng ngày/tháng/năm, ví dụ 14/12/2026'}
      onChange={(event) => {
        setText(event.target.value);
        const iso = parseDate(event.target.value);
        onChange(iso ?? '');
      }}
    />
  );
}
