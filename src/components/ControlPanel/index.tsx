import { useEffect, useState } from 'react';
import { AlertCircle, Layers, Droplets, Move, Clock, RotateCcw, Type, AlignStartVertical, AlignEndVertical } from 'lucide-react';
import { Slider } from './Slider';
import { FontSelector } from './FontSelector';
import { useSettingsStore } from '../../store/useSettingsStore';
import { FONTS } from '../../constants/fonts';
import { useDebounce } from '../../hooks/useDebounce';

export function ControlPanel() {
  const {
    text,
    header,
    footer,
    font,
    errorRate,
    ghostIntensity,
    inkDensity,
    misalignment,
    paperAge,
    updateSetting,
    resetSettings,
  } = useSettingsStore();

  const [localText, setLocalText] = useState(text);
  const [localHeader, setLocalHeader] = useState(header);
  const [localFooter, setLocalFooter] = useState(footer);
  const debouncedText = useDebounce(localText, 300);
  const debouncedHeader = useDebounce(localHeader, 300);
  const debouncedFooter = useDebounce(localFooter, 300);

  useEffect(() => {
    if (debouncedText !== text) {
      updateSetting('text', debouncedText);
    }
  }, [debouncedText, text, updateSetting]);

  useEffect(() => {
    if (debouncedHeader !== header) {
      updateSetting('header', debouncedHeader);
    }
  }, [debouncedHeader, header, updateSetting]);

  useEffect(() => {
    if (debouncedFooter !== footer) {
      updateSetting('footer', debouncedFooter);
    }
  }, [debouncedFooter, footer, updateSetting]);

  const handleReset = () => {
    resetSettings();
    const state = useSettingsStore.getState();
    setLocalText(state.text);
    setLocalHeader(state.header);
    setLocalFooter(state.footer);
  };

  const sliders = [
    {
      key: 'errorRate' as const,
      label: '错字率',
      value: errorRate,
      min: 0,
      max: 50,
      step: 1,
      icon: AlertCircle,
    },
    {
      key: 'ghostIntensity' as const,
      label: '重影强度',
      value: ghostIntensity,
      min: 0,
      max: 50,
      step: 1,
      icon: Layers,
    },
    {
      key: 'inkDensity' as const,
      label: '墨点密度',
      value: inkDensity,
      min: 0,
      max: 100,
      step: 1,
      icon: Droplets,
    },
    {
      key: 'misalignment' as const,
      label: '错位程度',
      value: misalignment,
      min: 0,
      max: 50,
      step: 1,
      icon: Move,
    },
    {
      key: 'paperAge' as const,
      label: '纸张老旧度',
      value: paperAge,
      min: 0,
      max: 100,
      step: 1,
      icon: Clock,
    },
  ];

  return (
    <div className="w-full bg-paper/80 backdrop-blur-sm border-2 border-ink/20 rounded-xl p-6 shadow-lg">
      <div className="space-y-6">
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-ink mb-2">
            <Type className="w-4 h-4" />
            文本内容
          </label>
          <textarea
            value={localText}
            onChange={(e) => setLocalText(e.target.value)}
            className="w-full h-32 px-4 py-3 bg-paper border-2 border-ink/30 rounded-lg
                       focus:outline-none focus:ring-2 focus:ring-accent-red/50 focus:border-accent-red
                       resize-none text-ink placeholder-ink/30 transition-colors"
            placeholder="输入要显示的文本..."
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-ink mb-2">
            <AlignStartVertical className="w-4 h-4" />
            抬头内容
          </label>
          <input
            type="text"
            value={localHeader}
            onChange={(e) => setLocalHeader(e.target.value)}
            className="w-full px-4 py-3 bg-paper border-2 border-ink/30 rounded-lg
                       focus:outline-none focus:ring-2 focus:ring-accent-red/50 focus:border-accent-red
                       text-ink placeholder-ink/30 transition-colors"
            placeholder="输入信纸抬头..."
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-ink mb-2">
            <AlignEndVertical className="w-4 h-4" />
            落款内容
          </label>
          <input
            type="text"
            value={localFooter}
            onChange={(e) => setLocalFooter(e.target.value)}
            className="w-full px-4 py-3 bg-paper border-2 border-ink/30 rounded-lg
                       focus:outline-none focus:ring-2 focus:ring-accent-red/50 focus:border-accent-red
                       text-ink placeholder-ink/30 transition-colors"
            placeholder="输入信纸落款..."
          />
        </div>

        <FontSelector
          value={font}
          onChange={(value) => updateSetting('font', value)}
          options={FONTS}
        />

        <div className="space-y-5">
          {sliders.map((slider) => (
            <Slider
              key={slider.key}
              label={slider.label}
              value={slider.value}
              min={slider.min}
              max={slider.max}
              step={slider.step}
              icon={slider.icon}
              onChange={(value) => updateSetting(slider.key, value)}
            />
          ))}
        </div>

        <button
          onClick={handleReset}
          className="w-full flex items-center justify-center gap-2 px-4 py-3
                     bg-ink text-paper rounded-lg font-medium
                     hover:bg-ink/90 active:bg-ink/80 transition-colors
                     focus:outline-none focus:ring-2 focus:ring-ink/50"
        >
          <RotateCcw className="w-4 h-4" />
          重置为默认值
        </button>
      </div>
    </div>
  );
}
