import Svg, { Path } from 'react-native-svg';

// The design's own 24×24 line icons, copied path for path.
const PATHS = {
  alert: 'M12 3l10 18H2z M12 10v5 M12 18v.5',
  close: 'M6 6l12 12 M18 6L6 18',
  file: 'M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6',
  check: 'M5 12l5 5 9-10',
  swap: 'M7 4l-4 4 4 4 M3 8h14 M17 20l4-4-4-4 M21 16H7',
  plus: 'M12 5v14 M5 12h14',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2',
  pulse: 'M3 12h4l3-8 4 16 3-8h4',
  chat: 'M4 5h16v11H9l-5 4z',
  folder: 'M3 6h7l2 2h9v11H3z',
  bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4z M10 21h4',
  people:
    'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 20c0-3 2.7-5 6-5s6 2 6 5 M17 11a2.5 2.5 0 1 0 0-5 M21 19c0-2.3-1.6-4-4-4.4',
  bars: 'M4 20V10 M10 20V4 M16 20v-8 M22 20H2',
  grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  wallet: 'M3 7h17v13H3z M3 7l3-3h12v3 M16 13h2',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  lock: 'M6 11h12v10H6z M8 11V8a4 4 0 0 1 8 0v3',
  flag: 'M5 21V4 M5 4h12l-2 4 2 4H5',
  layers: 'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5',
  inbox: 'M3 13l3-8h12l3 8v6H3z M3 13h5l1 3h6l1-3h5',
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M15.5 8.5l-2 5-5 2 2-5z',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c0-4 3.6-6 8-6s8 2 8 6',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 14h10l1-14',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  mail: 'M4 6h16v12H4z M4 7l8 6 8-6',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  back: 'M15 6l-6 6 6 6',
  erase: 'M9 6h11v12H9l-6-6z M12 9.5l5 5 M17 9.5l-5 5',
  key: 'M8 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 12h9 M18 12v3 M21 12v3',
  star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.2 6.1L12 16.7l-5.5 3 1.2-6.1-4.5-4.2 6.1-.8z',
};

export type IconName = keyof typeof PATHS;

export function Icon(props: { name: IconName; size: number; color: string; filled?: boolean }) {
  return (
    <Svg
      width={props.size}
      height={props.size}
      viewBox="0 0 24 24"
      fill={props.filled ? props.color : 'none'}
    >
      <Path
        d={PATHS[props.name]}
        stroke={props.color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
