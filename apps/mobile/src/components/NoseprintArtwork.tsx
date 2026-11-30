import Svg, { Circle, Path } from 'react-native-svg';

type Props = {
  size?: number;
  color?: string;
};

export function NoseprintArtwork({
  size = 94,
  color = '#D5F29F',
}: Props) {
  return (
    <Svg width={size} height={size * 0.78} viewBox="0 0 120 94" fill="none">
      <Path
        d="M29 26C35 15 46 9 60 9s25 6 31 17l13 24c8 15-2 34-19 35-8 0-15-3-25-3s-17 3-25 3c-17-1-27-20-19-35l13-24Z"
        fill={color}
      />
      <Path
        d="M32 43c0-7 6-13 13-13 5 0 9 3 12 8l-8 13c-5 8-17 3-17-8Zm56 0c0-7-6-13-13-13-5 0-9 3-12 8l8 13c5 8 17 3 17-8Z"
        fill="#173128"
      />
      <Path
        d="M52 56c0-4 4-7 8-7s8 3 8 7c0 3-2 6-5 7v7c0 6-6 10-11 7-4-2-5-7-2-10l5-5c-2-1-3-3-3-6Z"
        fill="#173128"
      />
      <Path
        d="M23 51c2-7 5-13 9-18m56 0c4 5 7 11 9 18M30 68c3 7 9 11 16 11m44-11c-3 7-9 11-16 11"
        stroke="#173128"
        strokeLinecap="round"
        strokeOpacity=".22"
        strokeWidth="2"
      />
      <Circle cx="60" cy="5" r="2" fill={color} fillOpacity=".56" />
      <Circle cx="106" cy="29" r="2" fill={color} fillOpacity=".56" />
      <Circle cx="14" cy="35" r="2" fill={color} fillOpacity=".56" />
    </Svg>
  );
}
