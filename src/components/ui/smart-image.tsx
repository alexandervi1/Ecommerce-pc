"use client";

import React, { useState, useEffect } from "react";
import { Image as ImageIcon, ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface SmartImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackIcon?: React.ReactNode;
  containerClassName?: string;
  showLoader?: boolean;
}

export function SmartImage({
  src,
  alt,
  className,
  containerClassName,
  fallbackIcon,
  showLoader = true,
  ...props
}: SmartImageProps) {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentSrc, setCurrentSrc] = useState<string | undefined>(src);
  const [retryCount, setRetryCount] = useState(0);

  // Function to transform via.placeholder to placehold.co
  const transformPlaceholder = (url: string) => {
    if (url.includes("via.placeholder.com")) {
      return url.replace("via.placeholder.com", "placehold.co");
    }
    return url;
  };

  useEffect(() => {
    setError(false);
    setLoading(true);
    setRetryCount(0);
    setCurrentSrc(src);
  }, [src]);

  const handleError = () => {
    // If it's a via.placeholder.com URL and we haven't retried yet, try placehold.co
    if (currentSrc?.includes("via.placeholder.com") && retryCount === 0) {
      setCurrentSrc(transformPlaceholder(currentSrc));
      setRetryCount(1);
      return;
    }

    // Otherwise, show error state
    setError(true);
    setLoading(false);
  };

  const handleLoad = () => {
    setLoading(false);
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-gray-50 flex items-center justify-center",
        containerClassName
      )}
    >
      {loading && showLoader && (
        <div className="absolute inset-0 animate-pulse bg-gray-100 flex items-center justify-center">
          <ImageIcon className="w-8 h-8 text-gray-300" />
        </div>
      )}

      {error || !currentSrc ? (
        <div className="flex flex-col items-center justify-center text-gray-400 p-4 bg-gray-50 w-full h-full">
          {fallbackIcon || (
            <div className="relative">
              <ImageOff className="w-8 h-8 mb-2 opacity-20" />
              <ImageIcon className="w-4 h-4 absolute -bottom-1 -right-1 opacity-40 text-gray-400" />
            </div>
          )}
          <span className="text-[10px] uppercase tracking-wider font-bold opacity-40 text-center px-2">
            {alt || "Imagen no disponible"}
          </span>
        </div>
      ) : (
        <img
          src={currentSrc}
          alt={alt}
          className={cn(
            "max-w-full h-auto transition-all duration-500",
            loading ? "opacity-0 scale-95 blur-sm" : "opacity-100 scale-100 blur-0",
            className
          )}
          onError={handleError}
          onLoad={handleLoad}
          {...props}
        />
      )}
    </div>
  );
}
