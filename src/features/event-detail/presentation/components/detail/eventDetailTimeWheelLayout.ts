export const TIME_WHEEL_ITEM_HEIGHT = 50;
export const TIME_WHEEL_VISIBLE_ROWS = 5;
export const TIME_WHEEL_CENTER_OFFSET = TIME_WHEEL_ITEM_HEIGHT * 2;

export const TIME_WHEEL_HOURS = Array.from({ length: 24 }, (_, hour) => hour);
export const TIME_WHEEL_MINUTES = Array.from({ length: 12 }, (_, index) => index * 5);

export function padTimeWheelValue(value: number): string {
  return String(value).padStart(2, '0');
}
