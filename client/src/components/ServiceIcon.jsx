import React from 'react';
import {
  Zap,
  Droplets,
  Hammer,
  GlassWater,
  Utensils,
  Wind,
  Cctv,
  KeyRound,
  Truck,
  Wrench,
} from 'lucide-react';

const ICON_MAP = {
  Zap,
  Droplets,
  Hammer,
  GlassWater,
  Utensils,
  Wind,
  Cctv,
  KeyRound,
  Truck,
};

export default function ServiceIcon({ name, className = 'w-6 h-6' }) {
  const Icon = ICON_MAP[name] || Wrench;
  return <Icon className={className} />;
}
