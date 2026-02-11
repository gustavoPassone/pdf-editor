export interface TextBlock {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  fontSize: number;
  fontFamily: string;
  pageNumber: number;
  isDeleted?: boolean;
}

export interface PDFMetadata {
  numPages: number;
  fileName: string;
}

export enum Tool {
  SELECT = 'SELECT',
  TEXT = 'TEXT',
  ERASER = 'ERASER',
}

// Minimal type definition for PDF.js library usage
export interface PDFPageProxy {
  getViewport: (params: { scale: number }) => PDFViewport;
  render: (params: any) => any;
  getTextContent: () => Promise<PDFTextContent>;
  pageNumber: number;
}

export interface PDFViewport {
  width: number;
  height: number;
  scale: number;
  transform: number[];
  viewBox: number[];
}

export interface PDFTextContent {
  items: PDFTextItem[];
  styles: any;
}

export interface PDFTextItem {
  str: string;
  dir: string;
  width: number;
  height: number;
  transform: number[];
  fontName: string;
  hasEOL: boolean;
}
