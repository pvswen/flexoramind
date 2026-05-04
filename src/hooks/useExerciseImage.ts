import React from 'react';
import {
  getExerciseImageUrl,
  searchExercisesByName,
} from '../services/exerciseCatalog';

type UseExerciseImageResult = {
  imageUrl: string | null;
  isLoading: boolean;
};

export const useExerciseImage = (
  exerciseName: string,
  overrideSrc?: string | null,
): UseExerciseImageResult => {
  const preferredSource = overrideSrc?.trim() || null;

  const imageUrl = React.useMemo(() => {
    if (preferredSource) return preferredSource;
    if (!exerciseName.trim()) return null;

    const results = searchExercisesByName(exerciseName);
    if (results.length > 0) {
      return results[0].gifUrl || null;
    }
    return null;
  }, [exerciseName, preferredSource]);

  return { imageUrl, isLoading: false };
};

export const useExerciseImageById = (
  exerciseId: string,
  enabled = true,
  overrideSrc?: string | null,
): UseExerciseImageResult => {
  const preferredSource = overrideSrc?.trim() || null;

  const imageUrl = React.useMemo(() => {
    if (preferredSource) return preferredSource;
    if (!enabled || !exerciseId.trim()) return null;

    return getExerciseImageUrl(exerciseId);
  }, [enabled, exerciseId, preferredSource]);

  return { imageUrl, isLoading: false };
};
