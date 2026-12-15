const Icon = ({ children }) => (
    <svg
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        {children}
    </svg>
);

export const Cross = () => (
    <Icon>
        <path d="M6 6l12 12M18 6L6 18" />
    </Icon>
);
export const PauseIcon = () => (
    <Icon>
        <path d="M8 5v14M16 5v14" />
    </Icon>
);
export const SoundOn = () => (
    <Icon>
        <path d="M4 9v6h4l5 4V5L8 9H4zM17 9a4 4 0 010 6" />
    </Icon>
);
export const SoundOff = () => (
    <Icon>
        <path d="M4 9v6h4l5 4V5L8 9H4zM17 9.5l5 5M22 9.5l-5 5" />
    </Icon>
);
export const Help = () => (
    <Icon>
        <path d="M8.5 8.5a3.5 3.5 0 116 2.4c-1.2 1.1-2.5 1.6-2.5 3.6M12 19v.01" />
    </Icon>
);
