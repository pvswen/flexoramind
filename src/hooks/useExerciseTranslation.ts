import { useState, useEffect, useMemo } from 'react';
import { getExerciseCatalogPresentation, getExerciseById } from '../services/exerciseCatalog';

export interface TranslatedExercise {
  name: string;
  instructions: string;
  loading: boolean;
}

export function useExerciseTranslation(id: string, originalName: string, originalInstructions: string[]) {
  const result = useMemo(() => {
    if (!id) return { name: originalName, instructions: originalInstructions.join('\n'), loading: false };

    const exercise = getExerciseById(id);
    if (!exercise) {
      return { name: originalName, instructions: originalInstructions.join('\n'), loading: false };
    }

    const presentation = getExerciseCatalogPresentation(exercise);
    return {
      name: presentation.displayName,
      instructions: presentation.description,
      loading: false
    };
  }, [id, originalName, originalInstructions]);

  return result;
}
