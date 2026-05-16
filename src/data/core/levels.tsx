import type { ReactNode } from 'react';
import {
  LevelBeginnerIcon,
  LevelApprenticeIcon,
  LevelCommittedIcon,
  LevelDedicatedIcon,
  LevelMasterIcon,
  LevelLegendaryIcon,
} from '../../components/Icons';

export type LevelDefinition = {
  min: number;
  name: string;
  icon: ReactNode;
  desc: string;
};

export const LEVELS: LevelDefinition[] = [
  { min: 0, name: 'Iniciante', icon: <LevelBeginnerIcon />, desc: 'Você está começando!' },
  { min: 201, name: 'Aprendiz', icon: <LevelApprenticeIcon />, desc: 'Os habitos estao se formando!' },
  { min: 501, name: 'Comprometido', icon: <LevelCommittedIcon />, desc: 'Sua consistencia e notavel!' },
  { min: 1001, name: 'Dedicado', icon: <LevelDedicatedIcon />, desc: 'Você é uma inspiração!' },
  { min: 2001, name: 'Mestre', icon: <LevelMasterIcon />, desc: 'Você dominou o método!' },
  { min: 5001, name: 'Lendario', icon: <LevelLegendaryIcon />, desc: 'Lenda viva da saude!' },
];
