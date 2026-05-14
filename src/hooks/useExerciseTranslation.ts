import { useState, useEffect, useMemo } from 'react';
import { getExerciseCatalogPresentation, getExerciseById } from '../services/exerciseCatalog';

export interface TranslatedExercise {
  name: string;
  description: string;
  instructions: string[];
  loading: boolean;
}

export function useExerciseTranslation(id: string, originalName: string, originalInstructions: string[]) {
  const result = useMemo(() => {
    if (!id) {
      return {
        name: originalName,
        description: '',
        instructions: originalInstructions,
        loading: false,
      };
    }

    const exercise = getExerciseById(id);
    if (!exercise) {
      return {
        name: originalName,
        description: '',
        instructions: originalInstructions,
        loading: false,
      };
    }

    const presentation = getExerciseCatalogPresentation(exercise);
    return {
      name: presentation.displayName,
      description: presentation.description,
      instructions: presentation.instructions,
      loading: false
    };
  }, [id, originalName, originalInstructions]);

  return result;
}
