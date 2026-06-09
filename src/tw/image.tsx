import { Image as ExpoImage } from "expo-image";
import React from "react";
import { useCssElement } from "react-native-css";
import { StyleSheet } from "react-native";

function CSSImage(props: React.ComponentProps<typeof ExpoImage>) {
  const { objectFit, objectPosition, ...style } =
    (StyleSheet.flatten(props.style) || {}) as any;

  return (
    <ExpoImage
      contentFit={objectFit}
      contentPosition={objectPosition}
      {...props}
      source={
        typeof props.source === "string" ? { uri: props.source } : props.source
      }
      style={style}
    />
  );
}

export const Image = (
  props: React.ComponentProps<typeof CSSImage> & { className?: string },
) => {
  return useCssElement(CSSImage, props, { className: "style" });
};

Image.displayName = "CSS(Image)";
