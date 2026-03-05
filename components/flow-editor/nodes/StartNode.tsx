'use client';

import { Handle, Position, NodeProps } from '@xyflow/react';
import { FlowNodeData, FlowNode } from '@/lib/store';
import { Play } from 'lucide-react';

export default function StartNode({ selected }: NodeProps<FlowNode>) {
    return (
        <div
            className={`ff-node flex items-center gap-2 px-4 py-3 ${selected ? 'selected' : ''}`}
            style={{ borderColor: 'var(--node-start)', minWidth: 140 }}
        >
            <div
                className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: 'var(--node-start)' }}
            >
                <Play className="w-3.5 h-3.5 text-white" fill="white" />
            </div>
            <span className="text-sm font-semibold" style={{ color: 'var(--node-start)' }}>
                Start
            </span>
            <Handle type="source" position={Position.Bottom} id="out" />
        </div>
    );
}
