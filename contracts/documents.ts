// Local interfaces for the checked-in vendor bundle. No vendor scripts are compiled.
export type { WorkspaceLanguage as DocumentLanguage } from './language.js';

interface WordNode { readonly constructor: Function }
type WordConstructor = new (options:Record<string,unknown>) => WordNode;
export interface DocumentLibrary {
  Document:WordConstructor; Paragraph:WordConstructor; TextRun:WordConstructor; Footer:WordConstructor;
  Table:WordConstructor; TableRow:WordConstructor; TableCell:WordConstructor;
  Packer:{toBuffer(document:WordNode):Promise<Buffer>};
  HeadingLevel:Record<string,string>;
  AlignmentType:Record<string,string>;
  WidthType:Record<string,string>;
  ShadingType:Record<string,string>; PageOrientation:Record<string,string>;
  PageNumber:Record<string,string>;
}
export interface ZipEntry {
  dir:boolean;
  async(format:'string'):Promise<string>;
  async(format:'nodebuffer'):Promise<Buffer>;
}
export interface ZipArchive {
  files:Record<string,ZipEntry>;
  file(name:string):ZipEntry | null;
  generateNodeStream(options:{streamFiles:boolean;compression:string}):import('node:stream').Readable;
  file(name:string, data:string | Uint8Array | import('node:stream').Readable):ZipArchive;
  generateAsync(options:{type:'nodebuffer'}):Promise<Buffer>;
}
export interface ZipLibrary {
  new ():ZipArchive;
  loadAsync(buffer:Uint8Array):Promise<ZipArchive>;
}
