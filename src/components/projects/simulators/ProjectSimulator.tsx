import type { SimulatorId } from "@/types/project";
import { AxleInterlockSim } from "./AxleInterlockSim";
import { RailwayGateSim } from "./RailwayGateSim";

/** Picks the interactive simulator named in a project's `simulator` field. */
export function ProjectSimulator({ id }: { id: SimulatorId }) {
  switch (id) {
    case "railway-gate":
      return <RailwayGateSim />;
    case "axle-interlock":
      return <AxleInterlockSim />;
  }
}
