import React from 'react';
import Svg from 'react-native-svg';
import type { Equipment } from '@/lib/types';

import {
  BarbellFig,
  DumbbellsFig,
  EzBarFig,
  TrapBarFig,
  KettlebellFig,
  PlatesFig,
} from './illustrations/freeWeights';
import {
  SmithMachineFig,
  HackSquatFig,
  LegPressFig,
  LegExtensionFig,
  LegCurlFig,
  PecDeckFig,
  LatPulldownFig,
  SeatedRowFig,
  ChestPressFig,
  ShoulderPressFig,
  PreacherBenchFig,
  GhrBenchFig,
  BackExtensionFig,
  CalfRaiseFig,
  MachineFig,
  CablesFig,
} from './illustrations/machines';
import {
  BodyweightFig,
  PullUpBarFig,
  DipBarFig,
  BenchFig,
  BandsFig,
  SuspensionTrainerFig,
  MedicineBallFig,
  SlamBallFig,
  FoamRollerFig,
  ExerciseBallFig,
  PlyoBoxFig,
  OtherFig,
} from './illustrations/bodyweight';

/**
 * Equipment illustration renderer. Each equipment slug maps to a hand-drawn
 * SVG figure with proportional accuracy and functional detail. Style: clean
 * line-art blueprint, ink-only, no gradients. Drawings sit on an implied
 * floor line at y=200.
 */

type Props = {
  slug: Equipment;
  size?: number;
  color?: string;
  /** Tint for filled bodies (plates, pads, stacks). Defaults to color. */
  fill?: string;
  strokeWidth?: number;
};

const VW = 320;
const VH = 220;

const baseStroke = {
  fill: 'none' as const,
  strokeLinecap: 'square' as const,
  strokeLinejoin: 'miter' as const,
};

export function EquipmentIllustration({
  slug,
  size = 220,
  color = '#0A0A0A',
  fill,
  strokeWidth = 3,
}: Props) {
  const height = (size * VH) / VW;
  const f = fill ?? color;

  return (
    <Svg
      width={size}
      height={height}
      viewBox={`0 0 ${VW} ${VH}`}
      stroke={color}
      strokeWidth={strokeWidth}
      {...baseStroke}
    >
      {dispatch(slug, color, f)}
    </Svg>
  );
}

function dispatch(slug: Equipment, c: string, f: string): React.ReactNode {
  const props = { c, f };
  switch (slug) {
    // Free weights
    case 'barbell':
      return <BarbellFig {...props} />;
    case 'dumbbells':
      return <DumbbellsFig {...props} />;
    case 'ez-bar':
      return <EzBarFig {...props} />;
    case 'trap-bar':
      return <TrapBarFig {...props} />;
    case 'kettlebells':
      return <KettlebellFig {...props} />;
    case 'plates':
      return <PlatesFig {...props} />;

    // Machines
    case 'smith-machine':
      return <SmithMachineFig {...props} />;
    case 'hack-squat':
      return <HackSquatFig {...props} />;
    case 'leg-press':
      return <LegPressFig {...props} />;
    case 'leg-extension':
      return <LegExtensionFig {...props} />;
    case 'leg-curl':
      return <LegCurlFig {...props} />;
    case 'pec-deck':
      return <PecDeckFig {...props} />;
    case 'lat-pulldown':
      return <LatPulldownFig {...props} />;
    case 'seated-row-machine':
      return <SeatedRowFig {...props} />;
    case 'chest-press-machine':
      return <ChestPressFig {...props} />;
    case 'shoulder-press-machine':
      return <ShoulderPressFig {...props} />;
    case 'preacher-bench':
      return <PreacherBenchFig {...props} />;
    case 'ghr-bench':
      return <GhrBenchFig {...props} />;
    case 'back-extension-bench':
      return <BackExtensionFig {...props} />;
    case 'calf-raise-machine':
      return <CalfRaiseFig {...props} />;
    case 'machines':
      return <MachineFig {...props} />;

    // Cables
    case 'cables':
      return <CablesFig {...props} />;

    // Bodyweight + accessories
    case 'bodyweight':
      return <BodyweightFig {...props} />;
    case 'pull-up-bar':
      return <PullUpBarFig {...props} />;
    case 'dip-bar':
      return <DipBarFig {...props} />;
    case 'bench':
      return <BenchFig {...props} />;
    case 'bands':
      return <BandsFig {...props} />;
    case 'suspension-trainer':
      return <SuspensionTrainerFig {...props} />;
    case 'medicine-ball':
      return <MedicineBallFig {...props} />;
    case 'slam-ball':
      return <SlamBallFig {...props} />;
    case 'foam-roller':
      return <FoamRollerFig {...props} />;
    case 'exercise-ball':
      return <ExerciseBallFig {...props} />;
    case 'plyo-box':
      return <PlyoBoxFig {...props} />;
    case 'other':
      return <OtherFig {...props} />;

    default:
      return <OtherFig {...props} />;
  }
}
