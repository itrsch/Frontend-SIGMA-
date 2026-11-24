import { useEffect, useEffectEvent } from 'react';
import { subscribePageResume } from '../utils/pageResume';

export function usePageResume(callback) {
  const refresh = useEffectEvent(callback);
  useEffect(() => subscribePageResume(() => refresh()), []);
}
