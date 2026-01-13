
import React, { useState, useRef, useEffect } from 'react';
import { useGemini } from '../hooks/useGemini';
import { HighlightScript } from '../types';
import Button from './ui/Button';
import Card from './ui/Card';
import Spinner from './ui/Spinner';
import { SparklesIcon } from './icons/SparklesIcon';
import { UploadIcon } from './icons/UploadIcon';

interface HomePageProps {
  onGenerationComplete: (script: HighlightScript, image: string) => void;
  onGenerationError: (error: string) => void;
  initialError: string | null;
}

const HomePage: React.FC<HomePageProps> = ({ onGenerationComplete, onGenerationError, initialError }) => {
  const [prompt, setPrompt] = useState<string>('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(initialError);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { loading, error: apiError, generateHighlightScript } = useGemini();

  useEffect(() => {
    if (apiError) {
      onGenerationError(apiError);
    }
  }, [apiError, onGenerationError]);

  useEffect(() => {
    setLocalError(initialError);
  }, [initialError]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024 * 1024) { // 10GB limit
        setLocalError("File size cannot exceed 10GB.");
        return;
      }
      setMediaFile(file);
      setLocalError(null);

      const objectUrl = URL.createObjectURL(file);
      setMediaPreview(objectUrl);

      // Cleanup previous object URL to avoid memory leaks
      return () => URL.revokeObjectURL(objectUrl);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setLocalError('Please describe the highlights you want to see.');
      return;
    }
    if (!mediaFile || !mediaPreview) {
      setLocalError('Please upload a gameplay video or screenshot.');
      return;
    }
    setLocalError(null);

    const script = await generateHighlightScript(prompt, mediaFile, mediaFile.type);

    if (script) {
      onGenerationComplete(script, mediaPreview); // Note: mediaPreview is now an ObjectURL, might need handling in ResultsPage if it expects base64
    }
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col items-center text-center">
      <h2 className="text-4xl md:text-5xl font-extrabold mb-4">
        Turn Your Gameplay into <span className="gradient-text">Viral Highlights</span>
      </h2>
      <p className="text-lg text-neutral-400 mb-8 max-w-2xl">
        Just like Eklipse, we use AI to find the best moments. Upload a screenshot, describe the action, and get a pro-level video script in seconds.
      </p>

      <Card className="w-full p-6 md:p-8">
        <div className="space-y-6">
          <div>
            <label htmlFor="image-upload" className="block text-sm font-medium text-neutral-300 mb-2 text-left">
              1. Upload Gameplay Video or Screenshot
            </label>
            <div
              className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed border-neutral-600 rounded-md hover:border-purple-500 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="space-y-1 text-center">
                {mediaPreview ? (
                  mediaFile?.type.startsWith('video/') ? (
                    <video src={mediaPreview} controls className="mx-auto h-48 w-auto rounded-md object-cover" />
                  ) : (
                    <img src={mediaPreview} alt="Gameplay preview" className="mx-auto h-32 w-auto rounded-md object-cover" />
                  )
                ) : (
                  <>
                    <UploadIcon className="mx-auto h-12 w-12 text-neutral-500" />
                    <div className="flex text-sm text-neutral-400">
                      <p className="pl-1">Click to upload (Video or Image)</p>
                    </div>
                    <p className="text-xs text-neutral-500">MP4, WEBM, JPG, PNG up to 10GB</p>
                  </>
                )}
              </div>
            </div>
            <input
              id="image-upload"
              name="image-upload"
              type="file"
              className="sr-only"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/png, image/jpeg, image/webp, video/mp4, video/webm, video/quicktime"
            />
          </div>

          <div>
            <label htmlFor="prompt" className="block text-sm font-medium text-neutral-300 mb-2 text-left">
              2. Describe Your Highlights
            </label>
            <textarea
              id="prompt"
              rows={3}
              className="block w-full bg-neutral-800 border-neutral-700 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 sm:text-sm placeholder-neutral-500 ring-gradient"
              placeholder="e.g., 'Epic sniper shots', 'clutch 1v3 moments', 'funny fails'"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              aria-label="Describe your highlights"
            />
          </div>

          {localError && <p className="text-red-400 text-sm">{localError}</p>}

          <Button onClick={handleGenerate} disabled={loading} className="w-full">
            {loading ? (
              <>
                <Spinner />
                Generating...
              </>
            ) : (
              <>
                <SparklesIcon />
                Generate Highlight Script
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default HomePage;
