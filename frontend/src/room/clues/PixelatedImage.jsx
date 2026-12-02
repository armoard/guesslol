import { useEffect, useRef } from 'react';

const resolution = 8;

export default function PixelatedImage({ src, fallback, label }) {
  const canvas = useRef(null);
  useEffect(() => {
    const element = canvas.current;
    delete element.dataset.ready;
    const context = element.getContext('2d');
    context.clearRect(0, 0, resolution, resolution);
    const image = new Image();
    image.onload = () => {
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.drawImage(image, 0, 0, resolution, resolution);
      element.dataset.ready = 'true';
    };
    image.onerror = () => {
      image.onerror = null;
      image.src = fallback;
    };
    image.src = src || fallback;
    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [src, fallback]);
  return <canvas ref={canvas} width={resolution} height={resolution}
    role="img" aria-label={label} />;
}
