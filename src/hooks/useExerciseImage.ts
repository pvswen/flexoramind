import React from 'react';
import {
  getCachedExerciseImage,
  getCachedExerciseImageById,
  resolveExerciseImage,
  resolveExerciseImageById,
} from '../services/exerciseDb';

type UseExerciseImageResult = {
  imageUrl: string | null;
  isLoading: boolean;
};

export const useExerciseImage = (
  exerciseName: string,
  overrideSrc?: string | null,
): UseExerciseImageResult => {
  const preferredSource = overrideSrc?.trim() || null;
  const cachedImage = React.useMemo(() => (
    preferredSource ? preferredSource : getCachedExerciseImage(exerciseName)
  ), [exerciseName, preferredSource]);

  const [imageUrl, setImageUrl] = React.useState<string | null>(cachedImage ?? null);
  const [isLoading, setIsLoading] = React.useState<boolean>(() => (
    !preferredSource && !!exerciseName.trim() && cachedImage === undefined
  ));

  React.useEffect(() => {
    if (preferredSource) {
      setImageUrl(preferredSource);
      setIsLoading(false);
      return;
    }

    if (!exerciseName.trim()) {
      setImageUrl(null);
      setIsLoading(false);
      return;
    }

    const cached = getCachedExerciseImage(exerciseName);
    if (cached !== undefined) {
      setImageUrl(cached);
      setIsLoading(false);
      return;
    }

    let isCancelled = false;
    setIsLoading(true);

    resolveExerciseImage(exerciseName).then((resolvedImage) => {
      if (isCancelled) return;

      setImageUrl(resolvedImage);
      setIsLoading(false);
    });

    return () => {
      isCancelled = true;
    };
  }, [exerciseName, preferredSource]);

  return { imageUrl, isLoading };
};

export const useExerciseImageById = (
  exerciseId: string,
  enabled = true,
  overrideSrc?: string | null,
): UseExerciseImageResult => {
  const preferredSource = overrideSrc?.trim() || null;
  const cachedImage = React.useMemo(() => (
    preferredSource ? preferredSource : getCachedExerciseImageById(exerciseId)
  ), [exerciseId, preferredSource]);

  const [imageUrl, setImageUrl] = React.useState<string | null>(cachedImage ?? null);
  const [isLoading, setIsLoading] = React.useState<boolean>(() => (
    enabled && !preferredSource && !!exerciseId.trim() && cachedImage === undefined
  ));

  React.useEffect(() => {
    if (preferredSource) {
      setImageUrl(preferredSource);
      setIsLoading(false);
      return;
    }

    if (!enabled || !exerciseId.trim()) {
      setImageUrl(null);
      setIsLoading(false);
      return;
    }

    const cached = getCachedExerciseImageById(exerciseId);
    if (cached !== undefined) {
      setImageUrl(cached);
      setIsLoading(false);
      return;
    }

    let isCancelled = false;
    setIsLoading(true);

    resolveExerciseImageById(exerciseId).then((resolvedImage) => {
      if (isCancelled) return;

      setImageUrl(resolvedImage);
      setIsLoading(false);
    });

    return () => {
      isCancelled = true;
    };
  }, [enabled, exerciseId, preferredSource]);

  return { imageUrl, isLoading };
};
