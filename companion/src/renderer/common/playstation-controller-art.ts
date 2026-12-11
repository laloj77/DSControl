import dualSenseCosmicRedArt from '@product-assets/controllers/dualsense-cosmic-red.png';
import dualSenseEdgeArt from '@product-assets/controllers/dualsense-edge-official-color-front.svg';

export type PlayStationControllerArt = Readonly<{
  source: string;
  variant: 'dualsense' | 'dualsense-edge';
}>;

/** Cosmic Red DualSense art for DualSense or disconnected/unknown; DualSense Edge art for Edge. */
export function playStationControllerArt(controllerType: string | null | undefined): PlayStationControllerArt {
  if (controllerType === 'dualsense-edge') {
    return { source: dualSenseEdgeArt, variant: 'dualsense-edge' };
  }
  return { source: dualSenseCosmicRedArt, variant: 'dualsense' };
}
