import { useState } from 'react';
import { HighlightScript } from '../types';


export const useGemini = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const generateHighlightScript = async (
    prompt: string,
    fileOrBase64: File | string,
    mimeType: string
  ): Promise<HighlightScript | null> => {
    setLoading(true);
    setError(null);

    try {
      let body;
      const headers: Record<string, string> = {};

      if (fileOrBase64 instanceof File) {
        const formData = new FormData();
        formData.append('prompt', prompt);
        formData.append('file', fileOrBase64);
        formData.append('mimeType', mimeType);
        body = formData;
        // Content-Type header is set automatically by browser for FormData
      } else {
        // Legacy base64 support (or if client prefers sending base64)
        body = JSON.stringify({
          prompt,
          imageBase64: fileOrBase64,
          mimeType,
        });
        headers['Content-Type'] = 'application/json';
      }

      const response = await fetch('/api/generate', { // Use relative path (Vite proxy)
        method: 'POST',
        headers,
        body,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server error: ${response.statusText}`);
      }

      const script: HighlightScript = await response.json();
      return script;
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(`Failed to generate script. ${errorMessage}`);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, generateHighlightScript };
};
