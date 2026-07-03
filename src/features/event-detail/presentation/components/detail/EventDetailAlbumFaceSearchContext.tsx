import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type EventDetailAlbumFaceSearchOverlayState = {
  isFabVisible: boolean;
  onFabPress: () => void;
  isUploadSheetOpen: boolean;
  onUploadSheetClose: () => void;
  onGoToProfile: () => void;
};

type EventDetailAlbumFaceSearchContextValue = {
  isFaceSearchActive: boolean;
  setFaceSearchActive: (active: boolean) => void;
  overlay: EventDetailAlbumFaceSearchOverlayState | null;
  setOverlay: (overlay: EventDetailAlbumFaceSearchOverlayState | null) => void;
};

const EventDetailAlbumFaceSearchContext = createContext<EventDetailAlbumFaceSearchContextValue | null>(
  null,
);

export function EventDetailAlbumFaceSearchProvider({ children }: { children: ReactNode }) {
  const [isFaceSearchActive, setFaceSearchActive] = useState(false);
  const [overlay, setOverlayState] = useState<EventDetailAlbumFaceSearchOverlayState | null>(null);
  const setOverlay = useCallback((next: EventDetailAlbumFaceSearchOverlayState | null) => {
    setOverlayState(next);
  }, []);
  const value = useMemo(
    () => ({ isFaceSearchActive, setFaceSearchActive, overlay, setOverlay }),
    [isFaceSearchActive, overlay, setOverlay],
  );
  return (
    <EventDetailAlbumFaceSearchContext.Provider value={value}>
      {children}
    </EventDetailAlbumFaceSearchContext.Provider>
  );
}

export function useEventDetailAlbumFaceSearchActive(): boolean {
  return useContext(EventDetailAlbumFaceSearchContext)?.isFaceSearchActive ?? false;
}

export function useEventDetailAlbumFaceSearchActiveSetter():
  | ((active: boolean) => void)
  | undefined {
  return useContext(EventDetailAlbumFaceSearchContext)?.setFaceSearchActive;
}

export function useEventDetailAlbumFaceSearchOverlaySetter():
  | ((overlay: EventDetailAlbumFaceSearchOverlayState | null) => void)
  | undefined {
  return useContext(EventDetailAlbumFaceSearchContext)?.setOverlay;
}

export function useEventDetailAlbumFaceSearchOverlay():
  EventDetailAlbumFaceSearchOverlayState | null {
  return useContext(EventDetailAlbumFaceSearchContext)?.overlay ?? null;
}
