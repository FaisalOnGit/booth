import React from 'react';

interface PhotoStripProps {
  imageUrl: string;
  frameName: string;
}

export const PhotoStrip: React.FC<PhotoStripProps> = ({ imageUrl, frameName }) => {
  return (
    <div className="relative flex items-center justify-center py-2">
      <div className="relative -rotate-[4deg] transition-transform duration-300 hover:rotate-0">
        <div className="rounded-[14px] overflow-hidden brutal-border-thick shadow-[7px_7px_0px_#252936] bg-[#FBF7F2]">
          <img
            src={imageUrl}
            alt={`${frameName} photo strip result`}
            className="block w-full max-w-[215px] xs:max-w-[235px] sm:max-w-[250px] max-h-[56dvh] object-contain"
          />
        </div>
      </div>
    </div>
  );
};
