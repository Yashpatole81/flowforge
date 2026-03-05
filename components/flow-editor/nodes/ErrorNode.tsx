'use client';

import { Handle, Position, NodeProps } from '@xyflow/react';
import { FlowNodeData, FlowNode } from '@/lib/store';
import { AlertCircle } from 'lucide-react';

export default function ErrorNode({ data, selected }: NodeProps<FlowNode>) {
    const config = data.config as { statusCode?: number; message?: string };
    return (
        <div
            className={`ff-node px-4 py-3 ${selected ? 'selected' : ''}`}
            style={{ borderColor: 'var(--node-error)', minWidth: 165 }}
        >
            <Handle type="target" position={Position.Top} id="in" />
            <div className="flex items-center gap-2 mb-1">
                <div
                    className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(244,63,94,0.2)' }}
                >
                    <AlertCircle className="w-3.5 h-3.5" style={{ color: 'var(--node-error)' }} />
                </div>
                <span className="text-sm font-semibold" style={{ color: 'var(--node-error)' }}>
                    Error
                </span>
                {config.statusCode && (
                    <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded ml-auto"
                        style={{ background: 'var(--node-error)', color: 'white' }}
                    >
                        {config.statusCode}
                    </span>
                )}
            </div>
            {config.message && (
                <p className="text-[11px] text-muted-foreground mt-1 truncate">{config.message}</p>
            )}
            <Handle type="source" position={Position.Bottom} id="out" />
        </div>
    );
}
