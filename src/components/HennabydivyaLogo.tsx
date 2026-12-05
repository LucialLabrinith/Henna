import React from 'react';

interface HennabydivyaLogoProps {
  variant?: 'light' | 'dark';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const HennabydivyaLogo: React.FC<HennabydivyaLogoProps> = ({
  variant = 'light',
  showWordmark = true,
  size = 'md',
  className = '',
}) => {
  const iconDim = size === 'sm' ? 30 : size === 'lg' ? 46 : 36;
  const primaryStroke = variant === 'dark' ? '#FDF8F2' : '#5C1D16';
  const goldStroke = '#C89B3C';
  const textClass =
    variant === 'dark' ? 'text-[#FDF8F2]' : 'text-[#241410]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Subtle outer mandala dotted halo */}
        <circle
          cx="32"
          cy="32"
          r="29"
          stroke={goldStroke}
          strokeWidth="1.2"
          strokeDasharray="2.5 4.2"
          strokeLinecap="round"
        />
        <circle
          cx="32"
          cy="32"
          r="24.5"
          stroke={primaryStroke}
          strokeWidth="1"
          strokeOpacity="0.4"
        />

        {/* Sacred crown dot at apex */}
        <circle cx="32" cy="8.5" r="2" fill={goldStroke} />
        <circle cx="23.5" cy="11" r="1.25" fill={goldStroke} />
        <circle cx="40.5" cy="11" r="1.25" fill={goldStroke} />

        {/* Central Nepali Bridal Lotus Blossom */}
        {/* Center petal */}
        <path
          d="M32 14.5C36.8 21.5 38.2 29.5 32 39C25.8 29.5 27.2 21.5 32 14.5Z"
          fill={primaryStroke}
          fillOpacity="0.1"
          stroke={primaryStroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Inner lotus vein & droplet */}
        <path
          d="M32 21.5C33.6 25 34.1 28.8 32 33.5C29.9 28.8 30.4 25 32 21.5Z"
          fill={goldStroke}
        />

        {/* Left & Right inner lotus petals */}
        <path
          d="M31.2 38.5C22.2 35.5 18 27.2 19.6 20.4C25.5 22.8 29.4 29.2 31.2 38.5Z"
          stroke={primaryStroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M32.8 38.5C41.8 35.5 46 27.2 44.4 20.4C38.5 22.8 34.6 29.2 32.8 38.5Z"
          stroke={primaryStroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Outer sweeping floral leaves */}
        <path
          d="M29 40.5C20 40.5 14 36.2 12.2 30.4C17.8 31 23.5 34.8 29 40.5Z"
          stroke={goldStroke}
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M35 40.5C44 40.5 50 36.2 51.8 30.4C46.2 31 40.5 34.8 35 40.5Z"
          stroke={goldStroke}
          strokeWidth="1.35"
          strokeLinejoin="round"
        />

        {/* Fine henna cone droplet & scalloped base arch */}
        <path
          d="M20.5 44.5C24.5 48.2 28.5 49.6 32 49.6C35.5 49.6 39.5 48.2 43.5 44.5"
          stroke={primaryStroke}
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M32 49.6C33.8 52.3 33.8 54.4 32 56.2C30.2 54.4 30.2 52.3 32 49.6Z"
          fill={primaryStroke}
        />
        <circle cx="25.5" cy="51.2" r="1.2" fill={goldStroke} />
        <circle cx="38.5" cy="51.2" r="1.2" fill={goldStroke} />
      </svg>

      {showWordmark && (
        <span
          className={`font-serif font-semibold tracking-tight whitespace-nowrap ${textClass} ${
            size === 'lg'
              ? 'text-2xl sm:text-3xl'
              : size === 'sm'
                ? 'text-lg'
                : 'text-xl sm:text-[22px]'
          }`}
        >
          Henna<span className="italic font-normal text-[#C89B3C]">by</span>divya
        </span>
      )}
    </span>
  );
};
