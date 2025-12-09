import { createTheme } from '@mantine/core';
import type { MantineColorsTuple } from '@mantine/core';

// Custom color palette matching the existing design
const cyan: MantineColorsTuple = [
  '#e6f7fb',
  '#d0eff7',
  '#9ee0ed',
  '#6ad1e3',
  '#3fc3da',
  '#24bad5',
  '#0fb3d4', // Base color
  '#0a9eb9',
  '#068ba3',
  '#00778d',
];

const green: MantineColorsTuple = [
  '#f4fef0',
  '#e8fce0',
  '#d1f9c1',
  '#b9f59f',
  '#a5ff90', // Base color
  '#8fe971',
  '#7bd354',
  '#5fb93c',
  '#4a9f2b',
  '#35851a',
];

const red: MantineColorsTuple = [
  '#ffe9ef',
  '#ffd3df',
  '#ffa5bd',
  '#ff739a',
  '#ff628c', // Base color
  '#ff3869',
  '#ff1f56',
  '#e5003f',
  '#cc0038',
  '#b30031',
];

export const theme = createTheme({
  primaryColor: 'cyan',
  colors: {
    cyan,
    green,
    red,
    dark: [
      '#d6deeb', // text
      '#9effff', // bright text
      '#5fb3d4', // medium blue
      '#5a6c74', // disabled
      '#193549', // background
      '#122738', // card background
      '#0d3a58', // border
      '#0a2d45', // darker border
      '#071f2f', // darkest
      '#05161f', // deepest
    ],
  },
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  fontFamilyMonospace: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, monospace',

  defaultRadius: 'md',

  components: {
    Button: {
      defaultProps: {
        radius: 'md',
      },
    },
    Paper: {
      defaultProps: {
        radius: 'md',
        shadow: 'md',
      },
      styles: {
        root: {
          backgroundColor: '#122738',
          border: '1px solid #0d3a58',
        },
      },
    },
    Card: {
      defaultProps: {
        radius: 'md',
        shadow: 'md',
      },
      styles: {
        root: {
          backgroundColor: '#122738',
          border: '1px solid #0d3a58',
        },
      },
    },
    Modal: {
      styles: {
        content: {
          backgroundColor: '#122738',
          border: '1px solid #0d3a58',
        },
        header: {
          backgroundColor: '#122738',
        },
        body: {
          backgroundColor: '#122738',
        },
      },
    },
    Select: {
      styles: {
        input: {
          backgroundColor: '#0d3a58',
          border: '1px solid #0d3a58',
          color: '#d6deeb',
          '&:focus': {
            borderColor: '#5fb3d4',
          },
        },
      },
    },
    Table: {
      styles: {
        table: {
          backgroundColor: 'transparent',
        },
        th: {
          color: '#9effff',
          borderBottom: '1px solid #0d3a58',
        },
        td: {
          color: '#5fb3d4',
          borderBottom: '1px solid rgba(13, 58, 88, 0.5)',
        },
      },
    },
  },
});
