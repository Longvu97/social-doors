import { SupportedFileTypes } from "./types/post.type";

export function mapMimeToSupported(mime?: string): SupportedFileTypes | '' {
  if (!mime) {
    return '';
  }

  const prefix = mime.split('/')[0] as SupportedFileTypes;

  return ['image', 'video'].includes(prefix) ? prefix : '';
}