import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
  Thermometer,
  Wind,
  type LucideIcon,
} from 'lucide-react';
import type { WeatherKind } from '../lib/weather';

const ICONS: Record<WeatherKind, { Icon: LucideIcon; color: string }> = {
  sun: { Icon: Sun, color: 'text-gold' },
  moon: { Icon: Moon, color: 'text-ink-soft' },
  'partly-day': { Icon: CloudSun, color: 'text-gold' },
  'partly-night': { Icon: CloudMoon, color: 'text-ink-soft' },
  cloud: { Icon: Cloud, color: 'text-ink-faint' },
  rain: { Icon: CloudRain, color: 'text-teal' },
  storm: { Icon: CloudLightning, color: 'text-teal' },
  snow: { Icon: CloudSnow, color: 'text-teal' },
  fog: { Icon: CloudFog, color: 'text-ink-faint' },
  wind: { Icon: Wind, color: 'text-teal' },
  thermo: { Icon: Thermometer, color: 'text-ink-soft' },
};

export default function WeatherIcon({ kind, className = 'h-5 w-5' }: { kind: WeatherKind; className?: string }) {
  const { Icon, color } = ICONS[kind] ?? ICONS.sun;
  return <Icon aria-hidden className={`${className} ${color}`} strokeWidth={2} />;
}
