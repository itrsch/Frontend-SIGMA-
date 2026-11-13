import { useEffect } from 'react';
import { subscribePageResume } from '../utils/pageResume';

export function usePageResume(callback) {
  useEffect(() => subscribePageResume(callback), [callback]);
}
