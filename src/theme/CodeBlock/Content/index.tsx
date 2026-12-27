import React, { type ReactNode } from 'react';
import OriginalCodeBlockContent from '@theme-original/CodeBlock/Content';
import type { Props } from '@theme/CodeBlock/Content';
import { ensurePrismLanguages } from '@site/src/lib/ensurePrismLanguages';

ensurePrismLanguages();

export default function CodeBlockContent(props: Props): ReactNode {
  return <OriginalCodeBlockContent {...props} />;
}
