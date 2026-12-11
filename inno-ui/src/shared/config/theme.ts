import { alpha, createTheme } from '@mui/material/styles';

const color = {
  primaryMain: '#146C80',
  primaryDark: '#0E5160',
  primaryLight: '#E5F3F6',
  secondaryMain: '#C96B5A',
  secondaryDark: '#A35345',
  secondaryLight: '#F8E7E3',
  successMain: '#8A9468',
  successDark: '#5C6544',
  successLight: '#F3F5EE',
  background: '#F4F7F8',
  paper: '#FFFFFF',
  text: '#1A2A32',
  textMuted: '#5C6E78',
  divider: '#D5DEE3',
  contrast: '#FFFFFF',
} as const;

const spacingUnit = 8;
const shapeRadius = 12;
const controlRadius = 10;
const fontWeightMedium = 500;
const fontWeightSemibold = 600;
const tightTracking = '-0.02em';
const borderWidth = '1px';
const accentWidth = '3px';
const overlayAlpha = 0.12;
const fieldBasis = '16rem';
const fieldSetBasis = '22rem';
const filterBasis = '11rem';
const catalogRows = 3;
const catalogCardHeight = 146;
const catalogGap = spacingUnit * 2;
const snackbarDuration = 2500;

const grid = {
  one: '1fr',
  two: 'minmax(0, 1fr) minmax(0, 1fr)',
  detail: 'minmax(6.5rem, 0.7fr) minmax(0, 1.3fr)',
  fullSpan: '1 / -1',
  fields: `repeat(auto-fit, minmax(min(100%, ${fieldBasis}), 1fr))`,
  fieldSets: `repeat(auto-fit, minmax(min(100%, ${fieldSetBasis}), 1fr))`,
  filters: `repeat(auto-fit, minmax(min(100%, ${filterBasis}), 1fr))`,
  doctorCards: 'repeat(auto-fit, minmax(min(100%, 16rem), 1fr))',
  servicePair: 'repeat(2, minmax(0, 1fr))',
  serviceTriple: 'repeat(3, minmax(0, 1fr))',
  actions: 'repeat(auto-fit, minmax(min(100%, 16rem), 1fr))',
} as const;

function hairline(borderColor: string): string {
  return `${borderWidth} solid ${borderColor}`;
}

function accent(borderColor: string): string {
  return `${accentWidth} solid ${borderColor}`;
}

type ClinicLayout = {
  contentMaxWidth: number;
  formMaxWidth: number;
  fieldBasis: string;
  introMaxWidth: number;
  controlRadius: number;
  pageMinHeight: string;
  fullHeight: string;
  circle: string;
  none: string;
  flexFixed: string;
  flexFill: string;
  lineClamp: number;
  catalogMinHeight: string;
  contrastHover: string;
  motion: {
    fade: string;
  };
  opacity: {
    solid: number;
    unavailable: number;
    inactive: number;
    busy: number;
  };
  icon: {
    field: number;
    action: number;
    photo: number;
  };
  lineHeight: {
    tight: number;
    snug: number;
    body: number;
  };
  fontWeight: {
    medium: number;
    semibold: number;
  };
  grid: typeof grid;
  hairline: (borderColor: string) => string;
  accent: (borderColor: string) => string;
};

declare module '@mui/material/styles' {
  interface Theme {
    layout: ClinicLayout;
  }

  interface ThemeOptions {
    layout?: ClinicLayout;
  }
}

const layout: ClinicLayout = {
  contentMaxWidth: 1120,
  formMaxWidth: 768,
  fieldBasis,
  introMaxWidth: 640,
  controlRadius,
  pageMinHeight: '100vh',
  fullHeight: '100%',
  circle: '50%',
  none: 'none',
  flexFixed: '0 0 auto',
  flexFill: '1 1 auto',
  lineClamp: 2,
  catalogMinHeight: `calc(${catalogRows} * ${catalogCardHeight}px + ${catalogRows - 1} * ${catalogGap}px)`,
  contrastHover: alpha(color.contrast, overlayAlpha),
  motion: {
    fade: '180ms ease',
  },
  opacity: {
    solid: 1,
    unavailable: 0.55,
    inactive: 0.6,
    busy: 0.72,
  },
  icon: {
    field: 22,
    action: 28,
    photo: 72,
  },
  lineHeight: {
    tight: 1.2,
    snug: 1.5,
    body: 1.6,
  },
  fontWeight: {
    medium: fontWeightMedium,
    semibold: fontWeightSemibold,
  },
  grid,
  hairline,
  accent,
};

export const theme = createTheme({
  spacing: spacingUnit,
  palette: {
    primary: {
      main: color.primaryMain,
      dark: color.primaryDark,
      light: color.primaryLight,
      contrastText: color.contrast,
    },
    secondary: {
      main: color.secondaryMain,
      dark: color.secondaryDark,
      light: color.secondaryLight,
      contrastText: color.contrast,
    },
    success: {
      main: color.successMain,
      dark: color.successDark,
      light: color.successLight,
      contrastText: color.contrast,
    },
    background: {
      default: color.background,
      paper: color.paper,
    },
    text: {
      primary: color.text,
      secondary: color.textMuted,
    },
    divider: color.divider,
  },
  typography: {
    fontFamily:
      "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    fontWeightMedium,
    h4: {
      fontWeight: fontWeightSemibold,
      letterSpacing: tightTracking,
    },
    h6: {
      fontWeight: fontWeightSemibold,
    },
    button: {
      textTransform: 'none',
      fontWeight: fontWeightSemibold,
    },
  },
  shape: {
    borderRadius: shapeRadius,
  },
  layout,
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          height: layout.fullHeight,
        },
        body: {
          minHeight: layout.fullHeight,
        },
        '#root': {
          minHeight: layout.fullHeight,
        },
      },
    },
    MuiAppBar: {
      defaultProps: {
        color: 'primary',
        position: 'sticky',
        elevation: 0,
      },
      styleOverrides: {
        root: {
          boxShadow: layout.none,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: fontWeightSemibold,
          borderRadius: controlRadius,
        },
        contained: {
          boxShadow: layout.none,
          '&:hover': {
            boxShadow: layout.none,
          },
        },
      },
    },
    MuiSnackbar: {
      defaultProps: {
        anchorOrigin: { vertical: 'bottom', horizontal: 'center' },
        autoHideDuration: snackbarDuration,
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          minWidth: 0,
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          boxSizing: 'border-box',
          minWidth: 0,
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          flexWrap: 'wrap',
          gap: spacingUnit,
        },
      },
    },
    MuiFormControl: {
      styleOverrides: {
        root: {
          minWidth: 0,
          maxWidth: '100%',
        },
      },
    },
  },
});
