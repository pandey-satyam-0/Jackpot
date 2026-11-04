import React, { useState } from 'react';
import { slotAudio } from '../../services/audio';

interface SlotLeverProps {
  onPull: () => void;
  disabled?: boolean;
}

export const SlotLever: React.FC<SlotLeverProps> = ({ onPull, disabled }) => {
  const [isPulled, setIsPulled] = useState<boolean>(false);

  const handlePull = () => {
    if (disabled || isPulled) return;
    setIsPulled(true);
    slotAudio.playLeverPull();
    onPull();
    setTimeout(() => {
      setIsPulled(false);
    }, 450);
  };

  return (
    <div
      className={`slot-lever ${isPulled ? 'lever-active' : ''}`}
      id="slot-lever"
      title="Pull Lever to Spin"
      onClick={handlePull}
      style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}
    >
      <div className="lever-mount">
        <div className="lever-pivot-screw"></div>
      </div>
      <div
        className="lever-arm-wrap"
        id="lever-arm"
        style={{
          transformOrigin: 'bottom center',
          transform: isPulled ? 'rotateX(55deg) scaleY(0.7)' : 'rotateX(0deg) scaleY(1)',
          transition: 'transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)'
        }}
      >
        <div className="lever-shaft"></div>
        <div className="lever-knob"></div>
      </div>
    </div>
  );
};
