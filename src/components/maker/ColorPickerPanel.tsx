import React from 'react';
import type { ColorPreset } from '../../data/palettes';

interface ColorPickerPanelProps {
  label: string;
  value: string;
  presets: ColorPreset[];
  onChange: (hex: string) => void;
}

export const ColorPickerPanel: React.FC<ColorPickerPanelProps> = ({
  label,
  value,
  presets,
  onChange,
}) => {
  const normalized = value.toUpperCase();

  return (
    <div className="rounded-2xl border border-violet-100 bg-violet-50/60 p-3">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-violet-950">{label}</span>
        <div className="flex items-center gap-1.5">
          <label className="relative flex cursor-pointer items-center gap-1.5 rounded-lg border border-violet-200 bg-white px-2 py-1 text-[11px] font-semibold text-violet-900 shadow-xs hover:border-violet-400">
            <span
              className="inline-block h-3.5 w-3.5 rounded-full border border-black/15"
              style={{ backgroundColor: value }}
            />
            <span className="font-mono">{normalized}</span>
            <input
              type="color"
              value={value}
              onChange={(e) => onChange(e.target.value.toUpperCase())}
              aria-label={`${label} HEX 컬러 선택`}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {presets.map((preset) => {
          const isSelected = normalized === preset.hex.toUpperCase();
          return (
            <button
              key={preset.hex}
              type="button"
              title={`${preset.name} (${preset.hex})`}
              onClick={() => onChange(preset.hex)}
              className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
                isSelected
                  ? 'scale-110 border-violet-600 ring-2 ring-violet-300 ring-offset-1'
                  : 'border-white shadow-xs'
              }`}
              style={{ backgroundColor: preset.hex }}
              aria-label={`${preset.name} 색상 선택`}
            />
          );
        })}
      </div>
    </div>
  );
};
