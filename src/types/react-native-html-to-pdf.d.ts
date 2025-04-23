declare module 'react-native-html-to-pdf' {
  export interface Options {
    html: string;
    fileName?: string;
    directory?: string;
    base64?: boolean;
  }

  export interface Response {
    filePath: string;
    base64?: string;
  }

  export default function convert(options: Options): Promise<Response>;
} 