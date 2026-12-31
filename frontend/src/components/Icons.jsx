import React from 'react';

const base = {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
};

export const BoxIcon = ({ size = 16, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="m3.3 7 8.7 5 8.7-5" />
        <path d="M12 22V12" />
    </svg>
);

export const PlusIcon = ({ size = 16, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="M5 12h14" />
        <path d="M12 5v14" />
    </svg>
);

export const ScanIcon = ({ size = 16, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="M3 7V5a2 2 0 0 1 2-2h2" />
        <path d="M17 3h2a2 2 0 0 1 2 2v2" />
        <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
        <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
        <path d="M7 12h10" />
    </svg>
);

export const ActivityIcon = ({ size = 16, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="M3 12h4l3-9 4 18 3-9h4" />
    </svg>
);

export const DownloadIcon = ({ size = 15, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <path d="m7 10 5 5 5-5" />
        <path d="M12 15V3" />
    </svg>
);

export const UploadIcon = ({ size = 24, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <path d="m17 8-5-5-5 5" />
        <path d="M12 3v12" />
    </svg>
);

export const LogoutIcon = ({ size = 15, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <path d="m16 17 5-5-5-5" />
        <path d="M21 12H9" />
    </svg>
);

export const AlertIcon = ({ size = 15, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
    </svg>
);

export const MessageIcon = ({ size = 20, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    </svg>
);

export const CloseIcon = ({ size = 18, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
    </svg>
);

export const SendIcon = ({ size = 16, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
    </svg>
);

export const ShieldIcon = ({ size = 16, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
    </svg>
);

export const LayersIcon = ({ size = 16, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
        <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
        <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
    </svg>
);

export const FileIcon = ({ size = 14, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
        <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    </svg>
);

export const ArrowDownLeftIcon = ({ size = 14, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="M17 7 7 17" />
        <path d="M17 17H7V7" />
    </svg>
);

export const ArrowUpRightIcon = ({ size = 14, className = '' }) => (
    <svg {...base} width={size} height={size} className={className}>
        <path d="M7 17 17 7" />
        <path d="M7 7h10v10" />
    </svg>
);
