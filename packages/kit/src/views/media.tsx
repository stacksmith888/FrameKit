"use client";

import {
  createContext,
  createElement,
  useContext,
  type ComponentType,
  type ImgHTMLAttributes,
} from "react";

/** Any component that renders an image from `<img>` props. */
export type ImageComponent = ComponentType<ImgHTMLAttributes<HTMLImageElement>>;

const ImageContext = createContext<ImageComponent | "img">("img");

/**
 * Chooses how views draw images. The web uses a plain `<img>`; the Remotion adapters provide
 * Remotion's `<Img>`, which holds the frame until the image has loaded.
 */
export const ImageProvider = ImageContext.Provider;

/** An image drawn with the component from the nearest `ImageProvider`. */
export function FkImage(props: ImgHTMLAttributes<HTMLImageElement>) {
  // The image component comes from context and is stable: it is not created during render.
  return createElement(useContext(ImageContext), props);
}

/** Text elements a text component can render as. */
export type TextTag = "p" | "h1" | "h2" | "h3" | "h4" | "span" | "div" | "blockquote";
