'use client';

import { Handle, Position, NodeProps } from '@xyflow/react';
import { FlowNodeData, FlowNode } from '@/lib/store';
import { Globe } from 'lucide-react';

export default function ApiEndpointNode({ data, selected }: NodeProps<FlowNode>) {
    const config = data.config as { method?: string; path?: string };
    return (
        <div
            className={`ff-node px-4 py-3 ${selected ? 'selected' : ''}`}
            style={{ borderColor: 'var(--node-api)', minWidth: 180 }}
        >
            <Handle type="target" position={Position.Top} id="in" />
            <div className="flex items-center gap-2 mb-1.5">
                <div
                    className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(99,102,241,0.2)' }}
                >
                    <Globe className="w-3.5 h-3.5" style={{ color: 'var(--node-api)' }} />
                </div>
                <span className="text-sm font-semibold" style={{ color: 'var(--node-api)' }}>
                    API Endpoint
                </span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
                {config.method && (
                    <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                        style={{ background: 'var(--node-api)', color: 'white' }}
                    >
                        {config.method}
                    </span>
                )}
                <span className="text-[11px] text-muted-foreground truncate max-w-[120px]">
                    {config.path || '/path'}
                </span>
            </div>
            <Handle type="source" position={Position.Bottom} id="out" />
        </div>
    );
}
