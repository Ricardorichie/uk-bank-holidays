import { Dimensions, PixelRatio, Platform } from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const scaleFactor = Platform.OS === "android" ? 400 : 375;

const scale = SCREEN_WIDTH / scaleFactor;

// console.log(`SCREEN_WIDTH: ${SCREEN_WIDTH}`)
// console.log(`scale: ${scale}`)

export const scaleNormalizer = (size: number) => {
  return Math.round(PixelRatio.roundToNearestPixel(size * scale));
};
