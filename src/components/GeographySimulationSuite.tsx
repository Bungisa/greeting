import React, { useEffect, useState } from 'react';
import { type GeographySimMode } from './geographySimulationsData';
import {
  GeoContourTerrain3DLab,
  GeoEarthSeasons3DLab,
  GeoRiverRainfall3DLab,
  GeoTectonicsVolcano3DLab,
} from './Geography3DLabs';

export interface GeographySimulationSuiteProps {
  darkMode?: boolean;
  activeClass?: string;
  initialMode?: GeographySimMode;
}

export const GeographySimulationSuite: React.FC<GeographySimulationSuiteProps> = ({
  darkMode = false,
  initialMode = 'contour_terrain_3d',
}) => {
  const [activeMode, setActiveMode] = useState<GeographySimMode>(initialMode);

  useEffect(() => {
    setActiveMode(initialMode);
  }, [initialMode]);

  return (
    <div className="w-full">
      {activeMode === 'contour_terrain_3d' && <GeoContourTerrain3DLab darkMode={darkMode} />}
      {activeMode === 'tectonics_volcano_3d' && <GeoTectonicsVolcano3DLab darkMode={darkMode} />}
      {activeMode === 'earth_seasons_3d' && <GeoEarthSeasons3DLab darkMode={darkMode} />}
      {activeMode === 'river_rainfall_3d' && <GeoRiverRainfall3DLab darkMode={darkMode} />}
    </div>
  );
};

export default GeographySimulationSuite;
