// src/ulde/constants/ulde-constant.ts

export const ULDE_DEFAULT_PAGE_ID = 'index';
export const ULDE_DEFAULT_DOCUMENT: ULDEResolvedDocumentIdentity = {
  bookId: '16e7136f-fc74-48ea-9d9e-41e52f400391',
  resourceId: '53d50d4b-edd3-4bc0-ba1e-db12f2ac8dba',
  pageId: 'index'
}

export type ULDEThemeName = 'light' | 'dark';
export const ULDE_DARK_THEME: ULDEThemeName = 'dark';
export const ULDE_LIGHT_THEME: ULDEThemeName = 'light';
export const ULDE_DEFAULT_THEME: ULDEThemeName = ULDE_DARK_THEME;

/* ---------------------------------------------------------
   Mermaid Theme Configs
--------------------------------------------------------- */
// Mermaid dark theme

import type { MermaidConfig } from 'mermaid';
import { ULDEResolvedDocumentIdentity } from '../resources/resolvers/ulde-document-resolver.types';
export const ULDEMermaidDarkThemeConfig: MermaidConfig = {
  startOnLoad: false,
  securityLevel: 'strict',
  theme: 'neo-dark',
  look: 'neo',
  themeVariables: {
    fontSize: '18px',
    fontFamily: 'Trebuchet MS, Verdana, Arial, Sans-Serif',
    primaryColor: '#2d3748',
    primaryTextColor: '#e2e8f0',
    primaryBorderColor: '#63b3ed',
    secondaryColor: '#4a5568',
    tertiaryColor: '#2c5282',
    lineColor: '#63b3ed',
    nodeTextSize: '20px',
    edgeLabelFontSize: '14px',
    labelTextSize: '16px',
    background: '#1e1e1e',
    clusterBkg: '#2d3748',
    clusterBorder: '#63b3ed'
  },
  flowchart: { htmlLabels: true, curve: 'linear' },
  state: { radius: 10 },
  sequence: { noteFontSize: '20px' }
};

// Mermaid light theme
export const ULDEMermaidLightThemeConfig: MermaidConfig = {
  startOnLoad: false,
  securityLevel: 'strict',
  theme: 'neo',
  look: 'neo',
  themeVariables: {
    fontSize: '16px',
    fontFamily: 'Trebuchet MS, Verdana, Arial, Sans-Serif',
    primaryColor: '#f0f9ff',
    primaryTextColor: '#1a202c',
    primaryBorderColor: '#3182ce',
    secondaryColor: '#bee3f8',
    tertiaryColor: '#90cdf4',
    lineColor: '#3182ce',
    nodeTextSize: '18px',
    edgeLabelFontSize: '14px',
    labelTextSize: '16px',
    background: '#ffffff',
    clusterBkg: '#edf2f7',
    clusterBorder: '#3182ce'
  },
  flowchart: { htmlLabels: true, curve: 'basis' }
};


