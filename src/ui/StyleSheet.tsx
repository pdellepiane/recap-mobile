import {
  ImageStyle as ImageStyleRN,
  StyleProp as StylePropRN,
  StyleSheet,
  TextStyle as TextStyleRN,
  ViewStyle as ViewStyleRN,
} from "react-native";

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

export function createStyles<T extends NamedStyles<T>>(
  styles: T & NamedStyles<any>,
): T {
  return StyleSheet.create(styles);
}

export type ViewStyle = ViewStyleRN;
export type TextStyle = TextStyleRN;
export type ImageStyle = ImageStyleRN;
export type StyleProp<T> = StylePropRN<T>;
export const AbsoluteFillObject = StyleSheet.absoluteFillObject;
