'use client';

import { Handle, Position, NodeProps } from '@xyflow/react';
import { FlowNodeData, FlowNode } from '@/lib/store';
import { Square } from 'lucide-react';

export default function EndNode({ selected }: NodeProps<FlowNode>) {
    return (
        <div
            className={`ff-node flex items-center gap-2 px-4 py-3 ${selected ? 'selected' : ''}`}
            style={{ borderColor: 'var(--node-end)', minWidth: 140 }}
        >
            <Handle type="target" position={Position.Top} id="in" />
            <div
                className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: 'var(--node-end)' }}
            >
                <Square className="w-3.5 h-3.5 text-white" fill="white" />
            </div>
            <span className="text-sm font-semibold" style={{ color: 'var(--node-end)' }}>
                End
            </span>
        </div>
    );
}
