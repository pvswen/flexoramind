// Sound system removed for performance optimization.
// This hook is kept as a no-op to maintain API compatibility with existing consumers.

export const useSound = () => {
  const playSound = (_soundKey: string) => {
    // No-op: sound system has been removed for performance.
  };

  const toggleSound = () => {
    // No-op
  };

  return { playSound, isSoundEnabled: false, toggleSound };
};
