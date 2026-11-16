/** Identified face in an event album. */
export type AlbumPerson = {
  id: string;
  name: string;
  cropUrl: string;
  photosCount: number;
  isHidden: boolean;
};

export const ALBUM_PERSON_NAME_MAX = 60;
