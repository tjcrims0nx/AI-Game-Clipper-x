
import React, { useState } from 'react';
import VideoPlayer from './editor/VideoPlayer';
import Timeline from './editor/Timeline';
import EffectsPanel from './editor/EffectsPanel';
import ExportPanel from './editor/ExportPanel';
import Button from './ui/Button';
import { ClipEditorState, VideoEffect, TextOverlay, TrimPoints } from '../types';

interface ClipEditorProps {
    videoSrc: string;
    onBack: () => void;
}

const defaultEffects: VideoEffect = {
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
};

const ClipEditor: React.FC<ClipEditorProps> = ({ videoSrc, onBack }) => {
    const [editorState, setEditorState] = useState<ClipEditorState>({
        trimPoints: { start: 0, end: 0 },
        effects: defaultEffects,
        textOverlays: [],
        currentTime: 0,
        duration: 0,
        isPlaying: false,
    });
    const [isExporting, setIsExporting] = useState(false);

    const handleTimeUpdate = (time: number) => {
        setEditorState(prev => ({ ...prev, currentTime: time }));
    };

    const handleDurationChange = (duration: number) => {
        setEditorState(prev => ({
            ...prev,
            duration,
            trimPoints: { start: 0, end: duration },
        }));
    };

    const handlePlayPause = () => {
        setEditorState(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
    };

    const handleSeek = (time: number) => {
        setEditorState(prev => ({ ...prev, currentTime: time, isPlaying: false }));
    };

    const handleTrimChange = (trimPoints: TrimPoints) => {
        setEditorState(prev => ({ ...prev, trimPoints }));
    };

    const handleEffectsChange = (effects: VideoEffect) => {
        setEditorState(prev => ({ ...prev, effects }));
    };

    const handleResetEffects = () => {
        setEditorState(prev => ({ ...prev, effects: defaultEffects }));
    };

    const handleAddTextOverlay = (overlay: Omit<TextOverlay, 'id'>) => {
        const newOverlay: TextOverlay = {
            ...overlay,
            id: `overlay-${Date.now()}`,
        };
        setEditorState(prev => ({
            ...prev,
            textOverlays: [...prev.textOverlays, newOverlay],
        }));
    };

    const handleRemoveTextOverlay = (id: string) => {
        setEditorState(prev => ({
            ...prev,
            textOverlays: prev.textOverlays.filter(overlay => overlay.id !== id),
        }));
    };

    const handleExport = () => {
        setIsExporting(true);

        // Simulate export process
        setTimeout(() => {
            // In a real implementation, this would:
            // 1. Create a canvas and draw video frames with effects
            // 2. Use MediaRecorder or similar to capture the output
            // 3. Generate a downloadable file

            // For now, just download the original video
            const link = document.createElement('a');
            link.href = videoSrc;
            link.download = `edited-clip-${Date.now()}.mp4`;
            link.click();

            setIsExporting(false);
        }, 2000);
    };

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
                <Button onClick={onBack} variant="secondary">
                    ← Back
                </Button>
                <h2 className="text-2xl font-bold text-neutral-100">
                    Clip Editor
                </h2>
                <div className="w-24" /> {/* Spacer for centering */}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Main Editor Area */}
                <div className="lg:col-span-3 space-y-4">
                    {/* Video Player */}
                    <VideoPlayer
                        videoSrc={videoSrc}
                        currentTime={editorState.currentTime}
                        isPlaying={editorState.isPlaying}
                        effects={editorState.effects}
                        textOverlays={editorState.textOverlays}
                        onTimeUpdate={handleTimeUpdate}
                        onDurationChange={handleDurationChange}
                        onPlayPause={handlePlayPause}
                    />

                    {/* Playback Controls */}
                    <div className="flex items-center justify-center gap-4">
                        <Button
                            onClick={() => handleSeek(Math.max(0, editorState.currentTime - 5))}
                            variant="secondary"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M11.99 5V1l-5 5 5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6h-2c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z" />
                            </svg>
                            -5s
                        </Button>

                        <Button onClick={handlePlayPause} className="px-8">
                            {editorState.isPlaying ? (
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                                </svg>
                            ) : (
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                            )}
                        </Button>

                        <Button
                            onClick={() => handleSeek(Math.min(editorState.duration, editorState.currentTime + 5))}
                            variant="secondary"
                        >
                            +5s
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 5V1l5 5-5 5V7c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6h2c0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8z" />
                            </svg>
                        </Button>
                    </div>

                    {/* Timeline */}
                    <Timeline
                        currentTime={editorState.currentTime}
                        duration={editorState.duration}
                        trimPoints={editorState.trimPoints}
                        onSeek={handleSeek}
                        onTrimChange={handleTrimChange}
                    />
                </div>

                {/* Side Panel */}
                <div className="lg:col-span-1 space-y-6">
                    <EffectsPanel
                        effects={editorState.effects}
                        textOverlays={editorState.textOverlays}
                        currentTime={editorState.currentTime}
                        onEffectsChange={handleEffectsChange}
                        onAddTextOverlay={handleAddTextOverlay}
                        onRemoveTextOverlay={handleRemoveTextOverlay}
                        onResetEffects={handleResetEffects}
                    />

                    <ExportPanel onExport={handleExport} isExporting={isExporting} />
                </div>
            </div>
        </div>
    );
};

export default ClipEditor;
