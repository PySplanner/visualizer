import type { DistUnit } from "@/types/units"

export type FieldImage = "bioglow-founders-wireframe" | "custom"

export interface UserSettings {
  fieldImage: FieldImage;
  fieldWidthCm: number;
  fieldLengthCm: number;
  unit: DistUnit;
}

export const DEFAULT_SETTINGS: UserSettings = {
  fieldImage: "bioglow-founders-wireframe",
  fieldWidthCm: 114.3,
  fieldLengthCm: 236.22,
  unit: "cm",
};

export const SETTINGS_COOKIE_NAME = "pysplanner-user-settings";
export const CUSTOM_FIELD_IMAGE_STORAGE_KEY = "pysplanner-user-field-image"