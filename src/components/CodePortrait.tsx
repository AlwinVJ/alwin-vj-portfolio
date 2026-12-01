import React from 'react';
import profileCardDark from '../assets/profile-card-dark.png';
import profileCardLight from '../assets/profile-card-light.png';

interface CodePortraitProps {
  className?: string;
}

export const CodePortrait: React.FC<CodePortraitProps> = ({ className = '' }) => {
  return (
    <div
      className={`relative select-none pointer-events-none flex items-center justify-center ${className}`}
      aria-label="Portrait profile card of Alwin V J"
      role="img"
    >
      {/* Dark Mode Profile Card */}
      <img
        src={profileCardDark}
        alt="Alwin V J - Data Scientist & Full Stack Developer (Dark Mode)"
        className="hidden dark:block w-auto max-w-full max-h-[340px] sm:max-h-[360px] lg:max-h-[355px] xl:max-h-[380px] h-auto object-contain select-none transition-opacity duration-300 drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
        loading="eager"
        decoding="async"
      />

      {/* Light Mode Profile Card */}
      <img
        src={profileCardLight}
        alt="Alwin V J - Data Scientist & Full Stack Developer (Light Mode)"
        className="block dark:hidden w-auto max-w-full max-h-[340px] sm:max-h-[360px] lg:max-h-[355px] xl:max-h-[380px] h-auto object-contain select-none transition-opacity duration-300 drop-shadow-[0_12px_28px_rgba(15,23,42,0.12)]"
        loading="eager"
        decoding="async"
      />
    </div>
  );
};

export const ProfileImage = CodePortrait;
