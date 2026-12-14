import type React from "react";
import { createContext, useCallback, useContext, useState } from "react";
import type { ToolboxFile } from "./fileTypes";

interface FileTransferContextValue {
  pendingFile: ToolboxFile | null;
  setPendingFile: (file: ToolboxFile | null) => void;
  consumePendingFile: () => ToolboxFile | null;
}

const FileTransferContext = createContext<FileTransferContextValue>({
  pendingFile: null,
  setPendingFile: () => {},
  consumePendingFile: () => null,
});

export function FileTransferProvider({ children }: { children: React.ReactNode }) {
  const [pendingFile, setPendingFileState] = useState<ToolboxFile | null>(null);

  const setPendingFile = useCallback((file: ToolboxFile | null) => {
    setPendingFileState(file);
  }, []);

  const consumePendingFile = useCallback(() => {
    const current = pendingFile;
    if (current) {
      setPendingFileState(null);
    }
    return current;
  }, [pendingFile]);

  return (
    <FileTransferContext.Provider value={{ pendingFile, setPendingFile, consumePendingFile }}>
      {children}
    </FileTransferContext.Provider>
  );
}

export function useFileTransfer(): FileTransferContextValue {
  return useContext(FileTransferContext);
}
