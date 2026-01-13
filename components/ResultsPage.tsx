
import React, { useState } from 'react';
import { HighlightScript } from '../types';
import Button from './ui/Button';
import Card from './ui/Card';
import ClipEditor from './ClipEditor';

interface ResultsPageProps {
  script: HighlightScript;
  userImage: string;
  onBack: () => void;
}

const ResultsPage: React.FC<ResultsPageProps> = ({ script, userImage, onBack }) => {
  const [showEditor, setShowEditor] = useState(false);

  // Check if userImage is a video (object URL or video file)
  const isVideo = userImage.startsWith('blob:') || userImage.match(/\.(mp4|webm|mov)$/i);

  if (showEditor && isVideo) {
    return <ClipEditor videoSrc={userImage} onBack={() => setShowEditor(false)} />;
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <Button onClick={onBack} variant="secondary">
          &larr; Back to Editor
        </Button>
        {isVideo && (
          <Button onClick={() => setShowEditor(true)}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            Edit Clip
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <h2 className="text-2xl font-bold text-neutral-100">Your AI-Generated Script</h2>
          <Card>
            {isVideo ? (
              <video src={userImage} controls className="rounded-t-lg w-full object-cover" />
            ) : (
              <img src={userImage} alt="User gameplay" className="rounded-t-lg w-full object-cover" />
            )}
            <div className="p-4">
              <h3 className="font-bold text-lg gradient-text">{script.title}</h3>
              <p className="text-sm text-neutral-400 mt-2">{script.summary}</p>
            </div>
          </Card>
        </div>

        <div className="md:col-span-2">
          <h3 className="text-xl font-bold mb-4 text-neutral-200">Storyboard</h3>
          <div className="space-y-4">
            {script.scenes.map((scene, index) => (
              <Card key={index} className="p-4 flex gap-4 items-start">
                <div className="bg-purple-500/20 text-purple-300 font-bold rounded-md h-10 w-20 flex-shrink-0 flex items-center justify-center text-sm">
                  {scene.timestamp}
                </div>
                <div className="flex-grow">
                  <p className="font-semibold text-neutral-100">{scene.action}</p>
                  <div className="mt-2 text-sm text-neutral-400 space-y-1">
                    <p><span className="font-medium text-neutral-300">🎵 Music:</span> {scene.music}</p>
                    <p><span className="font-medium text-neutral-300">✨ Effects:</span> {scene.effects}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsPage;
