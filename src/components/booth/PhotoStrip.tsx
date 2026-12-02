import React from 'react';

interface PhotoStripProps {
  imageUrl: string;
  frameName: string;
}

export const PhotoStrip: React.FC<PhotoStripProps> = ({ imageUrl, frameName }) => {
  return (
    <div className="relative flex items-center justify-center w-full py-1">
      <div className="relative mx-auto transition-transform duration-300 hover:scale-[1.01]">
        <div className="rounded-[16px] overflow-hidden brutal-border-thick shadow-[8px_8px_0px_#252936] bg-[#FBF7F2]">
          <img
            src={imageUrl}
            alt={`${frameName} photo strip result`}
            className="block w-auto h-auto max-w-[min(82vw,335px)] sm:max-w-[365px] max-h-[58dvh] sm:max-h-[62dvh] object-contain mx-auto"
          />
        </div>
      </div>
    </div>
  );
};
