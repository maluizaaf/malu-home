import {
  Bath,
  BedDouble,
  Home,
  Lamp,
  Sofa,
  Sparkles,
  UtensilsCrossed,
  WashingMachine,
} from "lucide-react";

interface RoomIconProps {
  iconKey: string;
  className?: string;
}

export function RoomIcon({ iconKey, className = "w-5 h-5" }: RoomIconProps) {
  switch (iconKey) {
    case "sofa":
      return <Sofa className={className} aria-hidden="true" />;
    case "bed":
      return <BedDouble className={className} aria-hidden="true" />;
    case "utensils":
      return <UtensilsCrossed className={className} aria-hidden="true" />;
    case "washing-machine":
      return <WashingMachine className={className} aria-hidden="true" />;
    case "bath":
      return <Bath className={className} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className={className} aria-hidden="true" />;
    case "lamp":
      return <Lamp className={className} aria-hidden="true" />;
    default:
      return <Home className={className} aria-hidden="true" />;
  }
}
