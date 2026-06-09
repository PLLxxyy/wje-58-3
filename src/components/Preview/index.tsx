import React, { forwardRef } from 'react';
import PaperBackground from './PaperBackground';
import InkSpots from './InkSpots';
import TypewriterText from './TypewriterText';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useTypewriterEffect } from '../../hooks/useTypewriterEffect';
import { FONTS } from '../../constants/fonts';

const Preview = forwardRef<HTMLDivElement>((_, ref) => {
  const settings = useSettingsStore();
  const { renderedChars, inkSpots, paperStyle } = useTypewriterEffect(settings);

  const selectedFont = FONTS.find(f => f.id === settings.font) || FONTS[0];

  return (
    <div
      ref={ref}
      className="w-full max-w-3xl mx-auto print-content"
      style={{ aspectRatio: '3 / 4' }}
    >
      <PaperBackground paperStyle={paperStyle}>
        <InkSpots spots={inkSpots} />
        <div className="flex flex-col h-full">
          {settings.header && (
            <div
              className="px-12 md:px-16 pt-12 md:pt-16 text-center font-bold"
              style={{
                fontFamily: selectedFont.fontFamily,
                fontSize: `${settings.fontSize * 1.5}px`,
                lineHeight: `${settings.fontSize * 2}px`,
                color: '#3d2b1f',
                letterSpacing: '2px',
              }}
            >
              {settings.header}
            </div>
          )}
          <div className="flex-1">
            <TypewriterText
              chars={renderedChars}
              fontFamily={selectedFont.fontFamily}
              fontSize={settings.fontSize}
              ghostIntensity={settings.ghostIntensity}
            />
          </div>
          {settings.footer && (
            <div
              className="px-12 md:px-16 pb-12 md:pb-16 text-right"
              style={{
                fontFamily: selectedFont.fontFamily,
                fontSize: `${settings.fontSize}px`,
                lineHeight: `${settings.fontSize * 1.8}px`,
                color: '#3d2b1f',
              }}
            >
              {settings.footer}
            </div>
          )}
        </div>
      </PaperBackground>
    </div>
  );
});

Preview.displayName = 'Preview';

export default Preview;
