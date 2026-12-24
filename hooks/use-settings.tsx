'use client';

import React, { createContext, useContext, useState, useSyncExternalStore } from 'react';
import Cookies from 'js-cookie';
import {
  CUSTOM_FIELD_IMAGE_STORAGE_KEY,
  DEFAULT_SETTINGS,
  SETTINGS_COOKIE_NAME,
  type FieldImage,
  type UserSettings,
} from '@/types/settings';
import { toCm } from '@/types/units';

interface SettingsContextType {
  settings: UserSettings;
  updateSetting: <T extends keyof UserSettings>(key: T, value: UserSettings[T]) => void;
  fieldImageSrc: string;
  setCustomFieldImage: (dataUrl: string) => void;
  resetFieldImage: () => void;
}

export const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const customFieldImageListeners = new Set<() => void>();

function subscribeToCustomFieldImage(onStoreChange: () => void) {
  customFieldImageListeners.add(onStoreChange);
  window.addEventListener('storage', onStoreChange);
  return () => {
    customFieldImageListeners.delete(onStoreChange);
    window.removeEventListener('storage', onStoreChange);
  };
}

function getCustomFieldImage() {
  try {
    return window.localStorage.getItem(CUSTOM_FIELD_IMAGE_STORAGE_KEY);
  } catch (error) {
    console.error('Could not load the saved field image.', error);
    return null;
  }
}

function getServerCustomFieldImage() {
  return null;
}

function notifyCustomFieldImageChanged() {
  customFieldImageListeners.forEach((listener) => listener());
}

function readSettings(): UserSettings {
  const cookie = Cookies.get(SETTINGS_COOKIE_NAME);
  if (!cookie) return DEFAULT_SETTINGS;

  try {
    const stored = JSON.parse(cookie) as Partial<UserSettings> & {
      fieldWidthInches?: number;
      fieldLengthInches?: number;
    };
    const validFieldImage: FieldImage =
      stored.fieldImage === "custom" ? "custom" : DEFAULT_SETTINGS.fieldImage;

    return {
      fieldImage: validFieldImage,
      fieldWidthCm:
        typeof stored.fieldWidthCm === "number" &&
        Number.isFinite(stored.fieldWidthCm) &&
        stored.fieldWidthCm > 0
          ? stored.fieldWidthCm
          : typeof stored.fieldWidthInches === "number" &&
              Number.isFinite(stored.fieldWidthInches) &&
              stored.fieldWidthInches > 0
            ? toCm(stored.fieldWidthInches, "in")
            : DEFAULT_SETTINGS.fieldWidthCm,
      fieldLengthCm:
        typeof stored.fieldLengthCm === "number" &&
        Number.isFinite(stored.fieldLengthCm) &&
        stored.fieldLengthCm > 0
          ? stored.fieldLengthCm
          : typeof stored.fieldLengthInches === "number" &&
              Number.isFinite(stored.fieldLengthInches) &&
              stored.fieldLengthInches > 0
            ? toCm(stored.fieldLengthInches, "in")
            : DEFAULT_SETTINGS.fieldLengthCm,
      unit: stored.unit === "in" ? "in" : DEFAULT_SETTINGS.unit,
    };
  } catch (error) {
    console.error("Could not read saved user settings.", error);
    return DEFAULT_SETTINGS;
  }
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<UserSettings>(readSettings);
  const customFieldImage = useSyncExternalStore(
    subscribeToCustomFieldImage,
    getCustomFieldImage,
    getServerCustomFieldImage,
  );

  const updateSetting = <T extends keyof UserSettings>(key: T, value: UserSettings[T]) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    Cookies.set(SETTINGS_COOKIE_NAME, JSON.stringify(updated));
  };

  const setCustomFieldImage = (dataUrl: string) => {
    window.localStorage.setItem(CUSTOM_FIELD_IMAGE_STORAGE_KEY, dataUrl);
    notifyCustomFieldImageChanged();
    updateSetting("fieldImage", "custom");
  };

  const resetFieldImage = () => {
    window.localStorage.removeItem(CUSTOM_FIELD_IMAGE_STORAGE_KEY);
    notifyCustomFieldImageChanged();
    updateSetting("fieldImage", DEFAULT_SETTINGS.fieldImage);
    updateSetting("fieldWidthCm", DEFAULT_SETTINGS.fieldWidthCm);
    updateSetting("fieldLengthCm", DEFAULT_SETTINGS.fieldLengthCm);
  };

  const fieldImageSrc =
    settings.fieldImage === "custom" && customFieldImage
      ? customFieldImage
      : `/fields/${DEFAULT_SETTINGS.fieldImage}.png`;

  return (
    <SettingsContext.Provider
      value={{ settings, updateSetting, fieldImageSrc, setCustomFieldImage, resetFieldImage }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within a SettingsProvider');
  return context;
};