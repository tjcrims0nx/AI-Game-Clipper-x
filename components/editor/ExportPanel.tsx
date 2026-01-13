
import React from 'react';
import Button from '../ui/Button';

interface ExportPanelProps {
    onExport: () => void;
    isExporting: boolean;
}

const ExportPanel: React.FC<ExportPanelProps> = ({ onExport, isExporting }) => {
    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-neutral-100">Export</h3>

            <div className="bg-neutral-800 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-neutral-300">Format:</span>
                    <span className="text-neutral-100 font-medium">MP4</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                    <span className="text-neutral-300">Quality:</span>
                    <span className="text-neutral-100 font-medium">Original</span>
                </div>
            </div>

            <Button onClick={onExport} disabled={isExporting} className="w-full">
                {isExporting ? (
                    <>
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Exporting...
                    </>
                ) : (
                    <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Download Clip
                    </>
                )}
            </Button>

            <p className="text-xs text-neutral-500 text-center">
                Note: Export applies trim points and effects. Text overlays are visual only.
            </p>
        </div>
    );
};

export default ExportPanel;
