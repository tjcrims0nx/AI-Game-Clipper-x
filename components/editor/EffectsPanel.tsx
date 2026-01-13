
import React from 'react';
import { VideoEffect, TextOverlay } from '../../types';
import Button from '../ui/Button';
import Input from '../ui/Input';

interface EffectsPanelProps {
    effects: VideoEffect;
    textOverlays: TextOverlay[];
    currentTime: number;
    onEffectsChange: (effects: VideoEffect) => void;
    onAddTextOverlay: (overlay: Omit<TextOverlay, 'id'>) => void;
    onRemoveTextOverlay: (id: string) => void;
    onResetEffects: () => void;
}

const EffectsPanel: React.FC<EffectsPanelProps> = ({
    effects,
    textOverlays,
    currentTime,
    onEffectsChange,
    onAddTextOverlay,
    onRemoveTextOverlay,
    onResetEffects,
}) => {
    const [newText, setNewText] = React.useState('');
    const [textColor, setTextColor] = React.useState('#ffffff');
    const [fontSize, setFontSize] = React.useState(32);

    const handleEffectChange = (key: keyof VideoEffect, value: number) => {
        onEffectsChange({ ...effects, [key]: value });
    };

    const handleAddText = () => {
        if (newText.trim()) {
            onAddTextOverlay({
                text: newText,
                x: 50,
                y: 50,
                fontSize,
                color: textColor,
                timestamp: currentTime,
                duration: 3,
            });
            setNewText('');
        }
    };

    return (
        <div className="space-y-6">
            {/* Video Effects */}
            <div>
                <h3 className="text-lg font-semibold text-neutral-100 mb-3">Video Effects</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm text-neutral-300 mb-1">
                            Brightness: {effects.brightness}%
                        </label>
                        <input
                            type="range"
                            min="0"
                            max="200"
                            value={effects.brightness}
                            onChange={(e) => handleEffectChange('brightness', Number(e.target.value))}
                            className="w-full accent-purple-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-neutral-300 mb-1">
                            Contrast: {effects.contrast}%
                        </label>
                        <input
                            type="range"
                            min="0"
                            max="200"
                            value={effects.contrast}
                            onChange={(e) => handleEffectChange('contrast', Number(e.target.value))}
                            className="w-full accent-purple-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-neutral-300 mb-1">
                            Saturation: {effects.saturation}%
                        </label>
                        <input
                            type="range"
                            min="0"
                            max="200"
                            value={effects.saturation}
                            onChange={(e) => handleEffectChange('saturation', Number(e.target.value))}
                            className="w-full accent-purple-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-neutral-300 mb-1">
                            Blur: {effects.blur}px
                        </label>
                        <input
                            type="range"
                            min="0"
                            max="10"
                            value={effects.blur}
                            onChange={(e) => handleEffectChange('blur', Number(e.target.value))}
                            className="w-full accent-purple-500"
                        />
                    </div>

                    <Button onClick={onResetEffects} variant="secondary" className="w-full">
                        Reset Effects
                    </Button>
                </div>
            </div>

            {/* Text Overlays */}
            <div>
                <h3 className="text-lg font-semibold text-neutral-100 mb-3">Text Overlays</h3>
                <div className="space-y-3">
                    <Input
                        type="text"
                        placeholder="Enter text..."
                        value={newText}
                        onChange={(e) => setNewText(e.target.value)}
                    />

                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="block text-xs text-neutral-400 mb-1">Color</label>
                            <input
                                type="color"
                                value={textColor}
                                onChange={(e) => setTextColor(e.target.value)}
                                className="w-full h-10 bg-neutral-800 border border-neutral-700 rounded cursor-pointer"
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-neutral-400 mb-1">Size: {fontSize}px</label>
                            <input
                                type="range"
                                min="16"
                                max="72"
                                value={fontSize}
                                onChange={(e) => setFontSize(Number(e.target.value))}
                                className="w-full accent-purple-500 mt-3"
                            />
                        </div>
                    </div>

                    <Button onClick={handleAddText} className="w-full">
                        Add Text at {Math.floor(currentTime)}s
                    </Button>

                    {textOverlays.length > 0 && (
                        <div className="mt-4 space-y-2">
                            <p className="text-xs text-neutral-400">Active Overlays:</p>
                            {textOverlays.map((overlay) => (
                                <div
                                    key={overlay.id}
                                    className="flex items-center justify-between bg-neutral-800 p-2 rounded text-sm"
                                >
                                    <span className="text-neutral-300 truncate flex-1">
                                        "{overlay.text}" @ {Math.floor(overlay.timestamp)}s
                                    </span>
                                    <button
                                        onClick={() => onRemoveTextOverlay(overlay.id)}
                                        className="text-red-400 hover:text-red-300 ml-2"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EffectsPanel;
