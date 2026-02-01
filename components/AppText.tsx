import React from "react";
import { Text as RNText, StyleSheet, TextProps, TextStyle } from "react-native";
import { theme } from "../theme/theme";

type Props = TextProps & {
  variant?: "body" | "title" | "pageTitle" | "muted";
  weight?: "regular" | "medium" | "bold" | "black";
};

const fontFor = (w: Props["weight"]) => {
  switch (w) {
    case "medium":
      return "Satoshi-Medium";
    case "bold":
      return "Satoshi-Bold";
    case "black":
      return "Satoshi-Black";
    default:
      return "Satoshi-Regular";
  }
};

export function Text({
  style,
  variant = "body",
  weight = "regular",
  ...props
}: Props) {
  return (
    <RNText
      {...props}
      allowFontScaling={false}
      style={[
        styles.base,
        variants[variant],
        { fontFamily: fontFor(weight) } as TextStyle,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    color: theme.colors.text,
    fontSize: 16,
  },
});

const variants = StyleSheet.create({
  body: { fontSize: 16 },
  title: { fontSize: 22 },
  pageTitle: { fontSize: 12, letterSpacing: 2 },
  muted: { color: theme.colors.muted, fontSize: 14 },
});
