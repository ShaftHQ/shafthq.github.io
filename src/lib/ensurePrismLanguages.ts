import { Prism } from 'prism-react-renderer';
import prismIncludeLanguages from '@theme/prism-include-languages';

let registered = false;

export function ensurePrismLanguages(): void {
  if (registered) return;
  prismIncludeLanguages(Prism);
  registered = true;
}
