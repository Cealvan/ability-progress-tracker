
import React from 'react';
import { TherapyType } from '../types';
import { SpeechIcon } from './icons/SpeechIcon';
import { OtIcon } from './icons/OtIcon';
import { PtIcon } from './icons/PtIcon';
import { FeedingIcon } from './icons/FeedingIcon';

interface TherapyTypeIconProps {
  therapyType: TherapyType;
  className?: string;
}

export const TherapyTypeIcon: React.FC<TherapyTypeIconProps> = ({ therapyType, className = 'w-6 h-6' }) => {
  const iconProps = { className };
  switch (therapyType) {
    case TherapyType.Speech:
      return <SpeechIcon {...iconProps} />;
    case TherapyType.OT:
      return <OtIcon {...iconProps} />;
    case TherapyType.PT:
      return <PtIcon {...iconProps} />;
    case TherapyType.Feeding:
      return <FeedingIcon {...iconProps} />;
    default:
      return null;
  }
};
