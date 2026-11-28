import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useColours } from '../theme/colours';
import { FONTS, RADIUS, SIZES, TOUCH } from '../theme/typography';
import { formatDate, parseISO, toISO } from '../utils/review';
import type { DateFieldProps } from './DateField.types';

/** Native: inline compact picker on iOS, a dialog behind a button on Android. */
export function DateField({ value, onChange }: DateFieldProps) {
  const c = useColours();
  const [open, setOpen] = useState(false);
  const date = parseISO(value);

  const handle = (_event: unknown, picked?: Date) => {
    setOpen(false);
    if (picked) onChange(toISO(picked));
  };

  const box = {
    minHeight: TOUCH.min,
    paddingHorizontal: 14,
    justifyContent: 'center' as const,
    alignItems: 'flex-start' as const,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: c.glassBorder,
    backgroundColor: c.inputBg,
  };

  if (Platform.OS === 'ios') {
    return (
      <View style={box}>
        <DateTimePicker
          value={date}
          mode="date"
          display="compact"
          maximumDate={new Date()}
          themeVariant={c.isDark ? 'dark' : 'light'}
          onChange={handle}
        />
      </View>
    );
  }

  return (
    <>
      <Pressable
        style={box}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`Date: ${formatDate(value)}. Change date`}
      >
        <Text style={{ fontFamily: FONTS.body, fontSize: SIZES.body, color: c.text }}>
          {formatDate(value)}
        </Text>
      </Pressable>
      {open ? (
        <DateTimePicker value={date} mode="date" maximumDate={new Date()} onChange={handle} />
      ) : null}
    </>
  );
}
