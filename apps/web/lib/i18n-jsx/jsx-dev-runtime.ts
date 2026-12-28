// The same as ./jsx-runtime, for development builds.
import { translateProps } from '@migrantguard/app-core';
import type { ElementType, Key } from 'react';
import * as react from 'react/jsx-dev-runtime';

export { Fragment } from 'react/jsx-dev-runtime';
export type { JSX } from 'react/jsx-dev-runtime';

type Rest = [isStatic: boolean, source?: unknown, self?: unknown];

export const jsxDEV = (type: ElementType, props: unknown, key: Key | undefined, ...rest: Rest) =>
  (react.jsxDEV as (...args: unknown[]) => unknown)(type, translateProps(type, props), key, ...rest);
