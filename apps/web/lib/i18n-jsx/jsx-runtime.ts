// JSX runtime that shows every text in the chosen language.
import { translateProps } from '@migrantguard/app-core';
import type { ElementType, Key } from 'react';
import * as react from 'react/jsx-runtime';

export { Fragment } from 'react/jsx-runtime';
export type { JSX } from 'react/jsx-runtime';

export const jsx = (type: ElementType, props: unknown, key?: Key) =>
  react.jsx(type, translateProps(type, props), key);
export const jsxs = (type: ElementType, props: unknown, key?: Key) =>
  react.jsxs(type, translateProps(type, props), key);
