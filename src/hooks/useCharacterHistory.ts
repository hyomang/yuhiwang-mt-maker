import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_ACCESSORY_COLORS,
  DEFAULT_CHARACTER_CONFIG,
  type CharacterConfig,
} from '../types/character';

const DRAFT_STORAGE_KEY = 'yuhiwang_mt_character_draft_v1';
const MAX_HISTORY = 40;

function mergeWithDefaults(raw: unknown): CharacterConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_CHARACTER_CONFIG, accessoryColors: { ...DEFAULT_ACCESSORY_COLORS } };
  }
  const obj = raw as Partial<CharacterConfig>;
  return {
    ...DEFAULT_CHARACTER_CONFIG,
    ...obj,
    accessories: Array.isArray(obj.accessories) ? obj.accessories : DEFAULT_CHARACTER_CONFIG.accessories,
    accessoryColors: {
      ...DEFAULT_ACCESSORY_COLORS,
      ...(obj.accessoryColors || {}),
    },
  };
}

function loadDraft(): CharacterConfig {
  try {
    const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!saved) {
      return mergeWithDefaults(null);
    }
    return mergeWithDefaults(JSON.parse(saved));
  } catch {
    return mergeWithDefaults(null);
  }
}

export function useCharacterHistory() {
  const [history, setHistory] = useState<{ past: CharacterConfig[]; present: CharacterConfig; future: CharacterConfig[] }>(() => ({
    past: [],
    present: loadDraft(),
    future: [],
  }));

  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  // Automatic LocalStorage draft saving
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(history.present));
      setLastSavedAt(new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }));
    } catch {
      // Ignore storage quota errors
    }
  }, [history.present]);

  const updateConfig = useCallback((updater: (prev: CharacterConfig) => CharacterConfig) => {
    setHistory((state) => {
      const next = updater(state.present);
      if (JSON.stringify(next) === JSON.stringify(state.present)) {
        return state;
      }
      const nextPast = [...state.past, state.present].slice(-MAX_HISTORY);
      return {
        past: nextPast,
        present: next,
        future: [],
      };
    });
  }, []);

  const undo = useCallback(() => {
    setHistory((state) => {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      const newPast = state.past.slice(0, -1);
      return {
        past: newPast,
        present: previous,
        future: [state.present, ...state.future].slice(0, MAX_HISTORY),
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((state) => {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      const newFuture = state.future.slice(1);
      return {
        past: [...state.past, state.present].slice(-MAX_HISTORY),
        present: next,
        future: newFuture,
      };
    });
  }, []);

  const reset = useCallback(() => {
    const fresh = mergeWithDefaults(null);
    setHistory((state) => ({
      past: [...state.past, state.present].slice(-MAX_HISTORY),
      present: fresh,
      future: [],
    }));
  }, []);

  const saveDraftNow = useCallback((): boolean => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(history.present));
      setLastSavedAt(new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }));
      return true;
    } catch {
      return false;
    }
  }, [history.present]);

  return {
    config: history.present,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    lastSavedAt,
    updateConfig,
    undo,
    redo,
    reset,
    saveDraftNow,
  };
}
