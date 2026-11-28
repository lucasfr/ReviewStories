import { createElement } from 'react';
import { useColours } from '../theme/colours';
import { FONTS, RADIUS, SIZES, TOUCH } from '../theme/typography';
import { todayISO } from '../utils/review';
import type { DateFieldProps } from './DateField.types';

/** Web: the browser's own date input, styled to match the glass inputs. */
export function DateField({ value, onChange }: DateFieldProps) {
  const c = useColours();

  return createElement('input', {
    type: 'date',
    value,
    max: todayISO(),
    onChange: (e: { target: { value: string } }) => {
      if (e.target.value) onChange(e.target.value);
    },
    style: {
      boxSizing: 'border-box',
      width: '100%',
      minHeight: TOUCH.min,
      padding: '10px 14px',
      borderRadius: RADIUS.md,
      border: `1px solid ${c.glassBorder}`,
      background: c.inputBg,
      color: c.text,
      fontFamily: FONTS.body,
      fontSize: SIZES.body,
      colorScheme: c.isDark ? 'dark' : 'light',
    },
  });
}
