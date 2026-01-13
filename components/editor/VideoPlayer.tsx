
import React, { useRef, useEffect } from 'react';
import { VideoEffect, TextOverlay } from '../../types';

interface VideoPlayerProps {
    videoSrc: string;
    currentTime: number;
    isPlaying: boolean;
    effects: VideoEffect;
    textOverlays: TextOverlay[];
    onTimeUpdate: (time: number) => void;
    onDurationChange: (duration: number) => void;
    onPlayPause: () => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
    videoSrc,
    currentTime,
    isPlaying,
    effects,
    textOverlays,
    onTimeUpdate,
    onDurationChange,
    onPlayPause,
}) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.play();
            } else {
                videoRef.current.pause();
            }
        }
    }, [isPlaying]);

    useEffect(() => {
        if (videoRef.current && Math.abs(videoRef.current.currentTime - currentTime) > 0.5) {
            videoRef.current.currentTime = currentTime;
        }
    }, [currentTime]);

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            onTimeUpdate(videoRef.current.currentTime);
        }
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            onDurationChange(videoRef.current.duration);
        }
    };

    const filterStyle = `brightness(${effects.brightness}%) contrast(${effects.contrast}%) saturate(${effects.saturation}%) blur(${effects.blur}px)`;

    // Find active text overlays for current time
    const activeOverlays = textOverlays.filter(
        overlay => currentTime >= overlay.timestamp && currentTime <= overlay.timestamp + overlay.duration
    );

    return (
        <div className="relative bg-black rounded-lg overflow-hidden">
            <video
                ref={videoRef}
                src={videoSrc}
                className="w-full h-auto"
                style={{ filter: filterStyle }}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onClick={onPlayPause}
            />

            {/* Text Overlays */}
            {activeOverlays.map(overlay => (
                <div
                    key={overlay.id}
                    className="absolute pointer-events-none"
                    style={{
                        left: `${overlay.x}%`,
                        top: `${overlay.y}%`,
                        fontSize: `${overlay.fontSize}px`,
                        color: overlay.color,
                        fontWeight: 'bold',
                        textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                    }}
                >
                    {overlay.text}
                </div>
            ))}

            {/* Play/Pause Overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {!isPlaying && (
                    <div className="bg-purple-600/80 rounded-full p-4">
                        <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                        </svg>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VideoPlayer;
