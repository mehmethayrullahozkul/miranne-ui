import { useLayoutEffect, useReducer, useRef, useState, type ChangeEvent, type InputHTMLAttributes } from 'react';
import { PHONE_MASK, maskPhone, phoneCaret, phoneDigits, toApiPhone } from '../utils/phone';

interface PhoneInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  value: string;
  onValueChange: (value: string) => void;
}

/** `0 (___) ___ __ __` maskeli telefon alanı. Dışarıya `05551234567` biçiminde değer verir. */
export function PhoneInput({ value, onValueChange, ...props }: PhoneInputProps) {
  const input = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);
  const [focused, setFocused] = useState(false);
  const [, rerender] = useReducer((count: number) => count + 1, 0);
  const digits = phoneDigits(value);

  useLayoutEffect(() => {
    if (pendingCaret.current === null) return;
    const position = phoneCaret(pendingCaret.current);
    pendingCaret.current = null;
    input.current?.setSelectionRange(position, position);
  });

  const change = (event: ChangeEvent<HTMLInputElement>) => {
    const { value: typed, selectionStart } = event.target;
    let next = phoneDigits(typed);
    let caret = Math.min(phoneDigits(typed.slice(0, selectionStart ?? typed.length)).length, next.length);
    const deletedOnlyMask = next === digits && (event.nativeEvent as InputEvent).inputType === 'deleteContentBackward';
    if (deletedOnlyMask && caret > 0) {
      next = next.slice(0, caret - 1) + next.slice(caret);
      caret -= 1;
    }
    pendingCaret.current = caret;
    onValueChange(toApiPhone(next));
    rerender();
  };

  const keepCaretInsideNumber = () => {
    const element = input.current;
    const limit = phoneCaret(digits.length);
    if (element && element.selectionStart === element.selectionEnd && (element.selectionStart ?? 0) > limit) element.setSelectionRange(limit, limit);
  };

  return <input {...props} ref={input} type="tel" inputMode="tel" autoComplete={props.autoComplete ?? 'tel'} placeholder={PHONE_MASK}
    value={digits || focused ? maskPhone(digits) : ''} onChange={change} onClick={keepCaretInsideNumber}
    onFocus={() => { pendingCaret.current = digits.length; setFocused(true); }} onBlur={() => setFocused(false)} />;
}
