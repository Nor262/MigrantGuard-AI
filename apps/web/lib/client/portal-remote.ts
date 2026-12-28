// This tab's server account for the portal.
import { createRemote } from '@migrantguard/app-core';
import { api } from './api';

export const remote = createRemote((path, init) => api(path, init));
