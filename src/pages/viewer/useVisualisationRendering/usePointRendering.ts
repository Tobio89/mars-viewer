import { useCallback } from "react";

import { ScatterplotLayer } from "@deck.gl/layers";

import { visualizationConfig } from "@assets/visualizationConfig";
import { useTooltipState, useVisualizationStore } from "@store/store";

import type { DeckLayer } from "./useDeckGL.types";
import type { RGBAColor } from "@deck.gl/core";
import type { PointData } from "./usePointRendering.types";

import marsLocaleData from "@assets/marsLocaleData.json";

function hexToRGB(hex: string): RGBAColor {
  const [r, g, b] = hex.match(/\w\w/g)!.map((c) => parseInt(c, 16));
  return [r, g, b];
}

function getPickDistance(
  cursor: { x: number; y: number },
  data: { x: number; y: number },
) {
  const diffX = cursor.x - data.x;
  const diffY = cursor.y - data.y;
  return Math.sqrt(diffX * diffX + diffY * diffY);
}

const usePointRendering = () => {
  const { mountains, missionSites } = marsLocaleData as {
    mountains: PointData[];
    missionSites: PointData[];
  };
  const { pointLayers } = visualizationConfig;
  const { drawMountains, drawMissionSites, drawPointSection, master } =
    useVisualizationStore();
  const { updateTooltipData } = useTooltipState();

  const createPointLayers = useCallback((): DeckLayer[] => {
    const result: DeckLayer[] = [];
    if (!master || !drawPointSection) return [];

    if (drawMountains) {
      result.push(
        new ScatterplotLayer<PointData>({
          id: `point-mountains`,
          //@ts-expect-error deckgl and its dumbass types
          data: mountains,
          getPosition: (d: PointData) =>
            [d.point.x, d.point.y] as [number, number],
          getFillColor: hexToRGB(pointLayers[0].legend.color),
          getLineColor: [0, 255, 0],
          getLineWidth: 5,
          radiusScale: 20,
          radiusMinPixels: 2,
          radiusMaxPixels: 30,
          filled: true,
          stroked: false,
          pickable: true,
          onHover: (info) => {
            if (info.object && info.x && info.y && info.coordinate) {
              const data = info.object as unknown as PointData;

              //@ts-expect-error viewport exists, but not in the type
              const zoom = info.viewport.zoom;
              const pickRadius = 60 + 10 * zoom;

              const infoPixPoint = { x: info.x, y: info.y };
              //@ts-expect-error viewport exists, but not in the type
              const dataPixPoint = info.viewport.project([
                data.point.x,
                data.point.y,
              ]);

              const pixDist = getPickDistance(infoPixPoint, {
                x: dataPixPoint[0],
                y: dataPixPoint[1],
              });
              if (pixDist > pickRadius) {
                updateTooltipData(null);
                return;
              }

              updateTooltipData({
                point: { x: info.x, y: info.y },
                data: {
                  name: data.name,
                  description: data.description ?? "",
                },
              });
            } else {
              updateTooltipData(null);
            }
          },
        }),
      );
    }
    if (drawMissionSites) {
      result.push(
        new ScatterplotLayer<PointData>({
          id: `point-mission-sites`,
          //@ts-expect-error deckgl you back of decks, tf is ths error
          data: missionSites,
          getPosition: (d: PointData) =>
            [d.point.x, d.point.y] as [number, number],
          getFillColor: hexToRGB(pointLayers[1].legend.color),
          getLineColor: [0, 255, 0],
          getLineWidth: 5,
          radiusScale: 20,
          radiusMinPixels: 2,
          radiusMaxPixels: 30,
          filled: true,
          stroked: false,
          pickable: true,
          onHover: (info) => {
            if (info.object && info.x && info.y) {
              const data = info.object as unknown as PointData;
              updateTooltipData({
                point: { x: info.x, y: info.y },
                data: {
                  name: data.name,
                  description: data.description ?? "",
                },
              });
            } else {
              updateTooltipData(null);
            }
          },
        }),
      );
    }
    return result;
  }, [
    drawMissionSites,
    drawMountains,
    drawPointSection,
    master,
    missionSites,
    mountains,
    pointLayers,
    updateTooltipData,
  ]);

  return { createPointLayers };
};
export default usePointRendering;
