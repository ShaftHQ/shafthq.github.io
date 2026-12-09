import React from 'react';
import Content from '@theme-original/DocSidebar/Desktop/Content';
import type ContentType from '@theme/DocSidebar/Desktop/Content';
import type { WrapperProps } from '@docusaurus/types';
import { useLocation } from '@docusaurus/router';
import ProductModeSwitcher from '../../ProductModeSwitcher';

type Props = WrapperProps<typeof ContentType>;

export default function ContentWrapper(props: Props): React.JSX.Element {
  const { pathname } = useLocation();
  const showSwitcher = pathname.startsWith('/chaos') || pathname.startsWith('/shaft');
  return (
    <>
      {showSwitcher ? <ProductModeSwitcher /> : null}
      <Content {...props} />
    </>
  );
}
