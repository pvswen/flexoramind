import type { AppSettings, CustomizationState } from '../context/appState';

export interface AppearanceDraft {
  themeId?: string;
  mode?: AppSettings['theme'];
  showThemeBackground?: boolean;
  glassBlur?: CustomizationState['glassBlur'];
  allAnimations?: boolean;
  animationProfile?: AppSettings['animationProfile'];
}
/** Only edited fields are included; legacy badges are never part of the patch. */
export function appearancePatch(draft: AppearanceDraft) {
  const settings: Partial<AppSettings> = {};
  const customization: Partial<CustomizationState> = {};
  if (draft.themeId !== undefined) customization.themeId = draft.themeId;
  if (draft.mode !== undefined) { settings.theme = draft.mode; customization.themeModes = {}; }
  if (draft.showThemeBackground !== undefined) customization.showThemeBackground = draft.showThemeBackground;
  if (draft.glassBlur !== undefined) customization.glassBlur = draft.glassBlur;
  if (draft.allAnimations !== undefined) settings.allAnimations = draft.allAnimations;
  if (draft.animationProfile !== undefined) settings.animationProfile = draft.animationProfile;
  return { settings, customization };
}
