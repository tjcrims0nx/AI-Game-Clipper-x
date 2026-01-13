
import React from 'react';
import { TrimPoints } from '../../types';

interface TimelineProps {
    currentTime: number;
    duration: number;
    trimPoints: TrimPoints;
    onSeek: (time: number) => void;
    onTrimChange: (trimPoints: TrimPoints) => void;
}

const Timeline: React.FC<TimelineProps> = ({
    currentTime,
    duration,
    trimPoints,
    onSeek,
    onTrimChange,
}) => {
    const timelineRef = React.useRef<HTMLDivElement>(null);

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (timelineRef.current) {
            const rect = timelineRef.current.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const percentage = x / rect.width;
            const newTime = percentage * duration;
            onSeek(Math.max(0, Math.min(duration, newTime)));
        }
    };

    const handleTrimDrag = (type: 'start' | 'end', e: React.MouseEvent) => {
        e.stopPropagation();

        const handleMouseMove = (moveEvent: MouseEvent) => {
            if (timelineRef.current) {
                const rect = timelineRef.current.getBoundingClientRect();
                const x = moveEvent.clientX - rect.left;
                const percentage = Math.max(0, Math.min(1, x / rect.width));
                const newTime = percentage * duration;

                if (type === 'start') {
                    onTrimChange({
                        start: Math.max(0, Math.min(newTime, trimPoints.end - 0.5)),
                        end: trimPoints.end,
                    });
                } else {
                    onTrimChange({
                        start: trimPoints.start,
                        end: Math.max(trimPoints.start + 0.5, Math.min(duration, newTime)),
                    });
                }
            }
        };

        const handleMouseUp = () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;
    const trimStartPercentage = duration > 0 ? (trimPoints.start / duration) * 100 : 0;
    const trimEndPercentage = duration > 0 ? (trimPoints.end / duration) * 100 : 100;

    return (
        <div className="space-y-2">
            <div className="flex justify-between text-xs text-neutral-400">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
            </div>

            <div
                ref={timelineRef}
                className="relative h-16 bg-neutral-800 rounded-lg cursor-pointer overflow-hidden"
                onClick={handleTimelineClick}
            >
                {/* Trimmed region highlight */}
                <div
                    className="absolute top-0 bottom-0 bg-purple-500/20 border-l-2 border-r-2 border-purple-500"
                    style={{
                        left: `${trimStartPercentage}%`,
                        right: `${100 - trimEndPercentage}%`,
                    }}
                />

                {/* Progress bar */}
                <div
                    className="absolute top-0 bottom-0 w-1 bg-purple-500 z-10"
                    style={{ left: `${progressPercentage}%` }}
                >
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-purple-500 rounded-full" />
                </div>

                {/* Trim start handle */}
                <div
                    className="absolute top-0 bottom-0 w-2 bg-purple-600 cursor-ew-resize z-20 hover:bg-purple-500 transition-colors"
                    style={{ left: `${trimStartPercentage}%` }}
                    onMouseDown={(e) => handleTrimDrag('start', e)}
                >
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-full" />
                </div>

                {/* Trim end handle */}
                <div
                    className="absolute top-0 bottom-0 w-2 bg-purple-600 cursor-ew-resize z-20 hover:bg-purple-500 transition-colors"
                    style={{ left: `${trimEndPercentage}%` }}
                    onMouseDown={(e) => handleTrimDrag('end', e)}
                >
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-full" />
                </div>

                {/* Time markers */}
                <div className="absolute inset-0 flex items-end px-2 pb-1">
                    <div className="flex justify-between w-full text-xs text-neutral-500">
                        <span>0:00</span>
                        <span>{formatTime(duration / 2)}</span>
                        <span>{formatTime(duration)}</span>
                    </div>
                </div>
            </div>

            <div className="flex justify-between text-xs text-neutral-400">
                <span>Trim: {formatTime(trimPoints.start)} - {formatTime(trimPoints.end)}</span>
                <span>Duration: {formatTime(trimPoints.end - trimPoints.start)}</span>
            </div>
        </div>
    );
};

export default Timeline;
