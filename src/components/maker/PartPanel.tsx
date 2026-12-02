import React, { useState } from 'react';
import { Check, Eraser } from 'lucide-react';
import {
  ACCESSORY_PALETTE,
  CLOTHING_PALETTE,
  EYE_PALETTE,
  HAIR_PALETTE,
  SHOE_PALETTE,
  SKIN_PALETTE,
} from '../../data/palettes';
import {
  ACCESSORY_OPTIONS,
  BEARD_OPTIONS,
  BLUSH_OPTIONS,
  BODY_TYPES,
  BOTTOM_STYLES,
  CATEGORIES,
  EXPRESSIONS,
  EYEBROW_SHAPES,
  EYE_SHAPES,
  FRECKLES_OPTIONS,
  HAIR_STYLES,
  MOUTH_SHAPES,
  NOSE_SHAPES,
  POSE_OPTIONS,
  PROP_OPTIONS,
  SHOE_STYLES,
  TOP_STYLES,
} from '../../data/partsCatalog';
import {
  DEFAULT_ACCESSORY_COLORS,
  type AccessoryId,
  type CategoryId,
  type CharacterConfig,
} from '../../types/character';
import { ColorPickerPanel } from './ColorPickerPanel';
import { PartThumbnail } from './PartThumbnail';

interface PartPanelProps {
  category: CategoryId;
  config: CharacterConfig;
  onUpdate: (updater: (prev: CharacterConfig) => CharacterConfig) => void;
}

interface SelectCardProps {
  selected: boolean;
  label: string;
  hint?: string;
  onClick: () => void;
  children: React.ReactNode;
}

const SelectCard: React.FC<SelectCardProps> = ({ selected, label, hint, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl border p-2.5 text-center transition-all ${
      selected
        ? 'border-violet-600 bg-violet-50/90 shadow-sm ring-2 ring-violet-300'
        : 'border-violet-100 bg-white hover:border-violet-300 hover:bg-violet-50/40'
    }`}
  >
    {selected && (
      <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-violet-600 text-white">
        <Check className="h-2.5 w-2.5 stroke-[3]" />
      </span>
    )}
    {children}
    <span className="line-clamp-1 text-xs font-bold text-violet-950">{label}</span>
    {hint && <span className="line-clamp-1 text-[10px] text-violet-600">{hint}</span>}
  </button>
);

export const PartPanel: React.FC<PartPanelProps> = ({ category, config, onUpdate }) => {
  const [faceSubTab, setFaceSubTab] = useState<'expression' | 'features' | 'extras'>('expression');
  const [selectedAccId, setSelectedAccId] = useState<AccessoryId>('cap');

  const meta = CATEGORIES.find((c) => c.id === category)!;

  const toggleAccessory = (id: AccessoryId, slot: string) => {
    setSelectedAccId(id);
    onUpdate((prev) => {
      const exists = prev.accessories.includes(id);
      if (exists) {
        return {
          ...prev,
          accessories: prev.accessories.filter((a) => a !== id),
        };
      }
      // Replace mutually exclusive accessories in the same slot (eyewear or headwear)
      const conflictingIds =
        slot === 'eyewear' || slot === 'headwear'
          ? ACCESSORY_OPTIONS.filter((o) => o.slot === slot).map((o) => o.id)
          : [];
      const filtered = prev.accessories.filter((a) => !conflictingIds.includes(a));
      return {
        ...prev,
        accessories: [...filtered, id],
      };
    });
  };

  const colorTargetAcc: AccessoryId = config.accessories.includes(selectedAccId)
    ? selectedAccId
    : config.accessories[config.accessories.length - 1] || selectedAccId;

  return (
    <aside className="flex w-full shrink-0 flex-col gap-3 overflow-y-auto border-violet-200/80 bg-white/90 p-3.5 lg:w-88 lg:border-l xl:w-96">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold text-violet-950">{meta.label}</h2>
          <p className="text-xs text-violet-700/80">{meta.description}</p>
        </div>

        {category === 'hair' && config.hairStyle !== 'none' && (
          <button
            type="button"
            onClick={() => onUpdate((p) => ({ ...p, hairStyle: 'none' }))}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2 py-1 text-[11px] font-bold text-violet-700 hover:bg-violet-100"
          >
            <Eraser className="h-3 w-3" />
            선택 해제
          </button>
        )}

        {category === 'accessories' && config.accessories.length > 0 && (
          <button
            type="button"
            onClick={() => onUpdate((p) => ({ ...p, accessories: [] }))}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2 py-1 text-[11px] font-bold text-violet-700 hover:bg-violet-100"
          >
            <Eraser className="h-3 w-3" />
            선택 해제
          </button>
        )}

        {category === 'prop' && config.prop !== 'none' && (
          <button
            type="button"
            onClick={() => onUpdate((p) => ({ ...p, prop: 'none' }))}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2 py-1 text-[11px] font-bold text-violet-700 hover:bg-violet-100"
          >
            <Eraser className="h-3 w-3" />
            선택 해제
          </button>
        )}
      </div>

      {/* 1. 피부 및 신체 */}
      {category === 'body' && (
        <div className="flex flex-col gap-3">
          <div>
            <p className="mb-2 text-xs font-bold text-violet-900">기본 체형</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
              {BODY_TYPES.map((item) => (
                <SelectCard
                  key={item.id}
                  selected={config.bodyType === item.id}
                  label={item.label}
                  hint={item.hint}
                  onClick={() => onUpdate((p) => ({ ...p, bodyType: item.id }))}
                >
                  <PartThumbnail category="body" partId={item.id} accentColor={config.skinColor} />
                </SelectCard>
              ))}
            </div>
          </div>

          <ColorPickerPanel
            label="전체 피부색"
            value={config.skinColor}
            presets={SKIN_PALETTE}
            onChange={(hex) =>
              onUpdate((p) => ({
                ...p,
                skinColor: hex,
                ...(p.syncFaceHandColor ? { faceColor: hex, handColor: hex } : {}),
              }))
            }
          />

          <div className="rounded-2xl border border-violet-100 bg-violet-50/40 p-3">
            <label className="flex cursor-pointer items-center justify-between gap-2">
              <span className="text-xs font-bold text-violet-950">얼굴·손 색상을 피부색과 통일</span>
              <input
                type="checkbox"
                checked={config.syncFaceHandColor}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onUpdate((p) => ({
                    ...p,
                    syncFaceHandColor: checked,
                    ...(checked ? { faceColor: p.skinColor, handColor: p.skinColor } : {}),
                  }));
                }}
                className="h-4 w-4 accent-violet-600"
              />
            </label>

            {!config.syncFaceHandColor && (
              <div className="mt-3 flex flex-col gap-2.5">
                <ColorPickerPanel
                  label="얼굴 색상"
                  value={config.faceColor}
                  presets={SKIN_PALETTE}
                  onChange={(hex) => onUpdate((p) => ({ ...p, faceColor: hex }))}
                />
                <ColorPickerPanel
                  label="손 색상"
                  value={config.handColor}
                  presets={SKIN_PALETTE}
                  onChange={(hex) => onUpdate((p) => ({ ...p, handColor: hex }))}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. 얼굴 */}
      {category === 'face' && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-violet-100/80 p-1">
            {[
              { id: 'expression', label: '표정·눈색' },
              { id: 'features', label: '눈·눈썹·코·입' },
              { id: 'extras', label: '볼터치·수염' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFaceSubTab(tab.id as typeof faceSubTab)}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  faceSubTab === tab.id
                    ? 'bg-white text-violet-900 shadow-xs'
                    : 'text-violet-700 hover:text-violet-950'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {faceSubTab === 'expression' && (
            <>
              <div>
                <p className="mb-2 text-xs font-bold text-violet-900">기본 표정</p>
                <div className="grid grid-cols-3 gap-2">
                  {EXPRESSIONS.map((item) => (
                    <SelectCard
                      key={item.id}
                      selected={config.expression === item.id}
                      label={item.label}
                      onClick={() => onUpdate((p) => ({ ...p, expression: item.id }))}
                    >
                      <PartThumbnail category="expression" partId={item.id} />
                    </SelectCard>
                  ))}
                </div>
              </div>

              <ColorPickerPanel
                label="눈동자 색상"
                value={config.eyeColor}
                presets={EYE_PALETTE}
                onChange={(hex) => onUpdate((p) => ({ ...p, eyeColor: hex }))}
              />
            </>
          )}

          {faceSubTab === 'features' && (
            <div className="flex flex-col gap-3">
              <div>
                <p className="mb-1.5 text-xs font-bold text-violet-900">눈 모양</p>
                <div className="grid grid-cols-3 gap-2">
                  {EYE_SHAPES.map((item) => (
                    <SelectCard
                      key={item.id}
                      selected={config.eyeShape === item.id}
                      label={item.label}
                      onClick={() => onUpdate((p) => ({ ...p, eyeShape: item.id }))}
                    >
                      <PartThumbnail category="eye" partId={item.id} accentColor={config.eyeColor} />
                    </SelectCard>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold text-violet-900">눈썹 모양</p>
                <div className="grid grid-cols-3 gap-2">
                  {EYEBROW_SHAPES.map((item) => (
                    <SelectCard
                      key={item.id}
                      selected={config.eyebrowShape === item.id}
                      label={item.label}
                      onClick={() => onUpdate((p) => ({ ...p, eyebrowShape: item.id }))}
                    >
                      <PartThumbnail category="eyebrow" partId={item.id} />
                    </SelectCard>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold text-violet-900">코 모양</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
                  {NOSE_SHAPES.map((item) => (
                    <SelectCard
                      key={item.id}
                      selected={(config.noseShape || 'shadow') === item.id}
                      label={item.label}
                      onClick={() => onUpdate((p) => ({ ...p, noseShape: item.id }))}
                    >
                      <PartThumbnail category="nose" partId={item.id} />
                    </SelectCard>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold text-violet-900">입 모양</p>
                <div className="grid grid-cols-3 gap-2">
                  {MOUTH_SHAPES.map((item) => (
                    <SelectCard
                      key={item.id}
                      selected={config.mouthShape === item.id}
                      label={item.label}
                      onClick={() => onUpdate((p) => ({ ...p, mouthShape: item.id }))}
                    >
                      <PartThumbnail category="mouth" partId={item.id} />
                    </SelectCard>
                  ))}
                </div>
              </div>
            </div>
          )}

          {faceSubTab === 'extras' && (
            <div className="flex flex-col gap-3">
              <div>
                <p className="mb-1.5 text-xs font-bold text-violet-900">볼터치</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
                  {BLUSH_OPTIONS.map((item) => (
                    <SelectCard
                      key={item.id}
                      selected={config.blush === item.id}
                      label={item.label}
                      onClick={() => onUpdate((p) => ({ ...p, blush: item.id }))}
                    >
                      <PartThumbnail category="blush" partId={item.id} />
                    </SelectCard>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold text-violet-900">주근깨</p>
                <div className="grid grid-cols-3 gap-2">
                  {FRECKLES_OPTIONS.map((item) => (
                    <SelectCard
                      key={item.id}
                      selected={config.freckles === item.id}
                      label={item.label}
                      onClick={() => onUpdate((p) => ({ ...p, freckles: item.id }))}
                    >
                      <PartThumbnail category="freckles" partId={item.id} />
                    </SelectCard>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold text-violet-900">수염</p>
                <div className="grid grid-cols-3 gap-2">
                  {BEARD_OPTIONS.map((item) => (
                    <SelectCard
                      key={item.id}
                      selected={config.beard === item.id}
                      label={item.label}
                      onClick={() => onUpdate((p) => ({ ...p, beard: item.id }))}
                    >
                      <PartThumbnail category="beard" partId={item.id} accentColor={config.hairColor} />
                    </SelectCard>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. 헤어 */}
      {category === 'hair' && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-2">
            {HAIR_STYLES.map((item) => (
              <SelectCard
                key={item.id}
                selected={config.hairStyle === item.id}
                label={item.label}
                onClick={() => onUpdate((p) => ({ ...p, hairStyle: item.id }))}
              >
                <PartThumbnail category="hair" partId={item.id} accentColor={config.hairColor} />
              </SelectCard>
            ))}
          </div>

          <ColorPickerPanel
            label="헤어 색상"
            value={config.hairColor}
            presets={HAIR_PALETTE}
            onChange={(hex) => onUpdate((p) => ({ ...p, hairColor: hex }))}
          />
        </div>
      )}

      {/* 4. 상의 */}
      {category === 'top' && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-2">
            {TOP_STYLES.map((item) => (
              <SelectCard
                key={item.id}
                selected={config.topStyle === item.id}
                label={item.label}
                hint={item.hint}
                onClick={() => onUpdate((p) => ({ ...p, topStyle: item.id }))}
              >
                <PartThumbnail category="top" partId={item.id} accentColor={config.topColor} />
              </SelectCard>
            ))}
          </div>

          <ColorPickerPanel
            label="상의 기본 색상"
            value={config.topColor}
            presets={CLOTHING_PALETTE}
            onChange={(hex) => onUpdate((p) => ({ ...p, topColor: hex }))}
          />
          <ColorPickerPanel
            label="상의 포인트 색상"
            value={config.topAccentColor}
            presets={CLOTHING_PALETTE}
            onChange={(hex) => onUpdate((p) => ({ ...p, topAccentColor: hex }))}
          />
        </div>
      )}

      {/* 5. 하의 */}
      {category === 'bottom' && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-2">
            {BOTTOM_STYLES.map((item) => (
              <SelectCard
                key={item.id}
                selected={config.bottomStyle === item.id}
                label={item.label}
                onClick={() => onUpdate((p) => ({ ...p, bottomStyle: item.id }))}
              >
                <PartThumbnail category="bottom" partId={item.id} accentColor={config.bottomColor} />
              </SelectCard>
            ))}
          </div>

          <ColorPickerPanel
            label="하의 색상"
            value={config.bottomColor}
            presets={CLOTHING_PALETTE}
            onChange={(hex) => onUpdate((p) => ({ ...p, bottomColor: hex }))}
          />
        </div>
      )}

      {/* 6. 신발 */}
      {category === 'shoes' && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
            {SHOE_STYLES.map((item) => (
              <SelectCard
                key={item.id}
                selected={config.shoeStyle === item.id}
                label={item.label}
                onClick={() => onUpdate((p) => ({ ...p, shoeStyle: item.id }))}
              >
                <PartThumbnail category="shoes" partId={item.id} accentColor={config.shoeColor} />
              </SelectCard>
            ))}
          </div>

          <ColorPickerPanel
            label="신발 색상"
            value={config.shoeColor}
            presets={SHOE_PALETTE}
            onChange={(hex) => onUpdate((p) => ({ ...p, shoeColor: hex }))}
          />
        </div>
      )}

      {/* 7. 액세서리 */}
      {category === 'accessories' && (
        <div className="flex flex-col gap-3">
          <p className="rounded-xl bg-violet-50 px-2.5 py-1.5 text-[11px] font-medium text-violet-700">
            여러 액세서리를 함께 착용할 수 있어요! 다시 누르면 해제됩니다.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {ACCESSORY_OPTIONS.map((item) => {
              const active = config.accessories.includes(item.id);
              const accColor = config.accessoryColors[item.id] || DEFAULT_ACCESSORY_COLORS[item.id];
              return (
                <SelectCard
                  key={item.id}
                  selected={active}
                  label={item.label}
                  onClick={() => toggleAccessory(item.id, item.slot)}
                >
                  <PartThumbnail category="accessories" partId={item.id} accentColor={accColor} />
                </SelectCard>
              );
            })}
          </div>

          <ColorPickerPanel
            label={`액세서리 색상 (${
              ACCESSORY_OPTIONS.find((o) => o.id === colorTargetAcc)?.label || '선택됨'
            })`}
            value={config.accessoryColors[colorTargetAcc] || DEFAULT_ACCESSORY_COLORS[colorTargetAcc]}
            presets={ACCESSORY_PALETTE}
            onChange={(hex) =>
              onUpdate((p) => ({
                ...p,
                accessoryColors: {
                  ...p.accessoryColors,
                  [colorTargetAcc]: hex,
                },
              }))
            }
          />
        </div>
      )}

      {/* 8. 소품 */}
      {category === 'prop' && (
        <div className="grid grid-cols-3 gap-2">
          {PROP_OPTIONS.map((item) => (
            <SelectCard
              key={item.id}
              selected={config.prop === item.id}
              label={item.label}
              onClick={() => onUpdate((p) => ({ ...p, prop: item.id }))}
            >
              <PartThumbnail category="prop" partId={item.id} />
            </SelectCard>
          ))}
        </div>
      )}

      {/* 9. 포즈 */}
      {category === 'pose' && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
          {POSE_OPTIONS.map((item) => (
            <SelectCard
              key={item.id}
              selected={config.pose === item.id}
              label={item.label}
              onClick={() => onUpdate((p) => ({ ...p, pose: item.id }))}
            >
              <PartThumbnail category="pose" partId={item.id} accentColor={config.topColor} />
            </SelectCard>
          ))}
        </div>
      )}
    </aside>
  );
};
