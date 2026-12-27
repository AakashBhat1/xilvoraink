import { createContext, useContext, type ReactNode } from 'react';
import { useReaderLibraryState, type ReaderLibrary } from '../account/reader';

const LibraryContext = createContext<ReaderLibrary | undefined>(undefined);

export function LibraryProvider({ children }: { children: ReactNode }) {
  return <LibraryContext.Provider value={useReaderLibraryState()}>{children}</LibraryContext.Provider>;
}

export function useLibrary(): ReaderLibrary {
  const library = useContext(LibraryContext);
  if (!library) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return library;
}
