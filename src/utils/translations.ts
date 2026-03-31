export const EXERCISE_TRANSLATIONS: Record<string, string> = {
  // Beginner Home
  'Sentar e Levantar': 'Box Squat',
  'Alongamento na Parede': 'Calf Stretch',
  'Ponte Relaxante': 'Glute Bridge',
  'Pausa em Prancha': 'Plank',
  'Movimento Lateral': 'Lateral Movement',
  'Abdominal Suave': 'Crunch',
  'Elevação de Braços': 'Lateral Raise',
  'Postura Gato-Vaca': 'Cat Cow',

  // Intermediate Home
  'Agachamento Consciente': 'Squat',
  'Flexão de Braço': 'Push Up',
  'Passada Alternada': 'Lunge',
  'Prancha de Foco': 'Plank',
  'Trote no Lugar': 'High Knees',
  'Tríceps na Cadeira': 'Triceps Dips',
  'Bicicleta Abdominal': 'Bicycle Crunch',
  'Escalador Calmo': 'Mountain Climber',

  // Advanced Home
  'Agachamento com Salto': 'Jump Squat',
  'Flexão Desafiadora': 'Push Up',
  'Burpees de Energia': 'Burpee',
  'Prancha com Toque': 'Plank Shoulder Tap',
  'Escalador Veloz': 'Mountain Climber',
  'Salto em Passada': 'Jumping Lunge',
  'Elevação de Pernas': 'Leg Raise',
  'Flexão Diamante': 'Diamond Push Up',

  // Beginner Gym
  'Leg Press 45°': 'Leg Press',
  'Puxada Aberta': 'Lat Pulldown',
  'Supino Máquina': 'Machine Chest Press',
  'Cadeira Extensora': 'Leg Extension',
  'Mesa Flexora': 'Leg Curl',
  'Desenvolvimento Máquina': 'Machine Shoulder Press',
  'Rosca Direta Polia': 'Cable Bicep Curl',
  'Tríceps Corda': 'Cable Triceps Pushdown',

  // Intermediate Gym
  'Agachamento Livre': 'Barbell Squat',
  'Supino com Halteres': 'Dumbbell Bench Press',
  'Remada Curvada': 'Barbell Row',
  'Stiff com Barra': 'Stiff Leg Deadlift',
  'Elevação Lateral': 'Lateral Raise',
  'Afundo com Halteres': 'Dumbbell Lunge',
  'Paralelas': 'Dips',
  'Barra Fixa': 'Pull Up',

  // Advanced Gym
  'Levantamento Terra': 'Deadlift',
  'Supino Inclinado Barra': 'Incline Barbell Bench Press',
  'Agachamento Frontal': 'Front Squat',
  'Desenvolvimento Militar': 'Military Press',
  'Remada Cavalinho': 'T-Bar Row',
  'Supino Fechado': 'Close Grip Bench Press',
  'Rosca Scott': 'Preacher Curl',
  'Elevação de Pernas Barra': 'Hanging Leg Raise',
};

export const translateToEnglish = (portugueseName: string): string => {
  return EXERCISE_TRANSLATIONS[portugueseName] || portugueseName;
};
