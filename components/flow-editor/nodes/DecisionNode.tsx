'use client';

import { Handle, Position, NodeProps } from '@xyflow/react';
import { FlowNodeData, FlowNode } from '@/lib/store';
import { GitBranch } from 'lucide-react';

export default function DecisionNode({ data, selected }: NodeProps<FlowNode>) {
    const config = data.config as { condition?: string };
    return (
        <div
            className={`ff-node px-4 py-3 ${selected ? 'selected' : ''}`}
            style={{ borderColor: 'var(--node-decision)', minWidth: 190 }}
        >
            <Handle type="target" position={Position.Top} id="in" />
            <div className="flex items-center gap-2 mb-1.5">
                <div
                    className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(139,92,246,0.2)' }}
                >
                    <GitBranch className="w-3.5 h-3.5" style={{ color: 'var(--node-decision)' }} />
                </div>
                <span className="text-sm font-semibold" style={{ color: 'var(--node-decision)' }}>
                    Decision
                </span>
            </div>
            {config.condition && (
                <code
                    className="text-[10px] block mt-0.5 px-2 py-1 rounded truncate"
                    style={{
                        background: 'rgba(139,92,246,0.1)',
                        color: 'var(--node-decision)',
                        maxWidth: 170,
                    }}
                >
                    {config.condition}
                </code>
            )}
            {/* True branch */}
            <Handle
                type="source"
                position={Position.Bottom}
                id="true"
                style={{ left: '30%' }}
            />
            {/* False branch */}
            <Handle
                type="source"
                position={Position.Bottom}
                id="false"
                style={{ left: '70%' }}
            />
            <div className="flex justify-between mt-2 px-1">
                <span className="text-[9px]" style={{ color: 'var(--ff-success)' }}>true</span>
                <span className="text-[9px]" style={{ color: 'var(--ff-error)' }}>false</span>
            </div>
        </div>
    );
}
