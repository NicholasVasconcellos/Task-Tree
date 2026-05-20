import React from 'react';

export type IconProps = { size?: number } & React.SVGProps<SVGSVGElement>;

// Factory: wraps SVG children into a line-style icon component
function makeIcon(paths: React.ReactNode, viewBox = '0 0 24 24') {
  return function Icon({ size = 16, ...rest }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox={viewBox}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...rest}
      >
        {paths}
      </svg>
    );
  };
}

export const Icons = {
  Tasks:    makeIcon(<><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>),
  Projects: makeIcon(<><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>),
  Planning: makeIcon(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></>),
  Ideas:    makeIcon(<><path d="M9 18h6" /><path d="M10 22h4" /><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2v.3h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z" /></>),
  Log:      makeIcon(<><path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h10" /><circle cx="19" cy="18" r="1.4" /></>),
  Plus:     makeIcon(<><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>),
  Minus:    makeIcon(<line x1="5" y1="12" x2="19" y2="12" />),
  Search:   makeIcon(<><circle cx="11" cy="11" r="7" /><line x1="20" y1="20" x2="16.5" y2="16.5" /></>),
  Filter:   makeIcon(<><polygon points="4 4 20 4 14 12 14 19 10 21 10 12 4 4" /></>),
  Close:    makeIcon(<><line x1="6" y1="6" x2="18" y2="18" /><line x1="6" y1="18" x2="18" y2="6" /></>),
  Chevron:  makeIcon(<polyline points="9 6 15 12 9 18" />),
  ChevDown: makeIcon(<polyline points="6 9 12 15 18 9" />),
  Clock:    makeIcon(<><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15.5 14" /></>),
  Calendar: makeIcon(<><rect x="3" y="5" width="18" height="16" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /><line x1="8" y1="3" x2="8" y2="7" /><line x1="16" y1="3" x2="16" y2="7" /></>),
  Link:     makeIcon(<><path d="M10 14a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1 1" /><path d="M14 10a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1-1" /></>),
  Bolt:     makeIcon(<polygon points="13 2 4 14 11 14 9 22 20 10 13 10 13 2" />),
  Spark:    makeIcon(<><path d="M12 2v6" /><path d="M12 16v6" /><path d="M2 12h6" /><path d="M16 12h6" /><path d="M5 5l4 4" /><path d="M15 15l4 4" /><path d="M5 19l4-4" /><path d="M15 9l4-4" /></>),
  Robot:    makeIcon(<><rect x="4" y="8" width="16" height="12" rx="2" /><path d="M9 13v2" /><path d="M15 13v2" /><line x1="12" y1="4" x2="12" y2="8" /><circle cx="12" cy="3" r="1" /></>),
  User:     makeIcon(<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-7 8-7s8 3 8 7" /></>),
  List:     makeIcon(<><line x1="9" y1="6" x2="20" y2="6" /><line x1="9" y1="12" x2="20" y2="12" /><line x1="9" y1="18" x2="20" y2="18" /><circle cx="5" cy="6" r="1" /><circle cx="5" cy="12" r="1" /><circle cx="5" cy="18" r="1" /></>),
  Tree:     makeIcon(<><circle cx="6" cy="6" r="2" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="12" r="2" /><path d="M6 8v4a4 4 0 0 0 4 4h6" /><path d="M16 12h-4" /></>),
  Kanban:   makeIcon(<><rect x="3" y="4" width="5" height="16" rx="1" /><rect x="10" y="4" width="5" height="10" rx="1" /><rect x="17" y="4" width="4" height="13" rx="1" /></>),
  Flag:     makeIcon(<><path d="M4 21V4" /><path d="M4 4h14l-3 5 3 5H4" /></>),
  Arrow:    makeIcon(<><line x1="5" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" /></>),
  AlertTri: makeIcon(<><path d="M12 3l10 18H2z" /><line x1="12" y1="10" x2="12" y2="14" /><circle cx="12" cy="17.5" r="0.8" fill="currentColor" /></>),
  Refresh:  makeIcon(<><polyline points="3 4 3 10 9 10" /><path d="M3 10a9 9 0 0 1 14.5-3l3.5 3" /><polyline points="21 20 21 14 15 14" /><path d="M21 14a9 9 0 0 1-14.5 3l-3.5-3" /></>),
  Wand:     makeIcon(<><line x1="3" y1="21" x2="13" y2="11" /><path d="M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" /><path d="M19 9l.7 1.4 1.3.6-1.3.6-.7 1.4-.7-1.4-1.3-.6 1.3-.6z" /></>),
  Drag:     makeIcon(<><circle cx="9" cy="6" r="1.2" /><circle cx="15" cy="6" r="1.2" /><circle cx="9" cy="12" r="1.2" /><circle cx="15" cy="12" r="1.2" /><circle cx="9" cy="18" r="1.2" /><circle cx="15" cy="18" r="1.2" /></>),
  Block:    makeIcon(<><circle cx="12" cy="12" r="9" /><line x1="5.6" y1="5.6" x2="18.4" y2="18.4" /></>),
  Send:     makeIcon(<><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></>),
  Settings: makeIcon(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></>),
  Sort:     makeIcon(<><path d="M7 4v16" /><polyline points="3 8 7 4 11 8" /><path d="M17 20V4" /><polyline points="13 16 17 20 21 16" /></>),
  Eye:      makeIcon(<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>),
  Columns:  makeIcon(<><rect x="3" y="4" width="18" height="16" rx="1.5" /><line x1="9" y1="4" x2="9" y2="20" /><line x1="15" y1="4" x2="15" y2="20" /></>),
  GripV:    makeIcon(<><circle cx="9" cy="6" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="18" r="1" /></>),
};
